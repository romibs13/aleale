// Uci, anak orangutan Gunung Palung: badan berbulu cangkang, wajah, sayap anyaman, dan gerak prosedural.
import * as THREE from 'three';
import { U, bahan, kanvas, tekstur, acak, jepit, campur, halus } from './alam.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2;
const ISI = 'vec3 isi(vec3 al, vec3 n, vec3 V){ return al*mix(uKH, vec3(1.25,.98,.76), .6)*(.20+.34*max(dot(n,V),0.)); }\n'; // cahaya isi hangat agar wajah tetap terbaca saat membelakangi surya
/* urutan tulang: 0 pinggul, 1 dada, 2 kepala, 3 lengan kiri atas, 4 bawah, 5 kanan atas, 6 bawah, 7 paha kiri, 8 betis, 9 paha kanan, 10 betis */
const NB = 11, SENDI = [[0, 0, 0], [0, .17, 0], [0, .26, .035], [.165, .17, .01], [0, -.255, 0], [-.165, .17, .01], [0, -.255, 0], [.095, -.06, .02], [0, -.15, 0], [-.095, -.06, .02], [0, -.15, 0]], INDUK = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];

const texBulu = (() => { // R tinggi helai, G warna helai, B gumpal
  const W = 256, n = 52, d = new Uint8Array(W * W * 4), r = acak(4), S = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) S.push([(i + r()) / n * W, (j + r()) / n * W, .45 + r() * .55, r()]);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let b = 0, w = 0; const ci = x / W * n | 0, cj = y / W * n | 0; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const s = S[(cj + c + n) % n * n + (ci + a + n) % n]; let dx = Math.abs(x - s[0]), dy = Math.abs(y - s[1]); dx = Math.min(dx, W - dx); dy = Math.min(dy, W - dy); const v = s[2] * Math.max(0, 1 - Math.hypot(dx, dy) / (W / n * .74)); if (v > b) { b = v; w = s[3]; } } const k = (y * W + x) * 4; d[k] = Math.min(255, b * 330); d[k + 1] = w * 255; d[k + 2] = 0; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, W, W); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();

/* ---------- bentuk badan ---------- */
export function pembentuk() { // penyusun badan berbulu, dipakai juga oleh berang-berang di Sungai Pawan
  const P = [], N = [], W = [], B = [], L = [], K = [], I = [];
  const bagian = (tulang, tulang2, nu, nv, fn) => { // fn(arah) -> {p, n?, bulu, sisir, kulit, bobot}
    const i0 = P.length / 3, pos = [], q = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, b = j / nv * Math.PI, d = new V3(Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)), o = fn(d); pos.push(o.p); q.push(o); }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i, o = q[k], A = pos[j * (nu + 1) + (i - 1 + nu) % nu], C = pos[j * (nu + 1) + (i + 1) % nu], D = pos[Math.max(0, j - 1) * (nu + 1) + i], E = pos[Math.min(nv, j + 1) * (nu + 1) + i]; const n = new V3().subVectors(E, D).cross(new V3().subVectors(C, A)); if (n.lengthSq() < 1e-12) n.set(0, j ? -1 : 1, 0); n.normalize(); P.push(o.p.x, o.p.y, o.p.z); N.push(n.x, n.y, n.z); W.push(...(o.kulit || [.16, .075, .045])); B.push(tulang, tulang2, o.bobot ?? 0); L.push(o.bulu); K.push(...(o.sisir || [0, -1, 0])); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = i0 + j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  };
  return { bagian, hasil: { P, N, W, B, L, K, I } };
}
function badan() {
  const { bagian, hasil } = pembentuk();
  // batang tubuh: perut bundar, dada mengecil
  bagian(0, 1, 26, 18, d => { const y = d.y * .27 + .075, k = (y + .2) / .55, R = .188 * (1 - .22 * halus(.35, 1, k)) * (1 + .06 * Math.sin(k * 3)); const p = new V3(d.x * R / .97, y, d.z * R * (d.z > 0 ? 1.06 : .95) + .012 * (1 - k)); return { p, kulit: [.16 * (d.z > 0 ? 1.12 : .84 + .3 * k), .075, .045], bulu: .070 + (d.z < 0 ? .022 : -.02) + .010 * (1 - k), sisir: [d.x * .3, -1, d.z * .3], bobot: halus(.42, .78, k) }; });
  // kepala dengan wajah terbuka
  const kulitT = [.30, .135, .080], kulitM = [.78, .44, .29], tengah = new V3();
  bagian(2, 2, 44, 34, d => {
    const p = d.clone().multiply(tengah.set(.172, .176, .165)); p.y += .15; const az = Math.atan2(d.x, d.z), el = Math.asin(jepit(d.y, -1, 1)), ex = Math.abs(az);
    const muka = halus(1.0, .74, Math.hypot(az * 1.12, (el + .16) * (el > -.16 ? 1.55 : 1.0) - Math.exp(-(((ex - .36) / .26) ** 2)) * (el > -.16 ? .30 : 0)));
    const mc = Math.hypot(az / .66, (el + .48) / .42), mon = Math.exp(-(mc ** 4) * 1.1) * halus(-.3, .4, d.z); p.z += mon * .070; p.y -= mon * .016; // moncong
    const mt = Math.exp(-((((ex - .40) / .20) ** 2) + (((el - .10) / .24) ** 2))); p.addScaledVector(d, -mt * .020); // ceruk mata
    p.addScaledVector(d, Math.exp(-((((ex - .34) / .34) ** 2) + (((el - .46) / .10) ** 2))) * .007); // alis
    p.addScaledVector(d, Math.exp(-((((ex - .86) / .26) ** 2) + (((el + .28) / .3) ** 2))) * .017); // pipi
    const terang = jepit(mon * 1.1 + mt * .95), kulit = [0, 1, 2].map(i => campur(kulitT[i], kulitM[i], terang) * (.94 + .1 * Math.sin(az * 9 + el * 7)));
    const jambul = halus(.55, 1.2, el); return { p, bulu: (1 - muka) * (.062 + jambul * .085 + halus(.8, 1.5, ex) * .028), sisir: [d.x * .9, jambul * .9 - (1 - jambul) * .75, -.45], kulit: muka > .05 ? kulit.map((v, i) => campur(.20 - i * .06, v, muka)) : undefined };
  });
  const lengan = (b, r0, r1, l, bulu, pj, gelap = 1) => bagian(b, b, 14, 12, d => { const y = -l / 2 + d.y * (l / 2 + r0 * .8), t = jepit(-y / l), R = campur(r0, r1, t); return { p: new V3(d.x * R, y, d.z * R), bulu: bulu * (pj ? .7 + .6 * Math.sin(t * 2.6) : 1) * (t > .93 && pj ? .45 : 1), sisir: [0, -1, -.35], kulit: [.16 * campur(gelap, pj ? gelap * .62 : gelap * .9, t), .075, .045] }; });
  for (const b of [3, 5]) lengan(b, .058, .046, .255, .080, 0, .86); for (const b of [4, 6]) lengan(b, .046, .034, .25, .110, 1, .8); for (const b of [7, 9]) lengan(b, .078, .056, .15, .070, 0, .74); for (const b of [8, 10]) lengan(b, .052, .038, .13, .060, 1, .62);
  return hasil;
}
const geoBulu = lapis => geoLapis(badan(), lapis);
export function geoLapis(b, lapis) {
  const n = b.P.length / 3, g = new THREE.BufferGeometry(), ul = (a, s) => { const o = new Float32Array(n * s * lapis); for (let l = 0; l < lapis; l++) o.set(a, l * n * s); return new THREE.BufferAttribute(o, s); }, h = new Float32Array(n * lapis), I = new Uint32Array(b.I.length * lapis);
  for (let l = 0; l < lapis; l++) { h.fill(l / (lapis - 1), l * n, (l + 1) * n); for (let i = 0; i < b.I.length; i++) I[l * b.I.length + i] = b.I[i] + l * n; }
  g.setAttribute('position', ul(b.P, 3)); g.setAttribute('normal', ul(b.N, 3)); g.setAttribute('aW', ul(b.W, 3)); g.setAttribute('aB', ul(b.B, 3)); g.setAttribute('aL', ul(b.L, 1)); g.setAttribute('aK', ul(b.K, 3)); g.setAttribute('aH', new THREE.BufferAttribute(h, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}

/* ---------- bagian keras: mata, tangan, kaki, telinga ---------- */
export const VS_K = 'attribute vec4 aW; varying vec3 vN, vW, vL; varying vec4 vC; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vW = w.xyz; vL = position; vC = aW; gl_Position = projectionMatrix*viewMatrix*w; }';
export const FS_K = ISI + 'varying vec3 vN, vW, vL; varying vec4 vC; uniform float uBy; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW); if(!gl_FrontFacing) n = -n; vec3 c = cahaya(vC.rgb, n, uBy, .8, V, 0.); vec3 H = normalize(V+uS); c += uSW*uBy*pow(max(dot(n,H),0.),mix(18.,260.,vC.a))*mix(.05,1.3,vC.a); c += isi(vC.rgb,n,V); c += mix(uKD,uZ,.5)*pow(1.-max(dot(n,V),0.),4.)*mix(.10,.5,vC.a); gl_FragColor = vec4(kabut(c,vW),1.); }';
export class Rakit { // kumpulan bentuk sederhana berwarna dalam satu geometri
  constructor() { this.P = []; this.N = []; this.W = []; this.I = []; }
  tambah(g, w, kilap = 0, m) { g = g.index ? g : g; if (m) g.applyMatrix4(m); const i0 = this.P.length / 3, c = new THREE.Color(w); this.P.push(...g.attributes.position.array); this.N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) this.W.push(c.r, c.g, c.b, kilap); if (g.index) for (const i of g.index.array) this.I.push(i + i0); else for (let i = 0; i < g.attributes.position.count; i++) this.I.push(i + i0); return this; }
  bola(x, y, z, r, w, s = [1, 1, 1], kilap = 0, rot = [0, 0, 0]) { return this.tambah(new THREE.SphereGeometry(r, 14, 10), w, kilap, new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(...s))); }
  pipa(pts, r, w, kilap = 0, n = 8, sisi = 7) { return this.tambah(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), n, r, sisi, false), w, kilap); }
  jadi(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(this.W, 4)); g.setIndex(this.I); return new THREE.Mesh(g, mat); }
}

/* ---------- sayap anyaman bermotif enggang ---------- */
const texSayap = () => tekstur(kanvas(1024, 256, (g, W, H) => {
  const r = acak(12), s = 16; g.fillStyle = '#c99b57'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H / s; y++) for (let x = 0; x < W / s; x++) { const a = (x + y) % 4 < 2, v = 150 + r() * 62; g.fillStyle = `rgb(${v * 1.12 | 0},${v * .84 | 0},${v * .46 | 0})`; g.fillRect(x * s + .7, y * s + .7, s - 1.4, s - 1.4); const q = g.createLinearGradient(x * s, y * s, a ? x * s + s : x * s, a ? y * s : y * s + s); q.addColorStop(0, 'rgba(50,24,4,.42)'); q.addColorStop(.5, 'rgba(255,240,200,.20)'); q.addColorStop(1, 'rgba(50,24,4,.42)'); g.fillStyle = q; g.fillRect(x * s, y * s, s, s); }
  // pita hitam-putih ekor enggang di ujung sayap, sulur aso merah-hitam di tengah
  for (const m of [0, 1]) { g.save(); if (m) { g.translate(W, 0); g.scale(-1, 1); } g.globalAlpha = .86; g.fillStyle = '#1d1512'; g.fillRect(0, 0, 118, H); g.fillStyle = '#efe5cc'; g.fillRect(48, 0, 40, H); g.fillStyle = '#a3261b'; g.fillRect(118, 0, 13, H);
    g.lineCap = 'round'; const sulur = (x, y, k, w, l) => { g.strokeStyle = w; g.lineWidth = l; g.beginPath(); for (let t = 0; t < 1; t += .02) { const a = t * 9.4, R = 38 * (1 - t) * k; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.stroke(); g.beginPath(); g.moveTo(x + 38 * k, y); g.quadraticCurveTo(x + 66 * k, y - 60 * Math.sign(k), x + 118 * k, y - 26); g.stroke(); };
    for (const [w, l] of [['#1d1512', 17], ['#a3261b', 8]]) { sulur(214, 96, 1, w, l); sulur(214, 172, 1, w, l); sulur(404, 132, 1.18, w, l); } g.restore(); }
  g.globalAlpha = 1; for (let x = 0; x < W / s; x++) for (let y = 0; y < H / s; y++) if ((x + y) % 2) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x * s, y * s, s, s); }
}), true, 8);
export class Sayap {
  constructor(matK) {
    this.g = new THREE.Group(); const nx = 44, nz = 9, P = [], T = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const a = i / nx * 2 - 1, b = j / nz, w = Math.abs(a), kord = .30 + 1.18 * Math.pow(1 - w * w, .62) + (j === nz ? Math.abs(Math.sin(a * 22)) * .11 * (.4 + w) : 0); P.push(a * 2.75, 1.02 - w * w * .62 - w ** 4 * .32 + Math.sin(b * 2.9) * .17 * (1 - w * .6), .62 - w * w * 1.05 - b * kord); T.push(i / nx, 1 - b); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
    this.u = { uM: { value: texSayap() }, uBuka: { value: 0 }, uG: { value: 0 }, uBy: matK.uniforms.uBy, uL: { value: 0 } };
    const gerak = /* glsl */`uniform float uBuka, uG, uL; vec3 lentur(vec3 p){ float w = abs(p.x)/2.75; p.y += w*w*uG*.38 + sin(uT*21.+p.x*3.+p.z*5.)*.016*uL*(.3+w) + sin(uT*3.1+p.x)*.012; float t = uBuka; float a = (1.-t)*1.42; float x = p.x; p.x = x*mix(.16,1.,t); p.y -= abs(x)*(1.-t)*.42; p.z -= abs(x)*(1.-t)*.55; return p; }`;
    const m = new THREE.Mesh(g, bahan(gerak + 'varying vec2 vU; varying vec3 vN, vW; void main(){ vec3 p = lentur(position); vU = uv; vec4 w = modelMatrix*vec4(p,1.); vN = normalize(mat3(modelMatrix)*normal); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', 'uniform sampler2D uM; uniform float uBy; varying vec2 vU; varying vec3 vN, vW; void main(){ vec3 al = texture2D(uM,vU).rgb; vec3 n = normalize(vN), V = normalize(cameraPosition-vW); if(!gl_FrontFacing) n = -n; float rusuk = 1.-.4*smoothstep(.02,.0,abs(fract(vU.x*8.)-.5)*.25); vec3 c = cahaya(al*rusuk, n, uBy, .9, V, .62); gl_FragColor = vec4(kabut(c,vW),1.); }', this.u, { side: THREE.DoubleSide })); m.frustumCulled = false; this.g.add(m);
    // rangka bambu mengikuti lenturan yang sama
    const R = new Rakit(), tepi = (b, o = 0) => Array.from({ length: 23 }, (_, i) => { const k = (Math.round(b * nz) * (nx + 1) + i * 2) * 3; return [P[k], P[k + 1] + o, P[k + 2]]; }); R.pipa(tepi(0), .027, '#b98a43', .1, 44); for (const i of [-3, -2, -1, 0, 1, 2, 3]) { const k = 22 + i * 6, q = j => { const v = (j * (nx + 1) + k) * 3; return [P[v], P[v + 1] - .014, P[v + 2]]; }; R.pipa([q(0), q(3), q(6), q(9)], .014, '#8f6530', .1, 8, 5); }
    R.pipa([[-.62, 0, .05], [0, .012, .05], [.62, 0, .05]], .021, '#a87a3a', .15, 6); for (const s of [-1, 1]) { R.pipa([[s * .60, 0, .05], [s * .92, .84, .34]], .013, '#7c5527', .1, 2, 5); R.pipa([[s * .60, 0, .05], [s * .92, .88, -.38]], .013, '#7c5527', .1, 2, 5); R.pipa([[s * .3, 0, .05], [s * .3, 1.0, .5]], .010, '#7c5527', .1, 2, 5); for (let i = 0; i < 4; i++) R.bola(s * (.42 + i * .035), 0, .05, .026, i % 2 ? '#a3261b' : '#efe5cc', [.6, 1, 1]); }
    const mr = matK.clone(); mr.uniforms = { ...matK.uniforms, ...this.u }; mr.vertexShader = matK.vertexShader.replace('attribute vec4 aW;', 'attribute vec4 aW;' + gerak).replace('modelMatrix*vec4(position,1.)', 'modelMatrix*vec4(position.y > .3 ? lentur(position) : position,1.)'); const f = R.jadi(mr); f.frustumCulled = false; this.g.add(f); this.g.scale.setScalar(.84);
  }
}

/* ---------- Uci ---------- */
export class Uci {
  constructor(scene, lapis = 18) {
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.ayun = new THREE.Group(); this.tubuh = new THREE.Group(); this.tubuh.position.y = -.855; this.ayun.add(this.tubuh); this.g.add(this.ayun); scene.add(this.g);
    this.b = SENDI.map(p => { const o = new THREE.Object3D(); o.position.set(...p); return o; }); INDUK.forEach((i, k) => (i < 0 ? this.tubuh : this.b[i]).add(this.b[k]));
    this.u = { uB: { value: Array.from({ length: NB }, () => new THREE.Matrix4()) }, uAn: { value: new V3() }, uBs: { value: 0 }, uPf: { value: 1 }, uH: { value: texBulu }, uBy: { value: 1 }, uGt: { value: 0 } }; this.mk = bahan(VS_K, FS_K, { uBy: this.u.uBy }, { side: THREE.DoubleSide });
    this.mBulu = bahan(/* glsl */`attribute vec3 aW, aB, aK; attribute float aL, aH; uniform mat4 uB[${NB}]; uniform vec3 uAn; uniform float uBs, uPf, uGt; varying vec3 vN, vW, vR, vRn, vC; varying vec2 vH;
      void main(){ mat4 a = uB[int(aB.x+.5)], b = uB[int(aB.y+.5)]; vec4 p = vec4(position,1.); mat3 R = mat3(a)*(1.-aB.z)+mat3(b)*aB.z; vec3 w = mix((a*p).xyz,(b*p).xyz,aB.z), n = normalize(R*normal), k = normalize(R*normalize(aK)+.0001);
        float g = fract(sin(dot(floor(position*31.),vec3(12.9,78.2,37.7)))*4375.); float L = aL*uPf*mix(1.,.52,uBs), h = aH; vec3 ar = n*(1.-.35*h*mix(1.,1.6,uBs)) + k*.62*h*mix(1.,1.7,uBs) + (uAn*1.0+vec3(0.,-.42-uBs*.7,0.))*h*h; ar += vec3(sin(uT*3.+w.y*9.+g*3.),0.,cos(uT*2.6+w.x*9.))*.07*h*h + n*sin(uT*46.+g*6.)*uGt*.35*h;
        w += ar*L*h; vN = n; vW = w; vR = position+vec3(aB.x*.37,0.,aB.x*.21); vRn = normal; vC = aW; vH = vec2(h, aL); gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`, /* glsl */ISI + `varying vec3 vN, vW, vR, vRn, vC; varying vec2 vH; uniform sampler2D uH; uniform float uBs, uBy;
      void main(){ float h = vH.x; vec3 n = normalize(vN), V = normalize(cameraPosition-vW), al, a = abs(vRn); vec2 q = a.x > a.y && a.x > a.z ? vR.zy : a.y > a.z ? vR.xz : vR.xy; vec4 t = texture2D(uH, q*mix(4.6,2.6,uBs)); float bulu = smoothstep(.004,.03,vH.y);
        if(h > .001){ if(vH.y < .004 || t.r < h*mix(.96,.80,bulu)+.03) discard; }
        float NV = max(dot(n,V),0.); if(h < .001 && bulu < .5){ vec3 c = cahaya(vC, n, uBy, .85, V, 0.); vec3 H = normalize(V+uS); c += uSW*uBy*pow(max(dot(n,H),0.),mix(14.,60.,uBs))*mix(.05,.35,uBs); c += isi(vC,n,V); c += vC*uKH*pow(1.-NV,3.)*.18; gl_FragColor = vec4(kabut(c,vW),1.); return; }
        float bintik = texture2D(uTex, vR.xy*.9+vR.z).r; vec3 akar = vec3(.085,.022,.008), ujung = mix(vec3(.36,.092,.022), vec3(.62,.205,.050), clamp(t.g*.8+(bintik-.5)*.9,0.,1.)); al = mix(akar, ujung, pow(h,.75)); al *= mix(1.,.42,uBs)*vC.x*6.25;
        vec3 c = cahaya(al, normalize(n+vec3(0.,.15,0.)), uBy, mix(.28,1.,h), V, .30*h); vec3 T = normalize(vec3(0.,-1.,0.)+n*.2), H = normalize(V+uS); float th = dot(T,H); c += uSW*uBy*pow(max(1.-th*th,0.),mix(20.,60.,uBs))*mix(.022,.10,uBs)*h*(.4+t.g); 
        float blk = pow(max(dot(-V,uS),0.),2.); c += ujung*uSW*uBy*pow(1.-NV,2.2)*(.10+blk*.62)*h; c += isi(al,n,V)*(.35+.65*h); c += ujung*uLA*pow(1.-NV,2.)*.35*h; gl_FragColor = vec4(kabut(c,vW),1.); }`, this.u);
    this.lapis = 0; this.pasangLapis(lapis);
    // wajah
    const zM = (x, y) => { const p = this.mesh.geometry.attributes.position.array, b = this.mesh.geometry.attributes.aB.array, n = p.length / 3 / this.lapis; let k = 9, z = .2; for (let i = 0; i < n; i++) if (b[i * 3] === 2 && p[i * 3 + 2] > 0) { const d = (p[i * 3] - x) ** 2 + (p[i * 3 + 1] - y) ** 2; if (d < k) { k = d; z = p[i * 3 + 2]; } } return z; };
    const kl = '#8e5a46', kg = '#4b2c22', W = new Rakit(); for (const s of [-1, 1]) { W.bola(s * .168, .165, -.005, .036, '#a8705a', [.45, 1, .8], 0, [0, s * .4, 0]); W.bola(s * .014, .108, zM(.014, .108) - .001, .0075, '#2a130d', [1, .75, .6], .1); }
    const wj = W.jadi(this.mk); this.b[2].add(wj); this.mata = []; this.klp = []; const mm = bahan(VS_K, /* glsl */`varying vec3 vN, vW, vL; varying vec4 vC; uniform float uBy; uniform vec2 uLir; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW), p = normalize(vL); vec2 q = p.xy/max(p.z,.05)*.70-uLir; float r = length(q); vec3 c = mix(vec3(.018,.007,.004), vec3(.42,.17,.045), smoothstep(.36,.60,r)*smoothstep(-.75,.45,-q.y)); c = mix(c, vec3(.045,.02,.012), smoothstep(.66,.74,r)); c = mix(c, vec3(.60,.52,.46), smoothstep(.86,.95,r)); c = cahaya(c, n, uBy*.6, 1., V, 0.); vec3 R = reflect(-V,n); c += mix(uKD*.03, uHz*.16, smoothstep(.1,.6,R.y)); c += vec3(2.6)*smoothstep(.20,.14,length(q-vec2(-.26,.30))) + vec3(.7)*smoothstep(.12,.07,length(q-vec2(.26,-.22))); gl_FragColor = vec4(kabut(c,vW),1.); }`, { uBy: this.u.uBy, uLir: { value: new THREE.Vector2() } }); this.lir = mm.uniforms.uLir.value;
    for (const s of [-1, 1]) { const o = new THREE.Object3D(); o.position.set(s * .058, .168, zM(.058, .168) - .0155); o.rotation.y = s * .22; o.scale.setScalar(1.17); this.b[2].add(o); const e = new Rakit().bola(0, 0, 0, .0365, '#fff', [1, 1.06, 1]).jadi(mm); o.add(e); const k = new THREE.Object3D(), a = new Rakit().tambah(new THREE.SphereGeometry(.0392, 16, 8, 0, TAU, 0, Math.PI / 2), '#c98d6f').jadi(this.mk); k.add(a); o.add(k); const k2 = new THREE.Object3D(), a2 = new Rakit().tambah(new THREE.SphereGeometry(.0390, 16, 8, 0, TAU, 0, Math.PI / 2), '#b87c60').jadi(this.mk); k2.add(a2); k2.rotation.x = Math.PI; o.add(k2); this.mata.push(o); this.klp.push([k, k2, s]); }
    this.mulut = new THREE.Object3D(); this.mulut.position.set(0, .060, zM(0, .062) - .001); this.b[2].add(this.mulut); this.senyum = new Rakit().pipa([[-.060, .016, -.022], [-.032, -.001, -.0045], [0, -.006, .002], [.032, -.001, -.0045], [.060, .016, -.022]], .0042, '#3a1712', .1, 14, 6).jadi(this.mk); this.nganga = new Rakit().bola(0, -.012, -.010, .034, '#4a120f', [1.05, 1, .55], .3).bola(0, -.026, -.002, .021, '#c4575a', [1, .55, .5], .4).bola(0, .006, .004, .024, '#f6efe0', [1, .22, .35], .5).jadi(this.mk); this.mulut.add(this.senyum, this.nganga);
    // tangan mengait dan kaki
    const tangan = s => { const r = new Rakit(); r.bola(0, -.022, 0, .031, kg, [1, 1.15, .72]); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0145; r.pipa([[x, -.040, .004], [x * 1.1, -.080, .012], [x * 1.1, -.098, -.012], [x, -.084, -.032]], .0082, i % 2 ? kg : '#55342a', 0, 7, 6); } r.pipa([[s * .026, -.010, .006], [s * .044, -.040, .010], [s * .032, -.058, -.012]], .0088, kg, 0, 6, 6); const m = r.jadi(this.mk); m.position.y = -.245; return m; }; this.tgn = [tangan(-1), tangan(1)]; this.b[4].add(this.tgn[0]); this.b[6].add(this.tgn[1]);
    const kaki = s => { const r = new Rakit(); r.bola(0, -.012, .022, .037, kg, [.88, .62, 1.45]); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0155; r.pipa([[x, -.014, .062], [x * 1.15, -.012, .092], [x * 1.15, -.028, .108]], .0088, i % 2 ? kg : '#55342a', 0, 5, 6); } r.pipa([[-s * .024, -.014, .028], [-s * .050, -.016, .050], [-s * .052, -.030, .064]], .0095, kg, 0, 5, 6); const m = r.jadi(this.mk); m.position.y = -.125; return m; }; this.b[8].add(kaki(1)); this.b[10].add(kaki(-1));
    this.g.traverse(o => { o.frustumCulled = false; }); this.sayap = new Sayap(this.mk); this.g.add(this.sayap.g);
    // keadaan gerak
    this.rot = SENDI.map(() => new V3()); this.kec = SENDI.map(() => new V3()); this.pose = 'diam'; this.tP = 0; this.kedip = 2; this.kd = 0; this.senang = 0; this.kaget = 0; this.angin = new V3(); this.basah = 0; this.poof = 0; this.ayunX = 0; this.ayunZ = 0; this.vA = new V3(); this.naikB = 0;
  }
  pasangLapis(n) { if (n === this.lapis) return; this.lapis = n; const g = geoBulu(n); if (this.mesh) { this.mesh.geometry.dispose(); this.mesh.geometry = g; } else { this.mesh = new THREE.Mesh(g, this.mBulu); this.mesh.matrixAutoUpdate = false; this.g.parent.add(this.mesh); } this.mesh.frustumCulled = false; }
  ganti(p) { if (this.pose !== p) { this.pose = p; this.tP = 0; } }
  /** Sudut sasaran tiap sendi untuk pose sekarang. */
  sasaran(t, o) {
    const s = Math.sin, c = Math.cos, R = Array.from({ length: NB }, () => [0, 0, 0]), T = this.tP; let y = 0;
    const lengan = (kiri, kanan) => { R[3] = kiri[0]; R[4] = kiri[1]; R[5] = [kanan[0][0], -kanan[0][1], -kanan[0][2]]; R[6] = [kanan[1][0], -kanan[1][1], -kanan[1][2]]; }, kaki = (a, b, d, e, z = .16) => { R[7] = [a, 0, z]; R[8] = [b, 0, 0]; R[9] = [d, 0, -z]; R[10] = [e, 0, 0]; };
    const pegang = [[-Math.PI + .06, 0, .66], [.04, 0, -.28]];
    switch (this.pose) {
      case 'gantung': { const L = o.laju || 0; lengan(pegang, pegang); const k = .35 + L * .5; kaki(k + s(t * 2.3) * .10, .55 + s(t * 2.3 + 1) * .12, k * .8 + s(t * 2.1 + 2) * .12, .7 + s(t * 2.6) * .12, .34); R[1] = [-.10, 0, 0]; R[2] = [-.18 - (o.naik || 0) * .3, -(o.belok || 0) * .55, (o.belok || 0) * .16]; if (this.senang > 0) { const k2 = this.senang; R[7][0] -= k2 * 1.5; R[9][0] -= k2 * 1.2 * (1 + s(t * 16) * .4); R[8][0] += .5 * k2; R[2][0] -= .3 * k2; } break; }
      case 'lari': { const f = t * 13; lengan(pegang, pegang); kaki(s(f) * .95, .5 + c(f) * .5, -s(f) * .95, .5 - c(f) * .5, .1); R[0] = [.22, 0, 0]; y = Math.abs(c(f)) * .045; R[2] = [-.15, 0, 0]; break; }
      case 'siap': { lengan(pegang, pegang); kaki(-.12, .2, -.12, .2); R[0] = [.05 + s(t * 2.2) * .03, 0, 0]; y = s(t * 2.2) * .008 - .008; R[2] = [-.12 + s(t * .9) * .10, s(t * .7) * .55, s(t * .7) * .08]; break; }
      case 'salto': { const k = Math.min(1, T / .85); lengan([[-1.7 + k * -1.2, 0, .1], [-.9 * (1 - k), 0, 0]], [[-1.7 + k * -1.2, 0, .1], [-.9 * (1 - k), 0, 0]]); const q = k < .72 ? 1 : 0; kaki(-1.9 * q + .05, 1.7 * q, -1.9 * q + .05, 1.7 * q, .06); R[0] = [k < .72 ? .5 : 0, 0, 0]; R[2] = [k < .72 ? .5 : -.35, 0, 0]; break; }
      case 'renang': { const f = t * 5; lengan([[-1.6 + s(f) * .8, .2, .35], [-.4, 0, 0]], [[-1.6 - s(f) * .8, .2, .35], [-.4, 0, 0]]); kaki(.5 + s(f * 1.4) * .4, .4, .5 - s(f * 1.4) * .4, .4); R[0] = [.75, 0, s(f) * .08]; R[2] = [-.85, 0, 0]; break; }
      case 'jalan': { const f = t * 7.2; lengan([[s(f) * .5 - .15, 0, .28], [-.35, 0, 0]], [[-s(f) * .5 - .15, 0, .28], [-.35, 0, 0]]); kaki(-s(f) * .6, .3 + c(f) * .25, s(f) * .6, .3 - c(f) * .25, .16); R[0] = [.12, 0, s(f) * .11]; R[1] = [0, s(f) * .12, 0]; R[2] = [-.12, 0, -s(f) * .12]; y = Math.abs(c(f)) * .02 - .02; break; }
      case 'kibas': { const k = halus(0, .25, T) * halus(1.75, 1.35, T), f = T * 34; R[0] = [.42 * halus(0, .3, T) * halus(2, 1.6, T), s(f) * .34 * k, 0]; R[1] = [.15 * k, s(f - .6) * .42 * k, 0]; R[2] = [.10, s(f - 1.3) * .75 * k, s(f - 1.3) * .22 * k]; lengan([[.1 + s(f - 1) * .25 * k, 0, .55 + s(f - 1.2) * .45 * k], [-.35, 0, 0]], [[.1 - s(f - 1) * .25 * k, 0, .55 - s(f - 1.2) * .45 * k], [-.35, 0, 0]]); kaki(-.34, .5, -.34, .5, .26); y = -.03; break; }
      case 'girang': { const f = t * 7, l = Math.abs(s(f * .5)); lengan([[-2.75 + s(f) * .22, 0, .42], [-.35 + s(f) * .3, 0, 0]], [[-2.75 - s(f) * .22, 0, .42], [-.35 - s(f) * .3, 0, 0]]); kaki(-.1 - l * .5, .2 + l * .7, -.1 - l * .5, .2 + l * .7, .2); y = l * .13; R[2] = [-.2, s(f * .5) * .22, s(f) * .13]; break; }
      case 'lambai': { lengan([[-2.55, 0, .75], [-.5 + s(t * 9) * .45, 0, s(t * 9) * .3]], [[.05, 0, .16], [-.35, 0, 0]]); kaki(-.08, .14, -.08, .14, .15); R[0] = [0, 0, s(t * 2) * .03]; R[2] = [-.08, .10, .14 + s(t * 2.2) * .06]; y = s(t * 2.2) * .006; break; }
      default: { lengan([[.06 + s(t * 1.7) * .04, 0, .16], [-.28, 0, 0]], [[.06 + s(t * 1.7 + .5) * .04, 0, .16], [-.28, 0, 0]]); kaki(-.08, .14, -.08, .14, .15); R[1] = [s(t * 2) * .02, 0, 0]; R[2] = [-.05 + s(t * .8) * .06, s(t * .6) * .35, s(t * .9) * .07]; y = s(t * 2) * .005; }
    }
    return [R, y];
  }
  /** o: {laju 0..1, belok -1..1, naik -1..1, angin: V3 dunia, by: terang surya, g: beban sayap} */
  maju(dt, t, o = {}) {
    this.tP += dt; this.senang = Math.max(0, this.senang - dt * 1.5); this.kaget = Math.max(0, this.kaget - dt * 1.2); const [R, y] = this.sasaran(t, o), cepat = this.pose === 'kibas' ? 900 : this.pose === 'lari' ? 700 : 190, red = 2 * Math.sqrt(cepat) * .62; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    for (let k = 0; k < n; k++) for (let i = 0; i < NB; i++) { const r = this.rot[i], v = this.kec[i], q = R[i]; v.x += ((q[0] - r.x) * cepat - v.x * red) * h; v.y += ((q[1] - r.y) * cepat - v.y * red) * h; v.z += ((q[2] - r.z) * cepat - v.z * red) * h; r.addScaledVector(v, h); }
    for (let i = 0; i < NB; i++) this.b[i].rotation.set(this.rot[i].x, this.rot[i].y, this.rot[i].z); this.naikB += (y - this.naikB) * Math.min(1, dt * 22); this.b[0].position.y = this.naikB;
    // kedip, lirik, mulut
    this.kedip -= dt; if (this.kedip < 0) { this.kd = 1; this.kedip = 1.6 + Math.random() * 3.4; } this.kd = Math.max(0, this.kd - dt * 6.5); const tutup = Math.max(Math.sin(this.kd * Math.PI), this.pose === 'kibas' ? 1 : 0), tawa = this.pose === 'girang' || this.senang > .5 ? .5 : this.pose === 'lambai' ? .40 : .12, lebar = this.kaget; for (const [a, b, s] of this.klp) { a.rotation.x = campur(-.74 - lebar * .6, .62, tutup); a.rotation.z = s * (.10 - lebar * .1); b.rotation.x = Math.PI + campur(.98, -.10, Math.max(tutup * .8, tawa)); }
    this.lir.set((o.belok || 0) * -.16 + Math.sin(t * .7) * .06, (o.naik || 0) * .12); const bk = jepit(Math.max(this.senang * 1.3, this.kaget, this.pose === 'girang' ? .8 + Math.sin(t * 9) * .15 : 0, this.pose === 'salto' ? .9 : 0, this.pose === 'lambai' ? .55 : 0)); this.nganga.visible = bk > .06; this.senyum.visible = bk <= .3; this.nganga.scale.set(1, Math.max(.05, bk), 1);
    // bulu: angin tertinggal, basah, mengembang
    if (o.angin) this.angin.lerp(o.angin, Math.min(1, dt * 7)); else this.angin.multiplyScalar(1 - Math.min(1, dt * 4)); this.u.uAn.value.copy(this.angin); this.u.uBs.value += (this.basah - this.u.uBs.value) * Math.min(1, dt * (this.basah > .5 ? 14 : 2.6)); this.poof = Math.max(0, this.poof - dt * .55); this.u.uPf.value = 1 + Math.sin(Math.min(1, this.poof * 1.4) * 1.57) * .62; this.u.uGt.value = this.pose === 'kibas' ? halus(.1, .4, this.tP) * halus(1.8, 1.3, this.tP) : 0; if (o.by !== undefined) this.u.uBy.value += (o.by - this.u.uBy.value) * Math.min(1, dt * 5);
    this.sayap.u.uG.value += ((o.g || 0) - this.sayap.u.uG.value) * Math.min(1, dt * 8); this.sayap.u.uL.value = o.laju || 0; this.g.updateMatrixWorld(true); for (let i = 0; i < NB; i++) this.u.uB.value[i].copy(this.b[i].matrixWorld);
  }
}
