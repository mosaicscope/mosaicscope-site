// Live editing together. Files are split into small units (paragraph, cell, slide) so people
// working in different places never overwrite each other; the same unit: last change wins.
import { seal, unseal } from "./cloud.js";

export function toUnits(type, data) {
  const units = {}, order = [];
  if (type === "sheet") for (const s of data.sheets) { order.push(s.name); for (const [a, c] of Object.entries(s.cells)) units[s.name + "!" + a] = JSON.stringify(c); }
  if (type === "slides") for (const s of data.slides) { s.id ||= crypto.randomUUID(); order.push(s.id); units[s.id] = JSON.stringify(s); }
  if (type === "write") for (const b of data.blocks) { order.push(b.id); units[b.id] = b.html; }
  return { units, order };
}
export function diffUnits(last, now) {
  const changed = {};
  for (const k of new Set([...Object.keys(last.units), ...Object.keys(now.units)])) if (last.units[k] !== now.units[k]) changed[k] = now.units[k] ?? null;
  const moved = last.order.join() !== now.order.join();
  return Object.keys(changed).length || moved ? { changed, order: moved ? now.order : null } : null;
}
export function applyPatch(state, patch) {
  for (const [k, v] of Object.entries(patch.changed)) if (v === null) delete state.units[k]; else state.units[k] = v;
  if (patch.order) state.order = [...patch.order];
  return state;
}
export function fromUnits(type, data, { units, order }) {
  if (type === "slides") data.slides = order.filter((id) => units[id]).map((id) => JSON.parse(units[id]));
  if (type === "sheet") data.sheets = order.map((name) => ({ ...data.sheets.find((s) => s.name === name), name, cells: Object.fromEntries(Object.entries(units).filter(([k]) => k.startsWith(name + "!")).map(([k, v]) => [k.slice(name.length + 1), JSON.parse(v)])) }));
  if (type === "write") data.blocks = order.filter((id) => units[id] != null).map((id) => ({ id, html: units[id] }));
  return data;
}

export const roomLink = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32)), room = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return { room, key: btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
};
export const importKey = (text) => crypto.subtle.importKey("raw", Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "AES-GCM", false, ["encrypt", "decrypt"]);

// session.get() returns {type, title, data}; session.set(data, fromPeer) shows a remote change.
export async function join({ room, key, host, session, status }) {
  const k = await importKey(key);
  const ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/office-live?room=${room}`);
  let last = null, timer = 0, synced = host;
  const send = async (m) => ws.readyState === 1 && ws.send(await seal(k, m));
  const snapshot = () => toUnits(session.get().type, session.get().data);
  const tick = async () => {
    if (!synced) return;
    const now = snapshot(), patch = diffUnits(last, now);
    last = now;
    if (patch) send({ t: "patch", patch });
  };
  ws.onopen = () => { last = snapshot(); status(host ? "Live: waiting for others" : "Joining…"); if (!host) send({ t: "hello" }); timer = setInterval(tick, 700); };
  ws.onmessage = async (e) => {
    let m;
    try { m = await unseal(k, e.data); } catch { return; }
    if (m.t === "hello" && synced) { await tick(); send({ t: "state", doc: session.get() }); status("Live: someone joined"); }
    if (m.t === "state" && !synced) { synced = true; session.set(m.doc, true); last = snapshot(); status("Live: connected"); }
    if (m.t === "patch" && synced) {
      await tick(); // send our own pending edits first so they are not lost
      const d = session.get(), state = applyPatch(toUnits(d.type, d.data), m.patch);
      session.set({ ...d, data: fromUnits(d.type, d.data, state) }, false, m.patch);
      last = snapshot();
    }
  };
  ws.onclose = () => { clearInterval(timer); status("Live editing ended (the live server may not be set up)"); };
  return () => { clearInterval(timer); ws.onclose = null; ws.close(); };
}
