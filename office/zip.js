// Minimal ZIP reading and writing for Office files. Writes uncompressed entries; reads stored or deflated.
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (d) => { let c = ~0; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
const le = (...pairs) => { const out = []; for (const [v, n] of pairs) for (let i = 0; i < n; i++) out.push((v >>> (8 * i)) & 255); return new Uint8Array(out); };
const MAX_UNZIPPED = 60e6;

export function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let at = 0;
  for (const [name, content] of Object.entries(files)) {
    const n = enc.encode(name), d = typeof content === "string" ? enc.encode(content) : content, crc = crc32(d);
    const head = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
    parts.push(le([0x04034b50, 4], ...head), n, d);
    dir.push(le([0x02014b50, 4], [20, 2], ...head, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]), n);
    at += 30 + n.length + d.length;
  }
  const size = dir.reduce((a, p) => a + p.length, 0), count = dir.length / 2;
  return new Blob([...parts, ...dir, le([0x06054b50, 4], [0, 2], [0, 2], [count, 2], [count, 2], [size, 4], [at, 4], [0, 2])]);
}

export async function unzip(blob) {
  const u = new Uint8Array(await blob.arrayBuffer()), v = new DataView(u.buffer);
  let end = u.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This is not a valid Office file.");
  const count = v.getUint16(end + 10, true), files = {};
  let p = v.getUint32(end + 16, true), total = 0;
  for (let i = 0; i < count; i++) {
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true), nlen = v.getUint16(p + 28, true);
    const skip = v.getUint16(p + 30, true) + v.getUint16(p + 32, true), local = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nlen));
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    let data = u.subarray(start, start + csize);
    if (method === 8) {
      const chunks = [], reader = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      for (let r = await reader.read(); !r.done; r = await reader.read()) {
        chunks.push(r.value);
        if ((total += r.value.length) > MAX_UNZIPPED) throw new Error("That file is too large to open.");
      }
      data = new Uint8Array(await new Blob(chunks).arrayBuffer());
    } else if (method !== 0) throw new Error("That file uses a compression this app cannot read.");
    files[name] = data;
    p += 46 + nlen + skip;
  }
  return files;
}
