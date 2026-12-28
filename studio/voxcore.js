/* The voice engine of MosaicScope Studio, written from scratch. No page, no network: numbers in, sound out.

   text -> speech sounds -> a plan (when each sound happens, and at what pitch) -> frames -> a model of the
   vocal cords and throat -> samples. The same plan moves the lips, so mouth and voice always agree.
   Also here: finding and changing pitch, lining a recording up with its words, effects, and MIDI files. */
(function (root) {
  'use strict';
  const RATE = 24000, HOP = 120, FR = HOP / RATE; // one frame is 5 ms
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const hzOf = (n) => 440 * Math.pow(2, (n - 69) / 12), noteOf = (f) => 69 + 12 * Math.log2(f / 440);

  /* ---------------------------------------------------------------- WORDS TO SOUNDS (ARPAbet) */
  let dict = null;
  const VOW = new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' '));
  const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  function number(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + number(n % 100) : '');
    for (const [v, w] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) if (n >= v) return number(Math.floor(n / v)) + ' ' + w + (n % v ? ' ' + number(n % v) : '');
    return '';
  }
  const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
  const ordinal = (n) => number(n).replace(/\w+$/, w => ORD[w] || (w.endsWith('y') ? w.slice(0, -1) + 'ieth' : w + 'th'));
  const SHORT = { mr: 'mister', mrs: 'missus', ms: 'miz', dr: 'doctor', st: 'saint', vs: 'versus', etc: 'et cetera', ok: 'okay' };
  function plain(text) {
    return text.replace(/[’‘]/g, "'").replace(/[“”"]/g, '')
      .replace(/\b(mr|mrs|ms|dr|st|vs|etc)\./gi, (m, w) => SHORT[w.toLowerCase()]).replace(/\bok\b/gi, 'okay')
      .replace(/\$(\d[\d,]*)(?:\.(\d\d))?/g, (m, a, b) => a + ' dollar' + (a === '1' ? '' : 's') + (b && +b ? ' and ' + +b + ' cents' : ''))
      .replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d+)%/g, '$1 percent').replace(/&/g, ' and ').replace(/\+/g, ' plus ').replace(/@/g, ' at ')
      .replace(/\b(\d{1,2}):(\d\d)\b/g, (m, h, q) => number(+h) + (+q ? (+q < 10 ? ' oh ' : ' ') + number(+q) : " o'clock"))
      .replace(/\b(\d+)(st|nd|rd|th)\b/gi, (m, n) => ordinal(+n))
      .replace(/\b(1[1-9]|20)(\d\d)\b/g, (m, a, b) => +a === 20 && +b < 10 ? number(+m) : number(+a) + ' ' + (+b ? (+b < 10 ? 'oh ' : '') + number(+b) : 'hundred'))
      .replace(/(\d+)\.(\d+)/g, (m, a, b) => number(+a) + ' point ' + [...b].map(q => ONES[q]).join(' '))
      .replace(/\d+/g, (m) => m.length > 15 ? [...m].map(q => ONES[q]).join(' ') : number(+m))
      .replace(/\s[-–—]\s|[–—]/g, ', ').replace(/(\w)-(\w)/g, '$1 $2');
  }
  // Spelling rules, for names and made-up words that are not in the dictionary. Longest match wins.
  const RULES = {
    tion: 'SH AH0 N', sion: 'ZH AH0 N', ture: 'CH ER0', ough: 'AO', augh: 'AO', eigh: 'EY', igh: 'AY', tch: 'CH', sch: 'S K', dge: 'JH', que: 'K', eau: 'OW', ous: 'AH0 S', ing: 'IH0 NG',
    th: 'TH', sh: 'SH', ch: 'CH', ph: 'F', wh: 'W', ck: 'K', ng: 'NG', qu: 'K W', kn: 'N', wr: 'R', gh: 'G', ee: 'IY', ea: 'IY', ie: 'IY', ei: 'EY', oo: 'UW', ou: 'AW', ow: 'OW', oa: 'OW', oi: 'OY', oy: 'OY', ai: 'EY', ay: 'EY', ey: 'IY', au: 'AO', aw: 'AO', ew: 'UW', ue: 'UW', ui: 'UW',
    ar: 'AA R', er: 'ER', ir: 'ER', ur: 'ER', or: 'AO R', ce: 'S EH', ci: 'S IH', cy: 'S IY', ge: 'JH EH', gi: 'JH IH',
    a: 'AE', e: 'EH', i: 'IH', o: 'AA', u: 'AH', y: 'IY', b: 'B', c: 'K', d: 'D', f: 'F', g: 'G', h: 'HH', j: 'JH', k: 'K', l: 'L', m: 'M', n: 'N', p: 'P', q: 'K', r: 'R', s: 'S', t: 'T', v: 'V', w: 'W', x: 'K S', z: 'Z'
  };
  const LONG = { a: 'EY', e: 'IY', i: 'AY', o: 'OW', u: 'UW', y: 'AY' };
  const LETTER = { a: 'EY1', b: 'B IY1', c: 'S IY1', d: 'D IY1', e: 'IY1', f: 'EH1 F', g: 'JH IY1', h: 'EY1 CH', i: 'AY1', j: 'JH EY1', k: 'K EY1', l: 'EH1 L', m: 'EH1 M', n: 'EH1 N', o: 'OW1', p: 'P IY1', q: 'K Y UW1', r: 'AA1 R', s: 'EH1 S', t: 'T IY1', u: 'Y UW1', v: 'V IY1', w: 'D AH1 B AH0 L Y UW0', x: 'EH1 K S', y: 'W AY1', z: 'Z IY1' };
  // The commonest words, so speech is right even before (or without) the big dictionary
  const COMMON = {};
  ("the=DH AH0|a=AH0|an=AE0 N|of=AH0 V|to=T UW0|and=AE0 N D|in=IH0 N|is=IH0 Z|it=IH0 T|i=AY1|i'm=AY1 M|i'll=AY1 L|i've=AY1 V|you=Y UW1|you're=Y UH1 R|your=Y AO1 R|he=HH IY1|she=SH IY1|we=W IY1|they=DH EY1|me=M IY1|my=M AY1|was=W AA1 Z|are=AA1 R|were=W ER0|be=B IY1|been=B IH1 N|have=HH AE1 V|has=HH AE1 Z|do=D UW1|does=D AH1 Z|don't=D OW1 N T|did=D IH1 D|not=N AA1 T|no=N OW1|yes=Y EH1 S|this=DH IH1 S|that=DH AE1 T|there=DH EH1 R|here=HH IY1 R|what=W AH1 T|who=HH UW1|how=HH AW1|why=W AY1|when=W EH1 N|where=W EH1 R|one=W AH1 N|two=T UW1|three=TH R IY1|four=F AO1 R|for=F AO1 R|from=F R AH1 M|with=W IH1 DH|on=AA1 N|or=AO1 R|so=S OW1|go=G OW1|hello=HH AH0 L OW1|hi=HH AY1|hey=HH EY1|live=L IH1 V|love=L AH1 V|come=K AH1 M|some=S AH1 M|said=S EH1 D|says=S EH1 Z|say=S EY1|could=K UH1 D|would=W UH1 D|should=SH UH1 D|good=G UH1 D|people=P IY1 P AH0 L|picture=P IH1 K CH ER0|voice=V OY1 S|sing=S IH1 NG|world=W ER1 L D|welcome=W EH1 L K AH0 M|okay=OW2 K EY1|oh=OW1|wow=W AW1|la=L AA1|na=N AA1|da=D AA1|ooh=UW1|ah=AA1|yeah=Y AE1|night=N AY1 T|tonight=T AH0 N AY1 T|baby=B EY1 B IY0|star=S T AA1 R|little=L IH1 T AH0 L|twinkle=T W IH1 NG K AH0 L|wonder=W AH1 N D ER0|asleep=AH0 S L IY1 P|closed=K L OW1 Z D|eyes=AY1 Z|cat=K AE1 T|nobody=N OW1 B AA2 D IY0|behind=B IH0 HH AY1 N D|have=HH AE1 V|something=S AH1 M TH IH0 NG|nothing=N AH1 TH IH0 NG|know=N OW1|now=N AW1|new=N UW1|please=P L IY1 Z|thank=TH AE1 NG K|sorry=S AA1 R IY0|dog=D AO1 G|robot=R OW1 B AA2 T|miz=M IH1 Z").split('|').forEach(q => { const [w, p] = q.split('='); COMMON[w] = p; });
  function spell(w) {
    const out = [];
    let i = 0, first = true;
    const vowel = (p) => { const s = first ? 1 : 0; first = false; return p + s; };
    // One vowel, one consonant and a last silent e: the vowel says its name
    const magic = w.length > 3 && /[^aeiou][aeiouy][^aeiouwxy]e$/.test(w) || /^[^aeiou]+[aeiouy][^aeiouwxy]e$/.test(w) ? w.length - 3 : -1;
    while (i < w.length) {
      if (i === w.length - 1 && w[i] === 'e' && out.some(p => VOW.has(p.slice(0, 2)))) break;
      if (i === magic && LONG[w[i]]) { out.push(vowel(LONG[w[i]])); i++; continue; }
      if (i && w[i] === w[i - 1] && !/[aeiou]/.test(w[i])) { i++; continue; }
      let n = 4;
      while (n > 1 && !(RULES[w.substr(i, n)] && w.substr(i, n).length === n)) n--;
      const r = i === 0 && w[0] === 'y' && w.length > 1 ? 'Y' : i === 0 && w[0] === 'x' ? 'Z' : n === 1 && i === w.length - 1 && i > 0 && /[aio]/.test(w[i]) ? { a: 'AH', i: 'IY', o: 'OW' }[w[i]] : RULES[w.substr(i, n)];
      if (r) r.split(' ').forEach(p => out.push(VOW.has(p) ? vowel(p) : p));
      i += n;
    }
    return out;
  }
  const find = (w) => (dict && Object.prototype.hasOwnProperty.call(dict, w) ? dict[w] : null) || (Object.prototype.hasOwnProperty.call(COMMON, w) ? COMMON[w] : null);
  function sound(w, raw) {
    let p = COMMON[w] && Object.prototype.hasOwnProperty.call(COMMON, w) ? COMMON[w] : find(w);
    if (p) return p.split(' ');
    const plus = (base, end) => { const b = find(base); return b ? [...b.split(' '), ...end(b.split(' ').pop().replace(/\d/, ''))] : null; };
    const S = (l) => /^(S|Z|SH|ZH|CH|JH)$/.test(l) ? ['IH0', 'Z'] : /^(P|T|K|F|TH)$/.test(l) ? ['S'] : ['Z'], D = (l) => /^(T|D)$/.test(l) ? ['IH0', 'D'] : /^(P|K|F|TH|S|SH|CH)$/.test(l) ? ['T'] : ['D'], ING = () => ['IH0', 'NG'];
    let m;
    if ((m = w.match(/^(.+?)'?s$/)) && (p = plus(m[1], S))) return p;
    if ((m = w.match(/^(.+)ed$/)) && (p = plus(m[1], D) || plus(m[1] + 'e', D) || (/(.)\1$/.test(m[1]) && plus(m[1].slice(0, -1), D)))) return p;
    if ((m = w.match(/^(.+)in[g']$/)) && (p = plus(m[1], ING) || plus(m[1] + 'e', ING) || (/(.)\1$/.test(m[1]) && plus(m[1].slice(0, -1), ING)))) return p;
    // Two known words written as one
    if (dict) for (let i = w.length - 3; i > 2; i--) { const a = find(w.slice(0, i)), b = find(w.slice(i)); if (a && b) return [...a.split(' '), ...b.replace(/1/g, '2').split(' ')]; }
    // Capitals, or no vowels at all, are read out letter by letter
    const letters = w.replace(/[^a-z]/g, '');
    if (letters && (!/[aeiouy]/.test(letters) || /^[A-Z]{2,4}$/.test(raw))) return [...letters].flatMap(c => LETTER[c].split(' '));
    // Drawn-out words such as "nooooo" keep their sound
    const short = letters.replace(/(.)\1{2,}/g, '$1');
    if (short !== letters && (p = find(short))) return p.split(' ');
    return spell(letters);
  }
  const WEAK = new Set("a an the of to and in on at for it is are was i you he she we they my your his her its our their that with as be been am do does have has had can will would could should but or so if from by me him them us were i'm it's there".split(' '));
  /* -> [{ word, phones: ['HH','AH0',…], end: ''|','|'.'|'?'|'!', weak }]  [HH AH0 L OW1] in brackets is read as sounds */
  function words(text) {
    const out = [];
    const parts = text.split(/(\[[A-Z0-2 ]+\])/);
    parts.forEach(part => {
      const raw = part.match(/^\[([A-Z0-2 ]+)\]$/);
      if (raw) { const l = raw[1].trim().split(/\s+/).filter(p => VOW.has(p.replace(/\d/, '')) || DUR[p]); if (l.length) out.push({ word: part, phones: l, end: '', weak: false }); return; }
      plain(part).split(/\s+/).forEach(t => {
        const w = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[^a-z]+|[^a-z']+$/g, '').replace(/[^a-z']/g, ''), e = t.match(/[.,!?;:…]+['")\]]*$/), end = e ? (/\?/.test(e[0]) ? '?' : /!/.test(e[0]) ? '!' : /[.…]/.test(e[0]) ? '.' : ',') : '';
        if (!w || w === "'") { if (end && out.length) out[out.length - 1].end = end; return; }
        const ph = sound(w, t.replace(/[^A-Za-z]/g, '')).filter(Boolean);
        if (ph.length) out.push({ word: w, phones: ph, end, weak: WEAK.has(w) });
      });
    });
    // "the" and "to" change before a vowel
    out.forEach((q, i) => { const n = out[i + 1], v = n && VOW.has(n.phones[0].replace(/\d/, '')); if (q.word === 'the' && v) q.phones = ['DH', 'IY0']; if (q.word === 'to' && n && !v && !q.end) q.phones = ['T', 'AH0']; });
    return out;
  }

  /* ---------------------------------------------------------------- THE PLAN: WHEN, AND HOW HIGH */
  const DUR = { AA: 135, AE: 135, AH: 95, AO: 140, AW: 165, AY: 160, EH: 105, ER: 125, EY: 140, IH: 85, IY: 115, OW: 140, OY: 180, UH: 90, UW: 115, B: 66, D: 58, G: 66, P: 92, T: 80, K: 90, CH: 120, JH: 95, F: 95, V: 60, TH: 90, DH: 46, S: 108, Z: 80, SH: 112, ZH: 80, HH: 58, M: 68, N: 62, NG: 74, L: 64, R: 66, W: 62, Y: 54, _: 90 };
  const MOOD = { Calm: {}, Happy: { pitch: 1.1, range: 1.45, rate: 1.06 }, Proud: { range: 1.2, rate: 0.95 }, Smug: { pitch: 0.96, range: 1.3, rate: 0.9 }, Sad: { pitch: 0.92, range: 0.55, rate: 0.82, breath: 0.14 }, Angry: { pitch: 1.08, range: 1.5, rate: 1.08, tense: 0.35, rough: 0.12 }, Surprised: { pitch: 1.2, range: 1.8, rate: 1.05 }, Scared: { pitch: 1.18, range: 1.2, rate: 1.12, breath: 0.16, shake: 0.35 }, Tired: { pitch: 0.9, range: 0.6, rate: 0.78, breath: 0.12 }, Shouting: { pitch: 1.3, range: 1.4, rate: 0.98, tense: 0.6, rough: 0.12 } };
  const BASE = { pitch: 120, range: 1, rate: 1, size: 1, breath: 0.08, rough: 0, tense: 0.3, bright: 0.5, shake: 0, vibrato: 0.35, nasal: 0, whisper: 0, flat: 0 };
  function moody(v, mood) {
    const m = MOOD[mood] || {}, o = Object.assign({}, BASE, v);
    o.pitch *= m.pitch || 1; o.range *= m.range || 1; o.rate *= m.rate || 1;
    ['breath', 'rough', 'tense', 'shake'].forEach(k => { o[k] = clamp(o[k] + (m[k] || 0), 0, 1); });
    return o;
  }
  const seeded = (n) => { const s = Math.sin(n * 91.345 + 47.853) * 43758.5453; return s - Math.floor(s); };
  function flatten(ws) {
    const ph = [];
    ws.forEach((w, i) => {
      w.phones.forEach((q, j) => { const p = q.replace(/\d/, ''), s = /\d$/.test(q) ? +q.slice(-1) : -1; ph.push({ p, s, v: VOW.has(p), w: i, weak: w.weak, first: j === 0, last: j === w.phones.length - 1, end: j === w.phones.length - 1 ? w.end : '' }); });
      if (w.end) ph.push({ p: '_', s: -1, v: false, w: i, end: w.end });
    });
    return ph;
  }
  function planSpeech(text, voice, mood) {
    const v = moody(voice, mood), ws = Array.isArray(text) ? text : words(text), ph = flatten(ws);
    if (!ph.length) return null;
    ph.unshift({ p: '_', s: -1, w: -1, end: '' });
    if (ph[ph.length - 1].p !== '_') ph.push({ p: '_', s: -1, w: ws.length - 1, end: '.' });
    ph.forEach((q, i) => {
      let d = DUR[q.p] / 1000;
      const a = ph[i - 1], b = ph[i + 1];
      if (q.p === '_') d = i === 0 ? 0.03 : i === ph.length - 1 ? 0.06 : q.end === ',' ? 0.17 : 0.34;
      else if (q.v) {
        d *= q.s === 1 ? (q.weak ? 0.72 : 1.08) : q.s === 2 ? 0.92 : q.p === 'AH' ? 0.6 : 0.72;
        // Shorter before p, t, k; longer before voiced sounds and at the end of a phrase
        if (b && /^(P|T|K|CH|F|S|SH|TH)$/.test(b.p) && b.w === q.w) d *= 0.84;
        const tail = ph.slice(i + 1, i + 5).findIndex(z => z.p === '_');
        if (tail >= 0 && !ph.slice(i + 1, i + 1 + tail).some(z => z.v)) d *= 1.38;
      } else {
        if ((a && a.p !== '_' && !a.v) || (b && b.p !== '_' && !b.v)) d *= 0.82;
        if (q.p === 'T' && a && b && a.v && b.v && b.s < 1 && a.w === q.w && b.w === q.w) { q.flap = true; d = 0.03; }
        if (b && b.p === '_') d *= 1.2;
      }
      q.d = d / v.rate * (0.97 + 0.06 * seeded(i + text.length));
    });
    let t = 0; ph.forEach(q => { q.t = t; t += q.d; });
    // Tune: each phrase drifts down, stressed words lift, questions end high
    const n = Math.ceil(t / FR) + 1, f0 = new Float32Array(n).fill(1);
    let a = 0;
    for (let i = 1; i < ph.length; i++) if (ph[i].p === '_') {
      const t0 = ph[a].t, t1 = ph[i].t, span = Math.max(0.05, t1 - t0), kind = ph[i].end, seg = ph.slice(a, i), acc = seg.filter(q => q.v && q.s === 1 && !q.weak), lastV = seg.filter(q => q.v).pop();
      for (let k = Math.floor(t0 / FR); k < Math.min(n, Math.ceil((t1 + 0.2) / FR)); k++) {
        const x = k * FR, u = clamp((x - t0) / span, 0, 1);
        let s = 0.09 - 0.2 * u;
        acc.forEach((q, j) => { const z = (x - q.t - q.d * 0.45) / 0.095; s += (j === 0 ? 0.24 : 0.17) * (kind === '!' ? 1.35 : 1) * (0.8 + 0.4 * seeded(q.t * 13 + j)) * Math.exp(-z * z / 2); });
        if (lastV) { const z = clamp((x - lastV.t - lastV.d * 0.15) / Math.max(0.09, t1 - lastV.t), 0, 1); s += kind === '?' ? 0.62 * z * z : kind === ',' ? 0.1 * z : -0.2 * z; }
        f0[k] = Math.pow(2, s * v.range * (1 - v.flat));
      }
      a = i;
    }
    for (let k = 0; k < n; k++) f0[k] = v.pitch * f0[k];
    return { text, voice: v, phones: ph, len: t, f0: smooth(f0, 9), words: ws };
  }

  /* Syllables: a vowel with the consonants that belong to it */
  const ONSET = new Set('P R|P L|B R|B L|T R|T W|D R|K R|K L|K W|G R|G L|F R|F L|TH R|SH R|S P|S T|S K|S L|S M|S N|S W|S P R|S T R|S K R|S P L|S K W|P Y|B Y|K Y|M Y|F Y|HH Y|V Y|N Y'.split('|'));
  function syllables(ws) {
    const out = [];
    ws.forEach((w, wi) => {
      const P = w.phones.map(q => ({ p: q.replace(/\d/, ''), s: /\d$/.test(q) ? +q.slice(-1) : -1, w: wi })), V = P.map((q, i) => VOW.has(q.p) ? i : -1).filter(i => i >= 0);
      if (!V.length) { if (out.length) out[out.length - 1].coda.push(...P); return; }
      let from = 0;
      V.forEach((vi, k) => {
        let to = P.length;
        if (k < V.length - 1) { const nx = V[k + 1]; to = nx; while (to > vi + 1 && (nx - to + 1 === 1 ? P[to - 1].p !== 'NG' : ONSET.has(P.slice(to - 1, nx).map(q => q.p).join(' ')))) to--; }
        const a = Math.round(k * w.word.length / V.length), b = Math.round((k + 1) * w.word.length / V.length);
        out.push({ on: P.slice(from, vi), nuc: P[vi], coda: P.slice(vi + 1, to), w: wi, label: (k ? '-' : '') + w.word.slice(a, b) });
        from = to;
      });
    });
    return out;
  }
  /* Singing. notes: [{ t, d, n, v }] in seconds and MIDI numbers, one at a time. The vowel lands on the beat. */
  function planSong(text, voice, notes, opt) {
    const v = moody(voice, 'Calm'), N = notes.slice().sort((a, b) => a.t - b.t), base = words(text);
    if (!N.length || !base.length) return null;
    let ws = base, sy = opt && opt.syl || syllables(ws);
    if (!sy.length) return null;
    const hold = opt && opt.hold;
    while (!hold && sy.length < N.length) { ws = ws.concat(base); sy = syllables(ws); }
    const lead = 0.22, ph = [{ p: '_', s: -1, w: -1, t: 0, d: 0 }], cd = (q) => DUR[q.p] / 1000 * 0.85, ev = [];
    N.forEach((q, i) => { if (i < sy.length) ev.push({ t: q.t, d: q.d, notes: [q], sy: sy[i] }); else { const l = ev[ev.length - 1]; l.d = q.t + q.d - l.t; l.notes.push(q); } });
    let at = 0;
    ev.forEach((q, i) => {
      const s = q.sy, nx = ev[i + 1], beat = q.t + lead, on = s.on.reduce((a, c) => a + cd(c), 0);
      const nextOn = nx ? Math.min(nx.sy.on.reduce((a, c) => a + cd(c), 0), (nx.t - q.t) * 0.4) : 0, room = nx ? nx.t + lead - nextOn - beat : Infinity, len = Math.max(0.06, Math.min(q.d, room));
      let start = Math.max(at, beat - on);
      const k1 = on ? Math.max(0.2, (beat - start) / on) : 1;
      if (start > at + 0.045) { ph.push({ p: '_', s: -1, w: s.w, t: at, d: start - at }); at = start; } else if (ph.length) { ph[ph.length - 1].d += start - at; at = start; }
      s.on.forEach(c => { const d = cd(c) * k1; ph.push({ ...c, v: false, t: at, d }); at += d; });
      const coda = s.coda.reduce((a, c) => a + cd(c), 0), k2 = coda ? Math.min(1, len * 0.42 / coda) : 1, vd = Math.max(0.05, beat + len - coda * k2 - at);
      ph.push({ ...s.nuc, v: true, s: 1, t: at, d: vd, sung: true }); at += vd;
      s.coda.forEach(c => { const d = cd(c) * k2; ph.push({ ...c, v: false, t: at, d }); at += d; });
    });
    ph.push({ p: '_', s: -1, w: ws.length - 1, t: at, d: 0.1 }); at += 0.1;
    const n = Math.ceil(at / FR) + 1, f0 = new Float32Array(n), gain = new Float32Array(n).fill(1), glide = (opt && opt.glide !== undefined ? opt.glide : 0.05);
    let j = 0;
    for (let k = 0; k < n; k++) {
      const x = k * FR - lead;
      while (j < N.length - 1 && x >= N[j + 1].t - glide * 0.6) j++;
      const q = N[j], since = x - q.t;
      let m = q.n;
      // Scoops up a little into the note, then a wobble that grows
      if (j && glide > 0.001) m += (N[j - 1].n - q.n) * Math.exp(-(since + glide * 0.6) / (glide * 0.45)); else m -= 0.7 * Math.exp(-Math.max(0, since) / 0.03);
      m += v.vibrato * 0.9 * clamp((since - 0.22) / 0.35, 0, 1) * (q.d > 0.3 ? 1 : 0) * Math.sin(TAU * 5.6 * x);
      f0[k] = hzOf(m); gain[k] = 0.55 + 0.45 * (q.v === undefined ? 0.8 : q.v);
    }
    return { text: ws.map(w => w.word + w.end).join(' '), voice: Object.assign(v, { shake: v.shake * 0.4 }), phones: ph, len: at, f0, gain: smooth(gain, 5), words: ws, sung: true, lead };
  }
  function smooth(x, n) { const r = n >> 1, o = new Float32Array(x.length); let s = 0; const at = (i) => x[clamp(i, 0, x.length - 1)]; for (let i = -r; i <= r; i++) s += at(i); for (let i = 0; i < x.length; i++) { o[i] = s / (2 * r + 1); s += at(i + r + 1) - at(i - r); } return o; }

  /* ---------------------------------------------------------------- SOUNDS TO FRAMES
     Resonances of the throat for each sound, in Hz for an average man */
  const F = { IY: [290, 2270, 3000], IH: [410, 1980, 2560], EH: [560, 1820, 2520], AE: [690, 1690, 2440], AA: [740, 1130, 2480], AO: [600, 900, 2480], UH: [450, 1080, 2300], UW: [320, 980, 2240], AH: [630, 1230, 2500], AX: [500, 1450, 2480], ER: [470, 1290, 1640], L: [340, 1020, 2850], R: [330, 1130, 1500], W: [300, 640, 2200], Y: [280, 2250, 3020], M: [270, 1080, 2200], N: [270, 1650, 2600], NG: [270, 2050, 2700], P: [230, 950, 2150], B: [230, 950, 2150], T: [260, 1750, 2650], D: [260, 1750, 2650], K: [260, 1950, 2450], G: [260, 1950, 2450], F: [280, 1150, 2200], V: [280, 1150, 2200], TH: [290, 1380, 2550], DH: [290, 1380, 2550], S: [290, 1620, 2600], Z: [290, 1620, 2600], SH: [290, 1850, 2500], ZH: [290, 1850, 2500], CH: [280, 1850, 2550], JH: [280, 1850, 2550] };
  const GLIDE = { EY: [[490, 1880, 2520], [320, 2220, 2850]], AY: [[730, 1240, 2500], [380, 2020, 2620]], OY: [[560, 880, 2450], [360, 1960, 2580]], AW: [[720, 1290, 2480], [410, 930, 2300]], OW: [[550, 1080, 2380], [370, 800, 2300]] };
  // Hiss: [centre, width, centre 2, width 2, share of the second, flat part, loudness]
  const HISS = { S: [5600, 1100, 8200, 2200, 0.8, 0.03, 0.4], Z: [5600, 1100, 8200, 2200, 0.8, 0.03, 0.2], SH: [2650, 450, 4400, 1500, 0.65, 0.02, 0.4], ZH: [2650, 450, 4400, 1500, 0.65, 0.02, 0.18], F: [7000, 4500, 1700, 1500, 0.4, 0.12, 0.17], V: [7000, 4500, 1700, 1500, 0.4, 0.12, 0.06], TH: [6200, 3500, 1500, 1200, 0.3, 0.1, 0.15], DH: [6200, 3500, 1500, 1200, 0.3, 0.1, 0.045], T: [4300, 1300, 7000, 2500, 0.8, 0.05, 0.62], D: [4000, 1300, 6500, 2500, 0.6, 0.05, 0.4], K: [1950, 330, 4200, 900, 0.35, 0.03, 0.75], G: [1900, 330, 4000, 900, 0.3, 0.03, 0.45], P: [900, 700, 2200, 1500, 0.5, 0.12, 0.42], B: [800, 600, 2000, 1500, 0.4, 0.1, 0.28] };
  const NP = 16; // f0, voice, breath noise, F1, F2, F3, nose, hiss, c1, w1, c2, w2, share, flat, first width, gain
  function frames(plan) {
    const v = plan.voice, ph = plan.phones, n = Math.ceil(plan.len / FR) + 1, T = Array.from({ length: NP }, () => new Float32Array(n));
    const vowelAt = (i, dir) => { for (let k = i + dir; k >= 0 && k < ph.length && Math.abs(k - i) < 4; k += dir) { const q = ph[k]; if (q.p === '_') return null; if (q.v) { const g = GLIDE[q.p]; return g ? g[dir > 0 ? 0 : 1] : F[q.p]; } } return null; };
    const target = (q, i) => {
      if (GLIDE[q.p]) return null;
      if (q.p === 'AH' && q.s === 0) return F.AX;
      if (q.p === 'HH' || q.p === '_') return vowelAt(i, 1) || vowelAt(i, -1) || F.AX;
      const f = F[q.p], a = vowelAt(i, 1) || vowelAt(i, -1);
      if (!a || q.v) return f;
      // Consonants lean toward the vowel beside them; k and g follow it closely
      const c = q.p === 'K' || q.p === 'G' ? 0.62 : /^[LRWY]$/.test(q.p) ? 0.12 : 0.36;
      return [f[0], f[1] + (a[1] - f[1]) * c, f[2] + (a[2] - f[2]) * c * 0.6];
    };
    ph.forEach((q, i) => {
      const a = Math.round(q.t / FR), b = Math.min(n, Math.round((q.t + q.d) / FR) + (i === ph.length - 1 ? 1 : 0)), g = GLIDE[q.p], f = target(q, i), nx = ph[i + 1], pv = ph[i - 1];
      const stop = /^[PTKBDG]$/.test(q.p), aff = q.p === 'CH' || q.p === 'JH', loud = /^(P|T|K|CH)$/.test(q.p), h = HISS[aff ? (loud ? 'SH' : 'ZH') : q.p];
      // How much of a stop is silent before it bursts
      const shut = q.flap ? 1 : stop ? (loud ? 0.55 : 0.78) : aff ? 0.42 : 0, burst = Math.max(1, Math.round((loud ? 0.012 : 0.008) / FR)), puffed = nx && nx.v && !(pv && pv.p === 'S');
      for (let k = a; k < b; k++) {
        const u = (k - a + 0.5) / Math.max(1, b - a);
        let z = f;
        if (g) { const long = q.d > 0.28 ? clamp((u - 0.62) / 0.3, 0, 1) : clamp((u - 0.25) / 0.6, 0, 1); z = g[0].map((x, j) => x + (g[1][j] - x) * long); }
        T[3][k] = z[0]; T[4][k] = z[1]; T[5][k] = z[2]; T[14][k] = q.v ? 70 : 90;
        if (h) { T[8][k] = h[0]; T[9][k] = h[1]; T[10][k] = h[2]; T[11][k] = h[3]; T[12][k] = h[4]; T[13][k] = h[5]; if (q.p === 'K' || q.p === 'G') T[8][k] = clamp(z[1] * 1.03, 1100, 2700); }
        if (q.p === '_') continue;
        if (q.v) { T[1][k] = q.s === 1 ? 1 : q.s === 2 ? 0.9 : 0.74; T[14][k] = 60 + 40 * (z[0] > 600 ? 1 : 0); }
        else if (q.flap) { T[1][k] = 0.34; T[3][k] = 330; }
        else if (stop || aff) {
          if (u < shut) { T[1][k] = loud ? 0 : 0.16; T[3][k] = 210; T[14][k] = 160; }
          else if (aff) { T[7][k] = h[6] * (loud ? 1 : 1.2); T[1][k] = loud ? 0 : 0.2; }
          else { const m = k - a - Math.round(shut * (b - a)); if (m <= burst) T[7][k] = h[6]; if (loud) T[2][k] = puffed ? 0.5 : 0.16; else T[1][k] = 0.5; }
        }
        else if (h) { const mid = Math.min(1, u * 5, (1 - u) * 5 + 0.25); T[7][k] = h[6] * mid; if (/^(Z|ZH|V|DH)$/.test(q.p)) T[1][k] = 0.36; }
        else if (q.p === 'HH') { T[2][k] = 0.55; T[14][k] = 180; }
        else if (/^(M|N|NG)$/.test(q.p)) { T[1][k] = 0.52; T[6][k] = 1; T[14][k] = 110; }
        else T[1][k] = /^[WY]$/.test(q.p) ? 0.6 : 0.68;
      }
    });
    // The mouth cannot jump: resonances glide, loudness changes faster, and bursts stay sharp
    [3, 4, 5].forEach(k => { T[k] = smooth(smooth(T[k], k === 3 ? 7 : 11), k === 3 ? 5 : 9); });
    T[1] = smooth(smooth(T[1], 3), 3); T[2] = smooth(T[2], 5); T[6] = smooth(smooth(T[6], 7), 7); T[14] = smooth(T[14], 5);
    const out = new Float32Array(n * NP);
    for (let k = 0; k < n; k++) {
      const x = k * FR, wob = 1 + v.shake * (0.05 * Math.sin(TAU * 6.1 * x) + 0.03 * Math.sin(TAU * 9.7 * x + 1)) + (plan.sung ? 0.0015 : 0.006) * (Math.sin(x * 21) + Math.sin(x * 33.7 + 2)), g = plan.gain ? plan.gain[Math.min(k, plan.gain.length - 1)] : 1;
      T[0][k] = clamp(plan.f0[Math.min(k, plan.f0.length - 1)] * wob, 30, 1400);
      const f1 = Math.max(T[3][k] * v.size, plan.sung ? T[0][k] * 1.03 : 0); // singers open the mouth on high notes
      const voiced = T[1][k] * (1 - v.whisper);
      const L = [T[0][k], voiced, T[2][k] + T[1][k] * (v.breath * 0.55 + v.whisper * 0.75), f1, Math.max(T[4][k] * v.size, f1 + 150), T[5][k] * v.size, clamp(T[6][k] + v.nasal * 0.55 * T[1][k], 0, 1), T[7][k], T[8][k], T[9][k], T[10][k], T[11][k], T[12][k], T[13][k], T[14][k], g];
      out.set(L, k * NP);
    }
    return out;
  }

  /* ---------------------------------------------------------------- THE VOICE BOX
     Written as one closed function so the very same code also runs live inside an audio worklet */
  function makeTract(sr, v) {
    const TAU = Math.PI * 2, size = v.size || 1, nyq = sr * 0.46;
    const ND = 9, a = new Float64Array(ND), b = new Float64Array(ND), c = new Float64Array(ND), y1 = new Float64Array(ND), y2 = new Float64Array(ND);
    const HI = [3450, 4350, 5300, 6300, 7400, 8600], HB = [220, 280, 380, 520, 700, 900];
    const set = (i, f, w) => { const r = Math.exp(-Math.PI * w / sr); c[i] = -r * r; b[i] = 2 * r * Math.cos(TAU * Math.min(f, nyq) / sr); a[i] = 1 - b[i] - c[i]; };
    HI.forEach((f, i) => set(i + 3, f * size, HB[i]));
    let count = 9; HI.forEach((f, i) => { if (f * size > nyq) count = Math.min(count, i + 3); });
    // Nose: a resonance and a hole that cancel out until the nose opens
    let na = 1, nb = 0, nc = 0, n1 = 0, n2 = 0, za = 1, zb = 0, zc = 0, z1 = 0, z2 = 0;
    // Two bands of hiss
    const h = [0, 1].map(() => ({ g: 0, b: 0, c: 0, y1: 0, y2: 0 }));
    const band = (o, f, w) => { const r = Math.exp(-Math.PI * w / sr), t = TAU * Math.min(f, nyq) / sr; o.b = 2 * r * Math.cos(t); o.c = -r * r; o.g = (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * t) + r * r); };
    let phase = 0, seed = 22222, tilt = 0, tilt2 = 0, odd = 0, per = 1, amp = 1, dc = 0, lx = 0;
    const oq = 0.72 - 0.3 * v.tense, cut = 700 + 5200 * v.bright * (0.6 + 0.8 * v.tense), k1 = 1 - Math.exp(-TAU * cut / sr);
    const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
    // P and Q are two frames; everything between them is a straight line
    return function run(out, at, len, P, Q, off0, off1) {
      const g = (i, u) => P[off0 + i] + (Q[off1 + i] - P[off0 + i]) * u, STEP = 40;
      for (let s = 0; s < len; s += STEP) {
        const u = s / len, m = Math.min(STEP, len - s), f0 = g(0, u), av = g(1, u), ah = g(2, u), ns = g(6, u), af = g(7, u), share = g(12, u), flat = g(13, u), gain = g(15, u), bw = g(14, u);
        set(0, g(3, u), bw); set(1, g(4, u), 90 + bw * 0.25); set(2, g(5, u), 140 + bw * 0.4);
        { const r = Math.exp(-Math.PI * 100 / sr), t = Math.cos(TAU * 270 * size / sr); nc = -r * r; nb = 2 * r * t; na = 1 - nb - nc; const zf = (270 + 230 * ns) * size, tz = Math.cos(TAU * zf / sr); const qb = 2 * r * tz, qa = 1 - qb - nc; za = 1 / qa; zb = -qb / qa; zc = -nc / qa; }
        if (af > 0.0005) { const w = u < 0.5 ? P : Q, o = u < 0.5 ? off0 : off1; if (w[o + 8] > 0) { band(h[0], w[o + 8], w[o + 9]); band(h[1], w[o + 10], w[o + 11]); } }
        for (let i = 0; i < m; i++) {
          const dt = f0 * per / sr;
          phase += dt;
          if (phase >= 1) { phase -= 1; odd ^= 1; per = 1 + v.rough * 0.16 * (odd ? 1 : -1) * (0.6 + 0.4 * noise()) + 0.006 * noise(); amp = 1 - (odd ? v.rough * 0.45 : 0) + 0.03 * noise(); }
          // Air through the cords: opens slowly, shuts fast. The shut is where the sound comes from.
          let e = 0;
          if (phase < oq) { const t = phase / oq; e = (2 * t - 3 * t * t); }
          { const d = phase - oq; if (d < 0 && d > -dt) { const q = d / dt + 1; e += q * q * 0.5; } else if (d >= 0 && d < dt) { const q = 1 - d / dt; e -= q * q * 0.5; } }
          tilt += (e * amp - tilt) * k1; tilt2 += (tilt - tilt2) * Math.min(1, k1 * 1.9);
          const w = noise();
          let x = tilt2 * av * 0.95 + w * ah * 0.11 * (av > 0.05 ? (phase < oq ? 1.25 : 0.45) : 1);
          // nose
          let y = na * x + nb * n1 + nc * n2; n2 = n1; n1 = y;
          const z = za * y + zb * z1 + zc * z2; z2 = z1; z1 = y; x = z;
          for (let k = count - 1; k >= 0; k--) { y = a[k] * x + b[k] * y1[k] + c[k] * y2[k]; y2[k] = y1[k]; y1[k] = y; x = y; }
          if (af > 0.0005) { const p = h[0], q = h[1]; const r0 = p.g * w + p.b * p.y1 + p.c * p.y2; p.y2 = p.y1; p.y1 = r0; const r1 = q.g * w + q.b * q.y1 + q.c * q.y2; q.y2 = q.y1; q.y1 = r1; x += af * (r0 * 1.5 + r1 * share + w * flat) * (av > 0.1 && phase > oq ? 0.6 : 1); }
          dc = x - lx + 0.995 * dc; lx = x;
          out[at + s + i] = dc * gain;
        }
      }
    };
  }
  function render(plan) {
    const fr = frames(plan), n = fr.length / NP, out = new Float32Array((n - 1) * HOP), run = makeTract(RATE, plan.voice);
    for (let k = 0; k < n - 1; k++) run(out, k * HOP, HOP, fr, fr, k * NP, (k + 1) * NP);
    return level(out);
  }
  // Brings speech to an even loudness without clipping
  function level(x, want) {
    let s = 0, n = 0, pk = 0;
    for (let i = 0; i < x.length; i += 240) { let e = 0; const m = Math.min(x.length, i + 240); for (let k = i; k < m; k++) { e += x[k] * x[k]; pk = Math.max(pk, Math.abs(x[k])); } e /= m - i; if (e > 1e-6) { s += e; n++; } }
    const g = n ? (want || 0.16) / Math.sqrt(s / n) : 1, o = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) { const y = x[i] * g, a = Math.abs(y); o[i] = a < 0.6 ? y : Math.sign(y) * (0.6 + 0.36 * Math.tanh((a - 0.6) / 0.36)); }
    return o;
  }

  /* ---------------------------------------------------------------- FINDING THE PITCH
     Compares the sound with itself a moment later. One value for each 10 ms; 0 means no pitch. */
  function pitch(x, sr, lo = 65, hi = 700) {
    const dec = Math.max(1, Math.floor(sr / 8000)), r = sr / dec, L = Math.floor(x.length / dec), y = new Float32Array(L);
    for (let i = 0; i < L; i++) { let s = 0; for (let k = 0; k < dec; k++) s += x[i * dec + k]; y[i] = s / dec; }
    const hop = r / 100, W = Math.round(r * 0.032), a = Math.floor(r / hi), b = Math.ceil(r / lo), n = Math.floor(x.length / sr * 100) + 1, out = new Float32Array(n);
    let top = 0; for (let i = 0; i < L; i++) top = Math.max(top, Math.abs(y[i]));
    const cor = new Float32Array(b + 2);
    let last = 0;
    for (let f = 0; f < n; f++) {
      const s = Math.round(f * hop - W / 2);
      if (s < 0 || s + W + b + 1 >= L) continue;
      let e0 = 0; for (let i = 0; i < W; i++) e0 += y[s + i] * y[s + i];
      if (e0 / W < (top * 0.02) ** 2) { last = 0; continue; }
      let best = 0, e1 = 0; for (let i = 0; i < W; i++) e1 += y[s + a - 1 + i] ** 2;
      for (let t = a - 1; t <= b + 1; t++) { let q = 0; for (let i = 0; i < W; i++) q += y[s + i] * y[s + t + i]; cor[t] = q / Math.sqrt(e0 * e1 + 1e-12); e1 += y[s + t + W] ** 2 - y[s + t] ** 2; if (cor[t] > best) best = cor[t]; }
      if (best < 0.55) { last = 0; continue; }
      // The shortest strong repeat, leaning toward where the pitch was just now
      let pick = 0, score = -1;
      for (let t = a; t <= b; t++) if (cor[t] > cor[t - 1] && cor[t] >= cor[t + 1] && cor[t] > best * 0.82) { const sc = cor[t] - 0.12 * Math.log2(t / a) * 0.35 - (last ? 0.18 * Math.abs(Math.log2(t / last)) : 0); if (sc > score) { score = sc; pick = t; } }
      if (!pick) continue;
      const p = cor[pick - 1], q = cor[pick], w = cor[pick + 1], d = (p - w) / (2 * (p - 2 * q + w) || 1);
      last = pick; out[f] = r / (pick + clamp(d, -0.5, 0.5));
    }
    // Lonely values are mistakes
    const m = out.slice();
    for (let i = 1; i < n - 1; i++) { const t = [m[i - 1], m[i], m[i + 1]].sort((p, q) => p - q); out[i] = (m[i] > 0) === (t[1] > 0) ? t[1] : m[i - 1] && m[i + 1] ? t[1] : m[i - 1] || m[i + 1] ? m[i] : 0; }
    return out;
  }
  const f0At = (f0, t) => f0[clamp(Math.round(t * 100), 0, f0.length - 1)];

  /* Changes pitch, throat size and timing apart from each other. The sound is cut into single vibrations,
     which are laid down again closer together or further apart.
     map: [[time in, time out], …]   hz(time out, time in, old pitch)   size: throat size, 1 = as it is */
  function repitch(x, sr, f0, o) {
    const map = o.map || [[0, 0], [x.length / sr, x.length / sr]], end = map[map.length - 1][1], out = new Float32Array(Math.ceil(end * sr) + 1), sum = new Float32Array(out.length), size = o.size || 1;
    // Marks on the strongest point of every vibration
    const marks = []; let i = 0;
    while (i < x.length) {
      const f = f0At(f0, i / sr);
      if (!f) { marks.push({ i, T: sr * 0.005, v: false }); i += Math.round(sr * 0.005); continue; }
      const T = sr / f, l = marks[marks.length - 1], c = l && l.v ? l.i + T : i + T / 2, w = l && l.v ? T * 0.22 : T * 0.5;
      let best = -Infinity, at = Math.round(c);
      for (let k = Math.max(0, Math.round(c - w)); k <= Math.min(x.length - 1, c + w); k++) { const q = -x[k] - Math.abs(k - c) / T * 0.05; if (q > best) { best = q; at = k; } }
      if (l && at <= l.i) at = l.i + Math.max(1, Math.round(T));
      marks.push({ i: at, T, v: true }); i = at + Math.max(1, Math.round(T * 0.6));
    }
    if (!marks.length) return out;
    let s = 0, m = 0, t = 0;
    while (t < end) {
      while (s < map.length - 2 && t >= map[s + 1][1]) s++;
      const A = map[s], B = map[s + 1], tin = A[0] + (B[1] > A[1] ? (t - A[1]) / (B[1] - A[1]) : 0) * (B[0] - A[0]), want = tin * sr;
      while (m < marks.length - 1 && Math.abs(marks[m + 1].i - want) <= Math.abs(marks[m].i - want)) m++;
      while (m > 0 && Math.abs(marks[m - 1].i - want) < Math.abs(marks[m].i - want)) m--;
      const k = marks[m], f = k.v ? clamp(o.hz ? o.hz(t, tin, sr / k.T) : sr / k.T, 30, 1600) : 0, step = f ? sr / f : k.T, half = k.v ? Math.min(k.T, sr * 0.016) : k.T, c = t * sr;
      const reach = half / size, a = Math.max(0, Math.ceil(c - reach)), b = Math.min(out.length - 1, Math.floor(c + reach));
      // Hiss that is stretched a lot is read back and forth, so it does not buzz
      const flip = !k.v && m > 0 && Math.floor(t * 377) % 2 ? -1 : 1, shift = k.v ? 0 : (Math.sin(t * 9177) * 0.5) * k.T;
      for (let q = a; q <= b; q++) {
        const d = (q - c) * size, p = k.i + shift + d * flip, j = Math.floor(p);
        if (j < 0 || j + 1 >= x.length) continue;
        const w = 0.5 + 0.5 * Math.cos(Math.PI * d / half);
        out[q] += (x[j] + (x[j + 1] - x[j]) * (p - j)) * w; sum[q] += w;
      }
      t += Math.max(8, step) / sr;
    }
    for (let q = 0; q < out.length; q++) if (sum[q] > 1) out[q] /= sum[q]; // louder overlaps are evened out; gaps in low voices stay gaps
    return out;
  }

  /* ---------------------------------------------------------------- LINING A RECORDING UP WITH ITS WORDS
     The engine says the same words, then the two sounds are matched moment by moment */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let l = 2; l <= n; l <<= 1) { const w = -TAU / l, cr = Math.cos(w), ci = Math.sin(w), h = l >> 1; for (let i = 0; i < n; i += l) { let r = 1, m = 0; for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * r - im[b] * m, y = re[b] * m + im[b] * r; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; const t = r * cr - m * ci; m = r * ci + m * cr; r = t; } } }
  }
  function shape(x, sr) {
    const N = 512, NB = 22, n = Math.max(1, Math.floor(x.length / sr * 100)), out = [], mel = (f) => 1127 * Math.log(1 + f / 700), top = mel(Math.min(7500, sr / 2)), edges = Array.from({ length: NB + 2 }, (_, i) => 700 * (Math.exp((mel(120) + (top - mel(120)) * i / (NB + 1)) / 1127) - 1) / sr * N);
    const loud = new Float32Array(n);
    for (let f = 0; f < n; f++) {
      const re = new Float32Array(N), im = new Float32Array(N), s = Math.round(f / 100 * sr - N / 2);
      for (let i = 0; i < N; i++) { const q = s + i; re[i] = (q > 0 && q < x.length ? x[q] - 0.95 * x[q - 1] : 0) * (0.5 - 0.5 * Math.cos(TAU * i / N)); }
      fft(re, im);
      const v = new Float32Array(NB);
      for (let b = 0; b < NB; b++) { let e = 0; const l = edges[b], c = edges[b + 1], r = edges[b + 2]; for (let k = Math.max(1, Math.ceil(l)); k < r; k++) e += (re[k] * re[k] + im[k] * im[k]) * (k < c ? (k - l) / (c - l) : (r - k) / (r - c)); v[b] = Math.log(e + 1e-5); loud[f] += e; }
      out.push(v);
    }
    // Compare against each sound's own average, so different voices can be matched
    const mean = new Float32Array(NB), peak = Math.max(...loud);
    let c = 0; out.forEach((v, f) => { if (loud[f] > peak * 0.001) { c++; for (let b = 0; b < NB; b++) mean[b] += v[b]; } });
    out.forEach((v, f) => { for (let b = 0; b < NB; b++) v[b] = (v[b] - mean[b] / (c || 1)) * 0.35; v.loud = Math.log10(loud[f] / (peak || 1) + 1e-4) * 1.6; });
    return out;
  }
  function align(x, sr, plan) {
    const A = shape(render(plan), RATE), B = shape(x, sr), n = A.length, m = B.length;
    const D = new Float32Array(n * m).fill(Infinity), dir = new Uint8Array(n * m), cost = (i, j) => { const p = A[i], q = B[j]; let s = 0; for (let b = 0; b < p.length; b++) s += (p[b] - q[b]) ** 2; return Math.sqrt(s) + Math.abs(p.loud - q.loud); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const c = cost(i, j), k = i * m + j;
      if (!i && !j) { D[k] = c; continue; }
      const d = i && j ? D[k - m - 1] : Infinity, u = i ? D[k - m] + 0.35 : Infinity, l = j ? D[k - 1] + 0.35 : Infinity;
      if (d <= u && d <= l) { D[k] = d + c; } else if (u <= l) { D[k] = u + c; dir[k] = 1; } else { D[k] = l + c; dir[k] = 2; }
    }
    const at = new Float32Array(n), hit = new Uint16Array(n);
    let i = n - 1, j = m - 1;
    for (;;) { at[i] += j; hit[i]++; if (!i && !j) break; const q = dir[i * m + j]; if (q === 0) { i--; j--; } else if (q === 1) i--; else j--; }
    const T = Array.from(at, (v, k) => v / hit[k] / 100), end = x.length / sr;
    const put = (t) => { const f = clamp(t * 100, 0, n - 1), a = Math.floor(f), b = Math.min(n - 1, a + 1); return T[a] + (T[b] - T[a]) * (f - a); };
    let last = 0;
    const ph = plan.phones.map((q, k) => { const t = k ? Math.max(last, put(q.t)) : 0; last = t; return Object.assign({}, q, { t }); });
    ph.forEach((q, k) => { q.d = (k < ph.length - 1 ? ph[k + 1].t : Math.max(end, q.t)) - q.t; });
    return ph;
  }
  // Moves a spoken sound onto a song: every speech sound is stretched to its place, then given its note
  function toSong(x, sr, phones, song, size) {
    const map = [[0, 0]];
    song.phones.forEach((q, i) => { const s = phones[i]; if (!s || !i) return; const l = map[map.length - 1]; if (q.t > l[1] + 1e-4) map.push([Math.max(l[0], s.t), q.t]); });
    const li = Math.min(song.phones.length, phones.length) - 1; map.push([Math.max(map[map.length - 1][0], phones[li].t + phones[li].d), song.len]);
    return level(repitch(x, sr, pitch(x, sr), { map, size, hz: (t) => song.f0[clamp(Math.round(t / FR), 0, song.f0.length - 1)] }));
  }
  // Silence between words becomes its own entry in a plan, so spoken and sung lists must be paired by sound
  function pair(spoken, song) { const a = spoken.filter(q => q.p !== '_'), out = []; let i = 0; song.phones.forEach(q => { if (q.p === '_') { const n = a[Math.min(i, a.length - 1)], l = a[i - 1]; const t = l ? l.t + l.d : 0; out.push({ p: '_', t: Math.min(t, n.t), d: Math.max(0, n.t - t) }); } else { out.push(a[Math.min(i, a.length - 1)]); i++; } }); return out; }

  /* ---------------------------------------------------------------- EFFECTS */
  const SCALES = { Major: [0, 2, 4, 5, 7, 9, 11], Minor: [0, 2, 3, 5, 7, 8, 10], Pentatonic: [0, 2, 4, 7, 9], Blues: [0, 3, 5, 6, 7, 10], 'Every note': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
  const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function snap(n, key, scale) { let best = n, d = 99; const s = SCALES[scale] || SCALES.Major; for (let o = -1; o <= 1; o++) for (const q of s) { const k = Math.floor((n - key) / 12) * 12 + key + q + o * 12, e = Math.abs(k - n); if (e < d) { d = e; best = k; } } return best; }
  const climb = (n, key, scale, steps) => { const s = SCALES[scale] && scale !== 'Every note' ? SCALES[scale] : SCALES.Major, b = snap(n, key, scale === 'Every note' ? 'Major' : scale), o = Math.floor((b - key) / 12), i = s.indexOf(((b - key) % 12 + 12) % 12), q = Math.max(0, i) + steps; return key + (o + Math.floor(q / s.length)) * 12 + s[((q % s.length) + s.length) % s.length]; };
  const FX0 = { tune: 0, speed: 100, key: 0, scale: 'Major', pitch: 0, size: 0, harmony: 'None', robot: 0, drive: 0, crush: 0, radio: 0, muffle: 0, double: 0, wobble: 0, echo: 0, echoTime: 28, room: 0, roomSize: 50, chop: 0, reverse: false };
  const HARMONY = { None: [], Third: [2], Fifth: [4], 'Octave down': [-12.5], Trio: [2, 4], Choir: [2, 4, -12.5, 7] };
  function biquad(x, sr, type, f, Q) {
    const w = TAU * Math.min(f, sr * 0.45) / sr, s = Math.sin(w) / (2 * Q), c = Math.cos(w), a0 = 1 + s, b1 = type === 'low' ? 1 - c : type === 'high' ? -(1 + c) : 0, b0 = type === 'low' ? (1 - c) / 2 : type === 'high' ? (1 + c) / 2 : s, b2 = type === 'band' ? -s : b0, o = new Float32Array(x.length);
    let p = 0, q = 0, r = 0, t = 0;
    for (let i = 0; i < x.length; i++) { const y = (b0 * x[i] + b1 * p + b2 * q + 2 * c * r - (1 - s) * t) / a0; q = p; p = x[i]; t = r; r = y; o[i] = y; }
    return o;
  }
  const mixIn = (a, b, g) => { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) a[i] += b[i] * g; return a; };
  function vocode(x, sr, f0, key) {
    // The words shape a chord: 20 bands of voice loudness are put onto a buzz
    const n = x.length, car = new Float32Array(n), ph = [0, 0, 0], notes = [48 + key, 55 + key, 60 + key].map(hzOf);
    let sd = 1; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 1073741823 - 1; };
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 3; k++) { ph[k] += notes[k] / sr; if (ph[k] > 1) ph[k] -= 1; s += ph[k] * 2 - 1; } car[i] = s / 3 + rnd() * 0.3; }
    const out = new Float32Array(n);
    for (let b = 0; b < 20; b++) {
      const f = 130 * Math.pow(62, b / 19), Q = 5.2, a = biquad(biquad(x, sr, 'band', f, Q), sr, 'band', f, Q), c = biquad(biquad(car, sr, 'band', f, Q), sr, 'band', f, Q), lift = 1 + 2.4 * b / 19;
      let e = 0; const up = 1 - Math.exp(-1 / (0.004 * sr)), dn = 1 - Math.exp(-1 / (0.022 * sr));
      for (let i = 0; i < n; i++) { const q = Math.abs(a[i]); e += (q - e) * (q > e ? up : dn); out[i] += c[i] * e * lift; }
    }
    return level(out);
  }
  function room(x, sr, mix, size) {
    // Many short echoes that feed themselves (Schroeder and Moorer)
    const n = x.length, wet = new Float32Array(n), k = sr / 44100, fb = 0.7 + 0.27 * size, damp = 0.32;
    [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].forEach(d => { const L = Math.max(1, Math.round(d * k)), buf = new Float32Array(L); let p = 0, s = 0; for (let i = 0; i < n; i++) { const y = buf[p]; s = y * (1 - damp) + s * damp; buf[p] = x[i] * 0.05 + s * fb; wet[i] += y; if (++p >= L) p = 0; } });
    [556, 441, 341, 225].forEach(d => { const L = Math.max(1, Math.round(d * k)), buf = new Float32Array(L); let p = 0; for (let i = 0; i < n; i++) { const b = buf[p], y = b - wet[i]; buf[p] = wet[i] + b * 0.5; wet[i] = y; if (++p >= L) p = 0; } });
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = x[i] * (1 - mix * 0.45) + wet[i] * mix * 1.05;
    return o;
  }
  function effects(x, sr, fx, sung) {
    const p = Object.assign({}, FX0, fx), T = x.length / sr;
    let y = x;
    const bend = p.pitch || p.size || p.tune || p.harmony !== 'None' || p.double;
    if (bend) {
      const f0 = pitch(x, sr), vs = Array.from(f0).filter(Boolean).sort((a, b) => a - b), mid = vs.length ? noteOf(vs[vs.length >> 1]) : 57, size = Math.pow(2, -p.size / 100 * 0.6), amt = p.tune / 100;
      // The tuned line: speech is stretched up and down first, so it lands on more than one note
      const line = new Float32Array(f0.length); let held = 0, cur = 0, quiet = 9;
      const slow = Math.pow(1 - p.speed / 100, 1.5) * 24 + 0.35;
      for (let i = 0; i < f0.length; i++) {
        if (!f0[i]) { quiet++; line[i] = 0; continue; }
        const n = noteOf(f0[i]) + p.pitch;
        if (!amt) { line[i] = n; quiet = 0; continue; }
        const wide = sung ? n : mid + p.pitch + (n - mid - p.pitch) * (1 + 0.7 * amt), to = snap(wide, p.key, p.scale);
        if (quiet > 4 || !held || Math.abs(wide - held) > 0.8) held = to; // stays on a note until the voice really leaves it
        if (quiet > 4) cur = held; else cur += (held - cur) * Math.min(1, 1 / slow);
        line[i] = n + (cur - n) * amt; quiet = 0;
      }
      const at = (t, f) => { const n = line[clamp(Math.round(t * 100), 0, line.length - 1)]; return n || noteOf(f) + p.pitch; };
      const main = p.pitch || p.size || p.tune ? repitch(x, sr, f0, { size, hz: (t, ti, f) => hzOf(at(ti, f)) }) : x.slice();
      const parts = HARMONY[p.harmony] || [];
      parts.forEach((st, i) => { const late = Math.round((0.008 + 0.009 * i) * sr), h = repitch(x, sr, f0, { size: size * (st < -9 ? 0.94 : 1.03), hz: (t, ti, f) => { const n = at(ti, f); return hzOf((st === -12.5 ? n - 12 : climb(n, p.key, p.scale, st)) + 0.09 * Math.sin(t * (4 + i) + i)); } }); for (let k = late; k < main.length; k++) main[k] += h[k - late] * 0.52; });
      if (p.double) { const g = p.double / 100 * 0.6; [[0.014, 0.13], [0.023, -0.12]].forEach(([d, c]) => { const l = Math.round(d * sr), h = repitch(x, sr, f0, { size: size * (1 + c * 0.1), hz: (t, ti, f) => hzOf(at(ti, f) + c + 0.05 * Math.sin(t * 3 + c * 40)) }); for (let k = l; k < main.length; k++) main[k] += h[k - l] * g; }); }
      y = level(main);
    } else y = x.slice();
    if (p.reverse) y.reverse();
    if (p.robot) { const r = vocode(y, sr, null, p.key), g = p.robot / 100; for (let i = 0; i < y.length; i++) y[i] = y[i] * (1 - g) + r[i] * g; }
    if (p.chop) { const every = 0.125, on = 1 - p.chop / 100 * 0.75; for (let i = 0; i < y.length; i++) { const u = (i / sr / every) % 1; y[i] *= clamp(Math.min(u / 0.03, (on - u) / 0.03), 0, 1); } }
    if (p.wobble) { const L = Math.ceil(sr * 0.02), z = y.slice(), d = p.wobble / 100; for (let i = 0; i < y.length; i++) { const q = i - L * 0.45 * (1 + Math.sin(TAU * 5.5 * i / sr) * d), j = Math.floor(q); y[i] = j >= 0 ? (z[j] + (z[Math.min(j + 1, z.length - 1)] - z[j]) * (q - j)) * (1 - 0.35 * d * (1 + Math.sin(TAU * 7.3 * i / sr))) : 0; } }
    if (p.drive) { const g = 1 + p.drive / 100 * 22, n = 0.55 - 0.27 * p.drive / 100; for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * g) * n; }
    if (p.crush) { const c = p.crush / 100, hold = 1 + Math.round(c * 9), q = Math.pow(2, 11 - 8 * c); let l = 0; for (let i = 0; i < y.length; i++) { if (i % hold === 0) l = Math.round(y[i] * q) / q; y[i] = l; } }
    if (p.radio) { const g = p.radio / 100, z = biquad(biquad(biquad(biquad(y, sr, 'high', 420, 0.8), sr, 'high', 300, 0.7), sr, 'low', 2900, 0.8), sr, 'band', 1500, 0.35); for (let i = 0; i < y.length; i++) y[i] = y[i] * (1 - g) + Math.tanh(z[i] * 4) * 0.42 * g; }
    if (p.muffle) { const f = 9000 * Math.pow(0.035, p.muffle / 100); y = biquad(biquad(y, sr, 'low', f, 0.8), sr, 'low', f, 0.7); y = level(y); }
    const tail = Math.max(p.echo ? p.echoTime / 100 * 5 * p.echo / 100 + 0.2 : 0, p.room ? 0.5 + 2.4 * p.roomSize / 100 : 0);
    if (tail) { const z = new Float32Array(y.length + Math.ceil(tail * sr)); z.set(y); y = z; }
    if (p.echo) { const L = Math.max(1, Math.round(p.echoTime / 100 * sr)), g = p.echo / 100 * 0.62; let lp = 0; const w = new Float32Array(y.length); for (let i = L; i < y.length; i++) { lp += (y[i - L] + w[i - L] - lp) * 0.6; w[i] = lp * g; } for (let i = 0; i < y.length; i++) y[i] += w[i]; }
    if (p.room) y = room(y, sr, p.room / 100, p.roomSize / 100);
    // A soft ceiling, and no click at the end
    const fade = Math.min(y.length, Math.round(sr * 0.02));
    for (let i = 0; i < y.length; i++) { const a = Math.abs(y[i]); if (a > 0.7) y[i] = Math.sign(y[i]) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); if (i > y.length - fade) y[i] *= (y.length - i) / fade; if (i < fade / 4) y[i] *= i / (fade / 4); }
    return { audio: y, speech: T };
  }

  /* ---------------------------------------------------------------- MIDI FILES */
  function readMidi(buf) {
    const d = new DataView(buf), str = (p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3));
    if (buf.byteLength < 14 || str(0) !== 'MThd') throw new Error('not a MIDI file');
    const div = d.getUint16(12); if (div & 0x8000) throw new Error('film-time MIDI files are not supported');
    const tempo = [[0, 500000]], tracks = []; let p = 8 + d.getUint32(4);
    while (p + 8 <= buf.byteLength) {
      const id = str(p), len = d.getUint32(p + 4), end = Math.min(buf.byteLength, p + 8 + len); p += 8;
      if (id !== 'MTrk') { p = end; continue; }
      let t = 0, st = 0; const on = {}, notes = [], lyric = []; let name = '';
      const vl = () => { let v = 0, b; do { b = d.getUint8(p++); v = v * 128 + (b & 127); } while (b & 128 && p < end); return v; };
      while (p < end) {
        t += vl(); let b = d.getUint8(p);
        if (b & 128) { p++; if (b < 0xf0) st = b; } else b = st;
        const k = b & 0xf0, ch = b & 15;
        if (b === 0xff) { const type = d.getUint8(p++), n = vl(), txt = () => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p + i)); return s; }; if (type === 0x51 && n === 3) tempo.push([t, d.getUint8(p) << 16 | d.getUint8(p + 1) << 8 | d.getUint8(p + 2)]); if (type === 3) name = txt(); if (type === 5) lyric.push(txt()); p += n; if (type === 0x2f) break; }
        else if (b === 0xf0 || b === 0xf7) p += vl();
        else if (k === 0x90 || k === 0x80) { const n = d.getUint8(p), v = d.getUint8(p + 1), key = ch * 128 + n; p += 2; if (on[key]) { notes.push({ a: on[key].t, b: t, n, v: on[key].v, ch }); delete on[key]; } if (k === 0x90 && v) on[key] = { t, v: v / 127 }; }
        else p += k === 0xc0 || k === 0xd0 ? 1 : 2;
      }
      p = end;
      if (notes.length || lyric.length) tracks.push({ name, notes, lyric });
    }
    tempo.sort((a, b) => a[0] - b[0]);
    const sec = (tick) => { let s = 0; for (let i = 0; i < tempo.length; i++) { const [a, q] = tempo[i], b = i + 1 < tempo.length ? Math.min(tick, tempo[i + 1][0]) : tick; if (b > a) s += (b - a) / div * q / 1e6; } return s; };
    const first = tempo.length > 1 ? tempo[1][1] : 500000;
    return { bpm: Math.round(6e7 / first), lyric: tracks.flatMap(t => t.lyric).join(''), tracks: tracks.filter(t => t.notes.some(n => n.ch !== 9)).map(t => ({ name: t.name, notes: t.notes.filter(n => n.ch !== 9).map(n => ({ t: sec(n.a), d: Math.max(0.03, sec(n.b) - sec(n.a)), n: n.n, v: n.v })).sort((a, b) => a.t - b.t) })) };
  }
  // The top line of a part, one note at a time, moved to where a voice can sing it
  function melody(notes) {
    const out = [];
    notes.slice().sort((a, b) => a.t - b.t || b.n - a.n).forEach(q => { const l = out[out.length - 1]; if (l && q.t < l.t + 0.03) return; if (l && l.t + l.d > q.t) { if (q.n < l.n - 2 && l.t + l.d > q.t + q.d * 0.8) return; l.d = Math.max(0.04, q.t - l.t); } out.push(Object.assign({}, q)); });
    if (!out.length) return out;
    const m = out.map(q => q.n).sort((a, b) => a - b)[out.length >> 1], sh = Math.round((60 - m) / 12) * 12, t0 = out[0].t;
    out.forEach(q => { q.n += sh; q.t -= t0; });
    return out;
  }
  function writeMidi(notes, bpm, text) {
    const div = 480, tk = (s) => Math.round(s * bpm / 60 * div), ev = [], vl = (n) => { const b = [n & 127]; while (n >>= 7) b.unshift((n & 127) | 128); return b; };
    notes.forEach(q => { ev.push([tk(q.t), 1, 0x90, q.n, Math.round(clamp(q.v === undefined ? 0.8 : q.v, 0.01, 1) * 127)], [tk(q.t + q.d), 0, 0x80, q.n, 0]); });
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const us = Math.round(6e7 / bpm), B = [0, 0xff, 0x51, 3, us >> 16 & 255, us >> 8 & 255, us & 255];
    if (text) { const s = [...text].map(c => c.charCodeAt(0) & 255); B.push(0, 0xff, 1, ...vl(s.length), ...s); }
    let l = 0; ev.forEach(([t, , ...m]) => { B.push(...vl(t - l), ...m); l = t; }); B.push(0, 0xff, 0x2f, 0);
    const n = B.length;
    return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, div >> 8, div & 255, 77, 84, 114, 107, n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255, ...B]);
  }
  function wav(x, sr) {
    const d = new DataView(new ArrayBuffer(44 + x.length * 2)), s = (p, t) => [...t].forEach((c, i) => d.setUint8(p + i, c.charCodeAt(0)));
    s(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) d.setInt16(44 + i * 2, clamp(x[i], -1, 1) * 32767, true);
    return d.buffer;
  }

  /* ---------------------------------------------------------------- SOUNDS TO MOUTH SHAPES
     [jaw, round..wide, lips together, tongue, lower lip on the teeth (f, v)] and how firmly each is held. Neighbours blend, but lips
     always close for m, b and p, and rounding starts early, as it does in real mouths. */
  const MOUTH = {
    AA: [76, 0, 0, 0], AE: [66, 38, 0, 6], AH: [46, 4, 0, 0], AO: [58, -52, 0, 0], AW: [68, -10, 0, 0], AY: [66, 22, 0, 0], EH: [46, 38, 0, 8], ER: [28, -42, 0, 30], EY: [40, 56, 0, 14], IH: [28, 46, 0, 18], IY: [18, 84, 0, 26], OW: [50, -76, 0, 0], OY: [54, -58, 0, 0], UH: [28, -50, 0, 0], UW: [18, -100, 0, 0],
    M: [0, 0, 100, 0], B: [0, 0, 100, 0], P: [0, 0, 100, 0], F: [10, 14, 62, 0], V: [10, 14, 62, 0], TH: [16, 10, 0, 95], DH: [16, 10, 0, 95], L: [28, 12, 0, 80], T: [12, 24, 0, 62], D: [14, 22, 0, 62], N: [14, 20, 0, 64], S: [6, 52, 0, 28], Z: [6, 52, 0, 28], SH: [12, -58, 0, 24], ZH: [12, -58, 0, 24], CH: [12, -54, 0, 34], JH: [12, -50, 0, 34], K: [22, 8, 0, 8], G: [22, 8, 0, 8], NG: [22, 10, 0, 8], R: [18, -52, 0, 34], W: [10, -96, 0, 0], Y: [14, 66, 0, 24], HH: [34, 4, 0, 0], _: [0, 0, 0, 0]
  };
  const END = { AW: [24, -88, 0, 0], AY: [24, 66, 0, 18], EY: [22, 76, 0, 22], OY: [22, 66, 0, 18], OW: [20, -98, 0, 0] };
  const HOLD = { M: 9, B: 9, P: 9, F: 6, V: 5, W: 4, SH: 3, CH: 3, JH: 3, S: 3, Z: 3, TH: 4, DH: 3, HH: 0.15, K: 0.5, G: 0.5, NG: 0.5, T: 0.9, D: 0.9, N: 0.9, _: 1.4 };
  function mouth(phones, fps, len) {
    const n = Math.ceil(len * fps) + 1, out = Array.from({ length: n }, () => [0, 0, 0, 0, 0]), L = [];
    phones.forEach((q, i) => {
      const s = MOUTH[q.p], w = q.v ? 2 : HOLD[q.p] || 1, k = q.v ? (q.s === 0 ? 0.68 : q.s === 1 && !q.weak ? 1.08 : 0.9) : 1;
      if (q.p === '_' && q.d < 0.05 && i && i < phones.length - 1) return;
      const add = (t, d, m) => L.push({ t, d: Math.max(0.016, d), m: [m[0] * k, m[1], m[2], m[3], q.p === 'F' || q.p === 'V' ? 100 : 0], w, p: q.p });
      if (END[q.p]) { add(q.t + q.d * 0.27, q.d * 0.27, s); add(q.t + q.d * 0.82, q.d * 0.2, END[q.p]); }
      else if (q.d > 0.2) { const e = q.d / 2 - 0.05; add(q.t + 0.05, 0.05, s); add(q.t + q.d / 2, e, s); add(q.t + q.d - 0.05, 0.05, s); } else add(q.t + q.d / 2, q.d / 2, s);
    });
    for (let f = 0; f < n; f++) for (let c = 0; c < 5; c++) {
      let a = 0, b = 0; const lead = c === 1 ? 0.045 : 0.015, wide = c === 1 ? 0.055 : c === 0 ? 0.034 : 0.022;
      for (const q of L) { const z = Math.max(0, Math.abs(f / fps + lead - q.t) - q.d * 0.55) / wide; if (z > 5) continue; const w = q.w * (c === 2 && !q.m[2] ? 0.8 : 1) * Math.exp(-z * z); a += q.m[c] * w; b += w; }
      out[f][c] = b > 1e-5 ? a / b : 0;
    }
    // At film speed a short "b" can fall between two frames; its closest frame shuts the lips anyway
    L.forEach(q => { if (q.m[2] < 60) return; const f = clamp(Math.round(q.t * fps - 0.35), 0, n - 1), o = out[f]; o[2] = Math.max(o[2], q.m[2]); o[0] = Math.min(o[0], q.m[2] > 90 ? 2 : 12); });
    return out;
  }

  /* ---------------------------------------------------------------- NAMES THE AI VOICES USE FOR SOUNDS */
  const IPA = { AA: 'ɑ', AE: 'æ', AH: 'ʌ', AX: 'ə', AO: 'ɔ', AW: 'W', AY: 'I', EH: 'ɛ', ER: 'ɜɹ', EX: 'əɹ', EY: 'A', IH: 'ɪ', IY: 'i', OW: 'O', OY: 'Y', UH: 'ʊ', UW: 'u', B: 'b', CH: 'ʧ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'ʤ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'ɹ', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
  const IPA2 = Object.assign({}, IPA, { AA: 'ɑː', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', ER: 'ɜː', EX: 'ɚ', EY: 'eɪ', IY: 'iː', OW: 'oʊ', OY: 'ɔɪ', UW: 'uː', CH: 'tʃ', JH: 'dʒ' });
  /* -> { chars, of }: `of` says which speech sound each character belongs to */
  function ipa(plan, long) {
    const S = long ? IPA2 : IPA, chars = [], of = []; let w = -1;
    const put = (s, i) => { for (const c of s) { chars.push(c); of.push(i); } };
    plan.phones.forEach((q, i) => {
      if (q.p === '_') { if (i && q.end) put(q.end === '' ? '.' : q.end, i); return; }
      if (q.w !== w && w >= 0) put(' ', -1);
      w = q.w;
      if (q.v && q.s === 1 && !q.weak) put('ˈ', i); else if (q.v && q.s === 2) put('ˌ', i);
      put(q.flap ? 'ɾ' : S[q.p === 'AH' && q.s === 0 ? 'AX' : q.p === 'ER' && q.s === 0 ? 'EX' : q.p] === 'iː' && q.s === 0 ? 'i' : S[q.p === 'AH' && q.s === 0 ? 'AX' : q.p === 'ER' && q.s === 0 ? 'EX' : q.p], i);
    });
    return { chars, of };
  }

  root.VoxCore = { RATE, HOP, FR, NP, BASE, FX0, SCALES, NOTES, HARMONY, MOOD, words, syllables, planSpeech, planSong, frames, makeTract, render, level, pitch, repitch, align, toSong, pair, effects, readMidi, writeMidi, melody, wav, mouth, ipa, hzOf, noteOf, snap, setDictionary: (d) => { dict = d; }, hasDictionary: () => !!dict };
})(typeof self !== 'undefined' ? self : globalThis);
