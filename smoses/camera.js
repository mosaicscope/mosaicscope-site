// Point the camera at a newspaper, letter or sign and Smoses reads it. The words are picked out on this device by
// Tesseract (open source, Apache 2.0); the picture is never saved or sent, and the camera is off unless its window is open.
const T = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/", CORE = "https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0", LANG = "https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int";

/** Lines from a photo to paragraphs a voice can read. */
export function tidy(text) {
  return String(text || "").split(/\n\s*\n/).map((p) => p.replace(/(\w)[-‐]\n(?=[a-z])/g, "$1").replace(/\s+/g, " ").trim())
    .filter((p) => (p.match(/[a-z0-9]/gi) || []).length >= Math.max(3, p.length * 0.55));          // smudges come out as symbols
}

export class Camera {
  constructor(video) { this.video = video; this.facing = "environment"; }
  get supported() { return !!navigator.mediaDevices?.getUserMedia; }
  get on() { return !!this.stream; }
  async start() {
    this.stop();
    const mine = (this.turn = Symbol());
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: this.facing, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (this.turn !== mine) return stream.getTracks().forEach((t) => t.stop());      // closed while the browser was asking
    this.stream = this.video.srcObject = stream;
    await this.video.play();
  }
  flip() { this.facing = this.facing === "environment" ? "user" : "environment"; return this.start(); }
  stop() { this.turn = null; this.stream?.getTracks().forEach((t) => t.stop()); this.stream = this.video.srcObject = null; }
  frame() {
    const v = this.video, c = document.createElement("canvas");
    if (!v.videoWidth) return null;
    c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d").drawImage(v, 0, 0);
    return c;
  }
}

let engine = null, report = null;
export async function readPicture(picture, onStep) {
  report = onStep;
  engine ??= import(T + "tesseract.esm.min.js").then((m) => (m.createWorker || m.default.createWorker)("eng", 1, {
    workerPath: T + "worker.min.js", corePath: CORE, langPath: LANG, logger: (s) => report?.(s.status === "recognizing text" ? `Reading, ${Math.round(s.progress * 100)}%` : "Getting the text reader ready"),
  }));
  let worker; try { worker = await engine; } catch (e) { engine = null; throw e; }
  const { data } = await worker.recognize(picture);
  return data.confidence < 35 ? [] : tidy(data.text);
}
