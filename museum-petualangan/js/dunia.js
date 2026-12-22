// Dunia: bentuk tanah, bahan (material), langit, air, rumput, dan pasca-proses.
import * as THREE from 'three';
import { ZONA, SUNGAI, LEBAR, JALAN } from './zona.js';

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
const PN = 128, dataPulih = new Uint8Array(PN * PN), dasarPulih = new Float32Array(PN * PN);
const texPulih = new THREE.DataTexture(dataPulih, PN, PN, THREE.RedFormat); texPulih.magFilter = texPulih.minFilter = THREE.LinearFilter; texPulih.unpackAlignment = 1; texPulih.needsUpdate = true;
const gelombang = [];
function sapu(g, r) {
  const s = LUAS / PN, tepi = Math.min(7, r * .6 + .1);
  const i0 = Math.max(0, ((g.x - r + LUAS / 2) / s | 0) - 1), i1 = Math.min(PN - 1, ((g.x + r + LUAS / 2) / s | 0) + 1), j0 = Math.max(0, ((g.z - r + LUAS / 2) / s | 0) - 1), j1 = Math.min(PN - 1, ((g.z + r + LUAS / 2) / s | 0) + 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const d = Math.hypot((i + .5) * s - LUAS / 2 - g.x, (j + .5) * s - LUAS / 2 - g.z), v = 1 - halus(r - tepi, r, d), k = j * PN + i;
    if (v > dasarPulih[k]) { dasarPulih[k] = v; dataPulih[k] = v * 255; }
  }
  texPulih.needsUpdate = true;
}
export function pulihkan(x, z, r, langsung = false, lama = 2.6) { const g = { x, z, r, t: 0, lama }; if (langsung) sapu(g, r); else gelombang.push(g); }
export const pulihDi = (x, z) => dasarPulih[jepit((z + LUAS / 2) / LUAS * PN | 0, 0, PN - 1) * PN + jepit((x + LUAS / 2) / LUAS * PN | 0, 0, PN - 1)];

/* ---------- uniform bersama ---------- */
export const ARAH_SURYA = new THREE.Vector3(-.62, .46, -.52).normalize();
export const U = {
  uT: { value: 0 }, uPeta: { value: tekstur(petaJalan, { ulang: false }) }, uPulih: { value: texPulih }, uNoise: { value: texDerau }, uBatu: { value: texBatu },
  uSurya: { value: ARAH_SURYA }, uKabut: { value: new THREE.Color('#a9c6dc') }, uKabutS: { value: new THREE.Color('#ffd49a') },
  uPadat: { value: .0034 }, uRing: { value: new THREE.Vector4(0, 0, 0, 0) }, uFokus: { value: new THREE.Vector3() },
  uAtas: { value: new THREE.Color('#2f78c4') }, uTengah: { value: new THREE.Color('#86bfe0') }, uBawah: { value: new THREE.Color('#ffdfae') }, uMalam: { value: 0 }, uUtuh: { value: 1 }, uLingkar: { value: 4.6 },
};
U.uPeta.value.flipY = false; U.uPeta.value.colorSpace = THREE.NoColorSpace; U.uPeta.value.needsUpdate = true;

const GLSL_UMUM = /* glsl */`
uniform float uT, uPadat, uMalam, uUtuh, uLingkar; uniform sampler2D uPeta, uPulih, uNoise, uBatu; uniform vec3 uSurya, uKabut, uKabutS, uFokus; uniform vec4 uRing;
vec2 petaUv(vec2 p){ return p/${LUAS.toFixed(1)} + .5; }
vec3 warnaRumput(vec2 p){
  vec3 a = texture2D(uNoise, p*.011).rgb, b = texture2D(uNoise, p*.057).rgb;
  vec3 c = mix(vec3(.115,.30,.045), vec3(.30,.47,.055), smoothstep(.32,.68,a.r));
  c = mix(c, vec3(.50,.52,.09), smoothstep(.56,.8,a.g)*.55);
  c = mix(c, vec3(.06,.24,.09), smoothstep(.6,.8,a.b)*.5);
  return c*(.86+.3*b.r);
}
vec3 udara(vec3 c, vec3 w){
  float pul = max(texture2D(uPulih, petaUv(w.xz)).r, max(uUtuh, 1.-smoothstep(uLingkar*.35, uLingkar, distance(w.xz, uFokus.xz))));
  float lum = dot(c, vec3(.30,.56,.14));
  vec3 pucat = mix(vec3(lum), c, .13)*vec3(.86,1.0,1.10) + vec3(.012,.022,.034);
  c = mix(pucat, c, pul);
  float rd = distance(w.xz, uRing.xy) - uRing.z;
  c += vec3(1.,.72,.25)*uRing.w*(exp(-abs(rd)*.7)*.95 + exp(-abs(rd+3.)*.35)*.25);
  vec3 dv = w - cameraPosition; float d = length(dv); dv /= d;
  float f = 1. - exp(-pow(d*uPadat, 1.55));
  float lupa = (1.-pul)*smoothstep(14.,70.,d)*(1.-smoothstep(3.,20.,w.y))*.42;
  f = 1. - (1.-f)*(1.-lupa);
  vec3 kab = mix(uKabut, uKabutS, pow(max(dot(dv, uSurya),0.), 5.)*.85);
  return mix(c, kab, clamp(f,0.,.94));
}`;

const LAMBERT = THREE.ShaderChunk.lights_lambert_pars_fragment;
const lunak = LAMBERT.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = smoothstep(-.06, .62, dot(geometryNormal, directLight.direction));');
const daunL = LAMBERT.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = smoothstep(-.55, .75, dot(geometryNormal, directLight.direction));');
if (lunak === LAMBERT) console.warn('Bagian cahaya Lambert berubah; memakai cahaya bawaan.');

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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; ${GLSL_UMUM} ${o.fPars || ''}`)
      .replace('#include <lights_lambert_pars_fragment>', o.daun ? daunL : lunak)
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${o.daun ? 'float jk = distance(vW, cameraPosition); if (jk < 8.5 && smoothstep(3.6, 8.5, jk) < fract(52.9829189*fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715)))) + .02) discard;' : ''} ${o.warna || ''}`)
      .replace('#include <opaque_fragment>', `
        ${o.rim ? `{ float fr = pow(1.-saturate(dot(normalize(vViewPosition), normal)), 2.6); vec3 sv = (viewMatrix*vec4(uSurya,0.)).xyz; outgoingLight += diffuseColor.rgb*vec3(1.,.82,.55)*fr*${o.rim.toFixed(2)}*(.35+.9*saturate(dot(normal, sv)+.35)); }` : ''}
        ${o.akhir || ''}
        #include <opaque_fragment>
        gl_FragColor.rgb = udara(gl_FragColor.rgb, vW);`)
      .replace('#include <fog_fragment>', '');
    if (o.daun) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;'));
  };
  mat.customProgramCacheKey = () => JSON.stringify([o.angin, o.daun, o.rim, o.warna, o.akhir, o.vBody, o.vPars, o.fPars]);
  return mat;
}

/* ---------- tanah ---------- */
export function buatTanah(scene) {
  const mat = rias(new THREE.MeshLambertMaterial({ color: 0xffffff }), {
    warna: /* glsl */`{
      vec2 p = vW.xz; vec3 n2 = texture2D(uNoise, p*.07).rgb, n3 = texture2D(uNoise, p*.31).rgb;
      vec3 c = warnaRumput(p);
      vec2 m = texture2D(uPeta, petaUv(p) + (n2.rg-.5)*.0052).rg;
      vec4 bt = texture2D(uBatu, p*.125), bk = texture2D(uBatu, p*.34 + .3);
      float jl = smoothstep(.40,.47,m.r + (n3.r-.5)*.16), al = smoothstep(.45,.5,m.g);
      vec3 tanahC = mix(vec3(.50,.315,.165), vec3(.66,.455,.255), n2.b)*(.9+.2*n3.g);
      tanahC = mix(tanahC, vec3(.70,.60,.46)*bk.r, bk.g*smoothstep(.47,.6,n2.r)*.75);
      c = mix(c, c*vec3(.72,.74,.6), smoothstep(.2,.42,m.r)*(1.-jl));
      c = mix(c, tanahC, jl);
      vec3 ubin = mix(vec3(.34,.27,.2), mix(vec3(.62,.53,.42), vec3(.74,.66,.54), n2.r)*bt.r, bt.g);
      c = mix(c, ubin, al);
      float h = vW.y + (n2.r-.5)*.5;
      vec3 pasir = mix(vec3(.80,.62,.38), vec3(.90,.74,.48), n3.r); pasir = mix(pasir*vec3(.62,.6,.62), pasir, smoothstep(.02,.4,h));
      c = mix(pasir, c, max(smoothstep(.62,.98,h), al));
      c = mix(vec3(.10,.24,.22), c, smoothstep(-1.6,-.1,h));
      vec3 wn = normalize(cross(dFdx(vW), dFdy(vW))); float cur = smoothstep(.80,.66,abs(wn.y))*smoothstep(1.4,3.,vW.y);
      vec3 cadas = mix(vec3(.25,.24,.24), vec3(.46,.40,.34), smoothstep(.3,.7,n2.g + sin(vW.y*2.2+n2.r*5.)*.18));
      c = mix(c, cadas, cur);
      diffuseColor.rgb = c; }`,
  });
  const K = 6, C = N / K, w = N + 1, grup = new THREE.Group();
  const nx = (i, j) => { const g = (a, b) => H[jepit(b, 0, N) * w + jepit(a, 0, N)]; const v = new THREE.Vector3(g(i - 1, j) - g(i + 1, j), 2 * SEL, g(i, j - 1) - g(i, j + 1)).normalize(); return v; };
  for (let cj = 0; cj < K; cj++) for (let ci = 0; ci < K; ci++) {
    const pos = [], nor = [], idx = []; let maks = -9;
    for (let j = 0; j <= C; j++) for (let i = 0; i <= C; i++) { const a = ci * C + i, b = cj * C + j, h = H[b * w + a], n = nx(a, b); maks = Math.max(maks, h); pos.push(a * SEL - LUAS / 2, h, b * SEL - LUAS / 2); nor.push(n.x, n.y, n.z); }
    if (maks < -4) continue;
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; grup.add(m);
  }
  scene.add(grup); return grup;
}
const texTinggi = (() => { const d = new Uint16Array(H.length); for (let i = 0; i < H.length; i++) d[i] = THREE.DataUtils.toHalfFloat(H[i]); const t = new THREE.DataTexture(d, N + 1, N + 1, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 2; t.needsUpdate = true; return t; })();
const HUV = `vec2 hUv(vec2 p){ return ((p/${LUAS.toFixed(1)}+.5)*${N.toFixed(1)}+.5)/${(N + 1).toFixed(1)}; }`;

/* ---------- langit ---------- */
export function buatLangit(scene) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`varying vec3 vD; uniform float uT, uMalam; uniform sampler2D uNoise; uniform vec3 uSurya, uKabut, uKabutS, uAtas, uTengah, uBawah;
      float fb(vec2 p){ return texture2D(uNoise,p).r*.6 + texture2D(uNoise,p*2.3+.17).g*.28 + texture2D(uNoise,p*5.1+.4).b*.12; }
      void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d,uSurya),0.); float az = atan(d.z,d.x);
        vec3 c = mix(uBawah, uTengah, smoothstep(-.02,.26,y)); c = mix(c, uAtas, smoothstep(.18,.72,y));
        c = mix(c, uKabutS*1.04, pow(s,3.)*.5*(1.-smoothstep(.0,.8,y)));
        c += vec3(1.,.82,.5)*(pow(s,26.)*.5 + pow(s,240.)*1.1) + vec3(3.2,2.7,1.9)*smoothstep(.9988,.9993,s);
        vec3 cT = mix(vec3(1.02,.96,.90), vec3(.28,.32,.52), uMalam), cB = mix(vec3(.66,.66,.80), vec3(.10,.12,.24), uMalam);
        vec2 q = d.xz/(max(y,0.)+.16)*.075 + uT*vec2(.0006,.0002);
        float n = fb(q), nl = fb(q + normalize(uSurya.xz)*.018), den = smoothstep(.52,.70,n)*smoothstep(.10,.32,y);
        vec3 cc = mix(cB, cT, clamp(.55 + (n-nl)*5., 0., 1.)); cc += uKabutS*pow(s,6.)*.35; c = mix(c, cc, den*.85);
        vec2 r = vec2(az*.42 + uT*.0004, y*.62); float k = fb(r), kl = fb(r + vec2(-.012,.03));
        float kum = smoothstep(.0,.07, k - (.44 + max(y-.02,0.)*1.15));
        float terang = clamp(.42 + (k-kl)*4.5 + y*.9, 0., 1.); vec3 ck = mix(cB*vec3(1.04,.98,1.), cT*1.04, terang); ck = mix(ck, uKabutS*1.06, pow(s,4.)*.5);
        c = mix(c, ck, kum*smoothstep(-.01,.05,y)*.93);
        float g1 = .018 + .055*texture2D(uNoise, vec2(az*.21,.3)).r*texture2D(uNoise, vec2(az*.9,.6)).g*1.8, g2 = .006 + .032*texture2D(uNoise, vec2(az*.33+.4,.8)).g;
        vec3 hz = mix(uKabut, uKabutS, pow(s,5.)*.85);
        c = mix(c, mix(hz, vec3(.36,.52,.66), .34*(1.-uMalam*.6)), smoothstep(g1+.002,g1-.002,y));
        c = mix(c, mix(hz, vec3(.22,.42,.50), .5*(1.-uMalam*.6)), smoothstep(g2+.002,g2-.002,y));
        c = mix(c, hz, smoothstep(.02,-.03,y)*.8);
        if(uMalam>.01){ vec2 st = floor(vec2(az*110., y*190.)); float h = fract(sin(dot(st,vec2(12.99,78.23)))*43758.5); c += vec3(.9,.95,1.)*step(.9965,h)*smoothstep(.05,.3,y)*uMalam*(.6+.4*sin(uT*3.+h*900.))*(1.-kum)*(1.-den); }
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 40, 24), m); s.frustumCulled = false; s.renderOrder = -10; scene.add(s); return s;
}

/* ---------- air ---------- */
export function buatAir(scene) {
  const m = new THREE.ShaderMaterial({
    transparent: true, uniforms: { ...U, uTinggi: { value: texTinggi } },
    vertexShader: `varying vec3 vW; uniform float uT; void main(){ vec3 p = position; vec4 w = modelMatrix*vec4(p,1.); w.y += sin(w.x*.22+uT*.9)*.035+sin(w.z*.31-uT*1.1)*.03; vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`varying vec3 vW; uniform sampler2D uTinggi; ${GLSL_UMUM.replace('uniform sampler2D uPeta, uPulih, uNoise, uBatu;', 'uniform sampler2D uPeta, uPulih, uNoise, uBatu; uniform vec3 uTengah, uBawah;')} ${HUV}
      void main(){ vec2 p = vW.xz; vec2 u = hUv(p); float dalam = 6.; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) dalam = -texture2D(uTinggi,u).r;
        vec2 a1 = vec2(uT*.018,uT*.011), a2 = vec2(-uT*.013,uT*.021);
        vec3 n1 = texture2D(uNoise,p*.055+a1).rgb, n2 = texture2D(uNoise,p*.13+a2).rgb;
        vec3 V = normalize(cameraPosition-vW); float jauh = distance(cameraPosition,vW);
        vec3 nr = normalize(vec3((n1.r+n2.r-1.)*.42, 1., (n1.g+n2.g-1.)*.42)*vec3(1./(1.+jauh*.012),1.,1./(1.+jauh*.012)));
        float t = smoothstep(.0,2.7,dalam + (n1.b-.5)*.5);
        vec3 c = mix(vec3(.20,.66,.60), vec3(.045,.30,.38), t); c = mix(c, vec3(.02,.17,.29), smoothstep(2.4,6.,dalam));
        float fr = pow(1.-max(dot(nr,V),0.), 4.); vec3 R = reflect(-V,nr);
        vec3 lg = mix(uBawah, uTengah, smoothstep(0.,.35,R.y)); lg = mix(lg, uKabutS*1.15, pow(max(dot(R,uSurya),0.),7.)*.8);
        c = mix(c, lg, .10+.62*fr);
        c += vec3(1.,.86,.6)*pow(max(dot(R,uSurya),0.),210.)*2.2;
        float kau = smoothstep(.60,.66,n2.b)*smoothstep(.45,.62,n1.r); c += vec3(.55,.75,.7)*kau*.20*(1.-smoothstep(30.,110.,jauh));
        float kilau = smoothstep(.79,.84, texture2D(uNoise,p*.33+a1*4.).r*.55 + texture2D(uNoise,p*.27-a2*3.).g*.55); c += vec3(1.,.92,.72)*kilau*.9*(1.-smoothstep(20.,90.,jauh))*pow(max(dot(normalize(vec3(-V.x,.0,-V.z)),normalize(vec3(uSurya.x,0.,uSurya.z))),0.),1.5);
        float g = dalam + (n2.r-.5)*.34; float o1 = smoothstep(.30,.16,g), gel = fract(g*1.15 + uT*.16); float o2 = smoothstep(.86,.97,gel)*smoothstep(1.35,.35,g)*smoothstep(.35,.62,n1.g+.12);
        float buih = clamp(o1+o2*.75,0.,1.); c = mix(c, vec3(.96,.98,.95), buih*.92);
        float al = mix(.62,.97,smoothstep(.0,1.3,dalam)); al = max(al, buih); al *= smoothstep(-.06,.05,dalam);
        gl_FragColor = vec4(udara(c, vW), al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.PlaneGeometry(1600, 1600, 80, 80); g.rotateX(-Math.PI / 2);
  const a = new THREE.Mesh(g, m); a.position.y = 0; a.renderOrder = 2; scene.add(a); return a;
}

/* ---------- rumput: petak yang selalu mengikuti kamera ---------- */
export function buatRumput(scene, jumlah = 9000, P = 46) {
  const r = acak(3), pos = [], nor = [], off = [], tip = [], idx = [];
  for (let i = 0; i < jumlah; i++) {
    const x = r() * P, z = r() * P, s = .75 + r() * .7;
    for (let b = 0; b < 3; b++) {
      const a = r() * 6.28, dx = Math.cos(a), dz = Math.sin(a), w = .05 + r() * .035, h = (.24 + r() * .24) * s, bx = (r() - .5) * .3, bz = (r() - .5) * .3, lean = .1 + r() * .2, k = pos.length / 3;
      const tb = [[-w, 0, 0], [w, 0, 0], [-w * .72, .5, .3], [w * .72, .5, .3], [0, 1, 1]];
      for (const [u, v, q] of tb) { pos.push(bx + dx * u - dz * lean * q, v * h, bz + dz * u + dx * lean * q); off.push(x, z); tip.push(v, r()); nor.push(0, 1, 0); }
      idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k + 2, k + 3, k + 4);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aOff', new THREE.Float32BufferAttribute(off, 2)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 2)); g.setIndex(idx);
  const uK = { value: new THREE.Vector2() }, uInjak = { value: new THREE.Vector3() };
  const m = rias(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    daun: 1, uniforms: { uTinggi: { value: texTinggi }, uK, uInjak },
    vPars: `attribute vec2 aOff, aTip; varying float vTip, vSeed; uniform sampler2D uTinggi, uPeta, uNoise; uniform vec2 uK; uniform vec3 uInjak; ${HUV}`,
    vBody: `{ vec2 c = uK - ${(P / 2).toFixed(1)} + mod(aOff - uK + ${(P / 2).toFixed(1)}, ${P.toFixed(1)});
      float h = texture2D(uTinggi, hUv(c)).r; vec2 m = texture2D(uPeta, c/${LUAS.toFixed(1)}+.5).rg; vec3 nn = texture2D(uNoise, c*.07).rgb;
      float ada = smoothstep(.34,.12,max(m.r,m.g)) * smoothstep(1.0,1.35,h) * (1.-smoothstep(9.,14.,h));
      float tepi = 1.-smoothstep(${(P * .36).toFixed(1)}, ${(P * .5).toFixed(1)}, distance(c, uK)); ada *= tepi*(.62+.75*nn.g);
      vec3 q = transformed*ada; q.y *= 1.05; float an = sin(uT*1.7 + c.x*.32 + c.y*.21)*.5+sin(uT*3.1+c.x*1.1)*.22; q.xz += vec2(an,an*.6)*.14*aTip.x*ada;
      vec2 dd = c - uInjak.xz; float dl = length(dd); float inj = smoothstep(1.0,.25,dl)*step(abs(uInjak.y-h),1.2); q.xz += dd/max(dl,.01)*inj*.28*aTip.x; q.y *= 1.-inj*.55;
      transformed = vec3(c.x + q.x, h + q.y - .02, c.y + q.z); if(ada<.12) transformed = vec3(0.,-99.,0.); vTip = aTip.x; vSeed = aTip.y; }`,
    fPars: 'varying float vTip, vSeed;',
    warna: `{ vec3 g = warnaRumput(vW.xz); diffuseColor.rgb = mix(g*.80, g*1.42 + vec3(.05,.05,.0), vTip*vTip)*(.92+.16*vSeed); }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh);
  return { mesh, uK, uInjak };
}

/* ---------- pasca-proses: pendar, warna, vinyet ---------- */
export class Pasca {
  constructor(renderer) {
    this.r = renderer; this.kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.scene = new THREE.Scene(); this.scene.add(this.layar);
    const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.terang = M('varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(i==0||i==2?-1.:1., i<2?-1.:1.); c += min(texture2D(t, v+o*px).rgb, vec3(6.)); } c*=.25; float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(.95,1.7,l),1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.kabur = M('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t,v).rgb*.227; c += (texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c += (texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703; gl_FragColor = vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.akhir = M(/* glsl */`varying vec2 v; uniform sampler2D t, b1, b2; uniform float uV, uSat, uKilat;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec3 c = texture2D(t,v).rgb + texture2D(b1,v).rgb*.35 + texture2D(b2,v).rgb*.45;
        c = aces(c*.80); float l = dot(c,vec3(.3,.59,.11)); c = mix(vec3(l), c, uSat);
        c = mix(c, c*vec3(.93,.99,1.09), (1.-smoothstep(.0,.42,l))*.55); c = mix(c, c*vec3(1.05,1.0,.94), smoothstep(.5,1.,l)*.6);
        vec2 q = v-.5; c *= 1.-dot(q,q)*uV; c += uKilat;
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`, { t: { value: null }, b1: { value: null }, b2: { value: null }, uV: { value: .55 }, uSat: { value: 1.16 }, uKilat: { value: 0 } });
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
    if (!this.aktif) { r.setRenderTarget(null); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.render(scene, cam); return; }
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
  U.uT.value += dt; const ring = U.uRing.value;
  if (gelombang.length) {
    for (const g of gelombang) { g.t += dt / g.lama; const e = 1 - (1 - Math.min(g.t, 1)) ** 2.4; sapu(g, Math.max(.5, g.r * e)); ring.set(g.x, g.z, g.r * e, (1 - Math.min(g.t, 1)) * 1.1); }
    for (let i = gelombang.length; i--;) if (gelombang[i].t >= 1) gelombang.splice(i, 1);
    if (!gelombang.length) ring.w = 0;
  }
}
