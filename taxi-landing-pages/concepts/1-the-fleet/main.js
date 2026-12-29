import * as THREE from 'three';
import { bookingForm } from './form.js';
import { SHAPE, word } from './shapes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TRIPS = [['Trichy', 5520, 'tiruchirappalli'], ['Vellore', 2000, 'vellore'], ['Pondicherry', 2950, 'pondicherry'], ['Coimbatore', 8300, 'coimbatore'], ['Madurai', 7350, 'madurai'], ['Tirumala', 3300, 'tirupati'], ['Tiruvannamalai', 3280, 'tiruvannamalai'], ['Bangalore', 5600, 'bangalore'], ['Salem', 5770, 'salem']];
$('#rows').innerHTML = TRIPS.map(([n, p, s]) => `<li><a href="#${s}"><span class="n">Chennai to ${n} at Rs.${p}<small>One-way taxi</small></span><span class="queue" data-n="${Math.round(p / 300)}"></span></a></li>`).join('');

let hero = 'thirty', touched = false;
const form = bookingForm($('#book'), {
  onTrip: (t) => { touched = true; hero = t; setHero(); },
  onInput: () => { if (hero === 'rental') setHero(); },
});
$('#book').addEventListener('click', (e) => { if (e.target.name === 'trip' && !touched) { touched = true; hero = e.target.value; setHero(); } });

// ---------- page and lot share one scale: ppm = screen pixels for one metre
let vw, vh, ppm, small, stages = [], keeps = [], nightZ = 1e6;
const canvas = $('#lot'), gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 900);
const HAZE = new THREE.Color('#c9b9a4'); { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#6fa6c4'); g.addColorStop(.3, '#b9cfd2'); g.addColorStop(.5, '#c9b9a4'); g.addColorStop(1, '#c9b9a4'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace; } scene.fog = new THREE.Fog(HAZE, 1e4, 1e5);
const sun = new THREE.DirectionalLight('#fff1d8', 2.75), sky = new THREE.HemisphereLight('#eaf1ff', '#6f6a62', 1.75);
sun.castShadow = true; scene.add(sun, sun.target, sky);
const shared = { uNight: { value: 1e6 }, uTime: { value: 0 } };
const NIGHT = `uniform float uNight;varying vec3 vW;float nightAt(vec3 p){return smoothstep(-.9,.9,p.z-uNight-p.x*.09);}`;
const DARK = `{float n=nightAt(vW);gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(.055,.066,.11),n);}`;

const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshLambertMaterial());
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
ground.material.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, shared);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NIGHT}
    float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    float fb(vec2 p){return vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*9.)*.08;}`)
    .replace('#include <map_fragment>', `
    vec2 p=vW.xz; float aa=fb(p*.07); vec2 cell=floor(p/vec2(12.,9.)); vec2 q=abs(fract(p/vec2(12.,9.))-.5)*vec2(12.,9.); float e=min(6.-q.x,4.5-q.y);
    vec3 c=vec3(.058,.061,.064); c*=.80+.42*aa; c*=.86+.28*fb(p*2.6); c*=.74+.34*vn(p*11.)+.22*vn(p*27.);
    float w=fwidth(e); float oil=smoothstep(.66,.80,fb(p*.42+7.)); c*=1.-.30*oil;
    float seam=abs(p.x-13.+.5*fb(p*.3)); c*=1.-.35*(1.-smoothstep(.05,.05+w*1.5,seam));
    float cr=abs(fb(p*.21+40.)-.5); c*=1.-.42*(1.-smoothstep(.0,.003+w*.004,cr))*step(.45,h2(cell+3.));
    float ty=abs(length(p-vec2(cell.x*0.+sin(floor(p.y/60.))*20.,floor(p.y/60.)*60.+30.))-22.); float tr=(1.-smoothstep(.1,.24,abs(ty-.75)))*smoothstep(.45,.62,fb(p*.12+3.)); c*=1.-.34*tr;
    diffuseColor.rgb=c;`)
    .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${DARK}`);
};

// taxis are white or yellow; a digit is one of the two. One car in twelve has a colour of its own.
const PALE = ['#f6f3ec', '#f1efe9', '#e6e8e8', '#f6f3ec', '#f3eee2', '#efefec', '#dfe3e4', '#f6f3ec', '#f1efe9', '#f6f3ec', '#e9e6de', '#1f4d57'], WARM = ['#ffb300', '#ffba14', '#f7a600', '#ffb300', '#ffc02a', '#ffb300', '#f7a600', '#ffba14', '#ffb300', '#f9ad0a', '#ffb300', '#8f2417'];
const FAMILY = [PALE, WARM, PALE];
const loader = new THREE.TextureLoader(), tex = (n) => loader.loadAsync(n).then((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const cars = [], meshes = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
let beams;

const un = (b, T) => new T(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer);
async function build() {
  const s = small ? '-s' : ''; const [meta, w, k] = await Promise.all([fetch('a/cars.json').then((r) => r.json()), tex(`a/cars-w${s}.webp`), tex(`a/cars-k${s}.webp`)]);
  const total = small ? 180 : 300, names = Object.keys(meta), per = Math.ceil(total / 4);
  names.forEach((n, mi) => {
    const m = meta[n], g = new THREE.BufferGeometry(), l = m[small ? 'lo' : 'hi'], p = un(l.p, Int16Array), P = new Float32Array(p.length), nn = un(l.n, Int8Array), NN = new Float32Array(nn.length);
    for (let i = 0; i < p.length; i += 3) { P[i] = p[i] / 1e3; P[i + 1] = p[i + 2] / 1e3; P[i + 2] = -p[i + 1] / 1e3; NN[i] = nn[i] / 127; NN[i + 1] = nn[i + 2] / 127; NN[i + 2] = -nn[i + 1] / 127; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(NN, 3)); g.setIndex(new THREE.BufferAttribute(un(l.i, Uint16Array), 1));
    const mat = new THREE.MeshLambertMaterial();
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, shared, { tW: { value: w }, tK: { value: k }, uBox: { value: new THREE.Vector4(...m.box) }, uO: { value: new THREE.Vector2((mi % 2) * 1024, (mi >> 1) * 1024) } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vO,vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vN=normal;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${NIGHT}varying vec3 vO,vN;uniform sampler2D tW,tK;uniform vec4 uBox;uniform vec2 uO;
        vec3 car(vec2 a,vec3 tint){a=(a+uO)/2048.;vec3 k=texture2D(tK,a).rgb,w=texture2D(tW,a).rgb;return k*.9+max(w-k,0.)*1.5*tint;}`)
        .replace('#include <color_fragment>', `vec3 n=abs(normalize(vN));n=pow(n,vec3(5.));n/=n.x+n.y+n.z;float u=(vO.x-uBox.x)/(uBox.y-uBox.x),y=-vO.z/uBox.z,z=1.-clamp(vO.y/uBox.w,0.,1.);
        vec3 t=vColor; vec3 c=car(vec2(u*1024.,220.-y*218.),t)*n.y+car(vec2(u*1024.,445.+z*318.),t)*n.z+car(vN.x>0.?vec2(254.+y*253.,769.+z*254.):vec2(766.-y*253.,769.+z*254.),t)*n.x; diffuseColor.rgb=c*1.12;`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${DARK}{float nn=nightAt(vW);float tail=step(vO.x,uBox.x+.35)*step(.7,vO.y)*step(vO.y,1.05)*step(.5,abs(vO.z));gl_FragColor.rgb+=nn*tail*vec3(.9,.05,.02);float hd=step(uBox.y-.55,vO.x)*step(.62,vO.y)*step(vO.y,.86)*step(.5,abs(vO.z));gl_FragColor.rgb+=nn*hd*vec3(1.,.9,.65);}`);
    };
    const im = new THREE.InstancedMesh(g, mat, per); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    for (let i = 0; i < per; i++) {
      const fam = (i + mi) % 3; im.setColorAt(i, new THREE.Color(FAMILY[fam][(Math.floor(i / 3) * 5 + mi * 3) % 12]));
      const side = (i + mi) % 2 ? 1 : -1; cars.push({ im, i, fam, x: side * (90 + Math.random() * 40), z: Math.random() * 60, h: side > 0 ? Math.PI : 0, ox: 0, oz: 0, vx: 0, vz: 0, ax: 0, az: 0, t: 1, dur: 1, wait: 0, st: null, far: true });
    }
    scene.add(im); meshes.push(im);
  });
  const bg = new THREE.PlaneGeometry(15, 7); bg.rotateX(-Math.PI / 2); bg.translate(9.4, .05, 0);
  beams = new THREE.InstancedMesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: shared,
    vertexShader: 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vW=(instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
    fragmentShader: `${NIGHT}varying vec2 vU;void main(){float d=vU.x,y=abs(vU.y-.5);float a=smoothstep(.10+d*.36,.0,abs(y-.09))*exp(-d*3.)*smoothstep(0.,.03,d);gl_FragColor=vec4(vec3(1.,.83,.5)*a*.5*nightAt(vW),1.);}` }), cars.length);
  beams.frustumCulled = false; scene.add(beams);
}

// ---------- what the cars write
function targetsFor(name, w, h) {
  const l = small ? (w > 60 ? 2 : 1) : 2;
  if (name === 'hero') return hero === 'thirty' ? word('30%', w, h, small ? 2 : 3) : hero === 'rental' ? SHAPE.clock(w, h, small ? 1 : 2, ...form.values.time.value.split(':').map(Number)) : SHAPE[hero](w, h, small ? 2 : 3);
  if (name === 'o15') return word('15%', w, h, 2); if (name === 'o10') return word('10%', w, h, 2);
  if (name === 'h24') return word('24', w, h, small ? 2 : 3);
  if (name === 'pin' || name === 'clock') return SHAPE[name](w, h, 1);
  if (name === 'tick') return SHAPE.tick(w, h, small ? 0 : 1);
  if (name === 'road') return SHAPE.road(w, h, small ? 1 : 2);
  return SHAPE[name](w, h, l);
}
function layout() {
  vw = document.documentElement.clientWidth; vh = canvas.clientHeight; small = vw < 760; ppm = small ? vw / 74 : vw / 132;
  document.documentElement.style.setProperty('--m', ppm + 'px');
  gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); gl.setSize(vw, vh, false); cam.aspect = vw / vh;
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: (r.left + r.width / 2 - vw / 2) / ppm, z: (r.top + scrollY + r.height / 2) / ppm, w: r.width / ppm, h: r.height / ppm }; };
  stages = $$('[data-stage]').map((e) => { const b = box(e); return { name: e.dataset.stage, ...b, list: targetsFor(e.dataset.stage, b.w, b.h).map(([x, z, h, g]) => [x + b.x, z + b.z, h, g]), on: false }; });
  $$('.queue').forEach((e) => { const b = box(e), n = +e.dataset.n, li = box(e.closest('li')), z = small ? li.z + li.h / 2 - 4 : b.z, gap = small ? 2.42 : Math.min(2.5, b.w / 28.5); stages.push({ name: 'q', ...b, z, h: 6, list: [...Array(n)].map((_, i) => [b.x - b.w / 2 + gap * (i + .6), z, -Math.PI / 2]), on: false }); });
  keeps = $$('[data-keep]').map(box); nightZ = shared.uNight.value = ($('#foot').getBoundingClientRect().top + scrollY) / ppm + 4;
  for (const c of cars) if (c.st) c.st = null;
  const f = $('fieldset').getBoundingClientRect(); $('.tools').style.top = `${small ? $('#book').getBoundingClientRect().bottom + scrollY : f.bottom + scrollY - 45}px`;
}
function setHero() { document.body.classList.toggle('out', hero !== 'thirty'); const s = stages[0]; if (!s) return; s.list = targetsFor('hero', s.w, s.h).map(([x, z, h, g]) => [x + s.x, z + s.z, h, g]); if (s.on) call(s); wake(); }
$('#thirty').parentElement.title = '';

// cars come and go on the side of the page that has no text
const sideOf = (s) => (s.x > 5 ? 1 : s.x < -5 ? -1 : Math.random() < .5 ? -1 : 1);
let first = true;
const inView = (z, m = 0) => z > scrollY / ppm - m && z < (scrollY + vh) / ppm + m;
function call(s) {
  s.on = true; const half = vw / ppm / 2 + 5, mid = (scrollY + vh / 2) / ppm;
  const free = cars.filter((c) => !c.st || c.st === s || !inView(c.st.z, c.st.h / 2 + 4)); 
  if (free.length < s.list.length) free.push(...cars.filter((c) => !free.includes(c)).sort((a, b) => Math.abs(b.st.z - mid) - Math.abs(a.st.z - mid)).slice(0, s.list.length - free.length));
  for (const c of free) if (c.far || !inView(c.z, 8) || Math.abs(c.x) > half) { const sd = sideOf(s); c.x = sd * (half + 1 + Math.random() * 20); c.z = s.z + (Math.random() - .5) * (s.h + 14); c.h = sd > 0 ? Math.PI : 0; c.far = false; }
  const pool = new Set(free), jobs = s.list.map((t) => t).sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.z) - Math.hypot(b[0] - s.x, b[1] - s.z));
  for (const t of jobs) { let best = null, bd = 1e9; for (const c of pool) { const d = (c.x - t[0]) ** 2 + (c.z - t[1]) ** 2 + (t[3] === undefined || t[3] % 3 === c.fam ? 0 : 1e5); if (d < bd) { bd = d; best = c; } } if (!best) break; pool.delete(best); if (first) { const a = Math.atan2(t[1] - s.z, t[0] - s.x), r = 9 + Math.random() * 12; best.x = t[0] + Math.max(0, Math.cos(a)) * r + 5; best.z = t[1] + Math.sin(a) * r; best.h = t[2]; } send(best, t, s); }
  first = false;
  for (const c of pool) if (c.t < 1 || c.st === s || (Math.abs(c.x - s.x) < s.w / 2 + 3 && Math.abs(c.z - s.z) < s.h / 2 + 3)) { const sd = sideOf(s); send(c, [sd * (half + 6 + Math.random() * 20), c.z + (Math.random() - .5) * 12, sd > 0 ? 0 : Math.PI], null); }
}
function send(c, [x, z, h], st) {
  const go = Math.atan2(z - c.z, x - c.x); if (st && st.name !== 'q' && Math.cos(h - go) < 0) h += Math.PI;
  const d = Math.hypot(x - c.x, z - c.z); c.st = st; if (still) { Object.assign(c, { x, z, h, t: 1 }); return; }
  if (d < .05 && Math.abs(Math.sin((h - c.h) / 2)) < .02) return;
  Object.assign(c, { x0: c.x, z0: c.z, h0: c.h, x1: x, z1: z, h1: h, k: Math.min(d * 1.25, 46), t: 0, dur: .9 + d * .011 + Math.random() * .3, wait: Math.random() * .25 });
}

// ---------- pointer, sound, drone height
const ptr = { x: 1e4, z: 1e4, hot: 0, mx: 0 }; let low = 0, lowTo = 0, intro = still ? 0 : 1, horn = false, ac;
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ptr.x = (e.clientX - vw / 2) / ppm; ptr.sy = e.clientY; ptr.hot = 1; ptr.mx = e.clientX / vw - .5; wake(); }, { passive: true });
addEventListener('pointerdown', (e) => { if (still || e.target.closest('form,a,button')) return; ptr.x = (e.clientX - vw / 2) / ppm; ptr.sy = e.clientY; ptr.hot = 3.2; wake(); if (horn) beep(); });
function beep() { ac ??= new AudioContext(); const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; g.connect(f).connect(ac.destination); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .015); g.gain.setValueAtTime(.09, t + .16); g.gain.linearRampToValueAtTime(0, t + .22); for (const q of [392, 494]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.connect(g); o.start(t); o.stop(t + .25); } }
$('#horn').onclick = (e) => { horn = !horn; e.target.textContent = horn ? 'Horn: on' : 'Horn: off'; e.target.setAttribute('aria-pressed', horn); if (horn) beep(); };
$('#down').onclick = (e) => { lowTo = lowTo ? 0 : 1; document.body.classList.toggle('low', !!lowTo); $('.page').inert = !!lowTo; e.target.textContent = lowTo ? 'Back up' : 'Fly lower'; e.target.setAttribute('aria-pressed', !!lowTo); if (still) low = lowTo; wake(); };
addEventListener('scroll', () => wake(), { passive: true });
$('#book').addEventListener('booked', () => { hero = form.trip(); touched = true; setHero(); });

// ---------- frame
const mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const A = new THREE.Vector3(), B = new THREE.Vector3(), U = new THREE.Vector3();
function camera(dt) {
  low += (lowTo - low) * Math.min(1, dt * 2.4); if (Math.abs(low - lowTo) < .001) low = lowTo; intro = Math.max(0, intro - dt / 2.4);
  const mid = (scrollY + vh / 2) / ppm, L = ease(low), I = ease(intro) * .55; let s = stages[0];
  for (const q of stages) if (q.name !== 'q' || q.list.length > 24) if (Math.abs(q.z - mid) < Math.abs(s.z - mid)) s = q;
  const f0 = 24, H = vh / ppm / 2 / Math.tan((f0 / 2) * Math.PI / 180), t = Math.max(L, I);
  cam.fov = mix(f0, L > I ? (small ? 62 : 38) : 40, t); const a = (ptr.mx * 1.5 - .45 + (still ? 0 : Math.sin(clock * .13) * .18)) * L, R = mix(0, L > I ? 62 : 78, t), hh = mix(H, L > I ? 46 : 60, t);
  B.set(mix(0, s.x, L), 0, mix(mid, s.z, L)); A.set(B.x + Math.sin(a) * R, hh, B.z + Math.cos(a) * R + .001); U.set(0, Math.min(1, t * 3), -1 + t).normalize();
  cam.position.copy(A); cam.up.copy(U); cam.lookAt(B); cam.updateProjectionMatrix();
  scene.fog.near = mix(1e4, 90, L); scene.fog.far = mix(1e5, 420, L);
  ground.position.set(0, 0, mid); const W = Math.max(vw, vh) / ppm / 2 + 14 + 40 * L, sc = sun.shadow.camera; sc.left = -W; sc.right = W; sc.top = W; sc.bottom = -W; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
  sun.target.position.set(0, 0, mid); sun.position.set(-62, 74, mid + 46); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
}
let clock = 0, last = 0, running = false, quiet = 0; const times = (window.__frames = []);
function frame(now) {
  const raw = (now - last) / 1000, dt = Math.min(.2, raw || .016); last = now; clock += dt; let busy = low !== lowTo || intro > 0 || low > 0;
  for (const s of stages) { const v = inView(s.z, s.h / 2 + 12); if (v && !s.on) { call(s); busy = true; } else if (!v && s.on && !inView(s.z, s.h / 2 + 24)) s.on = false; }
  const pz = (scrollY + (ptr.sy ?? -1e4)) / ppm; ptr.hot *= Math.exp(-dt * 1.6); const Rr = ptr.hot > 1 ? 15 : 7.5, near = keeps.filter((k) => inView(k.z, k.h / 2 + 5));
  for (const c of cars) {
    if (c.t < 1) {
      busy = true; if (c.wait > 0) c.wait -= dt; else {
        c.t = Math.min(1, c.t + dt / c.dur); const t = c.t < .5 ? 2.2 * c.t * c.t / (1.1) : 1 - (1 - c.t) ** 2 * 2, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, d = t3 - t2, e = 1 - a;
        const cx = Math.cos(c.h0) * c.k, cz = Math.sin(c.h0) * c.k, ex = Math.cos(c.h1) * c.k, ez = Math.sin(c.h1) * c.k, nx = a * c.x0 + b * cx + e * c.x1 + d * ex, nz = a * c.z0 + b * cz + e * c.z1 + d * ez, q = 6 * t2 - 6 * t, r = 3 * t2 - 4 * t + 1, u = 3 * t2 - 2 * t;
        const hx = q * c.x0 + r * cx - q * c.x1 + u * ex, hz = q * c.z0 + r * cz - q * c.z1 + u * ez; if (hx * hx + hz * hz > .01) c.h = Math.atan2(hz, hx); c.x = nx; c.z = nz; if (c.t === 1) c.h = c.h1;
      }
    }
    let wx = 0, wz = 0;
    if (c.t < 1) for (const k of near) { const dx = c.x - k.x, dz = c.z - k.z, gx = k.w / 2 + 2 - Math.abs(dx), gz = k.h / 2 + 2 - Math.abs(dz); if (gx > 0 && gz > 0) { if (gz < gx) wz += Math.sign(dz) * gz; else wx += Math.sign(dx) * gx; } }
    c.ax += (wx - c.ax) * Math.min(1, dt * 9); c.az += (wz - c.az) * Math.min(1, dt * 9);
    const dx = c.x + c.ox - ptr.x, dz = c.z + c.oz - pz, d = Math.hypot(dx, dz) || 1; const ds = Math.min(dt, .033); let fx = -c.ox * 38 - c.vx * 9, fz = -c.oz * 38 - c.vz * 9;
    if (ptr.hot > .02 && d < Rr && !still && low < .1) { const f = (1 - d / Rr) * 210 * Math.min(1.6, ptr.hot); fx += dx / d * f; fz += dz / d * f; }
    c.vx += fx * ds; c.vz += fz * ds; c.ox += c.vx * ds; c.oz += c.vz * ds; if (Math.abs(c.ox) + Math.abs(c.oz) + Math.abs(c.vx) + Math.abs(c.ax) + Math.abs(c.az) > .02) busy = true;
    Q.setFromAxisAngle(UP, -c.h - (c.ox * Math.sin(c.h) - c.oz * Math.cos(c.h)) * -.07); P3.set(c.x + c.ox + c.ax, !c.st && c.t === 1 ? -60 : 0, c.z + c.oz + c.az); M4.compose(P3, Q, ONE); c.im.setMatrixAt(c.i, M4); if (c.st?.name !== 'leave' || c.t < .5 || Math.abs(c.x) > vw / ppm / 2 - 1) M4.makeScale(0, 0, 0); beams.setMatrixAt(c.id, M4);
  }
  for (const m of meshes) m.instanceMatrix.needsUpdate = true; beams.instanceMatrix.needsUpdate = true; beams.visible = inView(nightZ + 20, 40);
  camera(dt); gl.render(scene, cam); if (raw < .5) times.push(raw * 1000);
  quiet = busy ? 0 : quiet + 1; if (quiet > 20) { running = false; return; } requestAnimationFrame(frame);
}
function wake() { quiet = 0; if (!running && beams) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

vw = document.documentElement.clientWidth; small = vw < 760;
await Promise.all([build(), document.fonts.ready]); cars.forEach((c, i) => { c.id = i; }); layout(); wake(); document.documentElement.dataset.ready = '1';
let rt, lastW = vw; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (document.documentElement.clientWidth === lastW && small) return; lastW = document.documentElement.clientWidth; layout(); wake(); }, 150); });
new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { layout(); wake(); }, 200); }).observe($('.page'));
