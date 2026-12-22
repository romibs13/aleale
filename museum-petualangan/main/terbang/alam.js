// Alam Terbang Palung: lembah, hutan, sungai, air terjun, langit, dan pascaolah.
// Arah terbang adalah -z. s = -z (meter sepanjang lembah), u = jarak menyamping dari poros sungai.
import * as THREE from 'three';

export const jepit = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const halus = (a, b, v) => { const t = jepit((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const campur = (a, b, t) => a + (b - a) * t;
export function acak(n) { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kisi = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function derau(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return campur(campur(kisi(i, j), kisi(i + 1, j), u), campur(kisi(i, j + 1), kisi(i + 1, j + 1), u), v); }
export const fbm = (x, y) => derau(x, y) * .55 + derau(x * 2.1 + 7, y * 2.1) * .28 + derau(x * 4.3, y * 4.3 + 3) * .17;

/* ---------- bentuk lembah ---------- */
export const DANAU = 612, PANTAI = 672, PUNCAK = 97, ARCA = 352; // titik penting sepanjang s
export const poros = s => (30 * Math.sin(s * .0112 + .15) + 13 * Math.sin(s * .0247 + 1)) * halus(10, 150, s) * (1 - .65 * halus(540, 640, s));
export const muka = s => 27 * Math.pow(1 - jepit(s / 545), 1.15);
export const TERJUN = [{ s: 150, sisi: 1, t: 50, l: 11 }, { s: 268, sisi: -1, t: 46, l: 9 }, { s: 455, sisi: 1, t: 44, l: 13 }, { s: 640, sisi: -1, t: 40, l: 10, d: 88 }];
function tinggiAsli(x, s) {
  const u = x - poros(s), w = Math.abs(u), sisi = Math.sign(u), a = muka(s), n = fbm(x * .018 + 4, s * .018), n2 = fbm(x * .06, s * .06 + 9);
  let mulai = 34 + n * 22, akhir = 92 + n * 26; for (const t of TERJUN) if (t.sisi === sisi) { const k = Math.exp(-(((s - t.s) / 20) ** 2)); mulai = campur(mulai, t.d || 40, k); akhir = campur(akhir, (t.d || 40) + 11, k); }
  const dD = Math.hypot(u * .92, (s - DANAU) * 1.0), danau = halus(74, 50, dD + (n2 - .5) * 16), lebarD = halus(520, 590, s);
  mulai += lebarD * 44; akhir += lebarD * 40;
  let h = a + campur(-2.4, 1.3 + (n2 - .4) * 2.2, halus(4.5 + n * 5 + (n2 - .5) * 5, 13.5 + n * 5, w)) + Math.max(0, w - 15) * .07 + (n2 - .5) * 3 * halus(14, 34, w);
  const k = halus(mulai, akhir, w); h += k * (44 + n * 44 + (1 - Math.abs(derau(x * .021, s * .021 + 40) * 2 - 1)) * 26) + Math.max(0, w - akhir) * .22;
  h = campur(h, -6.5, danau);
  // pantai landai di ujung danau, lalu bukit penutup dengan celah ke arah matahari
  const pant = halus(652, 676, s) * halus(60, 22, w); h = campur(h, campur(-1.2, 1.5 + (n2 - .5) * .6, halus(655, 671, s)), pant * halus(720, 690, s));
  h += halus(700, 800, s) * (16 + n * 30) * halus(6, 60, w + 14);
  // tebing peluncuran dengan lidah batu
  const lidah = 21 + 9 * Math.exp(-((u / 6.5) ** 2)) + (n2 - .5) * 6; const puncak = PUNCAK + (n2 - .5) * 1.4 * halus(3, 14, w) + halus(-4, -46, s) * 34 + halus(12, 60, w) * 22;
  return campur(h, puncak, halus(lidah, lidah - 9, s));
}
const X0 = -210, S0 = -70, SEL = 2.5, NX = 169, NS = 357, G = new Float32Array(NX * NS);
for (let j = 0; j < NS; j++) for (let i = 0; i < NX; i++) G[j * NX + i] = tinggiAsli(X0 + i * SEL, S0 + j * SEL);
export function tanah(x, z) { const a = jepit((x - X0) / SEL, 0, NX - 1.001), b = jepit((-z - S0) / SEL, 0, NS - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * NX + i; return campur(campur(G[q], G[q + 1], u), campur(G[q + NX], G[q + NX + 1], u), v); }
export const airDi = (x, z) => { const s = -z; return s < 24 ? -99 : muka(s); };

/* ---------- waktu hari ---------- */
export const SUASANA = {
  pagi: { arah: [.34, .40, -.86], surya: '#ffdcae', kuat: 3.3, atas: '#7fa9cf', bawah: '#4d5a3a', amb: 1.0, dingin: '#a9bec6', hangat: '#ffe2b8', zenit: '#5f93c4', ufuk: '#dfe6e2', rapat: 1 },
  senja: { arah: [-.30, .25, -.92], surya: '#ffab62', kuat: 3.6, atas: '#8c8fc0', bawah: '#5a4636', amb: .92, dingin: '#8f8fae', hangat: '#ffb377', zenit: '#4a5b96', ufuk: '#f0b48e', rapat: 1.15 },
};
const C = (h, k = 1) => new THREE.Color(h).multiplyScalar(k);
export const U = {
  uT: { value: 0 }, uS: { value: new THREE.Vector3(0, 1, 0) }, uSW: { value: C('#fff') }, uLA: { value: C('#fff') }, uLB: { value: C('#fff') }, uKD: { value: C('#fff') }, uKH: { value: C('#fff') }, uZ: { value: C('#fff') }, uHz: { value: C('#fff') },
  uKp: { value: 1 }, uMekar: { value: new Float32Array(28) }, uTex: { value: null }, uRiak: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) }, uUci: { value: new THREE.Vector4(0, -99, 0, 0) },
};
export function pasangSuasana(n) {
  const q = SUASANA[n]; U.uS.value.set(...q.arah).normalize(); U.uSW.value.copy(C(q.surya, q.kuat)); U.uLA.value.copy(C(q.atas, q.amb)); U.uLB.value.copy(C(q.bawah, q.amb * .8)); U.uKD.value.copy(C(q.dingin, .80)); U.uKH.value.copy(C(q.hangat, 1.5)); U.uZ.value.copy(C(q.zenit, .95)); U.uHz.value.copy(C(q.ufuk, 1.05)); U.uKp.value = q.rapat;
}

/* ---------- GLSL bersama ---------- */
export const UMUM = /* glsl */`
uniform float uT, uKp; uniform vec3 uS, uSW, uLA, uLB, uKD, uKH, uZ, uHz; uniform sampler2D uTex;
vec3 kabutWarna(vec3 d){ float k = max(dot(d, uS), 0.); return mix(uKD, uKH, pow(k, 5.)*.62 + pow(k, 40.)*.5); }
vec3 kabut(vec3 c, vec3 w){ vec3 v = w - cameraPosition; float L = length(v); vec3 d = v/max(L,.001); float b = .052, y = max(cameraPosition.y+4., 0.), q = b*v.y;
  float f = .0125*exp(-b*y)*(abs(q) < .01 ? 1. : (1.-exp(-q))/q)*L + L*.00125; f *= uKp; return mix(kabutWarna(d), c, exp(-f)); }
vec3 cahaya(vec3 al, vec3 n, float sh, float ao, vec3 V, float tembus){ float d = dot(n, uS); vec3 amb = mix(uLB, uLA, n.y*.5+.5)*ao;
  float bl = pow(max(dot(-V, uS), 0.), 3.)*tembus; return al*(uSW*sh*(max(d,0.)*(1.-tembus*.35) + max(-d,0.)*tembus*.42 + bl*.85)*mix(ao,1.,.4) + amb); }
`;
export const MEKAR = /* glsl */`uniform float uMekar[28]; float mekar(float s, float u){ float q = clamp(s/28., 0., 26.99); int i = int(q); float m = mix(uMekar[i], uMekar[i+1], fract(q)); return clamp(m*2.2 - abs(u)/75., 0., 1.); }`;
export const bahan = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: UMUM + vs, fragmentShader: UMUM + fs, uniforms: { ...U, ...u }, ...o });

/* ---------- tekstur prosedural ---------- */
export function kanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tekstur(c, srgb = false, an = 4) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; }
function texDerau() { // R awan, G halus, B retak, A pecik; semuanya bersambung
  const W = 256, d = new Uint8Array(W * W * 4), r = (x, y, p, k) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => kisi((a % p + p) % p + k * 97, (b % p + p) % p + k * 31); return campur(campur(q(i, j), q(i + 1, j), u), campur(q(i, j + 1), q(i + 1, j + 1), u), v); };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const a = x / W, b = y / W, f = (n, k) => { let s = 0, w = .5, p = n; for (let i = 0; i < 4; i++) { s += r(a * p, b * p, p, k + i) * w; w *= .5; p *= 2; } return s / .9375; }; const i = (y * W + x) * 4; d[i] = f(4, 1) * 255; d[i + 1] = f(16, 9) * 255; d[i + 2] = (1 - Math.abs(f(6, 17) * 2 - 1)) ** 5 * 255; d[i + 3] = r(a * 64, b * 64, 64, 33) * 255; }
  const t = new THREE.DataTexture(d, W, W); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
U.uTex.value = texDerau();
const daun = (g, x, y, p, l, a, w) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = w; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(p * .45, -l, p, 0); g.quadraticCurveTo(p * .45, l, 0, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(p * .92, 0); g.stroke(); g.restore(); };
export const texDaun = tekstur(kanvas(256, 256, (g, W) => { const r = acak(5); g.clearRect(0, 0, W, W); for (let i = 0; i < 74; i++) { const k = i / 74, a = r() * 6.28, R = (1 - k) * 92 * Math.sqrt(r()) + 6, v = 95 + k * 110 + r() * 40 | 0; daun(g, 128 + Math.cos(a) * R, 128 + Math.sin(a) * R, 26 + r() * 16, 8 + r() * 5, a + (r() - .5) * 1.5, `rgb(${v},${v},${v})`); } g.fillStyle = '#fff'; g.fillRect(0, 0, 5, 5); }));
export const texPakis = tekstur(kanvas(128, 256, (g, W, T) => { const r = acak(9); g.strokeStyle = '#8a8a8a'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, T); g.lineTo(64, 6); g.stroke(); for (let i = 0; i < 27; i++) { const t = i / 27, y = T - 14 - t * 232, L = 60 * Math.sin(Math.min(1, (1 - t) * 1.25 + .06) * 1.57) * (t < .1 ? .75 : 1); for (const s of [-1, 1]) { const v = 120 + r() * 90 | 0; daun(g, 64, y, L, 5.4, s > 0 ? -.42 : Math.PI + .42, `rgb(${v},${v},${v})`); } } }));
export const texRumput = tekstur(kanvas(128, 128, (g) => { const r = acak(3); for (let i = 0; i < 30; i++) { const x = 8 + r() * 112, h = 60 + r() * 62, b = (r() - .5) * 46, v = 110 + r() * 120 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x - 3.2, 128); g.quadraticCurveTo(x - 1 + b * .3, 128 - h * .6, x + b, 128 - h); g.quadraticCurveTo(x + 3 + b * .3, 128 - h * .55, x + 3.2, 128); g.fill(); } }));

/* ---------- langit dan pegunungan jauh ---------- */
export function buatLangit(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), bahan('varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position = p.xyww; }', /* glsl */`varying vec3 d;
    float gn(float a, float f, float k){ return texture2D(uTex, vec2(a*f+k, k*.37)).r; }
    void main(){ vec3 v = normalize(d); float y = v.y, su = max(dot(v,uS),0.), az = atan(v.x,-v.z)/6.2832;
      vec3 c = mix(uHz, uZ, smoothstep(-.02,.62,y)); c += uSW*(pow(su,7.)*.10 + pow(su,60.)*.30 + smoothstep(.9988,.9996,su)*9.);
      vec2 q = v.xz/(max(y,0.)+.22); float a = texture2D(uTex, q*.075+uT*.0009).r*.62 + texture2D(uTex, q*.21-uT*.0012).r*.38, a2 = texture2D(uTex, (q+normalize(uS.xz)*.35)*.075+uT*.0009).r;
      float aw = smoothstep(.50,.76,a)*smoothstep(.0,.16,y); vec3 wA = mix(uKD*.82, uHz*1.05+uSW*(.12+.35*pow(su,4.)), clamp(.55+(a-a2)*3.4,0.,1.)); c = mix(c, wA, aw*.88);
      for(int i=0;i<4;i++){ float k = float(i), t = .20-.043*k + (gn(az, 3.+k*1.6, .13+k*.21)-.5)*(.24-.035*k) + (gn(az, 19.+k*5., .4+k*.17)-.5)*.035;
        float e = smoothstep(t+.0035, t-.0035, y); vec3 g = mix(kabutWarna(v), uZ*vec3(.16,.27,.27), .16+k*.125); g = mix(g, kabutWarna(v), smoothstep(t, t-.15, y)*.75); c = mix(c, g, e); }
      gl_FragColor = vec4(c,1.); }`, {}, { side: THREE.BackSide, depthWrite: false })); m.renderOrder = 5; m.frustumCulled = false; scene.add(m); return m;
}

/* ---------- tanah, batu lengkung, batang rebah ---------- */
const VS_TANAH = MEKAR + /* glsl */`attribute vec4 aD; varying vec3 vN, vW; varying vec4 vD; varying float vM; void main(){ vD = aD; vN = normal; vW = position; vM = mekar(aD.y, aD.x); gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }`;
const FS_TANAH = /* glsl */`varying vec3 vN, vW; varying vec4 vD; varying float vM; uniform float uBatu; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW);
  vec4 a = texture2D(uTex, vW.xz*.021), b = texture2D(uTex, vW.xz*.19), t = texture2D(uTex, vec2((vW.x+vW.z)*.045, vW.y*.03)), t2 = texture2D(uTex, vec2((vW.x-vW.z)*.13, vW.y*.11));
  float batu = smoothstep(.80,.60, n.y + (b.g-.5)*.30 + (a.r-.5)*.25); batu = mix(batu, 1.-smoothstep(.25,.75,n.y+(b.g-.5)*.7), uBatu);
  vec3 hj = mix(vec3(.045,.075,.022), vec3(.105,.15,.036), a.r*1.1*b.g*1.5); hj = mix(hj, vec3(.13,.095,.055), smoothstep(.55,.8,b.r)*.6); hj = mix(hj*vec3(.72,.86,1.0), hj*vec3(1.25,1.45,.85), vM);
  vec3 bt = mix(vec3(.115,.11,.10), vec3(.33,.31,.27), t.r*t2.g*1.9); bt *= 1.-t.b*.6; bt = mix(bt, vec3(.07,.11,.03), smoothstep(.52,.7,t2.r+n.y*.35)*.8);
  vec3 al = mix(hj, bt, batu); float basah = smoothstep(1.4,.1,vD.w); al = mix(al, vec3(.15,.125,.085)*(.6+b.g*.7), smoothstep(1.7,.5,vD.w)*(1.-batu)); { vec4 h1 = texture2D(uTex, vW.xz*1.3), h2 = texture2D(uTex, vW.xz*.55+.3); float dk = 1.-smoothstep(12.,38.,length(cameraPosition-vW)); al *= mix(1., .45+h1.g*.75+h2.b*.35, dk*.85); float ps = smoothstep(1.9,.8,vD.w+(b.g-.5)*1.1)*smoothstep(646.,660.,vD.y)*(1.-batu); vec3 pasir = mix(vec3(.30,.235,.15), vec3(.50,.41,.27), h2.g)*(.62+h1.g*.62); pasir = mix(pasir, vec3(.20,.19,.17), smoothstep(.72,.80,h1.r)*.7); al = mix(al, pasir, ps); } al *= 1.-basah*.45;
  vec3 g = vec3(t2.g-.5, 0., b.g-.5); n = normalize(n + g*(.55+batu*.7));
  gl_FragColor = vec4(kabut(cahaya(al, n, vD.z, .55+.45*b.g, V, 0.), vW), 1.); }`;
export function bayang(x, y, z) { const S = U.uS.value; let t = 3, o = 1; for (let i = 0; i < 26; i++) { const h = tanah(x + S.x * t, z + S.z * t) - (y + S.y * t); if (h > 0) return .06; o = Math.min(o, 1 + h / t * 9 < 0 ? 1 : jepit(-h / t * 9)); t += 2 + t * .13; } return campur(.06, 1, o); }
export const RINTANG = []; // kapsul: {a,b,r}
export function buatTanah(scene) {
  const nu = 104, ns = 300, P = [], N = [], A = [], I = [];
  for (let j = 0; j <= ns; j++) { const s = -66 + j / ns * 870; for (let i = 0; i <= nu; i++) { const t = i / nu * 2 - 1, u = Math.sign(t) * Math.abs(t) ** 1.5 * 172, x = poros(s) + u, y = tanah(x, -s), e = 1.6; P.push(x, y, -s); const nx = tanah(x - e, -s) - tanah(x + e, -s), nz = tanah(x, -s - e) - tanah(x, -s + e), l = Math.hypot(nx, 2 * e, nz); N.push(nx / l, 2 * e / l, nz / l); A.push(u, s, 1, s < 24 ? 9 : y - muka(s)); } }
  for (let j = 0; j < ns; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
  const mt = bahan(VS_TANAH, FS_TANAH, { uBatu: { value: 0 } }), m = new THREE.Mesh(g, mt); m.frustumCulled = false; m.renderOrder = 2; scene.add(m);
  // tabung batu berlumut: lengkung alam dan batang raksasa rebah
  const mb = bahan(VS_TANAH, FS_TANAH, { uBatu: { value: 1 } });
  const tabung = (pts, rad, ku, seg = 60, sisi = 18, gerigi = .3) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), T = new THREE.TubeGeometry(c, seg, 1, sisi, false), p = T.attributes.position, D = [], q = new THREE.Vector3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); for (let k = 0; k <= sisi; k++) { const v = i * (sisi + 1) + k, dx = p.getX(v) - q.x, dy = p.getY(v) - q.y, dz = p.getZ(v) - q.z, kk = k % sisi, R = rad(i / seg) * (1 - gerigi / 2 + gerigi * fbm(i * ku + 3, Math.cos(kk / sisi * 6.283) * 1.3 + 20 + Math.sin(kk / sisi * 6.283) * 1.3)); p.setXYZ(v, q.x + dx * R, q.y + dy * R, q.z + dz * R); D.push(q.x - poros(-q.z), -q.z, .9, 9); } } T.setAttribute('aD', new THREE.Float32BufferAttribute(D, 4)); T.computeVertexNormals(); const o = new THREE.Mesh(T, mb); o.renderOrder = 1; scene.add(o); for (let i = 0; i < 14; i++) RINTANG.push({ a: c.getPointAt(i / 14), b: c.getPointAt((i + 1) / 14), r: rad((i + .5) / 14) * .9 }); return c; };
  const ax = poros(ARCA), ay = muka(ARCA); tabung([[ax - 74, ay - 6, -ARCA + 6], [ax - 40, ay + 18, -ARCA + 3], [ax - 19, ay + 38, -ARCA], [ax + 4, ay + 43, -ARCA - 1], [ax + 24, ay + 34, -ARCA - 2], [ax + 42, ay + 15, -ARCA - 4], [ax + 76, ay - 6, -ARCA - 6]], t => 6.2 + Math.abs(t - .5) * 13, .19, 70, 22, .75);
  const bs = 214, bx = poros(bs), by = muka(bs); const btg = tabung([[bx - 78, by + 60, -bs + 12], [bx - 34, by + 44, -bs + 6], [bx - 6, by + 31, -bs - 3], [bx + 24, by + 26, -bs - 1], [bx + 62, by + 12, -bs - 12]], t => 3.6 - t * 1.7 + Math.max(0, .12 - t) * 14, .55, 64, 16, .85);
  tabung([[bx - 8, by + 33.5, -bs], [bx - 2, by + 42, -bs - 6], [bx + 7, by + 48, -bs - 8]], t => 1.2 - t * .95, .5, 12, 8, .4);
  return { tanah: m, batang: btg, segarkan() { for (const o of [m]) { const a = o.geometry.attributes.aD, p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) a.setZ(i, bayang(p.getX(i), p.getY(i) + .4, p.getZ(i))); a.needsUpdate = true; } } };
}

/* ---------- pohon hujan tropis ---------- */
export function geoPohon(benih, o, rendah) {
  const r = acak(benih), P = [], N = [], T = [], A = [], I = [], v = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const sisi = rendah ? 4 : 7, ruas = rendah ? 1 : 5, tb = o.t * .72; for (let j = 0; j <= ruas; j++) for (let i = 0; i <= sisi; i++) { const t = j / ruas, a = i / sisi * 6.2832, banir = rendah ? 1 : 1 + (1 - t) ** 7 * (1.4 + Math.cos(a * 4) * 1.1), R = o.b * (1 - t * .55) * banir; P.push(Math.cos(a) * R + Math.sin(t * 2.4 + benih) * .5 * t, t * tb - (j ? 0 : 1.5), Math.sin(a) * R); N.push(Math.cos(a), .1, Math.sin(a)); T.push(.008, .992); A.push(.45 + .5 * (1 - t), 0, i / sisi, 0); }
  for (let j = 0; j < ruas; j++) for (let i = 0; i < sisi; i++) { const a = j * (sisi + 1) + i, b = a + sisi + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const L = []; for (let i = 0; i < o.n; i++) { const a = i * 2.4 + r() * .7, k = Math.sqrt((i + .4) / o.n); L.push([Math.cos(a) * k * o.rx * .72, o.t * .80 + (1 - k * k) * o.ry * .62 + (r() - .5) * o.ry * .35, Math.sin(a) * k * o.rx * .72, o.rx * (.36 + r() * .15)]); }
  const kartu = rendah ? 5 : 17, bs = o.d * (rendah ? 1.75 : 1);
  for (const [lx, ly, lz, lr] of L) for (let k = 0; k < kartu; k++) {
    const y = 1 - (k + .5) / kartu * 1.5, q = Math.sqrt(Math.max(0, 1 - y * y)), a = k * 2.39996 + r(); n.set(Math.cos(a) * q, y, Math.sin(a) * q); v.set(lx + n.x * lr, ly + n.y * lr * .68, lz + n.z * lr);
    e1.set(r() - .5, r() - .5, r() - .5).cross(n).normalize(); e2.crossVectors(n, e1).addScaledVector(n, (r() - .5) * .9).normalize(); const z = bs * (.8 + r() * .45) * .5, i0 = P.length / 3, ao = jepit(.32 + (n.y * .5 + .5) * .5 + (ly - o.t * .8) / o.ry * .3, .2, 1), w = r();
    const nx = n.x * .7 + v.x / o.rx * .5, ny = n.y * .7 + .35 + (v.y - o.t * .85) / o.ry * .4, nz = n.z * .7 + v.z / o.rx * .5, l = Math.hypot(nx, ny, nz);
    for (const [a1, b1] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(v.x + (e1.x * a1 + e2.x * b1) * z, v.y + (e1.y * a1 + e2.y * b1) * z, v.z + (e1.z * a1 + e2.z * b1) * z); N.push(nx / l, ny / l, nz / l); T.push(a1 * .48 + .5, b1 * .48 + .5); A.push(ao, 1, w, 1); } I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); return g;
}
const k3 = g => g.j === 3;
export const TAJUK = new Map(); // petak 8 m -> tajuk untuk sentuhan daun
const kunci = (x, z) => (x / 8 | 0) * 4096 + (-z / 8 | 0);
export function sentuhTajuk(p) { const i = p.x / 8 | 0, j = -p.z / 8 | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of TAJUK.get((i + a) * 4096 + j + b) || []) { const dx = (p.x - t.x) / t.r, dy = (p.y - t.y) / t.h, dz = (p.z - t.z) / t.r; if (dx * dx + dy * dy + dz * dz < 1) return t; } return null; }
export function bahanPohon() {
  const vs = MEKAR + /* glsl */`attribute vec4 aA, aI; varying vec3 vN, vW; varying vec2 vU; varying vec4 vA; varying vec3 vI; void main(){ vec4 w = instanceMatrix*vec4(position,1.); float g = aA.w*(sin(uT*1.3+w.x*.13+w.z*.09+aA.z*6.)*.16 + sin(uT*2.9+w.x*.7+aA.z*9.)*.05); w.x += g; w.z += g*.6; w.y += g*.35; vN = normalize(mat3(instanceMatrix)*normal); vW = w.xyz; vU = uv; vA = aA; vI = vec3(aI.x, mekar(aI.z, aI.y), aI.w); gl_Position = projectionMatrix*viewMatrix*w; }`;
  const fs = /* glsl */`uniform sampler2D uD; varying vec3 vN, vW; varying vec2 vU; varying vec4 vA; varying vec3 vI; void main(){ vec4 t = texture2D(uD, vU); vec2 f = fwidth(vU)*256.; float lod = max(0., log2(max(f.x,f.y))); float a = t.a*(1.+lod*.28); if(vA.y > .5 && a < .5) discard; { float jk = length(cameraPosition-vW); if(jk < 7.5 && fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))) > smoothstep(2.4,7.,jk)) discard; }
    vec3 n = normalize(vN), V = normalize(cameraPosition-vW), al; float r = vI.x;
    if(vA.y < .5){ float k = texture2D(uTex, vec2(vA.z*2., vW.y*.09)).g; al = mix(vec3(.10,.075,.05), vec3(.30,.26,.20), k); al = mix(al, vec3(.08,.12,.04), smoothstep(.5,.75,texture2D(uTex,vW.xz*.2+vW.y*.05).r)*.7); gl_FragColor = vec4(kabut(cahaya(al,n,vI.z,vA.x,V,0.),vW),1.); return; }
    vec3 tua = mix(vec3(.030,.078,.030), vec3(.062,.115,.026), r), muda = mix(vec3(.10,.21,.032), vec3(.20,.26,.04), fract(r*7.3)); al = mix(tua, muda, clamp(vA.z*.55 + vI.y*.45, 0., 1.)*t.g*1.25); al = mix(dot(al,vec3(.3,.6,.1))*vec3(.80,1.0,.96), al, .62+.38*vI.y);
    float bunga = step(.77, fract(r*13.7))*smoothstep(.35,.75,vA.z+vN.y*.35)*vI.y; vec3 wb = fract(r*5.1) < .4 ? vec3(.62,.10,.07) : fract(r*5.1) < .72 ? vec3(.85,.42,.08) : vec3(.80,.34,.42); al = mix(al, wb*(.45+t.g*.7), bunga*.85);
    gl_FragColor = vec4(kabut(cahaya(al*1.25, n, vI.z*mix(.55,1.,vA.x), vA.x*(.45+.75*t.g), V, .85), vW), 1.); }`;
  return bahan(vs, fs, { uD: { value: texDaun } }, { side: THREE.DoubleSide });
}
export function buatHutan(scene, jalur) {
  const r = acak(77), J = [{ t: 25, b: .62, rx: 7.4, ry: 5, n: 9, d: 4.6 }, { t: 17, b: .42, rx: 5.2, ry: 5.2, n: 7, d: 3.9 }, { t: 33, b: .85, rx: 8.6, ry: 5.2, n: 10, d: 5 }, { t: 5.2, b: .2, rx: 4.6, ry: 4.4, n: 6, d: 3.5 }], geo = J.map((o, i) => [geoPohon(11 + i * 7, o, false), geoPohon(11 + i * 7, o, true)]);
  const petak = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), V = new THREE.Vector3(); let jml = 0;
  for (let s = -58; s < 800; s += 8.2) for (let u = -166; u < 166; u += 8.2) {
    const ss = s + (r() - .5) * 7, uu = u + (r() - .5) * 7, x = poros(ss) + uu, z = -ss, y = tanah(x, z), w = Math.abs(uu); if (y < muka(ss) + .9 && ss > 24) continue; const c = Math.abs(tanah(x + 2, z) - tanah(x - 2, z)) + Math.abs(tanah(x, z + 2) - tanah(x, z - 2)); if (c > 7.4 && r() < .85) continue;
    if (ss > -16 && ss < 40 && w < 26) continue; if (ss > 646 && ss < 712 && w < 27) continue; if (w < 24 && r() < .55) continue; if (w > 105 && r() < .3) continue; if (TERJUN.some(t => Math.abs(ss - t.s) < t.l * .95 && Math.sign(uu) === t.sisi && w < (t.d || 40) + 22)) continue;
    let j = r() < .5 ? 0 : r() < .72 ? 1 : 2; const sk = .72 + r() * .55; if (RINTANG.some(k => Math.hypot(x - k.a.x, z - k.a.z) < k.r + 5 && y + J[j].t * sk > k.a.y - k.r - 4 && y < k.a.y)) continue;
    if (jalur && jalur.some(p => Math.hypot(p[0] - x, p[2] - z) < 13 && y + J[j].t * sk * 1.12 > p[1] - 9)) { j = 1; if (jalur.some(p => Math.hypot(p[0] - x, p[2] - z) < 13 && y + J[1].t * .7 * 1.12 > p[1] - 8)) continue; }
    const k = Math.floor((ss + 70) / 62) * 10 + j; if (!petak.has(k)) petak.set(k, []); petak.get(k).push({ x, y, z, sk, ry: r() * 6.28, r: r(), u: uu, s: ss, sh: 0 }); jml++;
    const o = J[j], kk = kunci(x, z); if (!TAJUK.has(kk)) TAJUK.set(kk, []); TAJUK.get(kk).push({ x, y: y + o.t * sk * .87, z, r: o.rx * sk * .82, h: o.ry * sk * .75 });
  }
  for (let i = 0; i < 2100; i++) { const ss = 22 + r() * 690, w = 13 + r() ** 1.3 * 66, uu = (r() < .5 ? -1 : 1) * w, x = poros(ss) + uu, z = -ss, y = tanah(x, z); if (y < muka(ss) + .7 || ss > 650 && w < 24) continue; if (TERJUN.some(t => Math.abs(ss - t.s) < t.l * .8 && Math.sign(uu) === t.sisi && w > (t.d || 40) - 8 && w < (t.d || 40) + 16)) continue; const k = Math.floor((ss + 70) / 62) * 10 + 3; if (!petak.has(k)) petak.set(k, []); petak.get(k).push({ x, y: y - .6, z, sk: .55 + r() * .75, ry: r() * 6.28, r: r(), u: uu, s: ss }); }
  const mt = bahanPohon(), grup = [];
  for (const [k, L] of petak) { const j = k % 10, s = Math.floor(k / 10) * 62 - 39, bagi = [L.filter(t => t.u < 0), L.filter(t => t.u >= 0)]; for (const B of bagi) if (B.length) { const pas = [0, 1].map(l => { const g = geo[j][l].clone(), a = new Float32Array(B.length * 4), m = new THREE.InstancedMesh(g, mt, B.length); B.forEach((t, i) => { M.compose(V.set(t.x, t.y, t.z), Q.setFromEuler(E.set((t.r - .5) * .1, t.ry, (t.r * 7 % 1 - .5) * .1)), S.set(t.sk, t.sk * (.9 + t.r * .25), t.sk)); m.setMatrixAt(i, M); a.set([t.r, t.u, t.s, 1], i * 4); }); g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); m.computeBoundingSphere(); m.renderOrder = l ? 1 : 0; scene.add(m); return m; }); grup.push({ s, j, pas, L: B, c: pas[0].boundingSphere.center }); } }
  return { jml, lod(p, d) { for (const g of grup) { const dk = Math.hypot(g.c.x - p.x, g.c.z - p.z) < d; g.pas[0].visible = dk; g.pas[1].visible = !dk; } }, segarkan() { for (const g of grup) for (const m of g.pas) { const a = m.geometry.attributes.aI; g.L.forEach((t, i) => a.setW(i, Math.max(.12, bayang(t.x, t.y + (k3(g) ? 5 : 17) * t.sk, t.z)))); a.needsUpdate = true; } } };
}

/* ---------- semak: pakis, rumput, batu ---------- */
export function alatSemak(scene, r, px = poros) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), V = new THREE.Vector3();
  const vs = MEKAR + /* glsl */`attribute vec2 aA; attribute vec4 aI; uniform vec4 uUci; varying vec3 vN, vW; varying vec2 vU, vA; varying vec4 vI; void main(){ vec4 w = instanceMatrix*vec4(position,1.); float k = aA.y; vec2 d = w.xz-uUci.xz; float dk = exp(-dot(d,d)*1.6)*step(abs(w.y-uUci.y),1.6)*k; w.xz += normalize(d+.001)*dk*.55; w.y -= dk*.3; w.x += k*(sin(uT*1.9+w.x*.8+w.z*.5)*.07+uUci.w*.05*sin(uT*17.+w.z*3.)); w.z += k*sin(uT*1.6+w.z*.9)*.05; vN = normalize(mat3(instanceMatrix)*normal); vW = w.xyz; vU = uv; vA = aA; vI = aI; vI.y = mekar(aI.z, aI.y); gl_Position = projectionMatrix*viewMatrix*w; }`;
  const fs = /* glsl */`uniform sampler2D uD; uniform vec3 uW1, uW2; varying vec3 vN, vW; varying vec2 vU, vA; varying vec4 vI; void main(){ vec4 t = texture2D(uD,vU); if(t.a < .45) discard; { float jk = length(cameraPosition-vW); if(jk < 2.4 && fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))) > smoothstep(.7,2.4,jk)) discard; } vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; n = normalize(n+vec3(0.,.8,0.)); vec3 V = normalize(cameraPosition-vW); vec3 al = mix(uW1,uW2, t.g*(.4+.6*vI.x)); gl_FragColor = vec4(kabut(cahaya(al, n, vI.w, vA.x*(.6+.5*t.g), V, .9), vW),1.); }`;
  const pasang = (geo, tex, w1, w2, L) => { const m = new THREE.InstancedMesh(geo, bahan(vs, fs, { uD: { value: tex }, uW1: { value: new THREE.Color(...w1) }, uW2: { value: new THREE.Color(...w2) } }, { side: THREE.DoubleSide }), L.length), a = new Float32Array(L.length * 4); L.forEach((t, i) => { M.compose(V.set(t.x, t.y, t.z), Q.setFromEuler(E.set((r() - .5) * .3, r() * 6.28, (r() - .5) * .3)), S.setScalar(t.k)); m.setMatrixAt(i, M); a.set([r(), t.x - px(-t.z), -t.z, 1], i * 4); }); geo.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); m.computeBoundingSphere(); scene.add(m); return m; };
  const helai = (n, ruas, L, W, naik, jatuh) => { const P = [], N = [], T = [], A = [], I = []; for (let f = 0; f < n; f++) { const a = f / n * 6.283 + (f % 2) * .3, c = Math.cos(a), s = Math.sin(a), k = .8 + (f * 7 % 5) * .09, i0 = P.length / 3; for (let j = 0; j <= ruas; j++) { const t = j / ruas, R = t * L * k, y = (naik * t - jatuh * t * t) * k, dy = naik - 2 * jatuh * t, l = Math.hypot(L, dy); for (const q of [-1, 1]) { P.push(c * R - s * q * W, y + .02 - Math.abs(q) * 0, s * R + c * q * W); N.push(-c * dy / l, L / l, -s * dy / l); T.push(q * .5 + .5, t); A.push(.35 + .65 * t, t); } } for (let j = 0; j < ruas; j++) { const q = i0 + j * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); return g; };
  const lempeng = () => { const P = [], N = [], T = [], A = [], I = []; for (let k = 0; k < 3; k++) { const a = k * 1.05, c = Math.cos(a) * .55, s = Math.sin(a) * .55, i = P.length / 3; P.push(-c, 0, -s, c, 0, s, c, .72, s, -c, .72, -s); for (let q = 0; q < 4; q++) { N.push(-s, .3, c); A.push(q < 2 ? .35 : 1, q < 2 ? 0 : 1); } T.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(i, i + 1, i + 2, i, i + 2, i + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); return g; };
  return { pasang, helai, lempeng, M, Q, E, S, V };
}
export function buatSemak(scene) {
  const r = acak(31), { pasang, helai, lempeng, M, Q, E, S, V } = alatSemak(scene, r);
  const F = [], R = [], tebar = (n, L, s0, s1, w, k0, k1, tolak) => { for (let i = 0; i < n; i++) { const s = campur(s0, s1, r()), u = (r() * 2 - 1) * w, x = poros(s) + u, y = tanah(x, -s); if ((s > 24 && y < muka(s) + .5) || tolak(u, s)) continue; L.push({ x, y: y - .04, z: -s, k: campur(k0, k1, r()) }); } };
  const jalurL = (u, s) => Math.abs(u) < 1.5 && s < 40, jalurP = (u, s) => Math.hypot(u + .5, s - 673) < 2.6;
  tebar(190, F, -12, 27, 17, .7, 1.7, jalurL); tebar(170, F, 660, 712, 34, .6, 1.5, (u, s) => jalurP(u, s) || Math.abs(u) < 4 && s < 684); for (let s = 40; s < 640; s += 5) for (const q of [-1, 1]) if (r() < .6) { const u = q * (15 + r() * 10), x = poros(s) + u, y = tanah(x, -s); if (y > muka(s) + .4) F.push({ x, y, z: -s, k: 1.3 + r() * 1.7 }); }
  tebar(1500, R, -14, 28, 14, .45, .95, (u, s) => Math.abs(u) < .8 && s < 14); tebar(1100, R, 662, 706, 30, .5, 1.1, jalurP);
  pasang(helai(9, 5, 1.05, .19, 1.15, 1.05), texPakis, [.022, .058, .018], [.095, .21, .040], F); pasang(lempeng(), texRumput, [.022, .050, .014], [.115, .19, .042], R);
  // batu sungai berlumut
  const gb = new THREE.IcosahedronGeometry(1, 3), p = gb.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const k = .72 + fbm(V.x * 1.5 + V.y + 5, V.z * 1.5 - V.y + 5) * .6; p.setXYZ(i, V.x * k, V.y * k * .72, V.z * k); } gb.computeVertexNormals(); const B = []; for (let i = 0; i < 230; i++) { const s = 45 + r() * 640, u = (r() < .5 ? -1 : 1) * (5 + r() * 9) * (s > 545 ? 0 : 1); if (!u) continue; B.push([poros(s) + u, -s, .5 + r() ** 2 * 2.6]); } for (const [u, s, k] of [[-7, 660, 1.3], [8.5, 662, 1.7], [-12, 666, 2.1], [12, 668, 1.1], [-5.2, 18, 1.1], [6.4, 13, 1.6]]) B.push([poros(s) + u, -s, k]);
  const mb = new THREE.InstancedMesh(gb, bahan('varying vec3 vN, vW; varying float vR; void main(){ vec4 w = instanceMatrix*vec4(position,1.); vN = normalize(mat3(instanceMatrix)*normal); vW = w.xyz; vR = instanceMatrix[3].x; gl_Position = projectionMatrix*viewMatrix*w; }', 'varying vec3 vN, vW; varying float vR; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW); vec4 a = texture2D(uTex, vW.xz*.22+vW.y*.17), b = texture2D(uTex, vW.zy*.6); n = normalize(n+(vec3(a.g,b.g,b.r)-.5)*.7); vec3 al = mix(vec3(.09,.085,.08), vec3(.27,.26,.23), a.g*b.g*2.); al = mix(al, vec3(.075,.13,.03), smoothstep(.45,.8,n.y+(a.r-.5)*.8)*.9); gl_FragColor = vec4(kabut(cahaya(al,n,.75,.8,V,0.),vW),1.); }'), B.length);
  B.forEach(([x, z, k], i) => mb.setMatrixAt(i, M.compose(V.set(x, Math.max(tanah(x, z), airDi(x, z) - .4) + k * .12, z), Q.setFromEuler(E.set(r(), r() * 6, r())), S.set(k, k * (.7 + r() * .4), k)))); mb.computeBoundingSphere(); scene.add(mb);
}

/* ---------- air ---------- */
export function buatAir(scene) {
  const P = [], A = [], I = [], nu = 30, ns = 236; for (let j = 0; j <= ns; j++) { const s = 24 + j / ns * 668, w = campur(20, 82, halus(530, 575, s)); for (let i = 0; i <= nu; i++) { const u = (i / nu * 2 - 1) * w, x = poros(s) + u, y = muka(s); P.push(x, y, -s); A.push(y - tanah(x, -s), u, s, halus(535, 560, s)); } }
  for (let j = 0; j < ns; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
  const m = new THREE.Mesh(g, bahan('attribute vec4 aD; varying vec4 vD; varying vec3 vW; void main(){ vD = aD; vW = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`varying vec4 vD; varying vec3 vW; uniform vec4 uRiak[8]; void main(){ vec3 V = normalize(cameraPosition-vW); float dn = vD.w, L = length(cameraPosition-vW); if(vD.x < -.35) discard;
    vec2 q = vec2(vD.y, vD.z)*.055; float t = uT; vec4 a = texture2D(uTex, q*vec2(1.6,.7)+vec2(0.,-t*mix(.16,.012,dn))), b = texture2D(uTex, q*vec2(3.7,1.7)+vec2(t*.01,-t*mix(.27,-.016,dn))), c = texture2D(uTex, q*.4+vec2(t*.004,-t*mix(.05,.003,dn)));
    vec2 r = (a.rg-.5)*.9+(b.gr-.5)*.7; float kuat = mix(.30,.085,dn)*(1.-smoothstep(120.,420.,L)*.6); vec2 rk = vec2(0.); float buih = 0.;
    for(int i=0;i<8;i++){ vec4 k = uRiak[i]; float e = uT-k.z; if(e<0.||e>5.) continue; vec2 d = vW.xz-k.xy; float l = length(d), R = e*4.2, w = exp(-pow((l-R)*(1.1),2.))*k.w*exp(-e*.8); rk += d/max(l,.1)*w*sin((l-R)*5.); buih += w*.45*step(.45,b.g+w*.2); }
    vec3 n = normalize(vec3(r.x*kuat+rk.x*.6, 1., r.y*kuat+rk.y*.6)), R = reflect(-V,n); R.y = abs(R.y)+.02; R = normalize(R);
    float su = max(dot(R,uS),0.); vec3 lg = mix(uHz,uZ,smoothstep(0.,.6,R.y)) + uSW*pow(su,8.)*.12; float te = .33+(texture2D(uTex, vec2(atan(R.x,-R.z)*.9,.3)).r-.5)*.34; vec3 ht = mix(uKD*.35, vec3(.045,.085,.04)*3.*uLA, .7); lg = mix(mix(ht, kabutWarna(R), .25), lg, smoothstep(te-.05,te+.07,R.y+(r.x+r.y)*.05));
    float fr = .03+.97*pow(1.-max(dot(V,n),0.),4.2), dl = clamp(vD.x/3.2,0.,1.); vec3 ds = mix(vec3(.20,.125,.05), mix(vec3(.022,.050,.042),vec3(.012,.085,.092),dn), smoothstep(0.,.75,dl))*(uLA*.8+uSW*.22);
    vec3 w = mix(ds, lg, fr) + uSW*pow(su, 420.)*2.6 + uSW*pow(su,70.)*.10; float jr = (1.-dn)*smoothstep(.56,.80,a.g*.6+b.g*.4+c.r*.3-.14)*.42; float tp = smoothstep(.75+b.g*.5,.02,vD.x)*smoothstep(.35,.62,b.g+a.r*.3); w = mix(w, (uLA+uSW*.30)*.72, clamp(jr*.7+tp*.75+buih,0.,.9));
    float al = clamp(smoothstep(-.05,.5,vD.x)+fr*.5+tp,0.,1.); gl_FragColor = vec4(kabut(w,vW), al); }`, {}, { transparent: true })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m;
}
let riakKe = 0; export function riak(x, z, k = 1) { U.uRiak.value[riakKe++ % 8].set(x, z, U.uT.value, k); }

/* ---------- air terjun dan kabut melayang ---------- */
export const TIRAI = {};
export function buatTerjun(scene) {
  const P = [], T = [], A = [], I = [], pita = (n, m, f, k) => { const i0 = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const q = f(i / m, j / n); P.push(...q); T.push(i / m, j / n); A.push(k, q[1]); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = i0 + j * (m + 1) + i, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }, kaki = [];
  for (const t of TERJUN) { const px = poros(t.s), d0 = t.d || 40, dasar = tanah(px + t.sisi * (d0 - 3), -t.s); let d1 = d0 + 11; const atas = tanah(px + t.sisi * d1, -t.s) + .6; pita(22, 5, (a, b) => { const lem = Math.pow(b, .55), x = px + t.sisi * (campur(d1 + 1, d0 - 2, Math.min(1, lem * 1.05))); return [x + Math.sin(a * 9) * .5, campur(atas, dasar - .5, b < .12 ? b * .25 : campur(.03, 1, (b - .12) / .88)), -t.s + (a - .5) * t.l * (1 + b * .25)]; }, 1); kaki.push([px + t.sisi * (d0 - 4), dasar, -t.s, t.l]); }
  const ax = poros(ARCA), ay = muka(ARCA); TIRAI.z = -ARCA; TIRAI.x = ax; TIRAI.w = 12; pita(20, 6, (a, b) => [ax + (a - .5) * 23, campur(ay + 34.5 - (a - .5) ** 2 * 18, ay - .3, b), -ARCA - .5 + b * 1.8 + Math.sin(a * 7) * .7], .55); kaki.push([ax, ay, -ARCA - 1, 18]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, bahan('attribute vec2 aA; varying vec2 vU, vA; varying vec3 vW; void main(){ vU = uv; vA = aA; vW = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`varying vec2 vU, vA; varying vec3 vW; void main(){ float a = texture2D(uTex, vec2(vU.x*1.9, vW.y*.022+uT*.42)).g, b = texture2D(uTex, vec2(vU.x*4.3+.3, vW.y*.05+uT*.78)).g, c = texture2D(uTex, vec2(vU.x*.8, vW.y*.008+uT*.2)).r; float tp = smoothstep(0.,.16,vU.x)*smoothstep(1.,.84,vU.x), k = a*.5+b*.4+c*.35; float al = smoothstep(.40,.72,k)*tp*vA.x + smoothstep(.75,1.,vU.y)*.35*tp; al *= smoothstep(2.5,7.,length(cameraPosition-vW)); vec3 w = (uLA*.95+uSW*.26)*(.62+k*.65); float bl = pow(max(dot(normalize(vW-cameraPosition),uS),0.),3.); w += uSW*bl*.5; gl_FragColor = vec4(kabut(w,vW), clamp(al,0.,.96)); }`, {}, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
  // gumpal kabut
  const r = acak(8), K = []; for (const [x, y, z, l] of kaki) for (let i = 0; i < 4; i++) K.push([x + (r() - .5) * 7, y + 1.5 + r() * 5, z + (r() - .5) * l, l * (.9 + r() * .6), .30]); for (let i = 0; i < 26; i++) { const s = 60 + i * 25 + r() * 10; K.push([poros(s) + (r() - .5) * 60, muka(s) + 5 + r() * 16, -s, 30 + r() * 26, .15]); }
  const gk = new THREE.InstancedBufferGeometry(); gk.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); gk.setIndex([0, 1, 2, 0, 2, 3]); gk.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(K.flatMap(k => k.slice(0, 4))), 4)); gk.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K.map(k => k[4])), 1));
  const mk = new THREE.Mesh(gk, bahan('attribute vec4 aP; attribute float aK; varying vec2 v; varying vec3 vW; varying float vK, vR; void main(){ v = position.xy; vR = aP.x*.13; vec3 c = aP.xyz; c.x += sin(uT*.07+aP.z)*4.; vec3 r = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u = vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 w = c + (r*position.x + u*position.y*.42)*aP.w*.62; vW = w; float L = length(cameraPosition-c); vK = aK*smoothstep(8.,34.,L); gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }', 'varying vec2 v; varying vec3 vW; varying float vK, vR; void main(){ float d = 1.-smoothstep(.1,1.,length(v)), n = texture2D(uTex, v*.16+vR+uT*.006).r; float a = d*smoothstep(.25,.7,n+d*.2)*vK; if(a<.004) discard; gl_FragColor = vec4(kabutWarna(normalize(vW-cameraPosition))*1.04, a); }', {}, { transparent: true, depthWrite: false })); mk.frustumCulled = false; mk.renderOrder = 8; scene.add(mk);
}

/* ---------- kawanan enggang ---------- */
export function buatBurung(scene, n = 7) {
  const P = [], K = [], T = (a, b, c, w, s) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) K.push(...w, s); }, h = [.02, .02, .025], p = [.75, .72, .62], o = [.9, .42, .06];
  T([0, .05, .7], [.12, 0, -.3], [-.12, 0, -.3], h, 0); T([0, -.09, .5], [-.1, 0, -.4], [.1, 0, -.4], h, 0); T([0, .06, .62], [.05, .02, 1.15], [-.05, .02, 1.15], o, 0); T([-.09, 0, -.3], [.09, 0, -.3], [0, 0, -1.35], p, 0); T([-.16, 0, -1.1], [.16, 0, -1.1], [0, 0, -.3], p, 0);
  for (const s of [-1, 1]) { T([0, .03, .3], [0, .03, -.28], [s * .8, .03, .34], h, 1); T([0, .03, -.28], [s * .8, .03, -.22], [s * .8, .03, .34], h, 1); T([s * .8, .03, .34], [s * .8, .03, -.22], [s * 1.5, .03, -.12], h, 1); T([0, .031, -.28], [s * .8, .031, -.22], [s * .7, .031, -.36], p, 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(K, 4)); const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([(i % 2 ? 1 : -1) * Math.ceil(i / 2) * 3.1, -Math.ceil(i / 2) * .5, -Math.ceil(i / 2) * 3, i * 1.7], i * 4); g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4));
  const u = { uP: { value: new THREE.Vector4(0, 60, -120, 0) } }, m = new THREE.Mesh(g, bahan('attribute vec4 aW, aP; uniform vec4 uP; varying vec3 vC, vW; void main(){ float f = sin(uT*6.+aP.w)*smoothstep(-.4,.5,sin(uT*.9+aP.w)); vec3 p = position; float x = abs(p.x); p.y += aW.w*x*f*.75; p.x *= 1.-aW.w*abs(f)*.16; p *= 1.5; p += aP.xyz + vec3(0.,-f*.18+sin(uT*.8+aP.w)*.7,sin(uT*.5+aP.w)*1.4); float c = cos(uP.w), s = sin(uP.w); p.xz = vec2(p.x*c+p.z*s, -p.x*s+p.z*c); vW = p+uP.xyz; vC = aW.rgb; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }', 'varying vec3 vC, vW; void main(){ gl_FragColor = vec4(kabut(vC*(uLA+uSW*.3),vW),1.); }', u, { side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); return u.uP.value;
}

/* ---------- pascaolah: pendar, berkas surya, kabur laju, tetes air ---------- */
export class Pasca {
  constructor(r) {
    this.r = r; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.sampel = 2;
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v;' + fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false }), T = () => ({ value: null }), V = () => ({ value: new THREE.Vector2() });
    this.ter = M('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++) c += min(texture2D(t, v+vec2(i==0||i==2?-1.:1., i<2?-1.:1.)*px).rgb, vec3(7.)); c *= .25; float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(1.0,2.2,l), smoothstep(.75,1.5,dot(c,vec3(.3,.6,.1)))); }', { t: T(), px: V() });
    this.kab = M('uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t,v).rgb*.227; c += (texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c += (texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703; gl_FragColor = vec4(c,1.); }', { t: T(), d: V() });
    this.ray = M('uniform sampler2D t; uniform vec2 s; uniform float k; void main(){ vec2 d = (s-v)/22.; float j = fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5); vec2 p = v+d*j; float a = 0., w = 1.; for(int i=0;i<20;i++){ vec2 q = clamp(p,0.,1.); a += texture2D(t,q).a*w; w *= .945; p += d; } float l = length((s-v)*vec2(1.6,1.)); gl_FragColor = vec4(vec3(a/12.)*k*smoothstep(1.35,.0,l), 1.); }', { t: T(), s: V(), k: { value: 1 } });
    this.akh = M(/* glsl */`uniform sampler2D t, b1, b2, ry, nz; uniform float uL, uB, uV, uK, uW, uAs; uniform vec3 uRW; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 q = v-.5, p = v; if(uB > .01){ vec2 g = v*vec2(uAs,1.)*5.; vec2 i = floor(g), f = fract(g)-.5; float h = fract(sin(dot(i,vec2(41.3,289.1)))*4375.5), h2 = fract(h*57.3); vec2 o = f-vec2(h-.5,h2-.5)*.55; o.y += uW*.10*h; float R = .10+.16*h2, l = length(o*vec2(1.15,.9)); float dr = smoothstep(R,R*.35,l)*step(1.-uB*.75,h); p -= o*dr*1.05; }
        vec3 c = texture2D(t,p).rgb; if(uL > .01){ float w = 1.; vec2 d = q*uL*.075*smoothstep(.12,.6,length(q)); for(int i=1;i<7;i++){ c += texture2D(t,p-d*float(i)*.42).rgb; w += 1.; } c /= w; }
        c += texture2D(b1,v).rgb*.26 + texture2D(b2,v).rgb*.36 + uRW*texture2D(ry,v).r; c = aces(c*.74); float l = dot(c,vec3(.3,.59,.11)); c = mix(vec3(l),c,1.12);
        c = mix(c, c*vec3(.86,.98,1.08), (1.-smoothstep(0.,.45,l))*.6); c = mix(c, c*vec3(1.06,1.,.92), smoothstep(.45,1.,l)*.7); c = mix(c, smoothstep(0.,1.,c), .22); c *= 1.-dot(q,q)*uV; c = mix(c, vec3(.92,.96,.95), uK);
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/200.; }`, { t: T(), b1: T(), b2: T(), ry: T(), nz: U.uTex, uL: { value: 0 }, uB: { value: 0 }, uV: { value: .75 }, uK: { value: 0 }, uW: { value: 0 }, uAs: { value: 1.7 }, uRW: { value: new THREE.Color() } });
    this.v = new THREE.Vector3();
  }
  ukur(w, h) { this.buang(); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.A = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.sampel }); const a = [w >> 2, h >> 2], b = [Math.max(4, w >> 4), Math.max(4, h >> 4)]; this.a1 = new THREE.WebGLRenderTarget(...a, o); this.a2 = this.a1.clone(); this.a3 = this.a1.clone(); this.rr = this.a1.clone(); this.b1 = new THREE.WebGLRenderTarget(...b, o); this.b2 = this.b1.clone(); this.akh.uniforms.uAs.value = w / h; }
  buang() { for (const k of ['A', 'a1', 'a2', 'a3', 'rr', 'b1', 'b2']) this[k]?.dispose(); }
  lewat(m, ke) { this.q.material = m; this.r.setRenderTarget(ke); this.r.render(this.s, this.kam); }
  gambar(scene, cam) {
    const r = this.r; r.setRenderTarget(this.A); r.render(scene, cam); const t = this.ter.uniforms, a = this.a1, b = this.b1, k = (d, ke, x, y) => { this.kab.uniforms.t.value = d.texture; this.kab.uniforms.d.value.set(x, y); this.lewat(this.kab, ke); };
    t.t.value = this.A.texture; t.px.value.set(.5 / a.width, .5 / a.height); this.lewat(this.ter, a);
    const v = this.v.copy(U.uS.value).multiplyScalar(500).add(cam.position).project(cam), hd = this.v.z < 1 ? 1 : 0, f = this.akh.uniforms, kuat = hd * jepit(1.5 - Math.max(Math.abs(v.x), Math.abs(v.y)) * .75, 0, 1); this.ray.uniforms.t.value = a.texture; this.ray.uniforms.s.value.set(v.x * .5 + .5, v.y * .5 + .5); this.ray.uniforms.k.value = kuat; this.lewat(this.ray, this.a3); k(this.a3, this.rr, 1 / a.width, 1 / a.height); f.uRW.value.copy(U.uKH.value).multiplyScalar(.30);
    k(a, this.a2, 1 / a.width, 0); k(this.a2, a, 0, 1 / a.height); k(a, b, 1 / b.width, 0); k(b, this.b2, 0, 1 / b.height); k(this.b2, b, 1.7 / b.width, 0); k(b, this.b2, 0, 1.7 / b.height);
    f.t.value = this.A.texture; f.b1.value = a.texture; f.b2.value = this.b2.texture; f.ry.value = this.rr.texture; this.lewat(this.akh, null);
  }
}
