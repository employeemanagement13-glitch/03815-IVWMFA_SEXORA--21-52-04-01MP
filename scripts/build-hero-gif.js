// Builds the two hero GIFs (light and dark) at double size from the 1x source.
//  - removes the pale fringe left around lines from the artwork's old white background
//  - completes broken lines and removes stray objects from the artwork
//  - smooths edges against the colour of the page each one sits on (GIF has no soft transparency)
// Usage: node scripts/build-hero-gif.js      (reads assets/robot-gif.1x.gif, writes public/robot-gif*.gif)
const fs = require("fs");
const { lzwDecode, lzwEncode } = require("./gif-lzw");

const src = fs.readFileSync("assets/robot-gif.1x.gif");
const W = src.readUInt16LE(6), H = src.readUInt16LE(8), CLEAR = 255, S = 2;
const pal = src.subarray(13, 13 + 768);

const parts = [];
let p = 13 + 768;
const skip = () => { while (src[p]) p += src[p] + 1; p++; };
while (src[p] !== 0x3b) {
  const at = p;
  if (src[p] === 0x21) { p += 2; skip(); parts.push({ raw: src.subarray(at, p) }); continue; }
  const x = src.readUInt16LE(p + 1), y = src.readUInt16LE(p + 3), w = src.readUInt16LE(p + 5), h = src.readUInt16LE(p + 7), flags = src[p + 9];
  if (flags & 0xc0) throw new Error("This script expects no local palettes or interlacing.");
  p += 10;
  const min = src[p++], chunks = [];
  while (src[p]) { chunks.push(src.subarray(p + 1, p + 1 + src[p])); p += src[p] + 1; }
  p++;
  parts.push({ x, y, w, h, flags, px: lzwDecode(Buffer.concat(chunks), min, w * h) });
}
const frames = parts.filter((f) => f.px);

// Near-identical colours (compression noise) count as one shape.
const used = new Array(256).fill(0);
for (const i of frames[0].px) used[i]++;
for (const i of frames[1].px) used[i]++;
const map = new Uint8Array(256).fill(CLEAR), reps = [];
for (const i of [...Array(255).keys()].sort((a, b) => used[b] - used[a])) {
  const near = reps.find((r) => [0, 1, 2].reduce((s, c) => s + (pal[r * 3 + c] - pal[i * 3 + c]) ** 2, 0) < 15 * 15);
  if (near === undefined) reps.push(i);
  map[i] = near === undefined ? i : near;
}
const rgbOf = (i) => [pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2]];
const light = Float32Array.from({ length: 256 }, (_, i) => (Math.max(...rgbOf(i)) + Math.min(...rgbOf(i))) / 510);

// ---- fringe removal ----------------------------------------------------------
// Leftover white background: pure white touching transparency, and anything pale in the gaps between
// the stool and chair legs and along the floor line (that strip holds no white objects).
function clearPockets(canvas) {
  const out = Uint8Array.from(canvas), queue = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, c = canvas[i];
    if (c === CLEAR) queue.push(i);
    else if (y >= 560 && y <= 700 && x >= 420 && x <= 980 && light[c] > 0.9) { out[i] = CLEAR; queue.push(i); }
  }
  while (queue.length) {
    const i = queue.pop(), x = i % W;
    for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (n >= 0 && n < W * H && out[n] !== CLEAR && light[out[n]] > 0.975) { out[n] = CLEAR; queue.push(n); }
    }
  }
  return out;
}

function defringe(source) {
  const canvas = clearPockets(source);
  const out = Uint8Array.from(canvas);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? CLEAR : canvas[y * W + x]);
  const white = (x, y) => { const i = at(x, y); return i !== CLEAR && light[i] > 0.9; };
  // "wide" white areas (a 5x5 block of white) are real shapes; anything thinner may be leftover background
  const core = new Uint8Array(W * H);
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    let all = true;
    for (let j = -2; all && j <= 2; j++) for (let i = -2; all && i <= 2; i++) all = white(x + i, y + j);
    if (all) core[y * W + x] = 1;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = canvas[y * W + x];
    if (c === CLEAR || light[c] <= 0.72) continue;
    let edge = false, dark = false, wide = false;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const n = at(x + i, y + j), d = Math.max(Math.abs(i), Math.abs(j));
      if (d <= 2 && n === CLEAR) edge = true;
      if (d <= 2 && n !== CLEAR && light[n] < 0.36) dark = true;
      if (d <= 2 && core[(y + j) * W + x + i]) wide = true;
    }
    if (edge && (dark || (light[c] > 0.9 && !wide))) out[y * W + x] = CLEAR;
  }
  return out;
}

// ---- artwork repairs ---------------------------------------------------------
// All coordinates are in 1x source pixels.
// Stray objects the artwork has beside the binders.
const REMOVE = [[124, 480, 238, 566], [220, 560, 262, 589], [366, 370, 379, 379]];
const DOTS = [[101, 225.5], [101, 235.5]];
const orangeDot = () => reps.reduce((a, b) => (dist(num(rgbOf(b)), 0xec940a) < dist(num(rgbOf(a)), 0xec940a) ? b : a));

function repair(canvas, source) {
  const out = Uint8Array.from(canvas), dot = orangeDot();
  const each = (x0, y0, x1, y1, fn) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) fn(y * W + x, x, y); };
  // fills only empty (or barely visible) pixels, so lines pass behind the objects on them
  const line = (x0, y0, x1, y1, colour) => each(x0, y0, x1, y1, (i) => { if (out[i] === CLEAR || light[out[i]] > 0.93) out[i] = colour; });
  for (const r of REMOVE) each(...r, (i) => { out[i] = CLEAR; });
  const grey = source[187 * W + 200], pale = source[320 * W + 113], floor = source[664 * W + 70];
  line(62, 663, 1362, 665, floor);   // floor line, unbroken from end to end
  line(67, 186, 72, 188, grey);      // top track meets its dot
  line(112, 270, 114, 296, pale);    // gap in the connector from the chart to the ring
  line(364, 396, 380, 398, grey);    // ring track between the plant pot and the binders
  // the two short lines beside the chart end in a node, like the track above them
  for (const [cx, cy] of DOTS) each(Math.floor(cx - 4), Math.floor(cy - 4), Math.ceil(cx + 4), Math.ceil(cy + 4), (i, x, y) => {
    if ((x - cx) ** 2 + (y - cy) ** 2 <= 4.2 ** 2) out[i] = dot;
  });
  return out;
}

// Single stray pixels of compression noise take the colour around them.
function despeckle(canvas) {
  const out = Uint8Array.from(canvas);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, c = canvas[i], seen = new Map();
    let same = 0;
    for (const n of [i - W - 1, i - W, i - W + 1, i - 1, i + 1, i + W - 1, i + W, i + W + 1]) {
      if (canvas[n] === c) same++;
      else seen.set(canvas[n], (seen.get(canvas[n]) || 0) + 1);
    }
    if (same <= 1) {
      const top = [...seen].sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] >= 4) out[i] = top[0];
    }
  }
  return out;
}

// ---- smooth upscaling --------------------------------------------------------
const kernel = [1, 3, 5, 7, 9, 11, 13, 15].map((m) => [-1, 0, 1, 2].map((o) => Math.exp(-((o - m / 16) ** 2) / (2 * 0.6 ** 2))));
const colour = new Uint8Array(16), weight = new Float64Array(16);

/** Which colour shape covers point (u, v), in source pixel units. */
function winner(canvas, u, v) {
  const ix = Math.floor(u), iy = Math.floor(v), kx = kernel[Math.floor((u - ix) * 8)], ky = kernel[Math.floor((v - iy) * 8)];
  let n = 0;
  for (let j = 0; j < 4; j++) {
    const row = Math.min(H - 1, Math.max(0, iy + j - 1)) * W;
    for (let i = 0; i < 4; i++) {
      const c = canvas[row + Math.min(W - 1, Math.max(0, ix + i - 1))];
      let k = 0;
      while (k < n && colour[k] !== c) k++;
      if (k === n) { colour[n] = c; weight[n++] = 0; }
      weight[k] += kx[i] * ky[j];
    }
  }
  let best = 0;
  for (let k = 1; k < n; k++) if (weight[k] > weight[best]) best = k;
  return colour[best];
}

/** Renders a rectangle at double size into 24-bit colour numbers. */
function render(canvas, f, colours) {
  const out = new Int32Array(f.w * S * f.h * S);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const sx = f.x + x, sy = f.y + y, c = canvas[sy * W + sx];
    let flat = sx > 1 && sy > 1 && sx < W - 2 && sy < H - 2;
    for (let j = -2; flat && j <= 2; j++) for (let i = -2; flat && i <= 2; i++) flat = canvas[(sy + j) * W + sx + i] === c;
    for (let oy = 0; oy < S; oy++) for (let ox = 0; ox < S; ox++) {
      let rgb = colours[c];
      if (!flat) {
        let r = 0, g = 0, b = 0;
        for (let q = 0; q < 16; q++) {
          const u = sx + (ox * 4 + (q & 3) + 0.5) / 8 - 0.5, v = sy + (oy * 4 + (q >> 2) + 0.5) / 8 - 0.5;
          const k = colours[winner(canvas, u, v)];
          r += k >> 16; g += (k >> 8) & 255; b += k & 255;
        }
        rgb = (Math.round(r / 16) << 16) | (Math.round(g / 16) << 8) | Math.round(b / 16);
      }
      out[(y * S + oy) * f.w * S + x * S + ox] = rgb;
    }
  }
  return out;
}

// ---- themes ------------------------------------------------------------------
const lerp = (x, pts) => {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, d] = pts[i];
    if (x <= c) return b + ((d - b) * (x - a)) / (c - a);
  }
  return pts[pts.length - 1][1];
};
// Night-time look in the brand green: lit mint surfaces, deep green lines, green screens, warm amber.
const MINT = [
  [0, [9, 30, 24]], [0.22, [20, 58, 47]], [0.36, [28, 92, 72]], [0.5, [38, 130, 101]],
  [0.64, [66, 160, 130]], [0.78, [126, 190, 169]], [0.9, [188, 226, 213]], [1, [232, 248, 242]],
];
function night([r, g, b]) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510;
  const warm = r > b ? Math.min(1, Math.max(0, (mx - mn - 40) / 60)) : 0;
  const amber = [Math.min(255, r * 1.04), g * 0.98, b * 0.9];
  return [0, 1, 2].map((c) => Math.round(lerp(l, MINT.map(([x, v]) => [x, v[c]])) * (1 - warm) + amber[c] * warm));
}
const num = ([r, g, b]) => (r << 16) | (g << 8) | b;
const dist = (a, b) => ((a >> 16) - (b >> 16)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 + ((a & 255) - (b & 255)) ** 2;

// ---- build -------------------------------------------------------------------
const backdrop = new Uint8Array(W * H).fill(CLEAR);
const paint = (canvas, f) => {
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const i = f.px[y * f.w + x];
    if (i !== CLEAR) canvas[(f.y + y) * W + f.x + x] = map[i];
  }
};
paint(backdrop, frames[0]);
const clean = (c) => despeckle(repair(defringe(c), backdrop));
const cleanBackdrop = clean(backdrop);
const canvases = frames.map((f, n) => {
  if (n === 0) return cleanBackdrop;
  const c = Uint8Array.from(backdrop);
  paint(c, f);
  return clean(c);
});

function build(file, page, recolour) {
  const colours = new Array(256).fill(num(page));
  for (const i of reps) colours[i] = num(recolour(rgbOf(i)));
  const full = { x: 0, y: 0, w: W, h: H };
  const images = frames.map((f, n) => render(canvases[n], n === 0 ? full : f, colours));

  // 255 colours: the page colour and main shapes first, then the most common edge blends.
  const count = new Map();
  for (let n = 0; n < images.length; n += n === 0 ? 1 : 5) for (const c of images[n]) count.set(c, (count.get(c) || 0) + 1);
  const table = [num(page)];
  for (const [c] of [...count].sort((a, b) => b[1] - a[1])) {
    if (table.length === 255) break;
    if (table.every((t) => dist(t, c) > 90)) table.push(c);
  }
  const cache = new Map();
  const index = (c) => {
    let i = cache.get(c);
    if (i === undefined) {
      i = 0;
      for (let k = 1; k < table.length; k++) if (dist(table[k], c) < dist(table[i], c)) i = k;
      cache.set(c, i);
    }
    return i;
  };

  const header = Buffer.from(src.subarray(0, 13 + 768));
  header.writeUInt16LE(W * S, 6);
  header.writeUInt16LE(H * S, 8);
  header.fill(0, 13);
  table.forEach((c, i) => header.writeUIntBE(c, 13 + i * 3, 3));
  const out = [header];
  const base = Uint8Array.from(images[0], index);
  let n = 0;
  for (const part of parts) {
    if (part.raw) { out.push(part.raw); continue; }
    let pixels = base;
    if (n > 0) {
      pixels = Uint8Array.from(images[n], index);
      // keep only what differs from the backdrop
      for (let y = 0; y < part.h * S; y++) for (let x = 0; x < part.w * S; x++) {
        const i = y * part.w * S + x;
        if (pixels[i] === base[(part.y * S + y) * W * S + part.x * S + x]) pixels[i] = CLEAR;
      }
    }
    const d = Buffer.alloc(10);
    d[0] = 0x2c;
    [part.x, part.y, part.w, part.h].forEach((v, i) => d.writeUInt16LE(v * S, 1 + i * 2));
    d[9] = part.flags;
    out.push(d, lzwEncode(pixels, 8));
    n++;
  }
  out.push(Buffer.from([0x3b]));
  fs.writeFileSync(file, Buffer.concat(out));
  console.log(`${file}: ${W * S}x${H * S}, ${n} frames, ${fs.statSync(file).size} bytes`);
}

build("public/robot-gif.gif", [255, 255, 255], (c) => c);
build("public/robot-gif-dark.gif", [14, 15, 16], night);
