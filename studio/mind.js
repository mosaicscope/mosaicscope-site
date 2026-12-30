/* The studio's own small model for working out what you mean. It was written here, runs entirely on this computer
   and downloads nothing. It compares your words, and pieces of words, with examples of how people ask for each
   thing. When you say yes to a guess it remembers your wording, so it gets better at you. */
window.StudioMind = function () {
  // what each thing is: a short plain name, then ways people say it
  const KNOW = {
    'Surprise scene': ['surprise me', 'you pick', 'whatever you want', 'i dont mind do something', 'show me something cool', 'im bored make something', 'gimme something dope', 'give me something sick'],
    'Add a car': ['add a car', 'i want a vehicle in there', 'stick a ride in the picture', 'chuck in a motor', 'can i get some wheels'],
    'Drive': ['drive it', 'make the car go', 'take it for a spin', 'let it rip', 'get moving in the car'],
    'Crash': ['crash it', 'smash the car up', 'wreck it', 'total the thing', 'ram it into something'],
    'Time of day': ['make it night', 'turn the lights down outside', 'i want it dark out', 'evening vibes', 'make the sun go down'],
    'Fix my photo': ['spruce up my photo', 'touch up this picture', 'fix my photo', 'make my picture look better', 'this pic looks bad sort it', 'clean up the image', 'do your magic on the photo', 'it looks rubbish help'],
    'Look at my photo': ['what is wrong with my photo', 'how does my picture look', 'is this shot any good', 'rate my pic'],
    'Fix my film': ['fix my film', 'make my video better', 'the edit is bad sort it out', 'do your thing on the video', 'make it pop more'],
    'Review my film': ['what do you think of my video', 'is my edit any good', 'rate my film', 'give me feedback on the cut'],
    'Post it': ['post it', 'put it online', 'send it to the gram', 'get this out there', 'share it with people', 'chuck it on tiktok'],
    'Save the video': ['save the video', 'give me the file', 'export it', 'i want to keep the movie', 'finish it off and download'],
    'Tighten': ['tighten it up', 'it drags too much', 'too slow speed up the pacing', 'cut the fat', 'its boring make it quicker', 'its dragging', 'it drags way too much'],
    'Let it breathe': ['let the shots breathe', 'too fast slow it down a bit', 'i cant see anything it flies past', 'hold on each one longer'],
    'Drop the weakest': ['cut the worst shot', 'get rid of the dud one', 'one of them is rubbish bin it'],
    'Strong opening': ['start with the best bit', 'the beginning is weak', 'grab people straight away', 'lead with the good stuff', 'the start is weak', 'boring intro'],
    'Slow-motion replay': ['add a replay', 'show that again slowly', 'run it back', 'do that bit again in slow motion'],
    'Speed ramp': ['add a speed ramp', 'slow down on the action then speed up', 'do that fast slow fast thing'],
    'Freeze frame': ['freeze the ending', 'stop on the last frame', 'pause it at the end like a photo'],
    'Seamless loop': ['make it loop', 'so it goes round forever', 'end where it starts'],
    'Cinema bars': ['make it look like a movie', 'add black bars', 'widescreen film look'],
    'Film grain': ['make it look old', 'gritty film texture', 'add grain'],
    'Countdown': ['add a countdown', 'count people in at the start', 'three two one'],
    'End card': ['ask people to follow', 'tell them to subscribe at the end', 'put a call to action', 'ask them to sub at the end'],
    'Mute clips': ['mute the clips', 'no talking just music', 'turn off the camera sound'],
    'Longer or shorter film': ['make it shorter', 'trim the whole thing down', 'i need it longer', 'way too long'],
    'Three-act story': ['plan a story', 'i need an idea for a video', 'help me think of a plot'],
    'Captions': ['write me a caption', 'what should i say under the post', 'words for the description'],
    'Hashtags': ['give me hashtags', 'tags so people find it'],
    'Title ideas': ['give me titles', 'what should i call it', 'name ideas for my video'],
    'Shot list': ['what should i film', 'give me a shot list', 'which angles do i need'],
    'What next': ['what should i do now', 'im stuck', 'help me out', 'where do i start'],
    'Undo an edit': ['go back', 'i liked it before', 'undo that change to the film', 'put it how it was'],
    'What can you do': ['help', 'what are you able to do', 'show me your tricks']
  };
  const STOP = /^(the|a|an|to|of|it|its|my|me|i|is|in|on|so|and|for|can|you|please|pls|plz|just|like|bit|some|that|this|be|do|u|ur|make|want|need|get)$/;
  // whole words count most; three-letter pieces catch typos and word endings
  function bag(text) {
    const out = new Map(), add = (k, v) => out.set(k, (out.get(k) || 0) + v);
    text.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean).forEach(w => { if (!STOP.test(w)) add('w:' + w, 2); const p = ' ' + w + ' '; for (let i = 0; i + 3 <= p.length; i++) add(p.slice(i, i + 3), STOP.test(w) ? 0.15 : 0.5); });
    return out;
  }
  let learned = []; try { learned = JSON.parse(localStorage.getItem('studioMind')) || []; } catch (e) { /* none yet */ }
  let book = null, rare = null;
  const taught = [];
  const also = (more) => { taught.push(...more); book = null; };
  function build() {
    const rows = []; Object.entries(KNOW).forEach(([label, list]) => list.concat(label).forEach(t => rows.push({ label, text: t })));
    taught.concat(learned).forEach(r => rows.push({ label: r.label, text: r.text }));
    const seen = new Map(); rows.forEach(r => { r.bag = bag(r.text); r.bag.forEach((v, k) => seen.set(k, (seen.get(k) || 0) + 1)); });
    // a piece that turns up everywhere says little
    rare = (k) => Math.log(1 + rows.length / (1 + (seen.get(k) || 0))); book = rows;
  }
  function like(a, b) { let dot = 0, x = 0, y = 0; a.forEach((v, k) => { const w = rare(k); x += (v * w) ** 2; if (b.has(k)) dot += v * b.get(k) * w * w; }); b.forEach((v, k) => { y += (v * rare(k)) ** 2; }); return x && y ? dot / Math.sqrt(x * y) : 0; }
  // best first, one entry per thing: [{label, score}]
  function read(text) {
    if (!book) build();
    const q = bag(String(text).slice(0, 600)), best = new Map();
    book.forEach(r => { const s = like(q, r.bag); if (s > (best.get(r.label) || 0)) best.set(r.label, s); });
    return [...best].map(([label, score]) => ({ label, score })).sort((a, b) => b.score - a.score);
  }
  function learn(text, label) {
    learned.push({ text: String(text).slice(0, 120), label }); learned = learned.slice(-200);
    try { localStorage.setItem('studioMind', JSON.stringify(learned.map(r => ({ text: r.text, label: r.label })))); } catch (e) { /* private window */ }
    book = null;
  }
  const forget = () => { learned = []; book = null; try { localStorage.removeItem('studioMind'); } catch (e) { /* fine */ } };
  return { read, learn, forget, also, known: () => learned.length };
};
