/* Generate a pink heart icon (PNG + ICO) without external dependencies. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SIZE = 256;
const OUT = path.join(__dirname, '..', 'assets');

/* ---- CRC32 ---- */
const table = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

/* ---- pixels ---- */
const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE);
for (let y = 0; y < SIZE; y++) {
  const row = y * (SIZE * 4 + 1);
  raw[row] = 0; // filter: none
  for (let x = 0; x < SIZE; x++) {
    const i = row + 1 + x * 4;
    // rounded rectangle mask
    const r = 58;
    let inside = true;
    const cx = x < r ? r : (x > SIZE - r ? SIZE - r : x);
    const cy = y < r ? r : (y > SIZE - r ? SIZE - r : y);
    if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) inside = false;
    if (!inside) { raw[i] = raw[i + 1] = raw[i + 2] = raw[i + 3] = 0; continue; }

    // pink gradient
    const t = (x + y) / (2 * SIZE);
    let cr = Math.round(255 - t * 8);
    let cg = Math.round(143 - t * 30);
    let cb = Math.round(180 - t * 24);

    // white heart
    const nx = (x - 128) / 72;
    const ny = (128 - y) / 72 + 0.12;
    const f = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
    if (f <= 0) { cr = 255; cg = 255; cb = 255; }

    // subtle sparkle dots
    const sparkles = [[54, 62], [206, 78], [196, 198]];
    for (const [sx, sy] of sparkles) {
      const d = (x - sx) ** 2 + (y - sy) ** 2;
      if (d < 30) { cr = 255; cg = 245; cb = 250; }
    }

    raw[i] = cr; raw[i + 1] = cg; raw[i + 2] = cb; raw[i + 3] = 255;
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

fs.writeFileSync(path.join(OUT, 'icon.png'), png);

/* ICO with embedded PNG (Windows Vista+) */
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry[0] = 0; // 256
entry[1] = 0;
entry[2] = 0;
entry[3] = 0;
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(png.length, 8);
entry.writeUInt32LE(22, 12);
fs.writeFileSync(path.join(OUT, 'icon.ico'), Buffer.concat([header, entry, png]));

console.log('icon.png', png.length, 'bytes; icon.ico', 22 + png.length, 'bytes');
