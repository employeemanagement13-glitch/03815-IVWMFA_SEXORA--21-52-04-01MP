// Redraws the three tracks in the hero GIF as straight, even lines with the moving dot centred on them.
// Usage: node scripts/straighten-gif-lines.js assets/robot-gif.original.gif assets/robot-gif.1x.gif
// Then:  node scripts/build-hero-gif.js
// Frame 0 is the backdrop; every later frame is drawn over it and then removed (disposal "restore").
const fs = require("fs");
const { lzwDecode, lzwEncode } = require("./gif-lzw");
const [, , input, output] = process.argv;
const src = fs.readFileSync(input);

const palette = src.subarray(13, 13 + 768);
const nearest = (rgb) => {
  let best = 0, score = Infinity;
  for (let i = 0; i < 255; i++) {
    const d = rgb.reduce((s, v, c) => s + (palette[i * 3 + c] - v) ** 2, 0);
    if (d < score) { score = d; best = i; }
  }
  return best;
};
const CLEAR = 255, GREY = nearest([170, 176, 180]), ORANGE = nearest([236, 148, 10]);
const isOrange = (i) => i !== CLEAR && palette[i * 3] > 180 && palette[i * 3 + 1] > 100 && palette[i * 3 + 1] < 195 && palette[i * 3 + 2] < 90;

const rect = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
const TRACKS = [
  { area: rect(57, 179, 285, 195), dot: { x: 63.5, y: 187, r: 5.2 }, horizontal: true },
  { area: rect(159, 389, 301, 405), dot: { x: 216, y: 397, r: 4.6 }, horizontal: true, tidyBefore: 178 },
  { area: rect(1255, 298, 1270, 394), dot: { x: 1262, y: 327.5, r: 5 }, horizontal: false },
];
const PILL = [335, 352]; // the grey pill the right-hand track passes behind
const each = (a, fn) => { for (let y = a.y0; y <= a.y1; y++) for (let x = a.x0; x <= a.x1; x++) fn(x, y); };
const disc = (set, cx, cy, r) => each(rect(Math.floor(cx - r), Math.floor(cy - r), Math.ceil(cx + r), Math.ceil(cy + r)), (x, y) => {
  if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(x, y, ORANGE);
});

function backdrop(get, set) {
  const [top, mid, right] = TRACKS;
  each(rect(71, 179, 284, 195), (x, y) => set(x, y, y >= 186 && y <= 188 ? GREY : CLEAR));
  each(rect(159, 389, 301, 405), (x, y) => set(x, y, y >= 396 && y <= 398 ? GREY : CLEAR));
  each(right.area, (x, y) => {
    if (y >= PILL[0] && y <= PILL[1]) return;
    set(x, y, (x >= 1261 && x <= 1263) || (y >= 368 && y <= 370) ? GREY : CLEAR);
  });
  for (const t of [top, mid, right]) disc(set, t.dot.x, t.dot.y, t.dot.r);
}

function overlay(get, set) {
  for (const t of TRACKS) {
    const { area, dot, horizontal } = t;
    let lo = Infinity, hi = -Infinity;
    each(area, (x, y) => {
      if (!isOrange(get(x, y)) || (x - dot.x) ** 2 + (y - dot.y) ** 2 <= (dot.r + 0.7) ** 2) return;
      const v = horizontal ? x : y;
      lo = Math.min(lo, v); hi = Math.max(hi, v);
    });
    // Let the clean backdrop show through, then put the moving dot back on the line.
    each(area, (x, y) => {
      const i = get(x, y);
      if (i === null || i === CLEAR) return;
      if (t.tidyBefore && x < t.tidyBefore) { if (y >= 396 && y <= 398) set(x, y, GREY); return; }
      if (!horizontal && y >= PILL[0] && y <= PILL[1] && !isOrange(i)) return;
      set(x, y, CLEAR);
    });
    if (lo === Infinity) continue;
    const at = horizontal ? dot.x : dot.y;
    const centre = hi - lo >= 9 ? (lo + hi) / 2 : (lo + hi) / 2 > at ? hi - 5.5 : lo + 5.5;
    disc(set, horizontal ? centre : dot.x, horizontal ? dot.y : centre, 5.8);
  }
}

const out = [];
let p = 13 + 768, copied = 0, frame = 0;
const skip = () => { while (src[p]) p += src[p] + 1; p++; };
while (src[p] !== 0x3b) {
  if (src[p] === 0x21) { p += 2; skip(); continue; }
  const x = src.readUInt16LE(p + 1), y = src.readUInt16LE(p + 3), w = src.readUInt16LE(p + 5), h = src.readUInt16LE(p + 7);
  if (src[p + 9] & 0xc0) throw new Error("This script expects no local palettes or interlacing.");
  p += 10;
  const start = p, min = src[p++], chunks = [];
  while (src[p]) { chunks.push(src.subarray(p + 1, p + 1 + src[p])); p += src[p] + 1; }
  p++;
  const px = lzwDecode(Buffer.concat(chunks), min, w * h);
  const inside = (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h;
  const get = (X, Y) => (inside(X, Y) ? px[(Y - y) * w + X - x] : null);
  const set = (X, Y, v) => { if (inside(X, Y)) px[(Y - y) * w + X - x] = v; };
  (frame === 0 ? backdrop : overlay)(get, set);
  out.push(src.subarray(copied, start), lzwEncode(px, min));
  copied = p;
  frame++;
}
out.push(src.subarray(copied));
fs.writeFileSync(output, Buffer.concat(out));
console.log(`${output}: ${frame} frames, ${fs.statSync(output).size} bytes`);
