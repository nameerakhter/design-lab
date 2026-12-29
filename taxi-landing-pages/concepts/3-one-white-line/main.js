import { bookingForm } from './form.js';
import { block, diamond, fold, hash, kolam, random } from './kolam.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let vw = root.clientWidth, small = vw < 760;
const floor = document.createElement('canvas'); { // cement floor with red oxide: cloudy, rubbed smooth, hair cracks
  floor.width = floor.height = 512; const x = floor.getContext('2d'), d = x.createImageData(512, 512), r = random(5), G = [8, 16, 64].map((n) => ({ n, v: [...Array(n * n)].map(r) }));
  const nz = (g, u, v) => { const a = u * g.n, b = v * g.n, i = Math.floor(a), j = Math.floor(b), f = a - i, h = b - j, s = f * f * (3 - 2 * f), t = h * h * (3 - 2 * h), q = (m, n) => g.v[((n + g.n) % g.n) * g.n + (m % g.n)]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
  for (let i = 0; i < 512 * 512; i++) { const u = (i % 512) / 512, v = (i >> 9) / 512, k = nz(G[0], u, v) * .5 + nz(G[1], u, v) * .3 + nz(G[2], u, v) * .2 - .5 + (r() - .5) * .16; d.data.set(k > 0 ? [255, 190, 130, k * 34] : [30, 0, 0, -k * 62], i * 4); }
  x.putImageData(d, 0, 0); root.style.setProperty('--floor', `url(${floor.toDataURL()})`);
}
{ const c = document.createElement('canvas'); c.width = c.height = 1050; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.filter = 'blur(3px)'; x.strokeStyle = '#2a0503'; x.lineCap = 'round'; // shadow of a palm
  for (let f = 0; f < 6; f++) { const a = .42 + f * .40, L = 420 + (f % 3) * 60; let px = 575, py = 70; for (let i = 0; i < 34; i++) { const t = i / 34, b = a + t * t * .8, nx = px + Math.cos(b) * -L / 34, ny = py + Math.sin(b) * L / 34; x.lineWidth = 5 * (1 - t) + 1; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); if (i > 4) for (const s of [1, -1]) { const l = 112 * Math.sin(Math.PI * Math.min(1, t * .9 + .14)) + 12, q = Math.PI - b + s * (1.0 - t * .35); x.lineWidth = 4.6; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(q) * l * .6, py + Math.sin(q) * l * .6, px + Math.cos(q) * l * .95, py + Math.sin(q) * l * .95 + l * .16); x.stroke(); } px = nx; py = ny; } }
  root.style.setProperty('--palm', `url(${c.toDataURL()})`); }

// ---------- rice flour: the line is made of grains, and only the new grains are drawn in a frame
class Flour {
  constructor(host) { this.host = host; this.jobs = []; this.c = null; this.on = false; }
  open() { if (this.c) return; const r = this.host.getBoundingClientRect(), q = Math.min(devicePixelRatio, small ? 1.6 : 1.5); this.c = document.createElement('canvas'); this.c.className = 'flour'; this.c.setAttribute('aria-hidden', 'true'); this.c.width = r.width * q; this.c.height = r.height * q; this.c.style.cssText = `width:${r.width}px;height:${r.height}px`; this.x = this.c.getContext('2d'); this.x.scale(q, q); this.host.prepend(this.c); this.jobs = plans[this.host.dataset.draw](this.host, r); this.rnd = random(11); }
  close() { this.c?.remove(); this.c = null; this.jobs = []; }
  step(dt) { let busy = false; for (const j of this.jobs) { if (j.wait > 0 && !still) { j.wait -= dt; busy = true; continue; } if (j.i >= j.n) continue; busy = true; const to = still ? j.n : Math.min(j.n, j.i + Math.max(1, Math.ceil(j.n * dt / j.time))); j.draw(this.x, j.i, to, this.rnd); j.i = to; } return busy; }
}
/** a line through points, w = width */
function line(pts, w, time, wait = 0) {
  const P = []; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(d / 1.5)); for (let k = 0; k < n; k++) P.push(ax + (bx - ax) * k / n, ay + (by - ay) * k / n); }
  const n = P.length / 2; return { i: 0, n, time, wait, draw(x, a, b, r) {
    x.lineCap = 'round'; x.strokeStyle = 'rgba(40,4,0,.20)'; x.lineWidth = w * 1.1; x.beginPath(); for (let i = Math.max(0, a - 1); i < b; i++) x.lineTo(P[i * 2] + 1.6, P[i * 2 + 1] + 2.2); x.stroke();
    x.strokeStyle = 'rgba(251,241,226,.80)'; for (let i = Math.max(1, a); i < b; i += 5) { x.lineWidth = w * (.50 + .22 * Math.sin(i * .043) * Math.sin(i * .011 + 2) + r() * .10); x.beginPath(); x.moveTo(P[i * 2 - 2], P[i * 2 - 1]); for (let k = i; k < Math.min(b, i + 6); k++) x.lineTo(P[k * 2], P[k * 2 + 1]); x.stroke(); }
    for (let i = a; i < b; i++) for (let k = 0; k < 4; k++) { const g = (r() + r() + r() - 1.5) * w * .86, h = (r() + r() + r() - 1.5) * w * .86, s = .5 + r() * 1.1, v = r(); x.fillStyle = v > .82 ? '#fff' : v > .3 ? '#fbf1e2' : '#e9cdb4'; x.globalAlpha = .55 + r() * .45; x.fillRect(P[i * 2] + g, P[i * 2 + 1] + h, s, s); } x.globalAlpha = 1; } };
}
/** the dots are put down first, in rows, as at the door */
function dots(list, r, time, wait = 0) { return { i: 0, n: list.length, time, wait, draw(x, a, b, q) { for (let i = a; i < b; i++) for (let k = 0; k < 34; k++) { const u = q() * 6.3, d = Math.sqrt(q()) * r * (q() > .9 ? 1.6 : 1); x.fillStyle = q() > .5 ? '#fff' : '#fbf1e2'; x.fillRect(list[i][0] + Math.cos(u) * d, list[i][1] + Math.sin(u) * d, 1.1, 1.1); } } }; }
/** letters filled with flour, from left to right */
function filled(text, bx, time, wait) {
  const c = document.createElement('canvas'), W = Math.ceil(bx.w), H = Math.ceil(bx.h); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); let s = H * 1.18; x.font = `${s}px Rozha`; s *= Math.min(1, (W * .96) / x.measureText(text).width); x.font = `${s}px Rozha`; x.textAlign = 'center'; x.fillText(text, W / 2, H / 2 + s * .33);
  const d = x.getImageData(0, 0, W, H).data, inside = (a, b) => a >= 0 && b >= 0 && a < W && b < H && d[((b | 0) * W + (a | 0)) * 4 + 3] > 110;
  return { i: 0, n: W, time, wait, draw(g, a, b, r) { for (let i = a; i < b; i++) for (let y = 0; y < H; y++) { if (!inside(i, y)) continue; const e = !inside(i - 3, y) || !inside(i + 3, y) || !inside(i, y - 3) || !inside(i, y + 3); g.fillStyle = 'rgba(40,4,0,.10)'; g.fillRect(bx.x + i + 1.5, bx.y + y + 2, 1, 1); for (let k = 0; k < (e ? 3 : 1); k++) if (e || r() < .74) { const v = r(); g.fillStyle = v > .75 ? '#fff' : v > .22 ? '#fbf1e2' : '#e4c3a6'; const j = e ? 2.6 : 1.4; g.fillRect(bx.x + i + (r() - .5) * j, bx.y + y + (r() - .5) * j, .8 + r() * .8, .8 + r() * .8); } } } };
}
const inBox = (el, host) => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
const place = (loops, k, x, y) => loops.map((l) => l.map(([a, b]) => [a * k + x, b * k + y]));
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); const svg = (d, k = 1, x = 0, y = 0) => { probe.setAttribute('d', d); const L = probe.getTotalLength(), n = Math.ceil(L * k / 4), o = []; for (let i = 0; i <= n; i++) { const p = probe.getPointAtLength(L * i / n); o.push([p.x * k + x, p.y * k + y]); } return o; };
const begin = (l, x, y) => { let b = 0, d = 1e9; l.forEach((p, i) => { const q = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (q < d) { d = q; b = i; } }); return [...l.slice(b), ...l.slice(1, b + 1)]; };

let form, seedText = '';
const width = () => (small ? 3.6 : Math.max(4.6, vw / 290));
const plans = {
  // the doorstep: a border of dots around the form
  door(host, r) {
    const head = small ? 58 : 72, cols = small ? 11 : 24, k = r.width / (cols + (small ? .1 : .3)), rows = Math.floor((r.height - head - 8) / k), side = small ? 1 : 3, door = $('.door'), oy = head + (r.height - head - rows * k) / 2 + k / 2;
    door.style.cssText = `width:${(cols - side * 2 - .7) * k}px;transform:translate(-50%,-50%);top:${head + (r.height - head) / 2}px`;
    const cap = !small && door.offsetHeight < (rows - 4.4) * k ? 2 : 1, all = block(cols, rows).filter(([x, y]) => x < side || y < cap || x >= cols - side || y >= rows - cap), ox = r.width / 2 - (cols - 1) * k / 2;
    const loops = place(kolam(all, hash(seedText), { turn: small ? .34 : .36, mirror: fold(cols - 1, rows - 1), tries: 500 }), k, ox, oy); host.loops = loops.length;
    return [dots(all.map(([x, y]) => [x * k + ox, y * k + oy]), small ? 2.6 : 3.6, .5), ...loops.map((l) => line(begin(l, r.width / 2, r.height), width(), small ? 2.4 : 3.6, .25))];
  },
  offers(host, r) { const w = width(), m = r.width / 2, a = $$('.num', host).map((e) => inBox(e, host)), h2 = inBox($('h2', host), host); return [line(small ? [[m, 0], [m, 64]] : svg(`M${m} 0 C${m} 50 ${m - 60} 46 ${m - 40} 84 A40 40 0 1 0 ${m + 40} 84 C${m + 60} 46 ${m} 60 ${m} 118`), w, .8), ...a.map((b, i) => filled(['15%', '10%'][i], b, 1.5, .3 + i * .5)), line(svg(small ? `M${m} ${r.height - 70} L${m} ${r.height}` : `M${m} ${h2.y + h2.h + 30} C${m} ${h2.y + h2.h + 150} ${m - 46} ${r.height * .5} ${m} ${r.height * .56} S${m + 46} ${r.height * .8} ${m} ${r.height}`), w, 1.2, .8)]; },
  // each step adds a row of dots
  how(host, r) {
    const b = inBox($('.grow', host), host), w = width(), out = []; const n = 4;
    for (let i = 0; i < n; i++) {
      const s = i + 1, cell = small ? 23 : Math.min(b.h / 4.3, b.w / n / 4.6), cx = small ? b.x + b.w / 2 : b.x + b.w * (i + .5) / n * 1.0, cy = small ? b.y + 85 + i * 170 : b.y + b.h / 2, D = block(s, s), l = place(kolam(D, 31 + i * 5, { turn: i > 2 ? .22 : 0, mirror: fold(s - 1, s - 1, true) }), cell, cx - (s - 1) * cell / 2, cy - (s - 1) * cell / 2);
      out.push(dots(D.map(([x, y]) => [x * cell + cx - (s - 1) * cell / 2, y * cell + cy - (s - 1) * cell / 2]), small ? 2.4 : 3.6, .3, i * .55), ...l.map((q) => line(begin(q, small ? cx : cx - 999, small ? cy - 999 : cy), w, .5 + i * .35, .2 + i * .55)));
      if (i < n - 1) out.push(line(small ? [[cx, cy + s * cell / 2], [cx, cy + 170 - (s + 1) * cell / 2]] : [[cx + s * cell / 2, cy], [cx + b.w / n - (s + 1) * cell / 2, cy]], w, .25, .6 + i * .55));
    }
    return out;
  },
  // the real places, by latitude and longitude
  map(host, r) {
    const b = inBox($('.map', host), host), H = small ? vw * 1.2 : b.h, W = small ? b.w : b.w, k = small ? Math.min(W / 5.2, H / 6.3) : Math.min((W - 190) / 4.1, H / 6.3), at = (la, lo) => [small ? b.x + W * .385 + (lo - 78.35) * k * .98 : b.x + W - 190 + (lo - 80.27) * k * .98, b.y + H * .06 + (13.95 - la) * k], w = width(), R = small ? 12 : 21;
    const li = $$('.map li', host), P = li.map((e) => at(...e.dataset.at.split(',').map(Number))), home = at(13.08, 80.27), stops = [home, ...P, home], pts = [];
    if (!small) li.forEach((e, i) => { const s = e.dataset.side, g = R + 14, tl = s === 'tl'; e.style.left = `${P[i][0] - b.x + (s === 'l' ? -g : s === 'r' ? g : tl ? 16 : 0)}px`; e.style.top = `${P[i][1] - b.y + (s === 't' || tl ? -R - 6 : s === 'b' ? R + 8 : 0)}px`; e.style.transform = `translate(${s === 'l' || tl ? '-100%' : s === 'r' ? '0' : '-50%'},${s === 't' || tl ? '-100%' : s === 'b' ? '0' : '-50%'})`; e.style.textAlign = s === 'l' || tl ? 'right' : s === 'r' ? 'left' : 'center'; });
    const hm = $('.home', host); hm.style.left = `${home[0] - b.x + R * (small ? 1.7 : 2)}px`; hm.style.top = `${home[1] - b.y - (small ? 10 : 22)}px`;
    for (let i = 0; i < stops.length; i++) { // around each dot, then on to the next
      const p = stops[i], q = stops[i + 1], o = stops[i - 1] ?? stops.at(-2), a0 = Math.atan2(o[1] - p[1], o[0] - p[0]), a1 = q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : a0; const s = a0 + .9; let e = a1 - .9; while (e < s + Math.PI * 1.02) e += 2 * Math.PI; for (let j = 0; j <= 40; j++) { const a = s + (e - s) * j / 40; pts.push([p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R]); }
      if (q) { const ax = pts.at(-1), bb = Math.atan2(p[1] - q[1], p[0] - q[0]) + .9, bx = [q[0] + Math.cos(bb) * R, q[1] + Math.sin(bb) * R], D = Math.hypot(bx[0] - ax[0], bx[1] - ax[1]), side = (i % 2 ? 1 : -1) * D * .055, nx = -(bx[1] - ax[1]) / D, ny = (bx[0] - ax[0]) / D; for (let j = 1; j < 40; j++) { const t = j / 40, y = Math.sin(t * Math.PI * 2) * side; pts.push([ax[0] + (bx[0] - ax[0]) * t + nx * y, ax[1] + (bx[1] - ax[1]) * t + ny * y]); } }
    }
    const coast = [[14.6, 80.17], [14.0, 80.17], [13.5, 80.30], [13.08, 80.42], [12.6, 80.24], [11.94, 79.95], [11.4, 79.88], [10.8, 79.95], [10.28, 79.93], [10.15, 79.40], [9.7, 79.05], [9.28, 79.22], [9.15, 78.55], [8.75, 78.25], [8.35, 78.10], [8.07, 77.56], [8.45, 76.92], [9.2, 76.42], [10.0, 76.16], [10.9, 75.85], [11.8, 75.38], [12.5, 74.95]].map((q) => at(...q)), cd = []; for (let i = 1; i < coast.length; i++) { const [a, c] = [coast[i - 1], coast[i]], n = Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / (small ? 11 : 17)); for (let j = 0; j < n; j++) cd.push([a[0] + (c[0] - a[0]) * j / n, a[1] + (c[1] - a[1]) * j / n]); }
    const boxes = small ? [] : [...li, hm].map((e) => inBox(e, host)), free = (p) => !boxes.some((q) => p[0] > q.x - 8 && p[0] < q.x + q.w + 8 && p[1] > q.y - 6 && p[1] < q.y + q.h + 6);
    return [dots(cd.filter((p) => p[1] > b.y - 30 && p[0] > b.x + (small ? -10 : 30) && free(p)), 1.8, .8), dots([home, ...P], small ? 4 : 6.5, .5, .2), line(pts, w, 4.2, .6)];
  },
  marks(host) {
    const M = [['M0 84 L20 84 C20 56 58 56 58 84 L150 84 C150 56 188 56 188 84 L208 82 C214 60 200 52 160 46 C138 20 122 12 92 12 C62 12 52 26 40 44 C16 46 4 54 4 84 M39 84 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0', 210, 98], ['M10 14 L110 14 C70 14 70 66 24 66 L16 66 C50 74 74 112 92 134 M10 40 L110 40', 120, 140], ['M120 26 A56 56 0 1 0 136 72 M136 72 C128 60 124 60 112 58 M124 4 L120 28 L96 24 M80 36 L80 72 L104 86', 140, 132]], w = width() * 1.15;
    const grid = $$('.mark', host).flatMap((e) => { const b = inBox(e, host), g = small ? 30 : 52, nx = Math.floor(b.w / g / 2), ny = Math.floor(b.h / g / 2), o = []; for (let y = -ny; y <= ny; y++) for (let x = -nx; x <= nx; x++) if (Math.abs(x) + Math.abs(y) <= nx + 1) o.push([b.x + b.w / 2 + x * g, b.y + b.h / 2 + y * g]); return o; });
    return [dots(grid, small ? 2 : 2.8, .7), ...$$('.mark', host).flatMap((e, i) => { const b = inBox(e, host), [d, mw, mh] = M[i], k = Math.min(b.w / mw, b.h / mh) * .84, x = b.x + (b.w - mw * k) / 2, y = b.y + (b.h - mh * k) / 2; const full = [d.split(/(?= M)/)].flat(); let t = .2 + i * .5; const o = full.map((q) => { const l = line(svg(q.trim().startsWith('M') && !q.includes(' m') ? q : q, k, x, y), w, Math.max(.4, svg(q).length / 60), t); t += l.time; return l; }); if (!i) o.push(line(svg('M182 84 a13 13 0 1 0 -26 0 a13 13 0 1 0 26 0', k, x, y), w, .5, t)); return o; })];
  },
  chain(host, r) { const k = small ? 34 : 54, n = Math.max(5, Math.floor((r.width - 40) / k)) | 1, D = block(n, 2), ox = r.width / 2 - (n - 1) * k / 2, l = place(kolam(D, 77, { turn: .3, mirror: fold(n - 1, 1) }), k, ox, small ? 40 : 70); return [dots(D.map(([x, y]) => [x * k + ox, y * k + (small ? 40 : 70)]), 3, .4), ...l.map((q) => line(q, width(), 2.4, .2))]; },
  lamps(host) {
    const b = inBox($('.call', host), host), k = small ? 40 : Math.min(74, b.h / 11.5), c = Math.ceil(b.w / k / 2) - (small ? 0 : 1), q = Math.floor(b.h / k / 2) - 1, D = []; for (let y = -q; y <= q; y++) for (let x = -c; x <= c; x++) { const e = (Math.abs(x) / c) ** 2 * (small ? .3 : 1) + (Math.abs(y) / q) ** 2; if (e <= 1.02 && (Math.abs(y) > (small ? 2 : 2) || Math.abs(x) * k > (small ? 1e4 : vw * .33))) D.push([x, y]); }
    const X = b.x + b.w / 2, Y = b.y + b.h / 2, l = place(kolam(D, 2026, { turn: .3, mirror: fold(0, 0) }), k, X, Y); $$('.lamp', host).forEach((e) => e.remove());
    const glow = { i: 0, n: 1, time: .1, wait: 2.6, draw(g) { g.globalCompositeOperation = 'lighter'; for (const [x, y] of D) if ((x + y) % 4 === 0 && (x - y) % 4 === 0) { const a = X + x * k, d = Y + y * k, f = g.createRadialGradient(a, d, 0, a, d, k * 1.5); f.addColorStop(0, 'rgba(255,190,80,.75)'); f.addColorStop(.12, 'rgba(255,140,40,.38)'); f.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = f; g.fillRect(a - k * 2, d - k * 2, k * 4, k * 4); g.fillStyle = '#fff3cf'; g.beginPath(); g.ellipse(a, d - 3, 3.4, 7, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; } };
    return [dots(D.map(([x, y]) => [x * k + X, y * k + Y]), 3.2, .6), ...l.map((p) => line(p, width(), 3.4, .3)), glow];
  },
};

const beds = $$('[data-draw]').map((e) => new Flour(e)); let last = 0, running = false; const times = (window.__frames = []);
function frame(now) { const raw = (now - last) / 1000, dt = Math.min(.25, raw || .016); last = now; let busy = false; for (const b of beds) if (b.on) busy = b.step(dt) || busy; if (raw < .5) times.push(raw * 1000); if (busy) requestAnimationFrame(frame); else running = false; }
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
const watch = new IntersectionObserver((es) => { for (const e of es) { const b = beds.find((q) => q.host === e.target); if (e.isIntersecting) { b.open(); b.on = true; } else { b.on = false; b.close(); } } wake(); }, { rootMargin: '-12% 0px -12% 0px' });

let timer; const redraw = () => { const f = form.values, t = [form.trip(), f.from.value, f.to.value, f.date.value].join('|').toLowerCase(); if (t === seedText) return; seedText = t; clearTimeout(timer); timer = setTimeout(() => { const b = beds[0], old = b.c; if (!old) return; b.c = null; b.open(); if (still) old.remove(); else old.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(7px)', transform: 'translateY(8px)' }], { duration: 520, fill: 'forwards' }).onfinish = () => old.remove(); wake(); }, 420); };
form = bookingForm($('#book'), { onTrip: redraw, onInput: redraw }); { const f = form.values; seedText = [form.trip(), '', '', 'first'].join('|'); void f; }
await document.fonts.load('40px Rozha'); await document.fonts.ready; for (const b of beds) watch.observe(b.host); root.dataset.ready = '1';
let rt; addEventListener('resize', () => { if (root.clientWidth === vw) return; clearTimeout(rt); rt = setTimeout(() => { vw = root.clientWidth; small = vw < 760; for (const b of beds) if (b.c) { b.close(); b.open(); } wake(); }, 200); });
