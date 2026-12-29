// A kolam: a grid of dots and a line that never stops. Between two dots the line either crosses or turns back.
export const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const random = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** dots: [[x, y]] on whole numbers. mirror: which copies of a place get the same choice. Returns one closed line as points. */
export function kolam(dots, seed, { turn = .3, mirror = (x, y) => [[x, y]], tries = 700 } = {}) {
  const at = new Map(dots.map((d, i) => [d.join(), i])), next = dots.map(([x, y]) => DIR.map(([a, b]) => at.get([x + a, y + b].join()) ?? -1));
  const key = (i, d) => { const [x, y] = dots[i], [a, b] = DIR[d]; return mirror(2 * x + a, 2 * y + b).map((q) => q.join()).sort()[0]; };
  const keys = dots.map((_, i) => DIR.map((_, d) => key(i, d))); let best = null;
  for (let t = 0; t < tries; t++) {
    const rnd = random(seed + t * 7919), choice = new Map(), shut = keys.map((k, i) => k.map((q, d) => { if (next[i][d] < 0) return true; if (!choice.has(q)) choice.set(q, rnd() < turn); return choice.get(q); }));
    const loops = trace(dots, next, shut); if (!best || loops.length < best.loops.length) best = { loops, shut }; if (loops.length === 1) break;
  }
  // still more than one line: change one meeting point of two lines, that always joins them
  for (let guard = 0; best.loops.length > 1 && guard < 90; guard++) {
    const owner = new Map(); best.loops.forEach((l, n) => l.forEach((q) => owner.set(q.id, n))); let done = false;
    for (let i = 0; i < dots.length && !done; i++) for (const d of [1, 2]) { const j = next[i][d]; if (j < 0) continue; const mine = owner.get(`${i},${d}`), theirs = owner.get(`${j},${(d + 2) % 4}`), other = owner.get(`${i},${(d + 3) % 4}`); if (mine !== theirs || mine !== other) { best.shut[i][d] = best.shut[j][(d + 2) % 4] = !best.shut[i][d]; const l = trace(dots, next, best.shut); if (l.length < best.loops.length) { best.loops = l; done = true; break; } best.shut[i][d] = best.shut[j][(d + 2) % 4] = !best.shut[i][d]; } }
    if (!done) break;
  }
  return best.loops.map((l) => smooth(l));
}
// corner c lies between side c and side c+1 of a dot
function trace(dots, next, shut) {
  const seen = new Set(), loops = [];
  for (let i = 0; i < dots.length; i++) for (let c = 0; c < 4; c++) {
    if (seen.has(`${i},${c}`)) continue; let dot = i, cor = c, cw = true; const pts = [];
    do {
      seen.add(`${dot},${cor}`); const side = cw ? (cor + 1) % 4 : cor, [dx, dy] = DIR[side], [x, y] = dots[dot], s = shut[dot][side], tan = DIR[(side + (cw ? 1 : 3)) % 4];
      const id = `${dot},${cor}`;
      if (s) { const r = next[dot][side] < 0 ? .5 : .40; pts.push({ x: x + dx * r, y: y + dy * r, tx: tan[0], ty: tan[1], id }); cor = cw ? side : (side + 3) % 4; }
      else { pts.push({ x: x + dx * .5, y: y + dy * .5, tx: (tan[0] + dx) * .7071, ty: (tan[1] + dy) * .7071, id }); dot = next[dot][side]; const from = (side + 2) % 4; cw = !cw; cor = cw ? from : (from + 3) % 4; }
    } while (!seen.has(`${dot},${cor}`) && pts.length < 9999);
    loops.push(pts);
  }
  return loops;
}
function smooth(P, step = 9) {
  const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], d = Math.hypot(b.x - a.x, b.y - a.y) * 1.16; for (let j = 0; j < step; j++) { const t = j / step, t2 = t * t, t3 = t2 * t, h = 2 * t3 - 3 * t2 + 1, k = t3 - 2 * t2 + t, m = 3 * t2 - 2 * t3, n = t3 - t2; o.push([h * a.x + k * a.tx * d + m * b.x + n * b.tx * d, h * a.y + k * a.ty * d + m * b.y + n * b.ty * d]); } }
  o.push(o[0]); return o;
}
export const block = (w, h) => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push([x, y]); return o; };
export const diamond = (n) => { const o = []; for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (Math.abs(x) + Math.abs(y) <= n) o.push([x, y]); return o; };
/** four-fold mirror about the middle of the pattern (cx, cy) in doubled units */
export const fold = (cx, cy, square) => (x, y) => { const a = x - cx, b = y - cy, q = [[a, b], [-a, b], [a, -b], [-a, -b]]; return (square ? [...q, ...q.map(([m, n]) => [n, m])] : q).map(([m, n]) => [m + cx, n + cy]); };
