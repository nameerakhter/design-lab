import { bookingForm } from './form.js';
import { VERT, SCENE, BLUR, GLASS } from './shaders.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement, canvas = $('#glass');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
const PLACES = ['fields', 'temple', 'city', 'coast'], OF = { pondicherry: 'coast', chennai: 'coast', madurai: 'temple', tirumala: 'temple', tiruvannamalai: 'temple', vellore: 'temple', tirunelveli: 'temple', bangalore: 'city', 'chennai airport': 'city', coimbatore: 'fields', trichy: 'fields', salem: 'fields' };
let vw, vh, small, asp, S, writes = [], keeps = [], patches = [], edge = 1e6, asked = null;

const form = bookingForm($('#book'), {
  onTrip: (t) => { asked = t === 'airport' ? 'city' : null; ring(); wake(); },
  onInput: (f) => { const p = OF[f.to.value.trim().toLowerCase()]; if (p) look(p); },
});
$$('[data-place]').forEach((a) => { const on = () => look(a.dataset.place); a.addEventListener('pointerenter', on); a.addEventListener('focus', on); });
function look(p) { if (asked !== p) { asked = p; if (!still && scrollY < vh * .6) sweep(); wake(); } }

// ---------- wet writing: every heading is a picture of finger strokes on the page, wiped out of the mist
function ink(el) {
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el), size = parseFloat(cs.fontSize), pad = size * .5, c = document.createElement('canvas');
  c.width = (r.width + pad * 2) * S; c.height = (r.height + pad * 2 + 170) * S; const x = c.getContext('2d'); x.scale(S, S); x.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`; x.letterSpacing = cs.letterSpacing; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = size * .028;
  const range = document.createRange(), t = el.firstChild, lines = []; let cur = '', top = null, left = 0, bot = 0;
  for (let i = 0; i < t.length; i++) { range.setStart(t, i); range.setEnd(t, i + 1); const b = range.getClientRects()[0]; if (!b) continue; if (top === null || b.top - top > size * .4) { if (cur) lines.push([cur, left, top, bot]); cur = ''; top = b.top; left = b.left; bot = b.bottom; } cur += t.data[i]; }
  lines.push([cur, left, top, bot]);
  const L = lines.map(([s, lx, ly, by]) => { const X = lx - r.left + pad, Y = (ly + by) / 2 - r.top + pad + size * .28; x.fillText(s, X, Y); x.strokeText(s, X, Y); return { x: X, y: Y, w: x.measureText(s).width }; });
  const seed = [...t.data].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7), runs = []; const count = Math.max(1, Math.round(r.width / (small ? 150 : 210)));
  const ln = L.at(-1), px = x.getImageData(0, 0, c.width, c.height).data;
  for (let i = 0; i < count; i++) { const dx = ln.x + ln.w * (((seed * (i + 3) * .137) % 1) * .9 + .05), X = Math.round(dx * S); let Y = -1; for (let y = c.height - 1; y > 0; y--) if (px[(y * c.width + X) * 4 + 3] > 200) { Y = y / S; break; } if (Y > 0) runs.push({ x: dx, y: Y - 3, len: size * (.25 + ((seed * (i + 5) * .311) % 1) * .75), w: size * .035 + 1.4, k: .6 + ((seed * i * .71) % 1) }); }
  const G = 6, gw = Math.ceil(c.width / S / G), grid = new Uint8Array(gw * Math.ceil(c.height / S / G)); for (let y = 0; y < c.height; y += 2) for (let X = 0; X < c.width; X += 2) if (px[(y * c.width + X) * 4 + 3] > 90) grid[Math.floor(y / S / G) * gw + Math.floor(X / S / G)] = 1;
  const hit = (a, b) => { const i = Math.floor(a / G), j = Math.floor(b / G); for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + u >= 0 && i + u < gw && grid[(j + v) * gw + i + u]) return true; return false; };
  return { hit, c, x: r.left - pad, y: r.top + scrollY - pad, w: c.width / S, h: c.height / S, lines: L, size, pad, runs, t: still ? 9 : 0, dur: Math.min(1.7, .5 + t.length * .024) };
}
let loop = null;
function ring() { const s = $('input[name=trip]:checked').nextElementSibling, r = s.getBoundingClientRect(); loop = { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, a: r.width / 2 + 3, b: r.height / 2 + 1, t: still ? 1 : 0 }; }
const mask = document.createElement('canvas'), M = mask.getContext('2d'), wet = document.createElement('canvas'), W = wet.getContext('2d'), wide = document.createElement('canvas'), V = wide.getContext('2d');
const soft = document.createElement('canvas'); soft.width = soft.height = 96; { const x = soft.getContext('2d'); x.filter = 'blur(9px)'; x.fillStyle = '#fff'; x.fillRect(20, 20, 56, 56); }
function layout() {
  vw = root.clientWidth; vh = canvas.clientHeight; small = vw < 760; asp = vw / vh; S = Math.min(devicePixelRatio, 2) * (small ? .5 : .5) + (devicePixelRatio < 1.5 ? .25 : 0);
  const q = Math.min(devicePixelRatio, small ? 1.5 : 1.6); canvas.width = vw * q; canvas.height = vh * q; for (const c of [mask, wet]) { c.width = vw * S; c.height = vh * S; } wide.width = vw / 6; wide.height = vh / 6;
  const old = writes; writes = $$('[data-write]').map((e, i) => { const w = ink(e); if (old[i]) w.t = old[i].t; return w; });
  keeps = $$('[data-keep]').map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; }); for (const w of writes) for (const q of w.runs) for (const [x, y, k] of keeps) { const X = w.x + q.x, Y = w.y + q.y; if (X > x - 24 && X < x + k + 24 && y > Y - 30) q.len = Math.min(q.len, Math.max(0, y - 20 - Y)); }
  edge = $('footer').getBoundingClientRect().top + scrollY + 8;
  patches = $$('[data-look]').map((e, i) => { const r = e.getBoundingClientRect(); return { ...zigzag(r.left, r.top + scrollY, r.width, r.height, i), n: still ? 1e9 : patches[i]?.n ?? 0 }; }); ring(); sizeScene();
}

// ---------- fingers, breath and rain
/** the path of a hand that wipes one box, top to bottom */
function zigzag(x, y, w, h, seed) { const b = small ? 62 : 128, rows = Math.max(2, Math.round((h - b) / (b * .74))), pts = [], j = (i) => ((seed + 3) * (i + 2) * .618) % 1, end = (i) => { const right = i % 2 === 0; return [right ? x + w - b * .3 + j(i) * b * .2 : x + b / 2 + j(i + 4) ** 2 * w * .34, y + b / 2 + (h - b) * i / rows - (right ? b * .42 : 0) + (j(i + 7) - .5) * b * .3]; }; for (let i = 0; i < rows; i++) { const p = end(i), q = end(i + 1); for (let k = 0; k <= 9; k++) { const t = k / 9; pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * 3.14) * b * .22]); } } return { pts, w: b, top: y, bottom: y + h }; }
const strokes = []; let live = null, breath = 0;
const line = (w, pts, life = 26) => { const s = { w, pts, age: 0, life }; strokes.push(s); if (strokes.length > 46) strokes.splice(strokes.findIndex((q) => !q.stay), 1); return s; };
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' && !live) return; const x = e.clientX, y = e.clientY + scrollY; if (!live || live.age > 1.2 || Math.hypot(x - live.lx, y - live.ly) > 260) live = line(small ? 40 : 54, [[x, y]], 15); else if (Math.hypot(x - live.lx, y - live.ly) > 5) { live.pts.push([x, y]); live.age = 0; if (live.pts.length > 90) live = line(live.w, [[x, y]], 15); } live.lx = x; live.ly = y; wake(); }, { passive: true });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') live = line(40, [[e.clientX, e.clientY + scrollY]], 15); }, { passive: true }); addEventListener('touchend', () => { live = null; }, { passive: true });
/** a hand clears a patch of glass on the free side of the first screen */
function sweep(now) { const y0 = scrollY, r = small ? [[.30, .400], [.94, .375], [.97, .415], [.34, .435], [.40, .47], [.95, .45]] : [[.52, .565], [.70, .47], [.88, .36], [.955, .33], [.95, .42], [.76, .53], [.56, .635], [.70, .625], [.86, .53], [.96, .50], [.955, .60], [.80, .645]]; const pts = []; for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 8; k++) pts.push([(r[i][0] + (r[i + 1][0] - r[i][0]) * k / 8) * vw, (r[i][1] + (r[i + 1][1] - r[i][1]) * k / 8) * vh + y0]); const s = line(small ? 50 : 104, now ? pts : [], 60); s.todo = now ? null : pts; s.stay = true; for (const q of strokes) if (q !== s && q.stay) { q.stay = false; q.life = 4; q.age = 0; } }
$('#mist').onclick = () => { breath = 1; for (const s of strokes) { s.life = .8; s.age = 0; s.stay = false; } if (!still) { for (const w of writes) if (onScreen(w)) w.t = -.5; for (const q of patches) if (q.top < scrollY + vh && q.bottom > scrollY) q.n = -70; } if (!still) setTimeout(() => { if (scrollY < vh * .6) sweep(); wake(); }, 1900); wake(); };
const rnd = (a, b) => a + Math.random() * (b - a), beads = [], runners = []; const drop = document.createElement('canvas'); drop.width = drop.height = 64;
{ const x = drop.getContext('2d'), d = x.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const u = (i % 64 - 31.5) / 31.5, v = ((i >> 6) - 31.5) / 31.5, r = Math.hypot(u, v); d.data.set([u * 127 + 128, v * 127 + 128, 255 * (1 - r), r < 1 ? 255 * Math.min(1, (1 - r) * 5) : 0], i * 4); } x.putImageData(d, 0, 0); }
function rainStart() { beads.length = 0; const n = small ? 170 : 520; for (let i = 0; i < n; i++) { const big = Math.random() ** 5; beads.push({ x: rnd(0, 1), y: rnd(0, 1), r: 1.3 + big * (small ? 6 : 8.5), s: rnd(.8, 1.25) }); } }
function rain(dt, amount) {
  if (Math.random() < dt * .8 * amount && runners.length < (small ? 1 : 4)) { const x = rnd(.02, .98) * vw; if (!writes.some((w) => onScreen(w) && x > w.x + w.pad * .6 && x < w.x + w.pad + Math.max(...w.lines.map((l) => l.x - w.pad + l.w)) + w.pad * .4)) runners.push({ x, y: scrollY - 10 + rnd(0, .5) * vh, r: rnd(2.4, 4.2), v: 20, s: null, d: 0, wob: rnd(0, 9) }); }
  for (const r of runners) { r.v += (Math.random() < .03 ? rnd(-120, 40) : 60 * dt * 6); r.v = Math.max(8, Math.min(r.v, 330)); const dy = r.v * dt; r.y += dy; r.x += Math.sin(r.y * .021 + r.wob) * dy * .10; r.d += dy; if (!r.s || r.s.pts.length > 9) r.s = line(r.r * (r.s ? 1 : 1.1), [r.s ? r.s.pts.at(-1) : [r.x, r.y], [r.x, r.y]], 4.5); if (r.d > 9) { r.s.pts.push([r.x, r.y]); r.s.age = 0; r.d = 0; if (Math.random() < .32) { const b = beads[Math.floor(Math.random() * beads.length)]; b.x = (r.x + rnd(-2, 2)) / vw; b.y = ((r.y - 6) / vh) % 1; b.r = rnd(1.2, 2.6); } } }
  for (let i = runners.length; i--;) if (runners[i].y > scrollY + vh + 30 || runners[i].y > edge) runners.splice(i, 1);
}
const onScreen = (w) => w.y + w.h > scrollY && w.y < scrollY + vh;
function paint(dt) {
  M.setTransform(1, 0, 0, 1, 0, 0); M.globalCompositeOperation = 'source-over'; M.globalAlpha = 1; M.clearRect(0, 0, mask.width, mask.height); M.fillStyle = '#fff'; M.fillRect(0, 0, mask.width, mask.height);
  M.setTransform(S, 0, 0, S, 0, -scrollY * S); M.globalCompositeOperation = 'destination-out'; M.lineCap = M.lineJoin = 'round'; M.strokeStyle = '#000';
  V.setTransform(1, 0, 0, 1, 0, 0); V.clearRect(0, 0, wide.width, wide.height); V.setTransform(1 / 6, 0, 0, 1 / 6, 0, -scrollY / 6); V.lineCap = V.lineJoin = 'round';
  for (let i = strokes.length; i--;) { const s = strokes[i]; if (s.todo) { s.pts.push(...s.todo.splice(0, Math.ceil(dt * 74))); if (!s.todo.length) s.todo = null; } else if (!s.stay) s.age += dt; if (s.age > s.life) { strokes.splice(i, 1); continue; } rub(s.pts, s.w, Math.min(1, (1 - s.age / s.life) * 1.6) * .97); }
  let wiping = false; for (const q of patches) if (q.top < scrollY + vh && q.bottom > scrollY) { if (q.n < q.pts.length && q.top < scrollY + vh * .82) { q.n += dt * 62; wiping = true; } if (q.n > 1) rub(q.pts.slice(0, Math.floor(q.n)), q.w, .97); }
  M.globalCompositeOperation = 'source-over'; M.globalAlpha = 1; for (const [x, y, w, h] of keeps) if (y + h > scrollY && y < scrollY + vh) nine(x - 20, y - 14, w + 40, h + 28, 26);
  M.globalCompositeOperation = 'destination-out'; let writing = wiping;
  for (const w of writes) {
    if (!onScreen(w)) continue; const seen = w.y + w.pad + w.size * .6 < scrollY + vh * .9; if (seen && w.t < 9) { w.t += dt; writing = true; }
    const p = Math.max(0, w.t) / w.dur; if (p <= 0) continue;
    if (p >= 1) M.drawImage(w.c, w.x, w.y, w.w, w.h); else { const tot = w.lines.reduce((a, l) => a + l.w, 0); let left = p * tot; for (const l of w.lines) { const q = Math.min(l.w, left); if (q <= 0) break; left -= l.w; const sx = (l.x - w.pad * .4) * S, sw = (q + w.pad * .4) * S, sy = (l.y - w.size * .82) * S, sh = w.size * 1.12 * S; M.drawImage(w.c, sx, sy, sw, sh, w.x + sx / S, w.y + sy / S, sw / S, sh / S); } }
    const g = Math.max(0, w.t - w.dur); for (const r of w.runs) { const len = r.len * (1 - Math.exp(-g * r.k * .55)); if (len < 1) continue; M.lineWidth = r.w; M.globalAlpha = .9; M.beginPath(); M.moveTo(w.x + r.x, w.y + r.y); M.lineTo(w.x + r.x + Math.sin(len * .05) * 1.4, w.y + r.y + len); M.stroke(); M.globalAlpha = 1; r.tip = [w.x + r.x + Math.sin(len * .05) * 1.4, w.y + r.y + len]; }
  }
  if (loop) { loop.t = Math.min(1, loop.t + dt * 2.2); if (loop.t < 1) writing = true; M.lineWidth = small ? 3.6 : 5; M.beginPath(); const N = Math.ceil(loop.t * 46); for (let i = 0; i <= N; i++) { const a = -2.2 + (i / 46) * 6.75, k = 1 + (i / 46) * .055; M.lineTo(loop.x + Math.cos(a) * loop.a * k, loop.y + Math.sin(a) * loop.b * k); } M.stroke(); }
  if (breath > 0) { breath = Math.max(0, breath - dt * .8); M.globalCompositeOperation = 'source-over'; M.globalAlpha = Math.min(1, breath * 1.5); M.fillRect(0, scrollY, vw, vh); M.globalAlpha = 1; writing = true; }
  W.setTransform(1, 0, 0, 1, 0, 0); W.clearRect(0, 0, wet.width, wet.height); W.scale(S, S);
  for (const b of beads) { let y = (b.y * vh - scrollY) % vh; if (y < 0) y += vh; const x = b.x * vw; if (keeps.some((k) => x > k[0] - 6 && x < k[0] + k[2] + 6 && y + scrollY > k[1] - 6 && y + scrollY < k[1] + k[3] + 6) || writes.some((w) => onScreen(w) && w.hit(x - w.x, y + scrollY - w.y))) continue; W.drawImage(drop, x - b.r, y - b.r * b.s, b.r * 2, b.r * 2 * b.s); }
  for (const r of runners) W.drawImage(drop, r.x - r.r, r.y - scrollY - r.r * 1.5, r.r * 2, r.r * 2.9);
  for (const w of writes) if (onScreen(w)) for (const r of w.runs) if (r.tip && w.t > w.dur) W.drawImage(drop, r.tip[0] - r.w * .95, r.tip[1] - scrollY - r.w, r.w * 1.9, r.w * 2.4);
  return writing;
}
function rub(pts, w, a) { if (!pts.length) return; for (const [c, k] of w > 30 ? [[M, 0], [V, 10]] : [[M, 0]]) { c.globalAlpha = a; c.lineWidth = w + k; c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 1) c.lineTo(pts[0][0] + .1, pts[0][1]); for (let j = 1; j < pts.length; j++) c.lineTo(...pts[j]); c.stroke(); } }
function nine(x, y, w, h, e) { const s = 36; for (const [sx, sw, dx, dw] of [[0, s, x, e], [s, 96 - 2 * s, x + e, w - 2 * e], [96 - s, s, x + w - e, e]]) for (const [sy, sh, dy, dh] of [[0, s, y, e], [s, 96 - 2 * s, y + e, h - 2 * e], [96 - s, s, y + h - e, e]]) M.drawImage(soft, sx, sy, sw, sh, dx, dy, dw, dh); }

// ---------- WebGL
const prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
const texture = (src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t; };
const target = (w, h) => { const t = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
let P, tex, tM, tD, tW, full, mid, mid2, half, half2;
function sizeScene() { for (const q of [full, mid, mid2, half, half2]) if (q) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); } const w = small ? 540 : 1280, h = Math.round(w / asp); full = target(w, h); mid = target(w >> 1, h >> 1); mid2 = target(w >> 1, h >> 1); half = target(w >> 2, h >> 2); half2 = target(w >> 2, h >> 2); }
const pass = (q, to, bind) => { gl.useProgram(q.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height); bind(q.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const use = (i, t, u) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
const lamps = [...Array(12)].map((_, i) => ({ x: (i + Math.random() * .8) / 12 * 1.2 - .1, y: i % 3 ? rnd(.405, .44) : rnd(.47, .54), r: i % 3 ? rnd(.011, .020) : rnd(.018, .028), sp: rnd(.02, .05), c: [[1, .66, .28], [1, .74, .40], [1, .20, .09], [1, .88, .70]][i % 4], a: rnd(.6, 1) }));
const trees = [0, 1, 2, 3].map((i) => ({ x: rnd(-1.4, 1.4), h: rnd(.62, .98), k: i % 3, sp: rnd(.10, .15) }));
let from = 0, to = 0, mixv = 1, X = .12, clearv = 0, night = 0, time = 3, last = 0, running = false; const times = (window.__frames = []);
function frame(now) {
  const raw = (now - last) / 1000, dt = still ? .016 : Math.min(.12, raw || .016); last = now; if (!still) time += dt; const end = root.scrollHeight - vh, y = scrollY;
  let want = PLACES.indexOf(asked ?? 'x'); if (want < 0) want = y < vh * 1.2 ? 0 : y < vh * 3 ? 1 : y < vh * 5.6 ? 2 : 0; const near = edge - y < vh * 1.15; if (near) want = 3;
  if (mixv >= 1 && want !== to) { from = to; to = want; mixv = 0; } mixv = still ? 1 : Math.min(1, mixv + dt * (asked || near ? 1.5 : .5)); const e = mixv * mixv * (3 - 2 * mixv), k = still ? 1 : Math.min(1, dt * 1.6);
  clearv += ((near ? 1 : 0) - clearv) * k; night += ((want === 2 ? 1 : 0) - night) * k; if (!still) X += dt * .011;
  const writing = paint(dt); if (!still) rain(dt, near ? .3 : 1);
  gl.bindTexture(gl.TEXTURE_2D, tM); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask); gl.bindTexture(gl.TEXTURE_2D, tW); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wide); gl.bindTexture(gl.TEXTURE_2D, tD); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wet); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const lim = asp / 2 + .55; for (const t of trees) { if (!still) t.x -= t.sp * dt * 1.5; if (t.x < -lim) { t.x = lim + rnd(0, 1.2); t.h = rnd(.6, 1); t.k = Math.floor(rnd(0, 3)); } } for (const l of lamps) { if (!still) l.x -= l.sp * dt * .8; if (l.x < -.1) { l.x = 1.1; } }
  pass(P.scene, full, (u) => { use(0, tex[from], u.tA); use(1, tex[to], u.tB); use(2, tex[4], u.tNear); gl.uniform1f(u.uMix, e); gl.uniform1f(u.uX, X); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uClear, clearv); gl.uniform1f(u.uNight, night); gl.uniform1f(u.uT, time); gl.uniform1f(u.uLift, (small ? .30 : .20) + clearv * (small ? .22 : .17)); gl.uniform4fv(u.uTree, trees.flatMap((t) => [t.x, t.h, t.k, 0])); });
  const b = small ? 1.1 : 1.5; for (const [from2, k2] of [[full, .55], [mid, 1], [mid, 1.7]]) { const fo = k2 * (small ? .8 : 1) * (1 - clearv * .8); pass(P.blur, mid2, (u) => { use(0, from2.t, u.t); gl.uniform2f(u.d, fo / mid.w, 0); }); pass(P.blur, mid, (u) => { use(0, mid2.t, u.t); gl.uniform2f(u.d, 0, fo / mid.h); }); } let src = mid.t; for (let i = 0; i < 3; i++) { pass(P.blur, half2, (u) => { use(0, src, u.t); gl.uniform2f(u.d, b * (i + 1) * .8 / half.w, 0); }); pass(P.blur, half, (u) => { use(0, half2.t, u.t); gl.uniform2f(u.d, 0, b * (i + 1) * .8 / half.h); }); src = half.t; }
  pass(P.glass, null, (u) => { use(0, mid.t, u.tS); use(1, half.t, u.tB); gl.uniform1f(u.uHz, (small ? .30 : .20) + .19); use(2, tM, u.tM); use(3, tD, u.tD); use(4, tW, u.tW); gl.uniform2f(u.uR, vw, vh); gl.uniform1f(u.uY, y); gl.uniform1f(u.uEdge, edge - y); gl.uniform1f(u.uNight, night); gl.uniform1f(u.uClear, clearv); gl.uniform1f(u.uT, time % 10); gl.uniform4fv(u.uL, lamps.flatMap((l) => [l.x, l.y, l.r, l.a * (1 - clearv) * (.45 + .75 * night)])); gl.uniform3fv(u.uC, lamps.flatMap((l) => l.c)); });
  if (raw < .5) times.push(raw * 1000); if ((still && !writing) || document.hidden) { running = false; return; } requestAnimationFrame(frame);
}
function wake() { if (P && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

// ---------- rain sound, only when asked
let ac, gain; $('#rain').onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); e.target.textContent = `Rain sound: ${on ? 'on' : 'off'}`; if (!ac) { ac = new AudioContext(); const n = ac.sampleRate * 4, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = a * .96 + w * .04; d[i] = a * 1.6 + w * .10; } for (let k = 0; k < 260; k++) { const at = Math.floor(Math.random() * (n - 900)), f = rnd(500, 1700), v = rnd(.04, .22); for (let i = 0; i < 800; i++) d[at + i] += Math.sin(i / ac.sampleRate * 6.283 * f) * Math.exp(-i / 130) * v; } } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; gain = ac.createGain(); gain.gain.value = 0; s.connect(gain).connect(ac.destination); s.start(); } gain.gain.linearRampToValueAtTime(on ? .35 : 0, ac.currentTime + .8); };

const image = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `a/${n}.webp`; });
if (gl) {
  const [imgs] = await Promise.all([Promise.all([...PLACES, 'near'].map(image)), document.fonts.load('700 40px Hand'), document.fonts.load('400 40px Code')]);
  P = { scene: prog(SCENE), blur: prog(BLUR), glass: prog(GLASS) }; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tex = imgs.map(texture); tM = texture(); tD = texture(); tW = texture(); layout(); rainStart(); root.classList.add('gl'); sweep(still); wake(); root.dataset.ready = '1';
  const tel = $$('.open>p'), show = () => { for (const p of tel) p.classList.toggle('up', p.getBoundingClientRect().bottom < vh * (small ? .31 : .46)); }; show(); addEventListener('scroll', () => { show(); wake(); }, { passive: true }); document.addEventListener('visibilitychange', wake);
  let rt, lw = vw; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { layout(); wake(); }, 160); }).observe(document.body); addEventListener('resize', () => { if (root.clientWidth !== lw || !small) { lw = root.clientWidth; clearTimeout(rt); rt = setTimeout(() => { layout(); wake(); }, 160); } });
}
