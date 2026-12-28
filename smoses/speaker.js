// Telling household voices apart. This is NOT secure voice authentication and nobody should rely on it for
// that — it's a small, on-device sound fingerprint (pitch plus rough timbre) compared against whoever you've
// enrolled, so Smoses can have a guess at *which* of your household said something and keep each person's
// learned phrasing (see voice.js's learnGuess) separate. Two similar-sounding people, a cold, a bad mic: it
// can easily get this wrong, it never leaves the device, and it never decides anything safety-related on its own.

const BANDS = [[80, 250], [250, 500], [500, 1000], [1000, 2000], [2000, 4000], [4000, 8000]];

/** Rough pitch (fundamental frequency, Hz) of one frame of audio, by autocorrelation. 0 if it can't tell
    (silence, noise, or outside a human voice's range). */
function pitchOf(frame, sampleRate) {
  const n = frame.length;
  let rms = 0; for (let i = 0; i < n; i++) rms += frame[i] * frame[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.01) return 0;                                 // too quiet to be a voice
  const minLag = Math.floor(sampleRate / 400), maxLag = Math.floor(sampleRate / 70);
  let best = -1, bestCorr = 0;
  for (let lag = minLag; lag <= maxLag && lag < n; lag++) {
    let corr = 0; for (let i = 0; i < n - lag; i++) corr += frame[i] * frame[i + lag];
    corr /= (n - lag);
    if (corr > bestCorr) { bestCorr = corr; best = lag; }
  }
  if (best < 0 || bestCorr / (rms * rms) < 0.3) return 0;    // too noisy to trust
  return sampleRate / best;
}

/** How loud each rough frequency band is, as a share of the total — a crude stand-in for timbre
    (a deep voice and a bright one put their energy in different bands even at the same pitch). */
function bandsOf(freqData, sampleRate, fftSize) {
  const binHz = sampleRate / fftSize, out = BANDS.map(() => 0);
  let total = 0;
  for (let i = 0; i < freqData.length; i++) {
    const hz = i * binHz, p = Math.pow(10, freqData[i] / 20);          // dB back to linear power
    total += p;
    const b = BANDS.findIndex(([lo, hi]) => hz >= lo && hz < hi);
    if (b >= 0) out[b] += p;
  }
  return total > 0 ? out.map((v) => v / total) : out;
}

/** Keeps a short rolling window of voice-shaped audio while the mic is on, so a fingerprint is ready the
    moment something is said, instead of asking you to hold still for it. Needs its own microphone stream
    (SpeechRecognition keeps its own internal one, which pages can't read from). */
export class Tap {
  constructor(stream) {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx || !stream) { this.ok = false; return; }
    this.ok = true;
    this.ctx = new Ctx(); this.an = this.ctx.createAnalyser(); this.an.fftSize = 2048;
    this.ctx.createMediaStreamSource(stream).connect(this.an);
    this.time = new Float32Array(this.an.fftSize); this.freq = new Float32Array(this.an.frequencyBinCount);
    this.window = [];
    this.timer = setInterval(() => this.tick(), 60);
  }
  tick() {
    this.an.getFloatTimeDomainData(this.time);
    const p = pitchOf(this.time, this.ctx.sampleRate);
    if (p > 0) { this.an.getFloatFrequencyData(this.freq); this.window.push({ pitch: p, shape: bandsOf(this.freq, this.ctx.sampleRate, this.an.fftSize), at: Date.now() }); }
    const cutoff = Date.now() - 2200; while (this.window.length && this.window[0].at < cutoff) this.window.shift();
  }
  /** The fingerprint of whatever voice-shaped sound was heard in roughly the last two seconds, or null if it was too quiet or too mixed up to trust. */
  sample() {
    if (this.window.length < 4) return null;
    const pitches = this.window.map((w) => w.pitch).sort((a, b) => a - b);
    const pitch = pitches[Math.floor(pitches.length / 2)];
    const shape = BANDS.map((_, i) => this.window.reduce((s, w) => s + w.shape[i], 0) / this.window.length);
    return { pitch, shape, heard: this.window.length };
  }
  stop() { clearInterval(this.timer); try { this.ctx?.close(); } catch { /* already closing */ } }
}

/** One short, explicit recording, for enrolling a household member in Settings: hold the mic open for `ms`
    and return what it heard, same shape as Tap#sample(). */
export async function record(stream, ms = 2500) {
  const tap = new Tap(stream);
  if (!tap.ok) return null;
  await new Promise((r) => setTimeout(r, ms));
  const print = tap.sample(); tap.stop();
  return print;
}

/** Folds a new reading into an existing profile (or starts one), so enrolling more than once steadies it. */
export function foldIn(profile, print) {
  if (!profile) return { pitch: print.pitch, shape: print.shape, n: 1 };
  const n = profile.n + 1;
  return { pitch: profile.pitch + (print.pitch - profile.pitch) / n, shape: profile.shape.map((v, i) => v + (print.shape[i] - v) / n), n };
}

// Pitch differences matter on a scale of tens of hertz, band shares on a scale of fractions; this keeps
// a half-octave pitch gap from always swamping the timbre comparison or the other way round.
function distance(a, b) {
  const pitch = Math.abs(a.pitch - b.pitch) / 50;
  const shape = Math.sqrt(a.shape.reduce((s, v, i) => s + (v - b.shape[i]) ** 2, 0)) * 6;
  return pitch + shape;
}

/** Which enrolled person this fingerprint is probably — the closest one, but only if it's a clear enough
    match; otherwise null, which should always be treated as "don't know", never as a guess at a new person. */
export function identify(print, people, threshold = 2.2) {
  if (!print || !people.length) return null;
  let best = null, top = Infinity;
  for (const person of people) { const d = distance(print, person.voice); if (d < top) { top = d; best = person; } }
  return top <= threshold ? { name: best.name, sure: Math.max(0, Math.round((1 - top / threshold) * 100)) } : null;
}
