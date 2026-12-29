// Move to your phone: a QR code to scan. Small files travel inside the code itself; with the cloud,
// the phone signs in and both devices stay in step.
import { el } from "./ui.js";

const b64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
export const pack = async (doc) => b64(await through(new TextEncoder().encode(JSON.stringify({ type: doc.type, title: doc.title, data: doc.data })), new CompressionStream("gzip")));
export const unpack = async (s) => JSON.parse(new TextDecoder().decode(await through(unb64(s), new DecompressionStream("gzip"))));
export const LIMIT = 2200; // more than this and a phone struggles to read the code

export async function qrImage(text) {
  const { default: qrcode } = await import("./vendor/qrcode.mjs");
  const qr = qrcode(0, "L");
  qr.addData(text);
  qr.make();
  return el("img", { className: "qr", src: qr.createDataURL(6, 12), alt: "QR code to open this file on another device" });
}
export const local = () => ["localhost", "127.0.0.1", ""].includes(location.hostname);
