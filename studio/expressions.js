/* Fifty ready facial expressions for MosaicScope Studio. Each is a setting of the face tracks and of single
   muscles, so it can be animated: press one, then add keys on the timeline. */
window.StudioExpressions = function (api) {
  'use strict';
  const BASE = ['mouth', 'blink', 'smile', 'brow', 'wide', 'press', 'tongue', 'puff', 'sneer', 'bare', 'bite', 'lookx', 'looky'];
  // [face tracks], [muscles: name for both sides, or name ending in L or R for one]
  const GROUPS = {
    Happy: {
      'Soft smile': [{ smile: 40 }], 'Big smile': [{ smile: 90, mouth: 18, brow: 15 }, { oculi: 40 }], Laughing: [{ smile: 100, mouth: 70, blink: 70, brow: 25 }, { oculi: 70 }], Giggle: [{ smile: 75, mouth: 25, blink: 45, press: 15 }], Delighted: [{ smile: 85, mouth: 45, brow: 70 }],
      Content: [{ smile: 30, blink: 40 }], Proud: [{ smile: 40, brow: 30, looky: 15 }, { ment: 20 }], Cheeky: [{ smile: 55, tongue: 45, mouth: 30 }, { zygMajL: 40 }], Wink: [{ smile: 55 }, { oculiL: 100, zygMajL: 30 }], Adoring: [{ smile: 50, brow: 35, blink: 30 }, { frontM: 30 }]
    },
    Sad: {
      'A bit sad': [{ smile: -35, brow: -10 }, { frontM: 35 }], Heartbroken: [{ smile: -80, mouth: 25, blink: 55 }, { frontM: 90, corr: 60, ment: 60 }], Crying: [{ smile: -70, mouth: 55, blink: 90, wide: 35 }, { frontM: 80, corr: 80 }], 'Holding back tears': [{ smile: -35, press: 55, blink: 25 }, { frontM: 70, ment: 80 }], Pout: [{ smile: -40, wide: -55, press: 30 }, { ment: 90 }],
      Disappointed: [{ smile: -45, looky: -35, blink: 25 }], Lonely: [{ smile: -30, looky: -20, lookx: -30 }, { frontM: 40 }], Sorry: [{ smile: -20, brow: 20, press: 25, looky: -25 }, { frontM: 65 }]
    },
    Angry: {
      Annoyed: [{ smile: -20, brow: -45, press: 30 }], Angry: [{ smile: -35, brow: -90, sneer: 35 }, { mass: 50 }], Furious: [{ mouth: 55, brow: -100, sneer: 80, bare: 80, wide: 40 }, { plat: 60, corr: 100 }], Seething: [{ brow: -80, bare: 60, press: 20 }, { mass: 100, temp: 80 }], Glare: [{ brow: -65, blink: 30 }, { oculi: 35 }],
      Disgusted: [{ smile: -40, sneer: 90, brow: -40 }, { naso: 70, llsan: 80 }], Snarl: [{ mouth: 30, sneer: 70 }, { llsanL: 100, lao: 30 }], Scorn: [{ smile: 10, blink: 30, looky: 20 }, { zygMajR: 45, daoL: 25, frontLL: 60 }]
    },
    Surprised: {
      Surprised: [{ mouth: 55, brow: 90 }, { palp: 80 }], Amazed: [{ mouth: 75, brow: 100, smile: 20 }, { palp: 100 }], Gasp: [{ mouth: 45, brow: 75, wide: -40 }], Scared: [{ mouth: 30, brow: 70, wide: 60, smile: -45 }, { corr: 55, plat: 60, palp: 90 }], Terrified: [{ mouth: 85, brow: 100, wide: 80, smile: -60 }, { corr: 80, plat: 100, palp: 100, flare: 80 }],
      Worried: [{ smile: -25, press: 20, brow: 10 }, { frontM: 75, corr: 55 }], Nervous: [{ smile: 15, wide: 45, lookx: 55, brow: 25 }, { riso: 50 }], 'Wide-eyed': [{ brow: 60 }, { palp: 100 }]
    },
    Thinking: {
      Thinking: [{ lookx: 45, looky: 45, press: 35 }, { corr: 25, zygMajL: 20 }], Puzzled: [{ smile: -10, wide: -20 }, { frontLL: 85, corr: 40, riso: 20 }], Doubtful: [{ smile: -20, press: 45 }, { frontLR: 90, daoL: 40 }], Curious: [{ brow: 45, mouth: 8 }, { frontLL: 30 }], Concentrating: [{ brow: -35, tongue: 20, mouth: 8 }, { oculi: 25 }], Daydreaming: [{ lookx: -50, looky: 40, blink: 30, smile: 20 }], Suspicious: [{ lookx: 70, blink: 45, brow: -40, press: 20 }]
    },
    'Silly and other': {
      Sleepy: [{ blink: 75, mouth: 10, brow: -10 }], Yawn: [{ mouth: 100, blink: 90, brow: 30 }, { flare: 40 }], Pain: [{ mouth: 30, blink: 100, sneer: 55, wide: 55, bare: 60 }, { corr: 100, oculi: 80 }], Effort: [{ blink: 60, press: 80, brow: -60 }, { mass: 80, plat: 50 }],
      'Puffed cheeks': [{ puff: 100, press: 80, brow: 30 }], 'Tongue out': [{ mouth: 60, tongue: 100, smile: 30 }], Kiss: [{ wide: -100, press: 25, blink: 55 }], Smirk: [{ smile: 10 }, { zygMajL: 75, frontLL: 40 }], 'Lip bite': [{ smile: 25, bite: 90, mouth: 12 }], 'Cross-eyed grin': [{ smile: 80, mouth: 35, brow: 40 }, { riso: 30 }]
    }
  };
  const ALL = Object.assign({ Neutral: [{}] }, ...Object.values(GROUPS));
  const M = window.StudioMuscles;
  function values(name) {
    const [face, muscles = {}] = ALL[name], v = {};
    BASE.forEach(k => { v[k] = face[k] || 0; });
    M.TRACKS.forEach(t => { v[t] = 0; });
    Object.entries(muscles).forEach(([k, val]) => {
      if (M.LIST[k]) (M.single(k) ? ['m_' + k] : ['m_' + k + 'L', 'm_' + k + 'R']).forEach(t => { v[t] = val; });
      else v['m_' + k] = val;
    });
    return v;
  }
  const el = (t, c, x) => { const q = document.createElement(t); if (c) q.className = c; if (x) q.textContent = x; return q; };
  const sec = el('details', 'sec hidden'), sum = el('summary'), body = el('div', 'sec-body');
  sec.id = 'exprSec'; sum.append(el('h3', '', 'Expressions')); sec.append(sum, body);
  document.getElementById('faceSec').before(sec);
  const chips = [];
  function wear(name) {
    const e = api.target();
    if (!e || !e.head) return;
    Object.assign(api.values(e), values(name));
    api.pose(e);
    api.done();
    chips.forEach(([b, n]) => b.setAttribute('aria-pressed', n === name));
  }
  const group = (title, names) => { body.append(el('h4', '', title)); const box = el('div', 'chips'); names.forEach(n => { const b = el('button', 'btn small', n); b.type = 'button'; b.addEventListener('click', () => wear(n)); chips.push([b, n]); box.append(b); }); body.append(box); };
  group('Reset', ['Neutral']);
  Object.entries(GROUPS).forEach(([t, l]) => group(t, Object.keys(l)));
  return { ALL, values, wear, count: Object.keys(ALL).length - 1, sync: () => { const e = api.target(); sec.classList.toggle('hidden', !e || !e.head); } };
};
