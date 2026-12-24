// Dasar bersama gim membatik: hitungan kecil, cahaya sore, penyusun bentuk, dan penganyam permukaan halus dari rumus jarak.
import * as THREE from 'three';

export const jepit = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const halus = (a, b, v) => { const t = jepit((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const campur = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
export function acak(n) { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function kanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tekstur(c, srgb = false, ulang = false) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = ulang ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; }

// Satu satuan dunia = 10 cm. Matahari sore ada di belakang kain, langit teduh dari depan.
export const U = {
  uT: { value: 0 }, uS: { value: new THREE.Vector3(-.42, .40, -.81).normalize() }, uSW: { value: new THREE.Vector3(1.9, 1.18, .58) },
  uAtas: { value: new THREE.Vector3(.44, .51, .63) }, uBawah: { value: new THREE.Vector3(.34, .215, .13) }, uK: { value: new THREE.Vector3(-.45, .62, .64).normalize() }, uKW: { value: new THREE.Vector3(.86, .74, .60) },
  uApi: { value: new THREE.Vector3(0, -99, 0) }, uApiW: { value: new THREE.Vector3(1.9, .62, .16) }, uKabut: { value: new THREE.Vector4(.93, .70, .43, 0) },
};
// derau siap pakai 256x256: satu bacaan tekstur menggantikan empat hitungan acak per piksel
{ const r = acak(2024), d = new Uint8Array(65536); for (let i = 0; i < 65536; i++) d[i] = r() * 256; const t = new THREE.DataTexture(d, 256, 256, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uNois = { value: t }; }
export const UMUM = /* glsl */`
uniform sampler2D uNois;
uniform float uT; uniform vec3 uS, uSW, uAtas, uBawah, uK, uKW, uApi, uApiW; uniform vec4 uKabut;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = p-i; return textureLod(uNois, (i + f*f*(3.-2.*f) + .5)*.00390625, 0.).r; }
float fb(vec2 p){ return ns(p)*.55 + ns(p*2.13+7.1)*.28 + ns(p*4.31+3.7)*.17; }
#ifdef GAMBAR
#define KERTAS (.945 + .075*ns(gl_FragCoord.xy*.0125) + .040*ns(gl_FragCoord.xy*.047+7.) + .030*texture2D(uNois, gl_FragCoord.xy*.0021).r)
#else
#define KERTAS 1.
#endif
vec3 keluar(vec3 c){ c = max(c, 0.)*.74*KERTAS; c = c*(2.35*c+.10)/(c*(2.25*c+.62)+.13); c = clamp(c, 0., 1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c)); }
vec3 lingkung(vec3 r){ float y = r.y*.5+.5; vec3 c = mix(vec3(.16,.085,.045), vec3(.62,.60,.56), smoothstep(.30, .78, y)); c += vec3(1.5,.86,.36)*pow(max(dot(r, uS), 0.), 10.); c += vec3(1.05,.98,.86)*smoothstep(.72, .96, dot(r, uK)); return c; }
`;
export const bahan = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: UMUM + vs, fragmentShader: '#define GAMBAR\n' + UMUM + fs, uniforms: { ...U, ...u }, ...o });

/** Bahan untuk semua benda padat. aB = kilap, logam, pijar, jenis (0 polos, 1 kayu, 2 tanah liat, 3 kulit, 4 kain baju, 5 malam cair, 6 bambu). */
export const bahanBenda = (u = {}, o = {}) => bahan(/* glsl */`
attribute vec3 color; attribute vec4 aB; varying vec3 vN, vW, vL, vC; varying vec4 vB;
void main(){ vec4 w = modelMatrix*vec4(position, 1.); vN = mat3(modelMatrix)*normal; vW = w.xyz; vL = position; vC = color; vB = aB; gl_Position = projectionMatrix*viewMatrix*w; }`, /* glsl */`
varying vec3 vN, vW, vL, vC; varying vec4 vB; uniform float uRedup, uAlfa;
#ifdef SENDI
uniform vec4 uSendi[SENDI]; uniform vec3 uArah[SENDI];
#endif
void main(){
  vec3 n = normalize(vN), V = normalize(cameraPosition - vW), c = vC; if(!gl_FrontFacing) n = -n; float j = floor(vB.w+.5), kil = vB.x, vb = vB.y;
  if(j == 1.){ float g = ns(vec2(vL.x*.55 + vL.y*.55, vL.z*5. + vL.y*3.)), h = ns(vec2(vL.x*2.2, (vL.y+vL.z)*26.)); c *= .74 + .34*g + .20*h; }
  else if(j == 2.){ float g = fb(vL.xy*3.2 + vL.z*2.); c *= .72 + .5*g; c = mix(c, c*vec3(.5,.42,.4), smoothstep(.62,.8, fb(vL.xz*1.7+4.))*.6); }
  else if(j == 3.){ float g = (ns(vL.xy*46.)+ns(vL.yz*46.)+ns(vL.zx*46.))/3., h = fb(vL.xy*2.6+vL.z*1.9); c *= .84 + .26*h + .10*(g-.5); kil *= .5 + .8*g; float kr = 0., mr = 0.;
#ifdef SENDI
    for(int i=0;i<SENDI;i++){ vec3 q = vL-uSendi[i].xyz; float R = uSendi[i].w; if(dot(q,q) > R*R*2.6) continue; float s = dot(q, uArah[i])/R; vec3 e = q-uArah[i]*s*R; float w = s + .10*sin(atan(e.y,e.z)*5.+float(i)), pg = smoothstep(-.35,.55, dot(normalize(e), normalize(vec3(-.25,.85,-.40)))); kr = max(kr, (exp(-w*w*190.) + .75*exp(-(w-.24)*(w-.24)*230.) + .75*exp(-(w+.22)*(w+.22)*230.) + .4*exp(-(w-.44)*(w-.44)*260.))*(.30+.70*pg)); mr = max(mr, exp(-s*s*2.2)*pg); }
#endif
    c *= 1. - .42*min(1.,kr); c = mix(c, c*vec3(1.16,.86,.80), mr*.55); kil *= 1.-.5*kr; }
  else if(j == 8.){ float a = atan(vL.x, vL.z*2.2), g = fb(vec2(a*2.4, vL.y*.9)), s = ns(vec2(a*2., vL.y*42.)); c *= .62 + .55*g + .16*s; kil *= .7 + .6*g; float t = ns(vec2(a*13.,3.)), p = smoothstep(.72,.80, t)*smoothstep(-3.0-3.2*(t-.72), -2.86, vL.y+.12*ns(vec2(a*40.,1.)))*.8; c = mix(c, vec3(.36,.17,.045), p*.22); vb = mix(vB.y, .05, p*.15); }
  else if(j == 4.){ c *= .84 + .22*fb(vec2(vL.x*2.+vL.y*1.2, vL.z*3.)); }
  else if(j == 6.){ c *= .82 + .26*ns(vec2(vL.x*1.2, (vL.y+vL.z)*30.)); }
  vec3 pj = vC*vB.z*(j == 5. ? 1. : .8 + .2*sin(uT*9.+vL.x*6.));
  if(j == 7.){ float g = ns(vL.xy*6.3+vL.z*4.7), h = ns(vL.zy*4.1+vec2(uT*.22,-uT*.31)), b = smoothstep(.40,.82, g*.62+h*.52); c = vec3(.050,.034,.028)*(.6+.8*g); pj = mix(vec3(.95,.10,.012), vec3(2.3,1.0,.24), b)*b*vB.z; }
  float d = max(dot(n, uK), 0.), s = max(dot(n, uS)*.8+.2, 0.), v = max(dot(n, V), 0.);
  vec3 L = mix(uBawah, uAtas, n.y*.5+.5) + uKW*d*.92 + uSW*s*s*.62;
  if(j == 3.) L += vec3(.55,.16,.06)*pow(1.-abs(dot(n, uS)), 2.)*.12 + vec3(.07,.02,.008);
  vec3 A = uApi - vW; float a2 = dot(A, A); L += uApiW*max(dot(n, normalize(A))*.6+.4, 0.)*(j == 3. ? 1.7 : 4.)/(1.6+a2);
  vec3 r = reflect(-V, n), e = lingkung(r); float f = pow(1.-v, 4.);
  vec3 h1 = normalize(uK+V), h2 = normalize(uS+V); float k = exp2(3.+kil*7.);
  vec3 o = c*L*(1.-vb*.82);
  o += (uKW*pow(max(dot(n,h1),0.), k) + uSW*pow(max(dot(n,h2),0.), k*.7))*kil*(.55 + vb*1.2)*mix(vec3(1.), c*1.6, vb);
  o += e*mix(vec3(.05 + .6*f)*kil, c*(1.1+f), vb);
  o += uSW*f*.42*smoothstep(-.35, .5, dot(n, uS)+.25)*(j == 3. ? vec3(.62,.34,.20) : vec3(1.));
  o += pj;
  o = mix(o, uKabut.rgb, uKabut.a*smoothstep(8., 60., length(cameraPosition-vW)));
  gl_FragColor = vec4(keluar(o*uRedup), uAlfa);
}`, { uRedup: { value: 1 }, uAlfa: { value: 1 }, ...u }, o);

const W = new THREE.Color(), V3 = THREE.Vector3;
/** Penyusun bentuk: banyak geometri sederhana digabung menjadi satu. sifat = [kilap, logam, pijar, jenis]. */
export class Rakit {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.i = []; }
  tambah(g, warna, sifat = [.2, 0, 0, 0], m, fn) {
    if (m) g = g.clone().applyMatrix4(m instanceof THREE.Matrix4 ? m : letak(...m)); const o = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal; W.set(warna);
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); const k = fn ? fn(P.getX(i), P.getY(i), P.getZ(i), N.getY(i)) : 1; this.c.push(W.r * k, W.g * k, W.b * k); this.b.push(...sifat); }
    if (g.index) for (const q of g.index.array) this.i.push(o + q); else for (let q = 0; q < P.count; q++) this.i.push(o + q); return this;
  }
  jaring(J, sifat) { const o = this.p.length / 3; this.p.push(...J.p); this.n.push(...J.n); this.c.push(...J.c); for (let i = 0; i < J.p.length / 3; i++) this.b.push(...(typeof sifat === 'function' ? sifat(J.p[i * 3], J.p[i * 3 + 1], J.p[i * 3 + 2], J.k[i]) : sifat)); for (const q of J.i) this.i.push(o + q); return this; }
  geo() { const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('aB', new F(this.b, 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
  jadi(bhn) { const m = new THREE.Mesh(this.geo(), bhn); m.frustumCulled = false; return m; }
}
const Q = new THREE.Quaternion(), E = new THREE.Euler();
export const letak = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
/** Tabung lewat beberapa titik, jari-jari r(t). */
export function tabung(titik, r, seg = 20, sisi = 10) {
  const c = new THREE.CatmullRomCurve3(titik.map(t => new V3(...t))), F = c.computeFrenetFrames(seg), p = [], n = [], ix = [], q = new V3(), e = new V3();
  for (let j = 0; j <= seg; j++) { c.getPointAt(j / seg, q); const R = r(j / seg); for (let k = 0; k <= sisi; k++) { const a = k / sisi * TAU; e.copy(F.normals[j]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[j], Math.sin(a)); p.push(q.x + e.x * R, q.y + e.y * R, q.z + e.z * R); n.push(e.x, e.y, e.z); } }
  for (let j = 0; j < seg; j++) for (let k = 0; k < sisi; k++) { const a = j * (sisi + 1) + k, b = a + sisi + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const j of [0, seg]) { const o = p.length / 3, t = F.tangents[j].clone().multiplyScalar(j ? 1 : -1), a = j * (sisi + 1); c.getPointAt(j / seg, q); p.push(q.x, q.y, q.z); n.push(t.x, t.y, t.z); for (let k = 0; k <= sisi; k++) { p.push(p[(a + k) * 3], p[(a + k) * 3 + 1], p[(a + k) * 3 + 2]); n.push(t.x, t.y, t.z); } for (let k = 0; k < sisi; k++) j ? ix.push(o, o + 2 + k, o + 1 + k) : ix.push(o, o + 1 + k, o + 2 + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
export const putar = (titik, sisi = 32) => { const g = new THREE.LatheGeometry(titik.map(t => new THREE.Vector2(...t)), sisi); return g; };

/* ---------- Bentuk halus dari rumus jarak (untuk tangan) ---------- */
export const ruas = (a, b, r1, r2) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = x * x + y * y + z * z; return (px, py, pz) => { px -= a[0]; py -= a[1]; pz -= a[2]; const t = jepit((px * x + py * y + pz * z) / l), dx = px - x * t, dy = py - y * t, dz = pz - z * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r1 + (r2 - r1) * t); }; };
export const satu = (a, b, k) => { const h = jepit(.5 + .5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
/** Jaring permukaan (surface nets). f(x,y,z) = jarak; warna(x,y,z,nx,ny,nz) = [r,g,b,tanda]. */
export function anyam(f, warna, A, B, h) {
  const nx = Math.ceil((B[0] - A[0]) / h) + 1, ny = Math.ceil((B[1] - A[1]) / h) + 1, nz = Math.ceil((B[2] - A[2]) / h) + 1, D = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, k) => i + nx * (j + ny * k), J = { p: [], n: [], c: [], k: [], i: [] };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[at(i, j, k)] = f(A[0] + i * h, A[1] + j * h, A[2] + k * h);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0, y = 0, z = 0, m = 0; const v = [], s = []; let pos = 0; for (let q = 0; q < 8; q++) { const d = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(d); if (d > 0) pos++; } if (pos === 0 || pos === 8) continue;
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) { if (v[a] > 0 === v[b] > 0) continue; const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; m++; }
    x = A[0] + (i + x / m) * h; y = A[1] + (j + y / m) * h; z = A[2] + (k + z / m) * h; const e = h * .6; let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    id[at(i, j, k)] = J.p.length / 3; J.p.push(x, y, z); J.n.push(gx, gy, gz); const w = warna(x, y, z, gx, gy, gz); J.c.push(w[0], w[1], w[2]); J.k.push(w[3] || 0);
  }
  const kotak = (a, b, c, d, balik) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; balik ? J.i.push(a, c, b, a, d, c) : J.i.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const d = D[at(i, j, k)] > 0;
    if (d !== D[at(i + 1, j, k)] > 0) kotak(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], d);
    if (d !== D[at(i, j + 1, k)] > 0) kotak(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], d);
    if (d !== D[at(i, j, k + 1)] > 0) kotak(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], d); }
  return J;
}
