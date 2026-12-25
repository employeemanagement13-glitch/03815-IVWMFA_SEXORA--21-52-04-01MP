// Draws the animated illustrations used on the site and writes them to /public/anim.
// Run: node scripts/make-gifs.js
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const W = 800, H = 600, N = 30, DELAY = 90;
const C = { bg: "#0f1b17", panel: "#172722", panel2: "#1d3028", line: "#274036", green: "#34a37f", light: "#7fdcb8", white: "#e9f2ee", muted: "#5b7469", dim: "#2d4a3e" };
const TAU = Math.PI * 2;
const sin = (x) => Math.sin(x * TAU);
const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
const r = (n) => Math.round(n * 10) / 10;
const rect = (x, y, w, h, rx, fill, extra = "") => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
const circ = (x, y, rad, fill, extra = "") => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rad)}" fill="${fill}" ${extra}/>`;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${rect(0, 0, W, H, 0, C.bg)}${body}</svg>`;

// ---------- Scene A: owner dashboard + phone approval ----------
function dashboard(t) {
  let s = "";
  // main panel
  s += rect(40, 50, 470, 500, 22, C.panel);
  s += rect(64, 76, 120, 12, 6, C.dim) + rect(64, 96, 70, 8, 4, C.line);
  s += circ(478, 88, 14, C.panel2) + circ(478, 88, 5, C.light);
  // KPI cards
  for (let i = 0; i < 3; i++) {
    const x = 64 + i * 148;
    s += rect(x, 128, 134, 86, 16, C.panel2);
    s += rect(x + 14, 144, 48, 8, 4, C.muted);
    const w = 40 + 30 * (0.5 + 0.5 * sin(t + i / 3));
    s += rect(x + 14, 164, w, 16, 6, i === 0 ? C.light : C.green);
    s += rect(x + 14, 190, 34, 6, 3, C.dim);
  }
  // bar chart
  s += rect(64, 234, 270, 296, 18, C.panel2);
  s += rect(80, 252, 80, 8, 4, C.muted);
  const base = [0.45, 0.62, 0.5, 0.78, 0.66, 0.9, 0.72, 0.84];
  for (let j = 0; j < 8; j++) {
    const h = 180 * base[j] * (0.82 + 0.18 * sin(t + j / 8));
    s += rect(84 + j * 30, 512 - h, 18, h, 6, j === 5 ? C.light : C.green, `opacity="${j === 5 ? 1 : 0.8}"`);
  }
  // line chart
  s += rect(348, 234, 140, 296, 18, C.panel2);
  const pts = [];
  for (let k = 0; k <= 6; k++) pts.push([364 + k * 18, 440 - 22 * k - 18 * sin(t + k / 6) - (k % 2) * 10]);
  s += `<polyline points="${pts.map((p) => p.map(r).join(",")).join(" ")}" fill="none" stroke="${C.light}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const seg = (t * 6) % 6, a = Math.floor(seg), b = Math.min(6, a + 1), f = seg - a;
  s += circ(pts[a][0] + (pts[b][0] - pts[a][0]) * f, pts[a][1] + (pts[b][1] - pts[a][1]) * f, 7, C.white);
  for (let k = 0; k < 4; k++) s += rect(364, 470 + k * 14, 96 - k * 18, 6, 3, C.dim);
  // phone
  s += rect(548, 64, 220, 472, 32, "#0a120f", `stroke="${C.line}" stroke-width="3"`);
  s += rect(634, 78, 48, 8, 4, C.dim);
  s += rect(566, 104, 184, 70, 18, C.green);
  s += rect(582, 120, 56, 8, 4, "#a6ecd0") + rect(582, 140, 100 + 20 * sin(t), 16, 6, C.white);
  s += rect(566, 188, 184, 120, 18, C.panel);
  s += rect(582, 204, 110, 8, 4, C.muted) + rect(582, 222, 150, 6, 3, C.dim) + rect(582, 236, 120, 6, 3, C.dim);
  const pulse = 0.5 + 0.5 * sin(t * 2);
  s += rect(582, 262, 84, 30, 15, C.green, `opacity="${0.75 + 0.25 * pulse}"`) + rect(676, 262, 58, 30, 15, C.panel2);
  s += `<path d="M599 277l6 6 12-13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let k = 0; k < 3; k++) s += rect(566, 322 + k * 56, 184, 44, 14, C.panel) + rect(582, 336 + k * 56, 80 - k * 10, 7, 3, C.dim) + circ(728, 344 + k * 56, 8, k === 1 ? C.light : C.dim);
  // toast
  const ti = ease((t - 0.15) / 0.12) - ease((t - 0.62) / 0.12);
  if (ti > 0.01) {
    const y = 560 - 74 * ti;
    s += `<g opacity="${r(ti)}">` + rect(300, y, 240, 54, 16, "#f3f7f5") + circ(330, y + 27, 14, C.green) + `<path d="M323 ${r(y + 27)}l5 5 10-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + rect(356, y + 17, 90, 8, 4, "#9db3aa") + rect(356, y + 32, 60, 6, 3, "#c9d8d1") + `</g>`;
  }
  return wrap(s);
}

// ---------- Scene B: four services around one core ----------
function icon(kind, cx, cy, col) {
  const st = `fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
  if (kind === 0) return `<rect x="${cx - 18}" y="${cy - 30}" width="36" height="60" rx="9" ${st}/><line x1="${cx - 5}" y1="${cy + 20}" x2="${cx + 5}" y2="${cy + 20}" ${st}/>`;
  if (kind === 1) return `<rect x="${cx - 32}" y="${cy - 26}" width="64" height="40" rx="8" ${st}/><line x1="${cx}" y1="${cy + 14}" x2="${cx}" y2="${cy + 28}" ${st}/><line x1="${cx - 16}" y1="${cy + 28}" x2="${cx + 16}" y2="${cy + 28}" ${st}/>`;
  if (kind === 2) return `<rect x="${cx - 28}" y="${cy - 16}" width="56" height="44" rx="14" ${st}/><line x1="${cx}" y1="${cy - 16}" x2="${cx}" y2="${cy - 30}" ${st}/><circle cx="${cx - 11}" cy="${cy + 5}" r="3" fill="${col}"/><circle cx="${cx + 11}" cy="${cy + 5}" r="3" fill="${col}"/>`;
  return `<path d="M${cx} ${cy - 28} l32 16 -32 16 -32 -16z" ${st}/><path d="M${cx - 32} ${cy} l32 16 32 -16" ${st}/><path d="M${cx - 32} ${cy + 14} l32 16 32 -16" ${st}/>`;
}
function services(t) {
  let s = "";
  const cx = 400, cy = 300;
  const pos = [[170, 150], [630, 150], [170, 450], [630, 450]];
  s += circ(cx, cy, 150 + 10 * sin(t), "none", `stroke="${C.line}" stroke-width="2"`);
  s += circ(cx, cy, 215 + 8 * sin(t + 0.25), "none", `stroke="${C.panel2}" stroke-width="2"`);
  pos.forEach(([x, y], i) => {
    s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${C.line}" stroke-width="3" stroke-dasharray="6 8"/>`;
    const p = (t * 2 + i * 0.25) % 1; // dot travels out and back
    s += circ(cx + (x - cx) * p, cy + (y - cy) * p, 6, C.light, `opacity="${r(1 - Math.abs(p - 0.5) * 0.6)}"`);
  });
  const active = Math.floor(t * 4) % 4, local = (t * 4) % 1;
  pos.forEach(([x, y], i) => {
    const on = i === active ? Math.sin(Math.PI * local) : 0;
    s += rect(x - 78, y - 66, 156, 132, 26, C.panel, `stroke="${on > 0.2 ? C.green : C.line}" stroke-width="${2 + 2 * on}"`);
    s += circ(x, y - 8, 40, on > 0.2 ? C.panel2 : C.bg, `opacity="0.9"`);
    s += icon(i, x, y - 8, on > 0.2 ? C.light : C.green);
    s += rect(x - 36, y + 42, 72, 7, 3.5, on > 0.2 ? C.green : C.dim);
  });
  s += circ(cx, cy, 62 + 4 * sin(t), C.panel2) + circ(cx, cy, 46, C.green);
  s += `<path d="M${cx - 22} ${cy + 18} L${cx} ${cy - 22} L${cx + 22} ${cy + 18} M${cx - 11} ${cy + 3} H${cx + 11}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  return wrap(s);
}

// ---------- Scene C: a growing network ----------
function network(t) {
  let s = "";
  const cx = 400, cy = 300;
  for (let k = 0; k < 3; k++) {
    const p = (t + k / 3) % 1;
    s += circ(cx, cy, 30 + 230 * p, "none", `stroke="${C.green}" stroke-width="3" opacity="${r(0.55 * (1 - p))}"`);
  }
  const nodes = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU + 0.3, rad = i % 2 ? 210 : 150;
    nodes.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang) * 0.82]);
  }
  nodes.forEach(([x, y], i) => {
    s += `<line x1="${cx}" y1="${cy}" x2="${r(x)}" y2="${r(y)}" stroke="${C.line}" stroke-width="3"/>`;
    const p = (t * 2 + i / 8) % 1;
    s += circ(cx + (x - cx) * p, cy + (y - cy) * p, 5, C.light);
  });
  nodes.forEach(([x, y], i) => {
    const on = 0.5 + 0.5 * sin(t + i / 8);
    s += circ(x, y, 30, C.panel) + circ(x, y, 14 + 3 * on, i % 3 === 0 ? C.light : C.green);
    s += rect(x - 16, y + 38, 32, 6, 3, C.dim);
  });
  s += circ(cx, cy, 70, C.panel2) + circ(cx, cy, 52, C.green);
  s += `<path d="M${cx} ${cy + 26} C${cx - 28} ${cy - 2} ${cx - 24} ${cy - 30} ${cx} ${cy - 30} C${cx + 24} ${cy - 30} ${cx + 28} ${cy - 2} ${cx} ${cy + 26}z" fill="#fff"/>` + circ(cx, cy - 8, 9, C.green);
  return wrap(s);
}

async function build(name, scene) {
  const frames = [];
  for (let i = 0; i < N; i++) frames.push(await sharp(Buffer.from(scene(i / N))).ensureAlpha().raw().toBuffer());
  const out = path.join(__dirname, "..", "public", "anim");
  fs.mkdirSync(out, { recursive: true });
  await sharp(Buffer.concat(frames), { raw: { width: W, height: H * N, channels: 4, pageHeight: H } })
    .gif({ delay: Array(N).fill(DELAY), loop: 0, effort: 7, colours: 64 })
    .toFile(path.join(out, name));
  console.log(name, fs.statSync(path.join(out, name)).size);
}

(async () => {
  await build("home-hero.gif", dashboard);
  await build("services-hero.gif", services);
  await build("about-hero.gif", network);
})();
