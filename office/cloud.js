// Cloud sync. The sync code never leaves the browser: it derives an access token (sent to the
// server) and an AES key (kept here), so the server only ever stores encrypted files.
const b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function newCode() {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return [...crypto.getRandomValues(new Uint8Array(24))].map((n, i) => (i && i % 4 === 0 ? "-" : "") + abc[n % abc.length]).join("");
}
export const cleanCode = (c) => c.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function keys(code) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(cleanCode(code)), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode("mosaic-office-v1"), iterations: 200000 }, base, 512));
  return { token: b64(bits.slice(0, 32)), key: await crypto.subtle.importKey("raw", bits.slice(32), "AES-GCM", false, ["encrypt", "decrypt"]) };
}

const pipe = async (bytes, t) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(t)).arrayBuffer());
export async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = await pipe(new TextEncoder().encode(JSON.stringify(obj)), new CompressionStream("gzip"));
  const out = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  return b64(iv) + "." + b64(out);
}
export async function unseal(key, blob) {
  const [iv, data] = blob.split(".").map(unb64);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data));
  return JSON.parse(new TextDecoder().decode(await pipe(plain, new DecompressionStream("gzip"))));
}

export function api(token, fetcher = (...a) => fetch(...a)) {
  return async (method, query = "", body) => {
    const res = await fetcher("/api/office" + query, { method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok && res.status !== 409) throw new Error(data.error || "Cloud is not available here (" + res.status + ").");
    return { status: res.status, ...data };
  };
}

// Two-way sync. Local edits that collide with a newer cloud copy are kept as a second file.
export async function sync({ store, call, key, newId }) {
  const remote = new Map((await call("GET")).docs.map((d) => [d.id, d]));
  const local = new Map((await store.all()).map((d) => [d.id, d]));
  const result = { up: 0, down: 0, conflicts: 0, changed: [], errors: [] };

  const pull = async (id) => {
    const r = await call("GET", "?id=" + encodeURIComponent(id));
    const doc = await unseal(key, r.blob);
    await store.put({ id, type: doc.type, title: doc.title, data: doc.data, updated: doc.updated, rev: r.rev, dirty: false });
    result.down++;
    result.changed.push(id);
  };
  const keepCopy = async (doc) => {
    await store.put({ ...doc, id: newId(), title: doc.title + " (conflicted copy)", rev: null, dirty: true, deleted: false });
    result.conflicts++;
  };
  const push = async (doc) => {
    const blob = doc.deleted ? "" : await seal(key, { type: doc.type, title: doc.title, data: doc.data, updated: doc.updated });
    const r = await call("PUT", "", { id: doc.id, blob, baseRev: doc.rev || null, deleted: !!doc.deleted });
    if (r.status === 409) { result.errors.push(`“${doc.title}” changed elsewhere; sync again.`); return; }
    // the file may have been edited while it was uploading
    const now = await store.get(doc.id);
    if (doc.deleted) await store.remove(doc.id);
    else if (now) await store.put({ ...now, rev: r.rev, dirty: now.updated !== doc.updated });
    result.up++;
  };

  for (const id of new Set([...local.keys(), ...remote.keys()])) {
    const l = local.get(id), r = remote.get(id);
    try {
      if (!l) { if (!r.deleted) await pull(id); }
      else if (!r) { if (l.deleted) await store.remove(id); else await push({ ...l, rev: null }); }
      else if (l.rev === r.rev) { if (l.dirty || l.deleted) await push(l); }
      else if (r.deleted) {
        if (l.dirty && !l.deleted) await push({ ...l, rev: r.rev }); // edited after deletion: keep it
        else { await store.remove(id); result.changed.push(id); }
      } else {
        if (l.dirty && !l.deleted) await keepCopy(l);
        await pull(id);
      }
    } catch (e) {
      result.errors.push(`“${l?.title || id}”: ${e.name === "OperationError" ? "could not be decrypted" : e.message}`);
    }
  }
  return result;
}
