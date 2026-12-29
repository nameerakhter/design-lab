// Shapes are roads: a path is sampled at one car length, in lanes, and each car points along the path.
const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
export const GLYPH = {
  0: ['M50 8 C82 8 92 40 92 70 C92 100 82 132 50 132 C18 132 8 100 8 70 C8 40 18 8 50 8Z'],
  1: ['M22 34 L56 10 L56 134'],
  2: ['M12 40 C12 16 32 8 52 8 C76 8 90 24 88 46 C86 72 40 92 12 130 L94 130'],
  3: ['M12 26 C24 10 38 8 50 8 C74 8 88 20 86 40 C84 58 68 65 46 65', 'M58 67 C80 68 92 80 92 98 C92 120 74 132 50 132 C32 132 18 126 8 112'],
  4: ['M66 134 L66 10 L6 98 L96 98'],
  5: ['M88 10 L24 10 L17 62 C30 53 42 51 53 51 C78 51 92 68 92 91 C92 117 74 132 48 132 C30 132 18 126 8 114'],
  '%': ['M32 6 C52 6 62 20 62 38 C62 56 52 70 32 70 C12 70 2 56 2 38 C2 20 12 6 32 6Z', 'M144 72 C164 72 174 86 174 104 C174 122 164 134 144 134 C124 134 114 122 114 104 C114 86 124 72 144 72Z', 'M128 8 L48 132'],
};
const W = { '%': 178 };
export function sample(d, k, lanes, gap = 4.95, lane = 2.2) {
  path.setAttribute('d', d); const L = path.getTotalLength(), closed = /z/i.test(d), N = Math.ceil(L * k * 2), out = [], pts = [];
  for (let i = 0; i <= N; i++) { const p = path.getPointAtLength((i / N) * L); pts.push([p.x * k, p.y * k]); }
  for (let i = 0; i < lanes; i++) {
    // each lane is its own road beside the path, so the cars stay evenly spaced in a curve
    const off = (i - (lanes - 1) / 2) * lane, road = [];
    pts.forEach((p, j) => { const w = 5, a = pts[closed ? (j - w + N) % N : Math.max(0, j - w)], b = pts[closed ? (j + w) % N : Math.min(N, j + w)], h = Math.atan2(b[1] - a[1], b[0] - a[0]); road.push([p[0] - Math.sin(h) * off, p[1] + Math.cos(h) * off]); });
    const len = [0]; for (let j = 1; j < road.length; j++) len.push(len[j - 1] + Math.hypot(road[j][0] - road[j - 1][0], road[j][1] - road[j - 1][1]));
    const T = len.at(-1), n = Math.max(1, Math.floor((T + .4) / gap)), at = (s) => { s = closed ? (s + T) % T : Math.min(T, Math.max(0, s)); let j = len.findIndex((q) => q >= s); j = Math.max(1, j); const f = (s - len[j - 1]) / (len[j] - len[j - 1] || 1); return [road[j - 1][0] + (road[j][0] - road[j - 1][0]) * f, road[j - 1][1] + (road[j][1] - road[j - 1][1]) * f]; };
    for (let j = 0; j < n; j++) { const s = ((j + .5) / n) * T, a = at(s - 1.6), b = at(s + 1.6), m = at(s), q = [(a[0] + b[0] + m[0] * 2) / 4, (a[1] + b[1] + m[1] * 2) / 4, Math.atan2(b[1] - a[1], b[0] - a[0])]; if (!out.some((o) => clash(o, q))) out.push(q); }
  }
  return out;
}
// two cars clash if the capsule of one touches that of the other
function clash(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1]; if (dx * dx + dy * dy > 26) return false;
  for (const s of [-1.35, 0, 1.35]) for (const t of [-1.35, 0, 1.35]) if (Math.hypot(dx + Math.cos(b[2]) * t - Math.cos(a[2]) * s, dy + Math.sin(b[2]) * t - Math.sin(a[2]) * s) < 1.78) return true;
  return false;
}
export function fit(paths, w0, h0, w, h, lanes) {
  const pad = lanes * 2.2 / 2 + .2, k = Math.min((w - 2 * pad) / w0, (h - 2 * pad) / h0), ox = -w0 * k / 2, oy = -h0 * k / 2, all = [];
  for (const d of paths) for (const [x, y, a] of sample(d, k, lanes)) { const q = [x + ox, y + oy, a]; if (!all.some((o) => clash(o, q))) all.push(q); }
  return all;
}
export function word(text, w, h, lanes) {
  const g = 30, tot = [...text].reduce((s, c) => s + (W[c] ?? 100) + g, -g); const pad = lanes * 2.2 / 2 + .2;
  const k = Math.min((w - 2 * pad) / (tot - 14), (h - 2 * pad) / 126), all = []; let x = -tot * k / 2;
  let gi = -1; for (const c of text) { gi++; for (const d of GLYPH[c]) for (const [a, b, r] of sample(d, k, c === '%' ? Math.min(2, lanes) : lanes)) { const q = [a + x, b - 70 * k, r, gi]; if (!all.some((o) => clash(o, q))) all.push(q); } x += ((W[c] ?? 100) + g) * k; }
  return all;
}
const ring = (r, cx, cy) => `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx - .01} ${cy - r}Z`;
export const SHAPE = {
  oneway: (w, h, l) => fit(['M0 50 L176 50', 'M128 2 L178 48', 'M128 98 L178 52'], 180, 100, w, h, l),
  round: (w, h, l) => fit(['M0 24 L172 24', 'M136 -8 L174 22', 'M136 56 L174 26', 'M180 104 L8 104', 'M44 72 L6 102', 'M44 136 L6 106'], 180, 128, w, h, l),
  airport: (w, h, l) => fit(['M4 70 L190 70', 'M112 64 L70 6', 'M112 76 L70 134', 'M34 64 L16 38', 'M34 76 L16 102'], 194, 140, w, h, l),
  clock: (w, h, l, t = 9, m = 0) => { const a = (t % 12 + m / 60) * Math.PI / 6, b = m * Math.PI / 30, e = (r, c) => `${70 + Math.sin(r) * c} ${70 - Math.cos(r) * c}`; return fit([ring(66, 70, 70), `M70 70 L${e(b, 44)}`, `M${e(a, 11)} L${e(a, 36)}`], 140, 140, w, h, l); },
  pin: (w, h, l) => fit(['M50 136 C40 108 8 84 8 50 A42 42 0 0 1 92 50 C92 84 60 108 50 136', ring(13, 50, 50)], 100, 140, w, h, l),
  bars: (w, h) => { const o = [], n = [9, 7, 6, 4, 3], c = Math.min(1, w / 24), g = h / 5.6; n.forEach((q, r) => { for (let i = 0; i < q; i++) o.push([-w / 2 + 2 + i * 2.35 * Math.min(c, (w - 3) / 21), (r - 2) * Math.max(g, 5), -Math.PI / 2]); }); return o; },
  tick: (w, h, l) => fit(['M4 58 L46 102 L126 6'], 130, 110, w, h, 2),
  equal: (w, h, l) => fit(['M0 0 L120 0', 'M0 46 L120 46'], 120, 46, w * .84, h * .8, l + 1),
  road: (w, h, l) => fit(['M0 128 C70 128 58 66 112 64 C166 62 150 0 226 0'], 226, 128, w, h, l + 1),
  leave: (w, h, l) => fit(['M0 10 C120 10 150 70 260 60 C380 50 380 6 520 14'], 520, 78, w * 1.04, h, l),
};
