/* Walking styles: presets, a maker, and walks you teach. Each style is a handful of numbers fed to
   the same gait used by Walk, so feet, knees and arms stay believable. */
window.StudioWalks = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, K = api.kit, S = Math.sin, TAU = Math.PI * 2, SAVE = 'mosaicWalks';
  // [key, label, least, most, usual]
  const DIALS = [['sec', 'Seconds per two steps', 0.5, 3, 1.1], ['size', 'Stride length', 0.3, 1.35, 1], ['lift', 'Knee lift', 0.3, 1.7, 1], ['crouch', 'Bent legs', 0, 30, 0], ['lean', 'Lean forward', -10, 24, 2], ['chest', 'Chest', -14, 14, 0], ['head', 'Head down', -18, 26, 0], ['arm', 'Arm swing', 0, 55, 21],
    ['elbow', 'Elbow bend', 0, 105, 17], ['out', 'Arms away from body', -2, 30, 0], ['turn', 'Hip and shoulder twist', 0, 18, 5], ['drop', 'Hip drop', 0, 12, 3.5], ['sway', 'Side to side', 0, 5, 1], ['hop', 'Bounce', 0, 0.12, 0]];
  const W = (name, o) => Object.assign(Object.fromEntries(DIALS.map(d => [d[0], d[4]])), o, { name });
  const PRESETS = [
    W('Everyday', {}), W('Stroll', { sec: 1.5, size: 0.8, arm: 12, turn: 4 }), W('Power walk', { sec: 0.85, size: 1.2, arm: 44, elbow: 82, lean: 6 }), W('Runway', { sec: 1.15, turn: 12, drop: 9, sway: 2.4, chest: -5, head: -4, arm: 14 }),
    W('Swagger', { sec: 1.45, size: 1.1, turn: 14, drop: 6, sway: 3.2, chest: -8, arm: 34, out: 9, head: -5 }), W('Tough guy', { sec: 1.3, out: 22, chest: -10, arm: 17, elbow: 28, turn: 9, sway: 2.6 }), W('Soldier march', { sec: 1, size: 1.1, lift: 1.55, arm: 52, elbow: 5, turn: 2, drop: 1, chest: -8 }),
    W('Proud', { sec: 1.25, chest: -12, head: -14, lean: -4, arm: 17 }), W('Sad', { sec: 1.9, size: 0.6, lift: 0.6, lean: 12, chest: 11, head: 24, arm: 6, elbow: 6 }), W('Tired', { sec: 2.1, size: 0.55, lift: 0.5, crouch: 7, lean: 15, head: 17, arm: 5, sway: 2 }),
    W('Old timer', { sec: 1.8, size: 0.45, lift: 0.5, crouch: 14, lean: 21, chest: 9, head: -10, arm: 7, elbow: 38 }), W('Happy bounce', { sec: 0.95, hop: 0.07, arm: 36, elbow: 45, head: -8 }), W('Skipping', { sec: 0.8, hop: 0.115, lift: 1.45, arm: 48, elbow: 60 }),
    W('Sneaky tiptoe', { sec: 2, size: 0.75, lift: 1.6, crouch: 24, lean: 18, arm: 8, elbow: 88, head: -6 }), W('Nervous', { sec: 0.75, size: 0.5, elbow: 85, out: -2, arm: 7, head: 10, turn: 3 }), W('Angry stomp', { sec: 0.95, size: 1.1, lift: 1.45, lean: 11, head: 9, arm: 34, elbow: 55, out: 10, hop: 0.02 }),
    W('Drunk', { sec: 1.7, size: 0.65, sway: 5, turn: 14, drop: 10, head: 9, out: 16, arm: 10 }), W('Cowboy', { sec: 1.4, crouch: 12, out: 15, sway: 3.6, turn: 8, arm: 13, elbow: 36, chest: -4 }), W('Robot', { sec: 1.4, size: 0.8, turn: 0, drop: 0, sway: 0, arm: 30, elbow: 90, lean: 0 }),
    W('Heavy giant', { sec: 1.9, size: 0.95, lift: 0.8, out: 24, sway: 4.2, drop: 6, lean: 8, arm: 16 }), W('Tiny steps', { sec: 0.6, size: 0.35, lift: 0.55, arm: 9 }), W('Long strider', { sec: 1.5, size: 1.35, arm: 33, lean: 5 }), W('Detective', { sec: 1.6, lean: 14, head: 14, arm: 4, elbow: 70, size: 0.85 }),
    W('Victory lap', { sec: 1, chest: -12, head: -16, arm: 50, elbow: 90, out: 20, hop: 0.05 }), W('Injured', { sec: 1.9, size: 0.45, lift: 0.4, crouch: 9, lean: 17, drop: 11, sway: 4, arm: 5 })
  ];
  const stored = () => { try { return JSON.parse(localStorage.getItem(SAVE) || '{}'); } catch (e) { return {}; } };
  const pose = (w) => (t) => {
    const m = K.stride(t, { size: w.size, lift: w.lift * (w.size || 1), crouch: w.crouch, lean: w.lean, chest: w.chest, arm: w.arm, elbow: w.elbow, out: w.out, turn: w.turn, drop: w.drop, sway: w.sway, hop: w.hop });
    m.F.neck = [w.head * 0.4, 0, 0]; m.F.head = [w.head * 0.6 + 1.2 * S(2 * TAU * t), 0, 0];
    return m;
  };
  // A new style made by blending two presets and nudging the result, so it stays walkable
  function invent(seed) {
    let n = seed || Math.floor(Math.random() * 1e6) + 1; const rnd = () => (n = (n * 48271) % 2147483647) / 2147483647;
    const a = PRESETS[rnd() * PRESETS.length | 0]; let b = a; while (b === a) b = PRESETS[rnd() * PRESETS.length | 0];
    const mix = 0.25 + rnd() * 0.5, out = { name: a.name + ' × ' + b.name };
    DIALS.forEach(([k, , lo, hi]) => { out[k] = +Math.min(hi, Math.max(lo, a[k] + (b[k] - a[k]) * mix + (rnd() - 0.5) * (hi - lo) * 0.09)).toFixed(3); });
    return out;
  }
  let box = null, now = Object.assign({}, PRESETS[0]), sliders = {}, say, mine;
  const set = (w) => { now = Object.assign({}, w); DIALS.forEach(([k]) => { sliders[k].value = now[k]; }); say.textContent = now.name; };
  function use(w, across) {
    w = w || now;
    K.MOTIONS.custom = { name: w.name, sec: w.sec, gait: true, at: pose(w) };
    const before = K.anim.frames; if (before < K.anim.fps * 4) K.anim.frames = K.anim.fps * 4;
    K.addMotion('custom', !!across);
  }
  function list() {
    const all = Object.values(stored());
    mine.replaceChildren(...all.map(w => button(w.name, () => set(w))));
    if (!all.length) mine.append(el('span', 'hint', 'Walks you save appear here.'));
  }
  function build() {
    box = dialog('walkDialog', 'Walking styles');
    const grid = el('div', 'row'); PRESETS.forEach(p => grid.append(button(p.name, () => set(p))));
    say = el('p', 'hint'); say.setAttribute('role', 'status');
    const dials = el('div', 'grid2');
    DIALS.forEach(([k, label, lo, hi]) => { const w = el('label', 'fld', label), r = el('input'); r.type = 'range'; r.min = lo; r.max = hi; r.step = (hi - lo) / 100; r.addEventListener('input', () => { now[k] = +r.value; }); sliders[k] = r; w.append(r); dials.append(w); });
    const more = el('details'); more.append(el('summary', '', 'Teach it: change any part of the walk'), dials);
    const name = el('input', 'field'); name.placeholder = 'Name your walk'; name.setAttribute('aria-label', 'Name your walk');
    mine = el('div', 'row');
    const act = el('div', 'row');
    act.append(button('Walk in place', () => { box.d.close(); use(); }, 'btn primary'), button('Walk across', () => { box.d.close(); use(now, true); }), button('Invent a new one', () => set(invent())), button('Save this walk', () => {
      const n = name.value.trim() || now.name, all = stored(); all[n] = Object.assign({}, now, { name: n }); localStorage.setItem(SAVE, JSON.stringify(all)); name.value = ''; list(); say.textContent = 'Saved "' + n + '".';
    }));
    box.body.append(grid, say, act, more, name, mine);
    set(now); list();
  }
  function open() { if (!box) build(); list(); box.d.showModal(); }
  return { open, use, invent, PRESETS, DIALS };
};
