// Dunia: bentuk tanah, bahan (material), langit, air, rumput, dan pasca-proses.
import * as THREE from 'three';
import { ZONA, SUNGAI, LEBAR, JALAN, GELANGGANG } from './zona.js';

export const LUAS = 320;               // sisi peta dalam meter
const N = 216;                         // jumlah petak tinggi per sisi
const SEL = LUAS / N;

/* ---------- alat bantu ---------- */
export function acak(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const jepit = (v, a, b) => v < a ? a : v > b ? b : v;
export const halus = (a, b, v) => { const t = jepit((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const campur = (a, b, t) => a + (b - a) * t;

const tabel = (() => { const r = acak(77), t = []; for (let i = 0; i < 4096; i++) t.push(r()); return t; })();
const kisi = (x, y) => tabel[((x & 63) + (y & 63) * 64)];
export function derau(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return campur(campur(kisi(xi, yi), kisi(xi + 1, yi), u), campur(kisi(xi, yi + 1), kisi(xi + 1, yi + 1), u), v);
}
export function jarakGaris(px, pz, pts) {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az;
    const t = jepit(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1);
    const d = Math.hypot(px - ax - dx * t, pz - az - dz * t); if (d < best) best = d;
  }
  return best;
}
function lengkung(pts, n = 10) { // haluskan garis patah
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.5);
  return c.getPoints(pts.length * n).map(p => [p.x, p.z]);
}
export const SUNGAI_HALUS = lengkung(SUNGAI, 6);
export const JALAN_HALUS = JALAN.map(j => { const l = j[j.length - 1]; return { l, p: lengkung(j.slice(0, -1), 8) }; });

/* ---------- tinggi tanah ---------- */
const GUNUNG = [[64, -122, 34, 30], [20, -132, 26, 20], [104, -104, 26, 17], [-22, -126, 24, 11], [46, -108, 15, 8]];
function tinggiMentah(x, z) {
  const a = Math.atan2(z, x), d = Math.hypot(x, z) + (derau(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9) - .5) * 20;
  const pulau = halus(147, 119, d);
  let h = -6 + pulau * 7.5;
  h += (derau(x * .045 + 5, z * .045) - .5) * 1.5 * pulau + (derau(x * .13, z * .13 + 8) - .5) * .35 * pulau;
  for (const [gx, gz, r, t] of GUNUNG) {
    const q = Math.exp(-((x - gx) ** 2 + (z - gz) ** 2) / (r * r));
    h += t * q * (0.72 + derau(x * .07, z * .07) * .56);
  }
  for (const k in ZONA) {
    const s = ZONA[k], dz = Math.hypot(x - s.x, z - s.z);
    const t = halus(s.r + 10, s.r - 1, dz); if (t > 0) h = campur(h, s.y, t);
  }
  { const g = GELANGGANG, t = halus(g.r + 6.5, g.r, Math.hypot(x - g.x, z - g.z)); if (t > 0) h = campur(h, g.y, t); } // tanah rata untuk bermain gasing
  const ds = jarakGaris(x, z, SUNGAI_HALUS);
  h = campur(-2.6, h, halus(LEBAR * .55, LEBAR * 1.55, ds));
  return h;
}
export const H = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = tinggiMentah(i * SEL - LUAS / 2, j * SEL - LUAS / 2);
export function tinggi(x, z) {
  const fx = jepit((x + LUAS / 2) / SEL, 0, N - .001), fz = jepit((z + LUAS / 2) / SEL, 0, N - .001);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, w = N + 1, a = H[j * w + i], b = H[j * w + i + 1], c = H[(j + 1) * w + i], d = H[(j + 1) * w + i + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}

/* ---------- tekstur prosedural ---------- */
export function kanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tekstur(c, { ulang = true, srgb = false, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c); if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
const texDerau = (() => { // derau berulang mulus, dua saluran
  const S = 256, d = new Uint8Array(S * S * 4);
  const lapis = (x, y, f, o) => { const X = x * f / S, Y = y * f / S, xi = Math.floor(X), yi = Math.floor(Y); let u = X - xi, v = Y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (a, b) => tabel[(((a % f) + f) % f) + ((((b % f) + f) % f) * 64 + o) & 4095]; return campur(campur(g(xi, yi), g(xi + 1, yi), u), campur(g(xi, yi + 1), g(xi + 1, yi + 1), u), v); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    for (let k = 0; k < 3; k++) { let s = 0, a = .5; for (const f of [4, 8, 16, 32, 64]) { s += lapis(x, y, f, k * 977 + f) * a; a *= .5; } d[i + k] = jepit((s / .97 - .5) * 1.7 + .5, 0, 1) * 255; }
    d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
const texBatu = (() => { // ubin batu tak beraturan
  const S = 256, r = acak(5), P = []; const G = 6;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) P.push([(i + .5 + (r() - .5) * .7) * S / G, (j + .5 + (r() - .5) * .7) * S / G, .72 + r() * .28]);
  const d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let a = 1e9, b = 1e9, t = 1;
    for (const [px, py, w] of P) { let dx = Math.abs(x - px), dy = Math.abs(y - py); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const q = Math.hypot(dx, dy); if (q < a) { b = a; a = q; t = w; } else if (q < b) b = q; }
    const e = halus(1.2, 5, b - a), bevel = halus(1, 13, b - a), i = (y * S + x) * 4;
    d[i] = t * (0.84 + .16 * bevel) * 255; d[i + 1] = e * 255; d[i + 2] = 0; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
})();
const texHelai = (() => { // R helai rumput dari atas, G kerikil dan butir tanah, B rumpun
  const S = 512, r = acak(909), buat = fn => kanvas(S, S, fn).getContext('2d').getImageData(0, 0, S, S).data, ulangi = (g, x, y, R, fn) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) if (x + a > -R && x + a < S + R && y + b > -R && y + b < S + R) { g.save(); g.translate(x + a, y + b); fn(); g.restore(); } };
  const A = buat(g => { g.fillStyle = '#585858'; g.fillRect(0, 0, S, S); for (let i = 0; i < 5200; i++) { const x = r() * S, y = r() * S, a = r() * 6.283, l = 9 + r() * 17, b = 58 + (i / 5200) * 105 + r() * 78 | 0, w = 1.5 + r() * 1.7, k = (r() - .5) * 9; ulangi(g, x, y, 30, () => { g.rotate(a); g.fillStyle = `rgb(${b},${b},${b})`; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(k - w * .6, l * .55, k * 1.6, l); g.quadraticCurveTo(k + w * .6, l * .5, w, 0); g.fill(); }); } });
  const B = buat(g => { g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, q = 1 + r() ** 5 * 9, b = 70 + r() * 150 | 0, e = .6 + r() * .4, a = r() * 6; ulangi(g, x, y, 14, () => { g.rotate(a); g.fillStyle = 'rgba(30,30,30,.45)'; g.beginPath(); g.ellipse(q * .25, q * .35, q, q * e, 0, 0, 7); g.fill(); g.fillStyle = `rgb(${b},${b},${b})`; g.beginPath(); g.ellipse(0, 0, q, q * e, 0, 0, 7); g.fill(); }); } });
  const D = buat(g => { g.fillStyle = '#404040'; g.fillRect(0, 0, S, S); for (let i = 0; i < 120; i++) { const x = r() * S, y = r() * S, q = 18 + r() * 34; ulangi(g, x, y, 60, () => { const z = g.createRadialGradient(0, 0, 0, 0, 0, q); z.addColorStop(0, 'rgba(255,255,255,.55)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(-q, -q, q * 2, q * 2); }); } });
  const d = new Uint8Array(S * S * 4); for (let i = 0; i < d.length; i += 4) { d[i] = A[i]; d[i + 1] = B[i]; d[i + 2] = D[i]; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 6; t.needsUpdate = true; return t;
})();
export const petaJalan = kanvas(1024, 1024, (g, W) => { // R jalan, G alun-alun batu
  const k = W / LUAS, X = v => (v + LUAS / 2) * k;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, W); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(3px)';
  for (const { l, p } of JALAN_HALUS) { g.strokeStyle = '#f00'; g.lineWidth = (l + 1) * k; g.beginPath(); p.forEach(([x, z], i) => i ? g.lineTo(X(x), X(z)) : g.moveTo(X(x), X(z))); g.stroke(); }
  g.filter = 'blur(2px)';
  const bulat = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), X(z), r * k, 0, 7); g.fill(); };
  bulat(20, 60, 11, '#0f0'); bulat(70, 32, 9, '#0f0'); bulat(-56, 74, 10, '#0f0'); bulat(20, 90, 5.5, '#f00'); bulat(66, 78, 11, '#f00');
  bulat(72, -28, 9, '#f00'); bulat(-64, -34, 12, '#f00'); bulat(-82, 24, 7, '#0f0'); bulat(30, -76, 7, '#f00'); bulat(0, 0, 13.5, '#f00');
  g.filter = 'none';
});
const _pj = petaJalan.getContext('2d').getImageData(0, 0, 1024, 1024).data;
export function jalanDi(x, z) { const i = ((((z + LUAS / 2) / LUAS * 1024) | 0) * 1024 + ((x + LUAS / 2) / LUAS * 1024 | 0)) * 4; return i < 0 || i >= _pj.length ? 0 : Math.max(_pj[i], _pj[i + 1]) / 255; }

/* ---------- pemulihan warna ---------- */
const PN = 128, dataPulih = new Uint8Array(PN * PN * 2), dasarPulih = new Float32Array(PN * PN);
const texPulih = new THREE.DataTexture(dataPulih, PN, PN, THREE.RGFormat); texPulih.magFilter = texPulih.minFilter = THREE.LinearFilter; texPulih.unpackAlignment = 1; texPulih.needsUpdate = true;
const gelombang = [];
function sapu(g, r) {
  const s = LUAS / PN, tepi = Math.min(7, r * .6 + .1);
  const i0 = Math.max(0, ((g.x - r + LUAS / 2) / s | 0) - 1), i1 = Math.min(PN - 1, ((g.x + r + LUAS / 2) / s | 0) + 1), j0 = Math.max(0, ((g.z - r + LUAS / 2) / s | 0) - 1), j1 = Math.min(PN - 1, ((g.z + r + LUAS / 2) / s | 0) + 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const d = Math.hypot((i + .5) * s - LUAS / 2 - g.x, (j + .5) * s - LUAS / 2 - g.z), v = 1 - halus(r - tepi, r, d), k = j * PN + i;
    if (v > dasarPulih[k]) { dasarPulih[k] = v; dataPulih[k * 2] = v * 255; }
  }
  texPulih.needsUpdate = true;
}
export function pulihkan(x, z, r, langsung = false, lama = 2.6) { const g = { x, z, r, t: 0, lama }; if (langsung) sapu(g, r); else gelombang.push(g); }
/** Kolam cahaya lentera: [x, z, jari-jari, kuat]. Menuntun mata ke papan kisah di zona pudar dan menerangi tanah di malam hari. */
export function hangatkan(titik) {
  const s = LUAS / PN; for (const [x, z, r, a] of titik) { const ci = (x + LUAS / 2) / s - .5, cj = (z + LUAS / 2) / s - .5, R = Math.ceil(r / s) + 1;
    for (let j = Math.max(0, Math.floor(cj - R)); j <= Math.min(PN - 1, cj + R); j++) for (let i = Math.max(0, Math.floor(ci - R)); i <= Math.min(PN - 1, ci + R); i++) { const d = Math.hypot(i - ci, j - cj) * s, v = a * (1 - halus(0, r, d)), k = (j * PN + i) * 2 + 1, q = dataPulih[k] / 255; dataPulih[k] = (1 - (1 - q) * (1 - v)) * 255; } }
  texPulih.needsUpdate = true;
}
export const pulihDi = (x, z) => dasarPulih[jepit((z + LUAS / 2) / LUAS * PN | 0, 0, PN - 1) * PN + jepit((x + LUAS / 2) / LUAS * PN | 0, 0, PN - 1)];

/* ---------- uniform bersama ---------- */
export const ARAH_SURYA = new THREE.Vector3(-.62, .46, -.52).normalize();
export const U = {
  uT: { value: 0 }, uPeta: { value: tekstur(petaJalan, { ulang: false }) }, uPulih: { value: texPulih }, uNoise: { value: texDerau }, uBatu: { value: texBatu }, uHelai: { value: texHelai },
  uSurya: { value: ARAH_SURYA }, uKabut: { value: new THREE.Color('#a9c6dc') }, uKabutS: { value: new THREE.Color('#ffd49a') },
  uPadat: { value: .0034 }, uRing: { value: new THREE.Vector4(0, 0, 0, 0) }, uFokus: { value: new THREE.Vector3() },
  uAtas: { value: new THREE.Color('#2f78c4') }, uTengah: { value: new THREE.Color('#86bfe0') }, uBawah: { value: new THREE.Color('#ffdfae') }, uMalam: { value: 0 }, uSenja: { value: 0 }, uUtuh: { value: 1 }, uLingkar: { value: 4.6 }, uPudar: { value: 0 }, uPantul: { value: new THREE.Color(.17, .150, .085) }, uTinggi: { value: null }, uInjak: { value: new THREE.Vector3(0, -99, 0) },
};
/** Gelap lembut di kaki pohon, semak, dan bangunan (saluran biru peta). injak: [x, z, r], rumput yang menipis menjadi tanah terinjak (saluran merah). */
export function teduhkan(bulat, kotak, tikar = [], injak = []) {
  const g = petaJalan.getContext('2d'), k = 1024 / LUAS, X = q => (q + LUAS / 2) * k; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, z, r, a] of bulat) { const c = g.createRadialGradient(X(x), X(z), 0, X(x), X(z), r * k); c.addColorStop(0, `rgba(0,0,255,${a})`); c.addColorStop(.45, `rgba(0,0,255,${a * .55})`); c.addColorStop(1, 'rgba(0,0,255,0)'); g.fillStyle = c; g.fillRect(X(x) - r * k, X(z) - r * k, r * k * 2, r * k * 2); }
  for (const [x, z, r] of injak) { const c = g.createRadialGradient(X(x), X(z), 0, X(x), X(z), r * k); c.addColorStop(0, 'rgba(255,0,0,.62)'); c.addColorStop(.5, 'rgba(255,0,0,.46)'); c.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = c; g.fillRect(X(x) - r * k, X(z) - r * k, r * k * 2, r * k * 2); }
  g.filter = 'blur(2.4px)'; g.fillStyle = 'rgba(0,0,255,.5)'; for (const [x, z, w, d, ry] of kotak) { g.save(); g.translate(X(x), X(z)); g.rotate(-ry); g.fillRect(-(w + .7) * k, -(d + .7) * k, (w + .7) * 2 * k, (d + .7) * 2 * k); g.restore(); }
  g.filter = 'none'; g.fillStyle = 'rgba(0,0,255,.95)'; for (const [x, z, w, d, ry] of tikar) { g.save(); g.translate(X(x), X(z)); g.rotate(-ry); g.fillRect(-w * k, -d * k, w * 2 * k, d * 2 * k); g.restore(); }
  g.restore(); U.uPeta.value.needsUpdate = true;
}
U.uPeta.value.flipY = false; U.uPeta.value.colorSpace = THREE.NoColorSpace; U.uPeta.value.needsUpdate = true;

const RUMPUT_GLSL = /* glsl */`vec3 warnaRumput(vec2 p){
  vec3 a = texture2D(uNoise, p*.011).rgb, b = texture2D(uNoise, p*.057).rgb;
  vec3 c = mix(vec3(.080,.215,.066), vec3(.175,.310,.082), smoothstep(.30,.70,a.r));
  c = mix(c, vec3(.34,.335,.115), smoothstep(.55,.82,a.g)*.50);
  c = mix(c, vec3(.055,.190,.095), smoothstep(.58,.8,a.b)*.55);
  return c*(.80+.40*b.r);
}`;
const HUV = `vec2 hUv(vec2 p){ return ((p/${LUAS.toFixed(1)}+.5)*${N.toFixed(1)}+.5)/${(N + 1).toFixed(1)}; }`;
const GLSL_UMUM = /* glsl */`
uniform sampler2D uTinggi; ${HUV}
uniform float uT, uPadat, uMalam, uSenja, uUtuh, uLingkar, uPudar; uniform sampler2D uPeta, uPulih, uNoise, uBatu, uHelai; uniform vec3 uSurya, uKabut, uKabutS, uFokus, uPantul; uniform vec4 uRing;
vec2 petaUv(vec2 p){ return p/${LUAS.toFixed(1)} + .5; }
${RUMPUT_GLSL}
vec3 kabutPudar(vec3 dv){
  vec3 k = mix(vec3(.40,.50,.71), vec3(.70,.61,.67), smoothstep(-.35,.75,dot(dv,uSurya)));
  float s = max(dot(dv,uSurya),0.); s *= s; k = mix(k, vec3(1.08,.72,.48), s*s*.85);
  return k*mix(mix(vec3(1.), vec3(1.16,.84,.86), uSenja), vec3(.13,.18,.36), uMalam);
}
vec3 udara(vec3 c, vec3 w){
  vec3 dv = w - cameraPosition; float d = length(dv); dv /= d;
  c *= mix(.78, 1.05, smoothstep(.36,.56, textureLod(uNoise, (w.xz - uSurya.xz*w.y*2.)*.0046 + uT*vec2(.0021,.0013), 0.).b));
  vec2 ph = texture2D(uPulih, petaUv(w.xz)).rg; float pul = ph.r, hgt = ph.g, df = distance(w.xz, uFokus.xz);
  if (hgt > .004) { float ty = max(w.y-4.6,0.)*.36; hgt /= 1.+ty+ty*ty; c *= 1. + hgt*mix(mix(vec3(.10,.045,.0), vec3(.75,.36,.09), uSenja), vec3(3.4,1.75,.55), uMalam); }
  if (pul > .004 && pul < .996) pul = smoothstep(.10,.92, pul + (textureLod(uNoise, w.xz*.041 + w.y*.023, 0.).g - .5)*.50);
  float tepi = pul*(1.-pul)*4.; pul = max(pul, uUtuh);
  if (pul < .995 && df < uLingkar*1.30) { float dekat = (1.-smoothstep(uLingkar*.20, uLingkar*1.30, df))*(.60 + .40*clamp((uLingkar-9.)*.2857,0.,1.));
    if (df < 1.8) dekat = max(dekat, smoothstep(1.8,1.1,df)*smoothstep(.04,.34,w.y-uFokus.y)); pul = max(pul, dekat); }
  float lum = dot(c, vec3(.30,.56,.14)), lupa = 0.; vec3 asal = c; c = max(mix(vec3(lum), c, 1.17), 0.); c.r *= 1. - .17*clamp((c.g-c.r)*5./max(c.g,.02), 0., 1.);
  if (pul < .995) {
    float k = 1. - exp(-lum*1.55); vec3 t = clamp((vec3(k) - vec3(0.,.22,.55))*vec3(3.3333,2.5,2.2222), 0., 1.); t *= t*(3. - 2.*t);
    vec3 g = mix(mix(mix(vec3(.026,.029,.044), vec3(.160,.182,.214), t.x), vec3(.58,.51,.46), t.y), vec3(1.18,.93,.70), t.z)*(vec3(1.) - uMalam*vec3(.50,.40,.05));
    vec3 pucat = g*mix(vec3(1.), clamp(asal/max(lum,.012), 0., 2.4), .46) + max(asal-1.35, 0.)*.75;
    pucat = mix(pucat, c*vec3(1.10,1.0,.86), hgt*.42) + vec3(.34,.175,.05)*hgt*(.05+lum*.55)*(1.-uMalam);
    c = mix(pucat, c, pul) + vec3(.34,.20,.055)*tepi*(1.-uUtuh)*(.10+lum*.55);
    if (d > 15. && w.y < 24.) { float asap = textureLod(uNoise, w.xz*.0105 + vec2(uT*.0040,-uT*.0026), 0.).r;
    lupa = (1.-pul)*smoothstep(15.,72.,d)*exp(-max(w.y-1.4,0.)*.17)*smoothstep(24.,17.,w.y)*(.12 + .95*smoothstep(.36,.70,asap))*.62; }
  }
  if (uRing.w > .002) { float rd = distance(w.xz, uRing.xy) - uRing.z; c += vec3(1.,.72,.25)*uRing.w*(exp(-abs(rd)*.7)*.95 + exp(-abs(rd+3.)*.35)*.25); }
  float fx = d*uPadat, f = 1. - exp(-fx*sqrt(fx)*.985), sk = max(dot(dv, uSurya),0.), sk2 = sk*sk;
  vec3 kab = mix(uKabut, uKabutS, sk2*sk2*sk*.85); float pk = max(uPudar*.85, (1.-pul)*.8);
  if (pk > .004) { vec3 kp = kabutPudar(dv); kab = mix(kab, kp, pk); c = mix(c, kp, lupa); }
  return mix(c, kab, clamp(f,0.,.94));
}`;

{ // bayangan lembut hemat: 9 cuplikan berbobot (bawaan 16), daun dan rumput cukup 4
  const P = THREE.ShaderChunk.shadowmap_pars_fragment, a = P.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = P.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
  if (a > 0 && b > a) THREE.ShaderChunk.shadowmap_pars_fragment = P.slice(0, a) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 tx = vec2( 1.0 ) / shadowMapSize;
			#ifdef BAYANG_HEMAT
			vec2 ts = shadowCoord.xy * shadowMapSize - 0.5, f = fract( ts ), uv = ( floor( ts ) + 0.5 ) * tx; float zc = shadowCoord.z;
			#define BYG(x,y) step( zc, unpackRGBAToDepth( textureLod( shadowMap, uv + vec2( x, y ) * tx, 0. ) ) )
			shadow = mix( mix( BYG(0.,0.), BYG(1.,0.), f.x ), mix( BYG(0.,1.), BYG(1.,1.), f.x ), f.y );
			#else
			vec2 ts = shadowCoord.xy * shadowMapSize - 1.0, f = fract( ts ), uv = ( floor( ts ) + 0.5 ) * tx; float zc = shadowCoord.z;
			#define BYG(x,y) step( zc, unpackRGBAToDepth( textureLod( shadowMap, uv + vec2( x, y ) * tx, 0. ) ) )
			vec3 bx = vec3( 1.0 - f.x, 1.0, f.x ), by = vec3( 1.0 - f.y, 1.0, f.y );
			shadow = 0.25 * ( by.x * dot( bx, vec3( BYG(0.,0.), BYG(1.,0.), BYG(2.,0.) ) ) + dot( bx, vec3( BYG(0.,1.), BYG(1.,1.), BYG(2.,1.) ) ) + by.z * dot( bx, vec3( BYG(0.,2.), BYG(1.,2.), BYG(2.,2.) ) ) );
			#endif
		` + P.slice(b); else console.warn('Bagian bayangan berubah; memakai bawaan.');
}
const LAMBERT = THREE.ShaderChunk.lights_lambert_pars_fragment;
const lunak = LAMBERT.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = smoothstep(-.06, .62, dot(geometryNormal, directLight.direction));');
const daunL = LAMBERT.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = smoothstep(-.55, .75, dot(geometryNormal, directLight.direction));');
if (lunak === LAMBERT) console.warn('Bagian cahaya Lambert berubah; memakai cahaya bawaan.');

// daun yang menutup pemain atau menempel di kamera luruh; bayangannya tetap ada
const TEMBUS = `if (vViewPosition.z < 17.) { vec3 kw = vW - cameraPosition, kf = uFokus + vec3(0.,1.2,0.) - cameraPosition; float jk = length(kw), lf = max(length(kf), .01), tt = dot(kw,kf)/(lf*lf);
  float buka = 1.-smoothstep(3.0,4.3,jk); if (lf > 1. && lf < 16.) buka = max(buka, (1.-smoothstep(.9,2.3,length(kw-kf*tt)))*(1.-smoothstep(.80,.97,tt)));
  if (buka > .02 && buka > .12 + .76*textureLod(uNoise, vec2(vW.x*.23+vW.z*.17, vW.y*.27-vW.z*.08), 0.).b) discard; }`;

/** Tambahkan kabut, pemulihan warna, tepi cahaya, dan angin ke MeshLambertMaterial. */
export function rias(mat, o = {}) {
  mat.fog = false;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT; ${o.vPars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${o.angin ? `{ vec3 ip = vec3(0.);
          #ifdef USE_INSTANCING
            ip = instanceMatrix[3].xyz;
          #endif
          float w = sin(uT*1.5 + ip.x*.35 + ip.z*.27 + position.x*.6 + position.y*.4)*.6 + sin(uT*3.7 + position.z*1.9 + ip.x + position.x*1.3)*.28;
          transformed.xz += vec2(w, w*.6)*${o.angin.toFixed(3)}*max(position.y,0.); transformed.y += sin(uT*2.6+position.x*2.+position.z*1.7+ip.x)*${(o.angin * 1.6).toFixed(3)}; }` : ''} ${o.vBody || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            q = instanceMatrix*q;
          #endif
          vW = (modelMatrix*q).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `${o.daun ? '#define BAYANG_HEMAT\n' : ''}#include <common>\nvarying vec3 vW; ${GLSL_UMUM} ${o.fPars || ''}`)
      .replace('#include <lights_lambert_pars_fragment>', o.daun ? daunL : lunak)
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${(o.daun && !o.utuh) || o.tembus ? TEMBUS : ''} ${o.warna || ''}`)
      .replace('#include <opaque_fragment>', `
        ${o.rim ? `{ float fq = 1.-saturate(dot(normalize(vViewPosition), normal)), fr = fq*fq*sqrt(fq); vec3 sv = (viewMatrix*vec4(uSurya,0.)).xyz; outgoingLight += (diffuseColor.rgb + .075)*vec3(1.,.82,.55)*fr*${o.rim.toFixed(2)}*(.35+.9*saturate(dot(normal, sv)+.35)); }` : ''}
        outgoingLight += diffuseColor.rgb*uPantul*(1.-uMalam*.7);
        ${o.daun || o.tanah ? '' : 'if (vW.y < 14. && vViewPosition.z < 55.) outgoingLight *= 1. - .36*smoothstep(1.0,-.05, vW.y - textureLod(uTinggi, hUv(vW.xz), 0.).r)*smoothstep(55.,40.,vViewPosition.z);'}
        ${o.akhir || ''}
        #include <opaque_fragment>
        gl_FragColor.rgb = udara(gl_FragColor.rgb, vW);`)
      .replace('#include <fog_fragment>', '');
    if (o.daun) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;'));
  };
  mat.customProgramCacheKey = () => JSON.stringify([o.angin, o.tanah, o.daun, o.tembus, o.utuh, o.rim, o.warna, o.akhir, o.vBody, o.vPars, o.fPars]);
  return mat;
}

/* ---------- tanah ---------- */
export function buatTanah(scene) {
  const mat = rias(new THREE.MeshLambertMaterial({ color: 0xffffff }), {
    tanah: 1, fPars: 'uniform vec3 uInjak;',
    warna: /* glsl */`{
      vec3 dsr = vec3(.10,.24,.22); if (vW.y < -1.25) diffuseColor.rgb = dsr; else { vec2 p = vW.xz; vec3 n2 = texture2D(uNoise, p*.07).rgb, n3 = texture2D(uNoise, p*.31).rgb;
      vec3 h1 = texture2D(uHelai, p*.27).rgb, h2 = texture2D(uHelai, vec2(p.x*.8-p.y*.6, p.x*.6+p.y*.8)*.093 + .37).rgb;
      vec3 pt = texture2D(uPeta, petaUv(p) + (n2.rg-.5)*.0050).rgb;
      float helai = h1.r*.62 + h2.r*.38, rumpun = h2.b*.6 + n2.b*.4;
      vec3 c = warnaRumput(p);
      c *= .40 + 1.22*helai; c = mix(c, c*vec3(1.18,1.12,.78), smoothstep(.48,.72,rumpun)*.6); c = mix(c, c*vec3(.66,.80,.86), smoothstep(.46,.26,rumpun)*.6);
      float tj = pt.r + (h1.r-.40)*.30 + (n3.r-.5)*.12, jl = smoothstep(.385,.455,tj), al = smoothstep(.43,.50,pt.g + (h1.r-.40)*.16);
      vec3 tanahC = mix(vec3(.40,.270,.155), vec3(.60,.440,.280), smoothstep(.25,.75,n2.b))*(.74+.52*h1.g)*(.9+.2*n3.g);
      tanahC *= mix(.80, 1.06, smoothstep(.42,.80,pt.r));
      vec4 bk = texture2D(uBatu, p*.34 + .3);
      float lp = bk.g*smoothstep(.46,.56,n2.r + (h1.g-.5)*.10 + (bk.r-.8)*.5)*smoothstep(.50,.72,pt.r);
      tanahC = mix(tanahC, mix(vec3(.56,.50,.42), vec3(.72,.63,.50), n3.g)*bk.r*(.80+.36*h1.g), lp*.88); if (lp > .01) tanahC *= 1. + .34*lp*(bk.g - texture2D(uBatu, p*.34 + .3 + uSurya.xz*.013).g);
      c = mix(c, tanahC*vec3(.62,.60,.56), smoothstep(.13,.40,pt.r)*smoothstep(.60,.28,h1.r)*.85*(1.-jl));
      c = mix(c, tanahC, jl);
      if (al > .001) { vec4 bt = texture2D(uBatu, p*.125); vec3 sela = mix(vec3(.25,.22,.13), vec3(.17,.23,.08), smoothstep(.45,.62,n2.g))*(.6+.8*h1.r);
        vec3 ubin = mix(vec3(.60,.52,.42), vec3(.76,.66,.52), n2.r)*mix(vec3(1.), vec3(.86,.92,1.02), smoothstep(.80,.92,bt.r))*bt.r*(.78+.42*h1.g); ubin *= 1. + .36*(bt.g - texture2D(uBatu, p*.125 + uSurya.xz*.0075).g); c = mix(c, mix(sela, ubin, mix(1., bt.g, .30+.70*smoothstep(.36,.62,n2.b))), al); }
      { float jd = distance(vW, cameraPosition); if (jd < 30.) { vec2 g = p*1.42, ic = floor(g); vec3 hh = fract(vec3(ic.xyx)*vec3(.1031,.1030,.0973)); hh += dot(hh, hh.yxz+33.33); hh = fract((hh.xxy+hh.yzz)*hh.zyx);
        if (hh.x < (.12 + .42*pt.b*step(pt.b,.86) + .16*max(jl,al))*2.*smoothstep(.40,.68,n2.g)) { float a = hh.y*6.283, cs = cos(a), sn = sin(a); vec2 o = mat2(cs,sn,-sn,cs)*(g-ic-.5-(hh.yz-.5)*.40); float L = .15+.08*hh.z, lx = o.x/L, lb = .42*L*(1.-lx*lx)*(1.-.35*lx), ef = .004+jd*.0022;
          float dn = step(abs(lx),1.)*smoothstep(ef,-ef,abs(o.y)-lb), by = step(abs(lx-.12),1.)*smoothstep(.05,-.02,abs(o.y+.03)-lb); vec3 wd = mix(mix(vec3(.50,.115,.050), vec3(.66,.34,.075), hh.z), vec3(.30,.17,.085), step(.62,hh.y))*(.82+.36*smoothstep(-.02,.02,o.y));
          c *= 1.-by*.30; c = mix(c, wd*(.6+.4*smoothstep(.0,.012,abs(o.y))), dn*smoothstep(30.,18.,jd)); } } }
      c *= 1. - .50*smoothstep(.0,.85,pt.b); c *= 1. - .52*smoothstep(.70,.10,distance(p,uInjak.xz))*smoothstep(2.6,.0,abs(uInjak.y-vW.y));
      float psr = smoothstep(92.,114.,length(p)), h = vW.y + (n2.r-.5)*.5 + (h1.r-.4)*mix(.35,.24,psr) - psr*(.60 - .42*smoothstep(.47,.72,n2.b));
      vec3 pasir = mix(vec3(.74,.575,.37), vec3(.90,.75,.51), n3.r)*(.86+.28*h1.g); pasir *= 1. + .07*sin(p.x*2.1 + p.y*1.3 + n2.g*13.);
      if (h < 1.1) { float jd = distance(vW, cameraPosition), dk = smoothstep(24.,7.,jd); pasir *= 1. + .085*dk*sin(p.x*7.3 - p.y*5.1 + n2.r*21. + n3.g*4.);
        if (dk > .0) { vec2 g = p*2.3, ic = floor(g); vec3 hh = fract(vec3(ic.xyx)*vec3(.1031,.1030,.0973)); hh += dot(hh, hh.yxz+33.33); hh = fract((hh.xxy+hh.yzz)*hh.zyx);
          if (hh.x < .17) { vec2 o = g-ic-.5-(hh.yz-.5)*.6; float r = .055+.075*hh.z, d = length(o*vec2(1.,1.+.5*hh.y)); pasir *= 1.-.28*dk*smoothstep(r*1.7,r*.8,length(o+uSurya.xz*r*.7)); pasir = mix(pasir, mix(vec3(.93,.84,.72), vec3(.80,.52,.42), step(.6,hh.y))*(.78+.30*smoothstep(-r,r,o.y)), dk*smoothstep(r,r*.72,d)); } } }
      pasir = mix(pasir*vec3(.55,.53,.54), pasir, smoothstep(.04,.42,vW.y + (n2.r-.5)*.22));
      c = mix(c, mix(pasir*vec3(.62,.62,.46)*(.62+.80*h1.r), c, .62), psr*smoothstep(1.16,.80,h)*(1.-al)); c = mix(pasir, c, max(smoothstep(mix(.66,.60,psr),mix(.90,.94,psr),h), al));
      c = mix(dsr, c, smoothstep(-1.25,-.1,vW.y));
      vec3 wn = normalize(cross(dFdx(vW), dFdy(vW))); float cur = smoothstep(.82,.66,abs(wn.y))*smoothstep(1.4,3.,vW.y);
      if (cur > .001) { vec2 q = vec2(abs(wn.x) > abs(wn.z) ? p.y : p.x, vW.y); vec3 k1 = texture2D(uNoise, q*vec2(.030,.115) + .2).rgb, k2 = texture2D(uNoise, q*vec2(.10,.42)).rgb; vec4 k3 = texture2D(uBatu, q*vec2(.085,.150) + (k1.rg-.5)*.10);
        vec3 cadas = mix(vec3(.150,.155,.165), vec3(.345,.310,.270), smoothstep(.28,.72,k1.r*.6+k2.g*.4)); cadas *= (.62 + .50*k3.r)*mix(.62,1.,k3.g); cadas = mix(cadas, vec3(.115,.205,.075)*(.7+.6*k2.b), smoothstep(.50,.66,k1.b + (abs(wn.y)-.5)*.35)*.80); c = mix(c, cadas, cur); }
      diffuseColor.rgb = c; } }`,
  });
  const K = 6, C = N / K, w = N + 1, grup = new THREE.Group();
  const nx = (i, j) => { const g = (a, b) => H[jepit(b, 0, N) * w + jepit(a, 0, N)]; const v = new THREE.Vector3(g(i - 1, j) - g(i + 1, j), 2 * SEL, g(i, j - 1) - g(i, j + 1)).normalize(); return v; };
  for (let cj = 0; cj < K; cj++) for (let ci = 0; ci < K; ci++) {
    const pos = [], nor = [], idx = []; let maks = -9;
    for (let j = 0; j <= C; j++) for (let i = 0; i <= C; i++) { const a = ci * C + i, b = cj * C + j, h = H[b * w + a], n = nx(a, b); maks = Math.max(maks, h); pos.push(a * SEL - LUAS / 2, h, b * SEL - LUAS / 2); nor.push(n.x, n.y, n.z); }
    if (maks < -4) continue;
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1; if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1], pos[d * 3 + 1]) > -1.7) idx.push(a, c, b, b, c, d); } // dasar yang dalam tertutup air pejal
    if (!idx.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = .6; grup.add(m); // sesudah benda lain: yang tertutup tidak dihitung
  }
  scene.add(grup); return grup;
}
const texTinggi = (() => { const d = new Uint16Array(H.length); for (let i = 0; i < H.length; i++) d[i] = THREE.DataUtils.toHalfFloat(H[i]); const t = new THREE.DataTexture(d, N + 1, N + 1, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 2; t.needsUpdate = true; return t; })();
U.uTinggi.value = texTinggi;

/* ---------- langit ---------- */
export function buatLangit(scene) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth, uniforms: U,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`varying vec3 vD; uniform float uT, uMalam, uSenja, uPudar; uniform sampler2D uNoise; uniform vec3 uSurya, uKabut, uKabutS, uAtas, uTengah, uBawah;
      vec3 nz(vec2 p){ return textureLod(uNoise,p,0.).rgb; }
      float fb(vec2 p){ return nz(p).r*.56 + nz(p*2.+.17).g*.27 + nz(p*5.+.4).b*.17; }
      void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d,uSurya),0.), az = atan(d.z,d.x), A = az*.1591549;
        vec3 rd = mix(mix(vec3(1.), vec3(1.24,.86,.80), uSenja), vec3(.13,.18,.36), uMalam);
        vec3 atas = mix(uAtas, vec3(.20,.30,.58)*rd, uPudar), tengah = mix(uTengah, vec3(.50,.53,.75)*rd, uPudar), bawah = mix(uBawah, vec3(1.02,.72,.58)*rd, uPudar);
        vec3 kS = mix(uKabutS, vec3(1.16,.80,.53)*rd, uPudar), kb = mix(uKabut, vec3(.52,.58,.75)*rd, uPudar);
        vec3 c = mix(bawah, tengah, smoothstep(-.02,.22,y)); c = mix(c, atas, smoothstep(.13,.62,y));
        c = mix(c, kS*1.12, pow(s,5.)*.55*(1.-smoothstep(.0,.7,y))); c += kS*vec3(1.,.80,.42)*pow(s,3.)*mix(.34,.20,uSenja);
        c += mix(vec3(1.,.82,.5), vec3(1.,.50,.13), uSenja)*(pow(s,26.)*mix(.42,.30,uSenja) + pow(s,240.)*1.1) + mix(vec3(3.2,2.7,1.9), vec3(3.4,2.1,.95), uSenja)*smoothstep(mix(.9988,.9978,uSenja), mix(.9993,.9984,uSenja), s);
        vec3 cT = mix(mix(mix(vec3(1.62,1.46,1.24), vec3(1.55,1.16,.92), uPudar), vec3(1.72,.94,.50), uSenja), vec3(.28,.32,.52), uMalam), cB = mix(mix(mix(vec3(.56,.66,.88), vec3(.52,.52,.72), uPudar), vec3(.50,.34,.43), uSenja), vec3(.10,.12,.24), uMalam);
        vec2 q = d.xz/(max(y,0.)+.18)*mat2(.8,.6,-.6,.8)*vec2(.040,.105) + uT*vec2(.0006,.0002);
        if (y > .10) { float m0 = fb(q*1.5), m1 = fb(q*1.5 + normalize(uSurya.xz)*.020), dn = smoothstep(.535,.66,m0)*smoothstep(.10,.30,y); vec3 cm = mix(mix(cB,tengah,.35), cT*1.04, clamp(.62+(m0-m1)*4.5-(m0-.55)*1.2,0.,1.)); cm = mix(cm, kS*1.18, pow(s,3.)*.5); c = mix(c, cm, dn*.80); }
        float kum = 0.; if (y < .52 && y > -.01) { float c0 = nz(vec2(A*2.+.62+uT*.00012,.37)).r, c1 = nz(vec2(A*7.+uT*.0003,.81)).g;
        float puncak = .030 + .30*smoothstep(.40,.74,c0) + .085*c1;
        vec2 r = vec2(A*4.+uT*.0002, y*1.25), ks = normalize(vec2(mod(-2.4435-az+9.42478,6.28319)-3.14159, uSurya.y+.0575-y)+1e-3);
        float n = fb(r), nl = fb(r + ks*.022), isi = (n-.5)*.62 + (puncak-y)*1.25;
        kum = smoothstep(.0,.05,isi)*smoothstep(-.01,.035,y);
        float terang = clamp(.50 + (n-nl)*3.6 - isi*.55 + smoothstep(.02,.26,y)*.35, 0., 1.);
        vec3 ck = mix(cB, cT*1.05, smoothstep(.08,.92,terang)); ck = mix(ck, kS*1.10, pow(s,4.)*.5); ck = mix(ck, mix(kb,bawah,.5), (1.-smoothstep(.02,.17,y))*.62);
        c = mix(c, ck, kum*.94); }
        vec3 hz = mix(kb, kS, pow(s,5.)*.85), gn = mix(mix(vec3(.20,.36,.50), vec3(.24,.28,.46), uPudar), vec3(.30,.20,.38), uSenja*.85)*rd;
        if (y < .17 && y > -.06) { float g0 = .030 + .075*nz(vec2(A,.13)).g*nz(vec2(A*6.,.52)).r*1.8, g1 = .014 + .055*nz(vec2(A*2.,.3)).r*nz(vec2(A*9.,.6)).g*1.8, g2 = .004 + .030*nz(vec2(A*3.+.4,.8)).g;
        c = mix(c, mix(hz, gn, .30), smoothstep(g0+.002,g0-.002,y)); c = mix(c, mix(hz, gn, .52), smoothstep(g1+.002,g1-.002,y)); 
        c = mix(c, hz, smoothstep(.030,.0,y)*.55); c = mix(c, mix(hz, gn, .72), smoothstep(g2+.002,g2-.002,y));
        c = mix(c, hz, smoothstep(.012,-.03,y)*.85); }
        if(uMalam>.01){ vec2 sq = vec2(az*96., y*150.), st = floor(sq); float h = fract(sin(dot(st,vec2(12.99,78.23)))*43758.5), h2 = fract(h*917.3), h3 = fract(h*4391.7), bk = .05+.17*h2*h2*h2; vec2 so = (fract(sq)-.5-(vec2(h2,h3)-.5)*.5)*vec2(1.,1.15); c += mix(vec3(.72,.84,1.),vec3(1.,.90,.74),h3)*step(.968,h)*smoothstep(bk,bk*.2,length(so))*(.45+2.1*h2)*smoothstep(.03,.25,y)*uMalam*(.75+.25*sin(uT*(1.5+h2*2.)+h*900.))*(1.-kum); }
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 40, 24), m); s.frustumCulled = false; s.renderOrder = 1; scene.add(s); return s;
}

/* ---------- air ---------- */
export function buatAir(scene) {
  const m = new THREE.ShaderMaterial({
    transparent: true, uniforms: U,
    vertexShader: `varying vec3 vW; uniform float uT; void main(){ vec3 p = position; vec4 w = modelMatrix*vec4(p,1.); w.y += sin(w.x*.22+uT*.9)*.035+sin(w.z*.31-uT*1.1)*.03; vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`varying vec3 vW; ${GLSL_UMUM.replace('uniform sampler2D uPeta,', 'uniform vec3 uTengah, uBawah, uAtas; uniform sampler2D uPeta,')}
      void main(){ vec2 p = vW.xz; vec2 u = hUv(p); float dalam = 6.; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) dalam = -texture2D(uTinggi,u).r;
        vec2 a1 = vec2(uT*.018,uT*.011), a2 = vec2(-uT*.013,uT*.021);
        vec3 n1 = texture2D(uNoise,p*.055+a1).rgb, n2 = texture2D(uNoise,p*.13+a2).rgb, n3 = texture2D(uNoise,mat2(.86,.5,-.5,.86)*p*vec2(.37,.46)+a2*2.6+(n1.rg-.5)*.62+(n2.gb-.5)*.20).rgb;
        vec3 V = normalize(cameraPosition-vW); float jauh = distance(cameraPosition,vW), hs = 1./(1.+jauh*.022);
        vec2 gl = (n1.rg-.5)*.13 + (n2.gb-.5)*.17*hs + (n3.rg-.5)*.20*hs; float darat = 1.-smoothstep(96.,126.,length(p)), puncak = 0.;
        if (darat < .99) { vec2 d1 = vec2(.83,.55), d2 = vec2(.28,.96); float f1 = dot(p,d1)*.46 - uT*.95 + n1.r*8., f2 = dot(p,d2)*.92 - uT*1.35 + n2.r*5., ha = 1./(1.+jauh*.010); gl = mix(gl, gl*.62 + (d1*cos(f1)*.105 + d2*cos(f2)*.055)*ha, 1.-darat); puncak = smoothstep(.62,1.,sin(f1)+.25*sin(f2))*smoothstep(.50,.63,n3.r*.6+n2.b*.4)*(1.-darat)*(1.-smoothstep(50.,150.,jauh)); }
        vec3 nr = normalize(vec3(gl.x,1.,gl.y)); float t = smoothstep(.0,2.5,dalam + (n1.b-.5)*.5);
        vec3 c = mix(mix(vec3(.17,.62,.56), vec3(.20,.50,.36), darat), mix(vec3(.030,.27,.36), vec3(.035,.215,.205), darat), t); c = mix(c, vec3(.016,.15,.27), smoothstep(2.4,6.,dalam));
        c *= .86 + .30*n2.r;
        float jala = smoothstep(.050,.0,abs(n3.b*.62+n2.r*.38-.5))*smoothstep(2.6,.4,dalam)*(1.-smoothstep(12.,46.,jauh)); c += vec3(.42,.52,.36)*jala*.42;
        float fr = .035 + .90*pow(1.-max(dot(nr,V),0.), 4.2); vec3 R = reflect(-V,nr); R.y = abs(R.y);
        vec3 lg = mix(mix(uKabut, uBawah, .30), uTengah, smoothstep(.02,.22,R.y)); lg = mix(lg, uAtas*1.15, smoothstep(.20,.65,R.y)); lg = mix(lg, uKabutS*1.05, pow(max(dot(R,uSurya),0.),6.)*.55); if (uPudar > .004) lg = mix(lg, kabutPudar(R), uPudar*.8);
        c = mix(c, lg, clamp(fr,0.,.88));
        c *= mix(vec3(1.), vec3(1.04,.84,.82), uSenja); c += mix(vec3(1.,.86,.6), vec3(1.35,.66,.26), uSenja)*(pow(max(dot(R,uSurya),0.),240.)*1.7 + smoothstep(.0,.085+jauh*.0016,n3.r*.62+n3.g*.38-mix(.72,.575,smoothstep(.34,.72,n1.b*.6+n2.r*.4))-.10*(1.-pow(max(dot(normalize(V.xz),-normalize(uSurya.xz)),0.),2.)))*pow(max(dot(R,uSurya),0.),7.)*.80*smoothstep(3.,13.,jauh))*(1.-uMalam*.6);
        float g = dalam + (n2.r-.5)*.34; float o1 = smoothstep(.30,.16,g), gel = fract(g*1.15 + uT*.16); float o2 = smoothstep(.86,.97,gel)*smoothstep(1.35,.35,g)*smoothstep(.35,.62,n1.g+.12);
        float buih = clamp(o1+o2*.75+puncak*.55,0.,1.); c = mix(c, vec3(.96,.98,.95), buih*.92);
        float al = mix(.62,1.,smoothstep(.0,1.3,dalam)); al = max(al, buih); al *= smoothstep(-.06,.05,dalam);
        gl_FragColor = vec4(udara(c, vW), al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.PlaneGeometry(1600, 1600, 80, 80); g.rotateX(-Math.PI / 2);
  const a = new THREE.Mesh(g, m); a.position.y = 0; a.renderOrder = 2; scene.add(a); return a;
}

/* ---------- rumput: dua petak yang mengikuti kamera, rapat di dekat dan jarang di jauh ---------- */
export function buatRumput(scene, jumlah = 16500) {
  const r = acak(3), pos = [], nor = [], off = [], tip = [], idx = [];
  for (let i = 0; i < jumlah; i++) {
    const x = r(), z = r(), jauh = i % 2, s = .72 + r() * .75, L = jauh ? 1.72 : 1.05, T = jauh ? 1.14 : 1;
    for (let b = 0; b < 3; b++) {
      const a = r() * 6.28, dx = Math.cos(a), dz = Math.sin(a), w = (.030 + r() * .030) * L, h = (.20 + r() * .30) * s * T, bx = (r() - .5) * .34 * L, bz = (r() - .5) * .34 * L, lean = (.06 + r() * .26) * T, k = pos.length / 3, sd = r();
      const tb = jauh ? [[-w * .86, 0, 0], [w * .86, 0, 0], [0, 1, 1]] : [[-w * .42, 0, 0], [w * .42, 0, 0], [-w * .94, .46, .22], [w * .94, .46, .22], [0, 1, 1]];
      for (const [u, v, q] of tb) { pos.push(bx + dx * u - dz * lean * q, v * h, bz + dz * u + dx * lean * q); off.push(x, z, jauh); tip.push(v, sd); nor.push(-dz * .32, .9, dx * .32); }
      if (jauh) idx.push(k, k + 1, k + 2); else idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k + 2, k + 3, k + 4);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aOff', new THREE.Float32BufferAttribute(off, 3)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 2)); g.setIndex(idx);
  const uK = { value: new THREE.Vector2() }, uInjak = U.uInjak, uPadang = { value: Array.from({ length: 8 }, () => new THREE.Vector4(999, 999, 0, 1)) }; // padang ternak: x, z, jari-jari, sisa tinggi rumput
  const m = rias(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    daun: 1, utuh: 1, uniforms: { uK, uPadang },
    vPars: `attribute vec3 aOff; attribute vec2 aTip; varying vec3 vRum; uniform sampler2D uTinggi, uPeta, uNoise; uniform vec2 uK; uniform vec3 uInjak; uniform vec4 uPadang[8]; ${HUV} ${RUMPUT_GLSL}`,
    vBody: `{ float P = mix(23., 58., aOff.z); vec2 pus = cameraPosition.xz + (uK - cameraPosition.xz)*mix(.62, 1.72, aOff.z), c = pus - P*.5 + mod(aOff.xy*P - pus + P*.5, P);
      vec2 dp = c - pus; float dk = distance(c, cameraPosition.xz), tepi = 1.-smoothstep(P*.36, P*.5, length(dp)); vec3 rum = vec3(0.);
      vec4 kl = projectionMatrix*(viewMatrix*vec4(c.x, uInjak.y, c.y, 1.));
      if (tepi <= .02 || abs(kl.x) > kl.w*1.08 + 1.4 || kl.w < -.5) { transformed = vec3(0.,-99.,0.); } else {
      float h = texture2D(uTinggi, hUv(c)).r; vec3 nn = texture2D(uNoise, c*.07).rgb, m = texture2D(uPeta, c/${LUAS.toFixed(1)}+.5 + (nn.rg-.5)*.0050).rgb; vec2 ng = texture2D(uNoise, c*.021 - uT*vec2(.045,.028)).rg;
      float jl = max(m.r,m.g) + (aTip.y-.5)*.05, ada = smoothstep(.37,.25,jl) * smoothstep(1.02,1.40,h + (nn.r-.5)*.5 - smoothstep(92.,114.,length(c))*(.60 - .74*smoothstep(.49,.70,nn.b))) * (1.-smoothstep(9.,14.,h)) * tepi * smoothstep(1.1,2.4,dk);
      ada *= (.50 + 1.05*smoothstep(.25,.75,nn.g))*mix(1.,.62,smoothstep(.3,.7,m.b))*smoothstep(.93,.80,m.b)*(1.+.30*smoothstep(.10,.30,jl)); for (int i = 0; i < 8; i++) { vec4 pd = uPadang[i]; ada *= mix(pd.w, 1., smoothstep(pd.z-2.4, pd.z+.6, distance(c, pd.xy) + (nn.g-.5)*3.2)); } float lebar = min(1., ada*1.15+.06);
      vec3 q = vec3(transformed.x*lebar, transformed.y*ada, transformed.z*lebar); float hem = ng.r - .42, an = hem*1.25 + sin(uT*2.3+c.x*1.1+c.y*.7)*.13; q.xz += vec2(an,an*.6)*.42*aTip.x*aTip.x*ada;
      vec2 dd = c - uInjak.xz; float dl = length(dd), dkt = step(abs(uInjak.y-h),1.6); float inj = smoothstep(2.0,.45,dl)*dkt; q *= 1.-inj*.62; q.xz += dd/max(dl,.01)*inj*.10*aTip.x;
      { vec2 kp = uInjak.xz - cameraPosition.xz; float lk = max(dot(kp,kp),.01), tk = clamp(dot(c-cameraPosition.xz,kp)/lk,0.,1.); q *= 1.-.50*smoothstep(2.3,.5,distance(c,cameraPosition.xz+kp*tk))*smoothstep(.15,.45,tk)*step(lk,200.); }
      transformed = vec3(c.x + q.x, h + q.y - .015 - .05*(1.-min(ada,1.)), c.y + q.z); if (ada < .20) transformed = vec3(0.,-99.,0.);
      rum = warnaRumput(c); rum = mix(rum*.52, rum*1.30 + vec3(.020,.026,.0), pow(aTip.x,1.25))*mix(.80,1.,smoothstep(2.5,8.,dk))*(.80+.36*aTip.y)*(1.+smoothstep(.10,.30,hem)*.24*aTip.x)*(1.-.42*smoothstep(.0,.85,m.b)); }
      vRum = rum; }`,
    fPars: 'varying vec3 vRum;',
    warna: 'diffuseColor.rgb = vRum;',
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = .3; scene.add(mesh);
  return { mesh, uK, uInjak, uPadang };
}

/* ---------- kurva warna: satu rumus untuk semua tingkat mutu ---------- */
const KURVA = /* glsl */`
vec3 kurvaA(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 kurvaWarna(vec3 c, float sat){
  c = max(c, 0.)*.80; float m = max(max(c.r,max(c.g,c.b)), 1e-4), tm = kurvaA(vec3(m)).r;
  vec3 h = c*(tm/m); h = mix(h, vec3(tm), smoothstep(.72,1.,tm)*.35);
  c = mix(kurvaA(c), h, .45);
  float l = dot(c,vec3(.3,.59,.11)); c = mix(vec3(l), c, sat);
  c = mix(c, c*vec3(.93,.99,1.09), (1.-smoothstep(.0,.42,l))*.55);
  return mix(c, c*vec3(1.05,1.0,.94), smoothstep(.5,1.,l)*.6);
}`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', KURVA + '\nvec3 CustomToneMapping( vec3 color ) { return kurvaWarna(color*toneMappingExposure, 1.08); }');

/* ---------- pasca-proses: pendar, warna, vinyet ---------- */
export class Pasca {
  constructor(renderer) {
    this.r = renderer; this.kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.scene = new THREE.Scene(); this.scene.add(this.layar);
    const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.terang = M('varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(i==0||i==2?-1.:1., i<2?-1.:1.); c += min(texture2D(t, v+o*px).rgb, vec3(6.)); } c*=.25; float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(.95,1.7,l),1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.kabur = M('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t,v).rgb*.227; c += (texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c += (texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703; gl_FragColor = vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.akhir = M(/* glsl */`varying vec2 v; uniform sampler2D t, b1, b2; uniform float uV, uSat, uKilat;
      ${KURVA}
      void main(){ vec3 c = texture2D(t,v).rgb + texture2D(b1,v).rgb*.35 + texture2D(b2,v).rgb*.45;
        c = kurvaWarna(c, uSat);
        vec2 q = v-.5; c *= 1.-dot(q,q)*uV; c += uKilat;
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`, { t: { value: null }, b1: { value: null }, b2: { value: null }, uV: { value: .55 }, uSat: { value: 1.08 }, uKilat: { value: 0 } });
    this.aktif = true; this.sampel = 4;
  }
  ukur(w, h) {
    this.buang(); const op = { type: THREE.HalfFloatType, depthBuffer: false };
    this.utama = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.sampel });
    const a = [w >> 2, h >> 2], b = [w >> 4, h >> 4].map(q => Math.max(q, 4));
    this.a1 = new THREE.WebGLRenderTarget(a[0], a[1], op); this.a2 = this.a1.clone(); this.b1 = new THREE.WebGLRenderTarget(b[0], b[1], op); this.b2 = this.b1.clone();
  }
  buang() { for (const k of ['utama', 'a1', 'a2', 'b1', 'b2']) this[k]?.dispose(); }
  lewat(mat, ke) { this.layar.material = mat; this.r.setRenderTarget(ke); this.r.render(this.scene, this.kamera); }
  gambar(scene, cam) {
    const r = this.r;
    if (!this.aktif) { r.setRenderTarget(null); r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1.08; r.render(scene, cam); return; }
    r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.utama); r.render(scene, cam);
    const t = this.terang.uniforms, k = this.kabur.uniforms, a = this.a1, b = this.b1;
    t.t.value = this.utama.texture; t.px.value.set(1 / a.width, 1 / a.height).multiplyScalar(.5); this.lewat(this.terang, a);
    const kabur = (dari, ke, x, y) => { k.t.value = dari.texture; k.d.value.set(x, y); this.lewat(this.kabur, ke); };
    kabur(a, this.a2, 1 / a.width, 0); kabur(this.a2, a, 0, 1 / a.height); kabur(a, b, 1 / b.width, 0); kabur(b, this.b2, 0, 1 / b.height); kabur(this.b2, b, 1.6 / b.width, 0); kabur(b, this.b2, 0, 1.6 / b.height);
    const f = this.akhir.uniforms; f.t.value = this.utama.texture; f.b1.value = a.texture; f.b2.value = this.b2.texture; this.lewat(this.akhir, null);
  }
}

/* ---------- pembaruan tiap bingkai ---------- */
export function perbaruiDunia(dt) {
  U.uT.value += dt; const ring = U.uRing.value, f = U.uFokus.value; let n = pulihDi(f.x, f.z) * 2; for (let i = 0; i < 6; i++) n += pulihDi(f.x + Math.cos(i * 1.047) * 13, f.z + Math.sin(i * 1.047) * 13);
  const tuju = 1 - Math.max(U.uUtuh.value, n / 8); U.uPudar.value += (tuju - U.uPudar.value) * (1 - Math.exp(-dt * 1.1));
  if (gelombang.length) {
    for (const g of gelombang) { g.t += dt / g.lama; const e = 1 - (1 - Math.min(g.t, 1)) ** 2.4; sapu(g, Math.max(.5, g.r * e)); ring.set(g.x, g.z, g.r * e, (1 - Math.min(g.t, 1)) * 1.1); }
    for (let i = gelombang.length; i--;) if (gelombang[i].t >= 1) gelombang.splice(i, 1);
    if (!gelombang.length) ring.w = 0;
  }
}
