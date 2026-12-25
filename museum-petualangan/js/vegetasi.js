// Tumbuhan: pohon berdaun kartu, kelapa, bambu, bunga, batu, dan pohon Ketapang raksasa.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acak, kanvas, tekstur, rias, tinggi, jalanDi, teduhkan, hangatkan, jarakGaris, SUNGAI_HALUS, derau, campur, halus } from './dunia.js';
import { ZONA, GELANGGANG } from './zona.js';
import { BAHAN, bulatan, lantai, tembok, batangBerbentuk, LAMPU, TEMBOK, LANTAI } from './pabrik.js';
import { PAMERAN, PORTAL, ORANG } from './tempat.js';

const daunKanvas = kanvas(256, 256, (g, W) => { // gugus daun lonjong
  const r = acak(21); g.translate(W / 2, W / 2);
  const L = []; for (let i = 0; i < 74; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 88; L.push([Math.cos(a) * d, Math.sin(a) * d, a + (r() - .5) * 1.1, 24 + r() * 14]); } L.sort((a, b) => Math.hypot(b[0], b[1]) - Math.hypot(a[0], a[1]));
  for (const [x, y, a, s] of L) { const b = 150 + r() * 105 | 0; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${b},${b},${b})`; g.beginPath(); g.moveTo(-s * .8, 0); g.quadraticCurveTo(-s * .1, -s * .52, s, 0); g.quadraticCurveTo(-s * .1, s * .52, -s * .8, 0); g.fill(); g.strokeStyle = 'rgba(60,60,60,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-s * .7, 0); g.lineTo(s * .8, 0); g.stroke(); g.restore(); }
});
const texDaun = tekstur(daunKanvas, { ulang: false, aniso: 4 });
export const bahanDaun = rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: texDaun, alphaTest: .42, side: THREE.DoubleSide }), { daun: 1, angin: .012, warna: '{ float q = texture2D(uNoise, vW.xz*.021).r; diffuseColor.rgb *= mix(vec3(.82,.92,.95), vec3(1.08,1.0,.84), smoothstep(.3,.7,q)); }', akhir: '{ vec3 sv=(viewMatrix*vec4(uSurya,0.)).xyz; float tb = pow(saturate(dot(-normalize(vViewPosition), -sv)*-1.), 3.); outgoingLight += diffuseColor.rgb*vec3(1.1,1.,.35)*tb*.6; }' });
const bahanPohon = rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { angin: .012, rim: .35, tembus: 1 });

// kulit kayu: alur tegak, celah gelap, lumut; batu: bintik dan lumut di sisi atas
const KULIT = (ku, rapat, kuat, lumut) => `{ vec3 kn = normalize((vec4(vNormal,0.)*viewMatrix).xyz); float dk = distance(vW, cameraPosition), sd = atan(vW.z,vW.x), lk = log2(max(dk*${rapat},1.)); vec2 ku = ${ku}; if (dk < 75.) {
  vec3 a1 = textureLod(uNoise, ku*vec2(1.,.16), lk).rgb, a2 = textureLod(uNoise, ku*vec2(3.,.62)+.31, lk+1.4).rgb; float al = a1.r*.60 + a2.g*.40, celah = smoothstep(.40,.54,al);
  vec3 kb = diffuseColor.rgb*mix(vec3(.46,.42,.43), vec3(1.26,1.19,1.10), celah)*(.86+.28*a2.b); kb = mix(kb, kb*vec3(.84,1.0,1.06)+.010, smoothstep(.5,.7,a1.b)*.6);
  diffuseColor.rgb = mix(diffuseColor.rgb, kb, ${kuat}); ${lumut} } }`;
const bahanKulit = rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: .35, warna: KULIT('vec2(atan(kn.z,kn.x)*.31831, vW.y*.55)', '.25', 'smoothstep(70.,26.,dk)', '') });
const bahanRaksasa = rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: .45, warna: KULIT('vec2(sd*2.54648, vW.y*.36)', '.13', '1.', 'float lm = dk < 40. ? textureLod(uNoise, vec2(sd*1.27324, vW.y*.075)+.6, lk).g : a1.g; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105,.190,.055)*(.55+.9*a2.r), smoothstep(.50,.68,lm + kn.y*.16 + .16*smoothstep(9.,0.,vW.y))*.78);') });
const bahanBambu = rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: .5, warna: '{ float b = fract(vW.y*1.55); diffuseColor.rgb *= (.80+.30*b)*(1.-.50*smoothstep(.07,.0,min(b,1.-b))); }' });
const bahanBatu = rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: .3, warna: '{ vec3 kn = normalize((vec4(vNormal,0.)*viewMatrix).xyz); vec3 a1 = texture2D(uNoise, vW.xz*.33+vW.y*.21).rgb, a2 = texture2D(uNoise, vW.xy*1.1+vW.z*.9).rgb; diffuseColor.rgb *= (.66+.62*a2.r)*mix(.86,1.1,a1.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.125,.215,.070)*(.6+.8*a2.g), smoothstep(.46,.66,a1.r*.7+kn.y*.30)*.75); }' });

const C = c => new THREE.Color(c);
function beriWarna(g, a, b) { // gradasi bawah ke atas
  const P = g.attributes.position, n = P.count, c = new Float32Array(n * 3); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, dy = Math.max(.001, g.boundingBox.max.y - y0), A = C(a), B = C(b || a);
  for (let i = 0; i < n; i++) { const t = (P.getY(i) - y0) / dy; c[i * 3] = campur(A.r, B.r, t); c[i * 3 + 1] = campur(A.g, B.g, t); c[i * 3 + 2] = campur(A.b, B.b, t); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
/** Gumpalan daun: kartu tersebar di permukaan bola, normal mengarah keluar. */
function gumpal(bola, bawah, atas, seed, pusat) {
  const r = acak(seed), pos = [], nor = [], uv = [], col = [], idx = [], A = C(bawah), B = C(atas), X = new THREE.Vector3(), Y = new THREE.Vector3(), Nn = new THREE.Vector3(), Pp = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  let y0 = 1e9, y1 = -1e9; for (const b of bola) { y0 = Math.min(y0, b.y - b.r * (b.sy || .8)); y1 = Math.max(y1, b.y + b.r * (b.sy || .8)); }
  for (const b of bola) for (let i = 0; i < b.n; i++) {
    const u = r() * 2 - .72, a = i * 2.39996 + r() * .5, uu = Math.max(-.72, Math.min(1, u)), s = Math.sqrt(1 - uu * uu); Nn.set(Math.cos(a) * s, uu, Math.sin(a) * s);
    const k = .72 + r() * .3; Pp.set(b.x + Nn.x * b.r * k, b.y + Nn.y * b.r * (b.sy || .8) * k, b.z + Nn.z * b.r * k);
    const hadap = Nn.clone().add(X.set(r() - .5, r() - .2, r() - .5).multiplyScalar(.9)).normalize(); X.crossVectors(up, hadap); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); q.setFromAxisAngle(hadap, r() * 6.28); X.applyQuaternion(q); Y.crossVectors(hadap, X);
    const z = b.r * (b.k || .62) * (.8 + r() * .5), c0 = pos.length / 3; const pn = pusat ? Pp.clone().sub(pusat).normalize().lerp(Nn, .55).normalize() : Nn;
    const t = Math.min(1, Math.max(0, (Pp.y - y0) / (y1 - y0) * .75 + (Nn.y * .5 + .5) * .32 + (r() - .5) * .2)), cr = campur(A.r, B.r, t), cg = campur(A.g, B.g, t), cb = campur(A.b, B.b, t);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pos.push(Pp.x + (X.x * sx + Y.x * sy) * z, Pp.y + (X.y * sx + Y.y * sy) * z, Pp.z + (X.z * sx + Y.z * sy) * z); nor.push(pn.x, pn.y, pn.z); uv.push(sx * .5 + .5, sy * .5 + .5); col.push(cr, cg, cb); }
    idx.push(c0, c0 + 1, c0 + 2, c0 + 2, c0 + 1, c0 + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
function batang(pts, r1, r2, bawah, atas, seg = 7) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = pts.length * 2 - 2, g = new THREE.TubeGeometry(c, n, 1, seg, false), P = g.attributes.position, s = seg + 1;
  for (let i = 0; i <= n; i++) { const t = i / n, q = c.getPointAt(t), R = campur(r1, r2, t ** .8) * (1 + Math.exp(-t * n * .9) * .55); for (let j = 0; j < s; j++) { const k = i * s + j; P.setXYZ(k, q.x + (P.getX(k) - q.x) * R, q.y + (P.getY(k) - q.y) * R, q.z + (P.getZ(k) - q.z) * R); } }
  g.deleteAttribute('uv'); return beriWarna(g, bawah, atas);
}
function daunPanjang(n, L, w, turun, bawah, atas, y, seed, o = {}) { // pelepah kelapa / pisang
  const r = acak(seed), pos = [], nor = [], col = [], idx = [], A = C(bawah), B = C(atas), S = 5;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + r() * .5, l = L * (.8 + r() * .35), up = (o.naik ?? .55) * (.5 + r()), ca = Math.cos(a), sa = Math.sin(a), k = pos.length / 3;
    for (let j = 0; j <= S; j++) { const t = j / S, d = l * t * (1 - t * .16), h = y + l * (up * t - turun * t * t), W = w * Math.sin(Math.min(1, t * 1.1 + .08) * 2.95) ** .8; for (const s of [-1, 0, 1]) { const g = o.gerigi && s ? (j % 2 ? .72 : 1.1) : 1; pos.push(ca * d - sa * W * s * g, h - Math.abs(s) * W * .45, sa * d + ca * W * s * g); nor.push(-sa * s * .5 + ca * .2, .85, ca * s * .5 + sa * .2); const q = Math.min(1, t * .7 + (s ? .1 : .3) + r() * .1); col.push(campur(A.r, B.r, q), campur(A.g, B.g, q), campur(A.b, B.b, q)); } }
    for (let j = 0; j < S; j++) for (const s of [0, 1]) { const p = k + j * 3 + s; idx.push(p, p + 1, p + 3, p + 1, p + 4, p + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
const rapi = gs => mergeGeometries(gs.map(g => { g.deleteAttribute('uv'); if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); } return g; }));

/* jenis: {kayu, daun} */
function jenisPohon() {
  const J = {};
  { // ketapang: tajuk bertingkat seperti pagoda
    const b = []; [[4.0, 2.7, 6], [5.6, 2.2, 5], [7.0, 1.5, 4]].forEach(([y, R, n], l) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + l; b.push({ x: Math.cos(a) * R * .72, y, z: Math.sin(a) * R * .72, r: R * .56, sy: .36, n: 9, k: .66 }); } }); b.push({ x: 0, y: 8, z: 0, r: 1, n: 8 });
    const cab = []; [[3.6, 2.3], [5.2, 1.9], [6.6, 1.2]].forEach(([y, R], l) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + l; cab.push(batang([[0, y - .5, 0], [Math.cos(a) * R * .5, y, Math.sin(a) * R * .5], [Math.cos(a) * R, y + .1, Math.sin(a) * R]], .11, .04, '#5b4030', '#6d5038', 5)); } });
    J.ketapang = { kayu: rapi([batang([[0, -.3, 0], [.1, 3, 0], [0, 7.6, 0]], .33, .1, '#4a3428', '#7a5a3e'), ...cab]), daun: gumpal(b, '#1f6a2c', '#a5c63a', 31, new THREE.Vector3(0, 4, 0)), r: .5, h: 7 };
  }
  { // pohon rindang
    const b = [{ x: 0, y: 6.1, z: 0, r: 2.3, n: 20 }, { x: 1.7, y: 5, z: .5, r: 1.6, n: 12 }, { x: -1.5, y: 5.1, z: .9, r: 1.6, n: 12 }, { x: .2, y: 5, z: -1.7, r: 1.6, n: 12 }, { x: -.4, y: 4.6, z: 1.7, r: 1.35, n: 9 }];
    J.rindang = { kayu: rapi([batang([[0, -.3, 0], [.15, 2.4, .1], [0, 5.2, 0]], .36, .16, '#50382a', '#7c6044'), batang([[.05, 2.6, 0], [.9, 4, .3], [1.6, 5, .5]], .16, .06, '#5b4030', '#7c6044', 5), batang([[.05, 2.9, 0], [-.9, 4.1, .5], [-1.5, 5.1, .9]], .15, .06, '#5b4030', '#7c6044', 5)]), daun: gumpal(b, '#14592f', '#7fb63a', 41, new THREE.Vector3(0, 4.4, 0)), r: .5, h: 6 };
  }
  { // pohon hutan tinggi berbanir
    const b = [{ x: 0, y: 14, z: 0, r: 3.1, n: 22 }, { x: 2.5, y: 12.6, z: .8, r: 2.1, n: 12 }, { x: -2.3, y: 12.9, z: 1, r: 2.1, n: 12 }, { x: .3, y: 12.4, z: -2.5, r: 2.1, n: 12 }];
    const ban = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; ban.push(batang([[Math.cos(a) * 1.5, -.4, Math.sin(a) * 1.5], [Math.cos(a) * .6, .9, Math.sin(a) * .6], [Math.cos(a) * .2, 3, Math.sin(a) * .2]], .16, .14, '#4e3a2c', '#7d6650', 5)); }
    J.hutan = { kayu: rapi([batang([[0, -.3, 0], [.2, 6, .1], [0, 13, 0]], .5, .2, '#54402f', '#94795a'), ...ban]), daun: gumpal(b, '#0f4a33', '#5da33a', 51, new THREE.Vector3(0, 11.6, 0)), r: .8, h: 13 };
  }
  { // kelapa
    const t = batang([[0, -.3, 0], [.5, 2.6, 0], [1.3, 5.2, .2], [1.9, 7.4, .3]], .24, .13, '#6b5138', '#a58863', 7); const d = daunPanjang(11, 3.4, .36, .82, '#2d6d2a', '#a9c94a', 0, 61, { gerigi: 1, naik: .62 }); d.translate(1.9, 7.4, .3);
    const bk = [0, 1, 2].map(i => { const g = new THREE.SphereGeometry(.17, 7, 5); g.translate(1.9 + Math.cos(i * 2.1) * .22, 7.2, .3 + Math.sin(i * 2.1) * .22); return beriWarna(g, '#8a6a2a', '#c99b3e'); });
    J.kelapa = { kayu: rapi([t, d, ...bk]), r: .35, h: 6 };
  }
  { J.pisang = { kayu: rapi([batang([[0, -.2, 0], [0, 1.3, 0]], .17, .11, '#7f8f43', '#a8b659', 6), daunPanjang(7, 2, .34, .62, '#3c8a30', '#b9d84e', 1.25, 71, { naik: 1.05 })]), r: .3, h: 1.6 }; }
  { // rumpun bambu
    const r = acak(81), g = [], b = []; for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * .5, x = Math.cos(a) * d, z = Math.sin(a) * d, l = .7 + r() * .9, h = 5 + r() * 2; g.push(batang([[x, -.2, z], [x * 1.4, h * .5, z * 1.4], [x + Math.cos(a) * l * 1.5, h, z + Math.sin(a) * l * 1.5]], .075, .03, '#7f9a3c', '#c0c65a', 5)); b.push({ x: x + Math.cos(a) * l * 1.35, y: h - .5, z: z + Math.sin(a) * l * 1.35, r: .95, n: 6, k: .72 }); }
    J.bambu = { kayu: rapi(g), daun: gumpal(b, '#3f7d2b', '#c3d656', 82, new THREE.Vector3(0, 3, 0)), r: .7, h: 5 };
  }
  { // semak
    J.semak = { daun: gumpal([{ x: 0, y: .42, z: 0, r: .74, n: 13, sy: .72 }, { x: .6, y: .3, z: .2, r: .5, n: 7 }, { x: -.5, y: .3, z: .3, r: .5, n: 7 }], '#1d5f2b', '#8cc043', 91, new THREE.Vector3(0, -.2, 0)), r: 0 };
    J.semakBunga = { daun: gumpal([{ x: 0, y: .42, z: 0, r: .72, n: 13, sy: .72 }], '#24662f', '#79ad3d', 92, new THREE.Vector3(0, -.2, 0)), bunga: 1, r: 0 };
  }
  { // paku-pakuan
    J.pakis = { kayu: daunPanjang(9, 1.15, .17, .75, '#1d6a34', '#79bf4a', .05, 95, { gerigi: 1, naik: .95 }), r: 0 };
  }
  { // batu
    const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = .78 + derau(x * 1.5 + 7, y * 1.5 + z * 1.7 + 9) * .5; P.setXYZ(i, x * k, Math.max(-.4, y * k * .68), z * k); } g.computeVertexNormals(); J.batu = { kayu: rapi([beriWarna(g, '#5d5a58', '#b3aa98')]), r: .8, h: .7 };
  }
  return J;
}

const _o = new THREE.Object3D();
/* ---------- penyaring: hanya tumbuhan di dalam pandangan yang digambar ---------- */
const _pr = new THREE.Matrix4(), _fr = new THREE.Frustum(), _bl = new THREE.Sphere(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3();
const saringan = []; // {src, warna, n, r, h, jauh, gambar:[InstancedMesh], bayang:[InstancedMesh]}
const bayangKayu = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), bayangDaun = new THREE.MeshBasicMaterial({ map: texDaun, alphaTest: .42, side: THREE.DoubleSide });
function tambahSaringan(scene, bagian, matriks, warna, o) {
  const n = matriks.length / 16, buat = (g, m, bayang, wr) => {
    const me = new THREE.InstancedMesh(g, m, n); if (m.alphaTest > 0) me.renderOrder = .1; me.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (wr) { me.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(wr), 3); me.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    me.frustumCulled = false; me.castShadow = !!bayang; me.receiveShadow = !bayang; me.count = 0; me.matrixAutoUpdate = false; me.nyata = 0; scene.add(me);
    if (bayang) { me.onBeforeShadow = () => { me.count = me.nyata; }; me.onAfterShadow = () => { me.count = 0; }; } return me;
  };
  const e = { src: matriks, warna, n, ...o, gambar: [], bayang: [] };
  for (const { g, m, w } of bagian) { e.gambar.push(buat(g, m, false, w && warna)); if (o.bayang) e.bayang.push(buat(g, w ? bayangDaun : bayangKayu, true)); } saringan.push(e); return [...e.gambar, ...e.bayang];
}
const kunciS = { p: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), t: new THREE.Vector3(1e9, 0, 0), y: 0, f: 0 };
function saring(cam, surya) {
  const C = cam.matrixWorld.elements; _s1.set(C[12], C[13], C[14]); const geser = _s1.distanceToSquared(kunciS.p) > .8 || cam.quaternion.angleTo(kunciS.q) > .035 || Math.abs(cam.fov - kunciS.f) > 1.5, sm = surya && (surya.target.position.distanceToSquared(kunciS.t) > .5 || Math.abs(surya.position.y - surya.target.position.y - kunciS.y) > .6);
  if (geser) {
    kunciS.p.copy(_s1); kunciS.q.copy(cam.quaternion); kunciS.f = cam.fov; _pr.multiplyMatrices(cam.projectionMatrix, _s2 && cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pr);
    for (const e of saringan) { let k = 0; const S = e.src, T = e.gambar.map(m => m.instanceMatrix.array), w = e.warna, wm = w && e.gambar.find(m => m.instanceColor), wa = wm && wm.instanceColor.array;
      for (let i = 0; i < e.n; i++) { const a = i * 16, x = S[a + 12], y = S[a + 13], z = S[a + 14], sk = S[a + 5], dx = x - _s1.x, dz = z - _s1.z, d = Math.sqrt(dx * dx + dz * dz); if (d > e.jauh) continue;
        _bl.center.set(x, y + e.h * sk * .5, z); _bl.radius = e.r * sk + 1.6 + d * .04; if (!_fr.intersectsSphere(_bl)) continue;
        const q = e.jauh < 900 ? Math.min(1, (e.jauh - d) / 14) : 1; for (const t of T) { for (let b = 0; b < 16; b++) t[k * 16 + b] = S[a + b]; if (q < 1) for (let b = 0; b < 11; b++) t[k * 16 + b] *= q; }
        if (wa) { wa[k * 3] = w[i * 3]; wa[k * 3 + 1] = w[i * 3 + 1]; wa[k * 3 + 2] = w[i * 3 + 2]; } k++; }
      for (const m of e.gambar) { m.count = k; m.visible = k > 0; if (k) unggah(m.instanceMatrix, k * 16); } if (wm && k) unggah(wm.instanceColor, k * 3); }
  }
  if (sm) { // kotak bayangan matahari
    const t = surya.target.position; kunciS.t.copy(t); kunciS.y = surya.position.y - t.y; const A = _s1.subVectors(surya.position, t).normalize().clone(), K = _s2.set(0, 1, 0).cross(A).normalize().clone(), At = A.clone().cross(K);
    for (const e of saringan) if (e.bayang.length) { let k = 0; const S = e.src, T = e.bayang.map(m => m.instanceMatrix.array);
      for (let i = 0; i < e.n; i++) { const a = i * 16, sk = S[a + 5], dx = S[a + 12] - t.x, dy = S[a + 13] + e.h * sk * .5 - t.y, dz = S[a + 14] - t.z, R = 46 + e.r * sk; if (Math.abs(dx * K.x + dy * K.y + dz * K.z) > R || Math.abs(dx * At.x + dy * At.y + dz * At.z) > R) continue; for (const q of T) for (let b = 0; b < 16; b++) q[k * 16 + b] = S[a + b]; k++; }
      for (const m of e.bayang) { m.nyata = k; m.visible = k > 0; if (k) unggah(m.instanceMatrix, k * 16); } }
  }
}
const unggah = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; };
export function buatHutan(scene, padat = 1) {
  const J = jenisPohon(), r = acak(7), T = {};
  // pandangan dari tempat tiba ke pusat zona dan halaman depan papan kisah tetap terbuka
  const TIBA = { pohon: [9, 17], aleale: [0, 13], pahlawan: [0, -9] }, lorong = [];
  for (const k in ZONA) { const z = ZONA[k], t = TIBA[k] || [0, 5], L = Math.hypot(...t); lorong.push([z.x + t[0] * (1 + 9 / L), z.z + t[1] * (1 + 9 / L), z.x, z.z, 3.4, 6.2]); }
  for (const p of PAMERAN) lorong.push([p.pos.x, p.pos.z, p.pos.x + Math.sin(p.ry) * 8, p.pos.z + Math.cos(p.ry) * 8, 2, 3.6]);
  const halang = (x, z, besar) => { if (Math.hypot(x - GELANGGANG.x, z - GELANGGANG.z) < (besar ? 10.5 : 6.9)) return true; for (const [a, b, c, d, r1, r2] of lorong) if (jarakGaris(x, z, [[a, b], [c, d]]) < (besar ? r2 : r1)) return true; return false; };
  const taruh = (j, x, z, s, o = {}) => { if (halang(x, z, !['semak', 'semakBunga', 'pakis', 'batu'].includes(j))) { r(); r(); return; } (T[j] ||= []).push([x, z, s, r() * 6.283, o.y ?? tinggi(x, z), .92 + r() * .16]); const q = J[j]; if (q.r) { const y = tinggi(x, z); bulatan(x + (j === 'kelapa' ? 0 : 0), z, q.r * s * .8, y - 1, y + (q.h || 3) * s * .8); } };
  const bebas = (x, z, jarak) => { if (jalanDi(x, z) > .15) return false; for (const a of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) if (jalanDi(x + a[0], z + a[1]) > .3) return false; for (const k in ZONA) if (Math.hypot(x - ZONA[k].x, z - ZONA[k].z) < ZONA[k].r + jarak) return false; return jarakGaris(x, z, SUNGAI_HALUS) > 9.5; };
  const ada = []; const jauh = (x, z, d) => { for (const [a, b, c] of ada) if (Math.hypot(a - x, b - z) < d + c) return false; ada.push([x, z, d]); return true; };
  for (let i = 0; i < 5200 * padat; i++) {
    const x = (r() - .5) * 290, z = (r() - .5) * 290, h = tinggi(x, z); if (h < .85) continue;
    const d = Math.hypot(x, z), pantai = halus(1.9, 1.2, h), utara = z < -48 || h > 5, lebat = derau(x * .035 + 20, z * .035 + 4);
    if (!utara && d < 25) continue; if (!bebas(x, z, 1.5)) continue;
    // koridor pandang dari gerbang ke pohon tetap terbuka
    if (z > 18 && z < 96 && Math.abs(x - 20 * z / 100 - 4) < 15 && r() < .94) continue;
    if (pantai > .5) { if (r() < .10 && jauh(x, z, 2.4)) taruh('kelapa', x, z, .85 + r() * .5); continue; }
    if (utara) { if (lebat > .3 && jauh(x, z, 1.7)) taruh(r() < .62 ? 'hutan' : 'rindang', x, z, .75 + r() * .6); else if (r() < .4 && jauh(x, z, .5)) taruh(r() < .5 ? 'pakis' : 'semak', x, z, .9 + r() * .9); continue; }
    if (lebat > .52 && r() < .6 && jauh(x, z, 2)) taruh(['ketapang', 'rindang', 'rindang', 'ketapang', 'bambu'][r() * 5 | 0], x, z, .75 + r() * .5);
    else if (lebat > .4 && r() < .18 && jauh(x, z, .8)) taruh(['semak', 'semakBunga', 'pakis', 'batu'][r() * 4 | 0], x, z, .7 + r() * .8);
    else if (r() < .012 && jauh(x, z, 1.4)) taruh('batu', x, z, .5 + r() * 1.1);
  }
  // tanaman pinggir zona agar tiap tempat punya bingkai hijau
  for (const k in ZONA) { const s = ZONA[k]; if (k === 'pohon') continue; const n = Math.round(s.r * 1.9); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .1, R = s.r + (r() - .4) * 2.6, x = s.x + Math.cos(a) * R, z = s.z + Math.sin(a) * R; if (jalanDi(x, z) > .2 || jarakGaris(x, z, SUNGAI_HALUS) < 9.5 || tinggi(x, z) < 1.2) continue; const q = r(); taruh(q < .36 ? 'semakBunga' : q < .62 ? 'semak' : q < .76 ? 'pakis' : q < .86 ? 'pisang' : k === 'hutan' ? 'hutan' : q < .93 ? 'ketapang' : 'bambu', x, z, .75 + r() * .5); } }
  for (let i = 0; i < 26; i++) { const p = SUNGAI_HALUS[4 + (i * 2.3 | 0) % (SUNGAI_HALUS.length - 18)], s = r() < .5 ? 1 : -1, x = p[0] + s * (7.4 + r() * 2), z = p[1] + r() * 4; if (tinggi(x, z) > -1 && jalanDi(x, z) < .2) taruh('batu', x, z, .5 + r() * .9); }
  const bunga = [], daftar = [];
  for (const j in T) {
    const a = T[j], q = J[j], mat = new Float32Array(a.length * 16), wr = new Float32Array(a.length * 3);
    a.forEach(([x, z, s, ry, y, k], i) => { _o.position.set(x, y - .05, z); _o.rotation.set(0, ry, 0); _o.scale.set(s, s * k, s); _o.updateMatrix(); _o.matrix.toArray(mat, i * 16); const t = r(); wr[i * 3] = .88 + t * .3; wr[i * 3 + 1] = .92 + r() * .16; wr[i * 3 + 2] = .8 + r() * .3; if (q.bunga) for (let b = 0; b < 8; b++) { const aa = r() * 6.28, e = r() * .9; bunga.push([x + Math.cos(aa) * .62 * s * Math.cos(e), y + (.42 + Math.sin(e) * .58) * s, z + Math.sin(aa) * .62 * s * Math.cos(e), .14 + r() * .09, i % 4]); } });
    const kecil = !q.r, tinggiJ = j === 'hutan' ? 18 : j === 'kelapa' ? 9 : j === 'pisang' ? 3.4 : kecil || j === 'batu' ? 1.6 : 9, bagian = []; if (q.kayu) bagian.push({ g: q.kayu, m: j === 'kelapa' || j === 'pisang' || j === 'pakis' ? bahanPohon : j === 'batu' ? bahanBatu : j === 'bambu' ? bahanBambu : bahanKulit }); if (q.daun) bagian.push({ g: q.daun, m: bahanDaun, w: 1 });
    daftar.push(...tambahSaringan(scene, bagian, mat, wr, { r: j === 'hutan' ? 10 : kecil || j === 'batu' ? 1.8 : j === 'kelapa' ? 6.5 : 6, h: tinggiJ, jauh: kecil ? 92 : 1e4, bayang: j !== 'pakis' }));
  }
  // bunga liar
  for (let i = 0; i < 1500; i++) { const x = (r() - .5) * 240, z = (r() - .5) * 240, h = tinggi(x, z), n = derau(x * .09 + 3, z * .09); if (h < 1.2 || h > 6 || n < .58 || jalanDi(x, z) > .2) continue; bunga.push([x, h + .26 + r() * .14, z, .09 + r() * .06, (n * 40 | 0) % 4]); }
  { const g = new THREE.BufferGeometry(), pos = [], col = [], nor = [], idx = []; pos.push(0, .06, 0); col.push(1, .72, .18); nor.push(0, 1, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, R = i % 2 ? .45 : 1; pos.push(Math.cos(a) * R, i % 2 ? 0 : .22, Math.sin(a) * R); col.push(1, 1, 1); nor.push(0, 1, 0); idx.push(0, 1 + (i + 1) % 10, 1 + i); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const mat = new Float32Array(bunga.length * 16), wr = new Float32Array(bunga.length * 3), W = ['#ff6f91', '#ffd84d', '#fff6ea', '#c583ff'].map(c => C(c)); bunga.forEach(([x, y, z, s, w], i) => { _o.position.set(x, y, z); _o.rotation.set((r() - .5) * 1.1, r() * 6, (r() - .5) * 1.1); _o.scale.setScalar(s); _o.updateMatrix(); _o.matrix.toArray(mat, i * 16); W[w].toArray(wr, i * 3); });
    daftar.push(...tambahSaringan(scene, [{ g, m: rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { daun: 1 }), w: 1 }], mat, wr, { r: .5, h: 0, jauh: 60 })); }
  const R = { hutan: [4.6, .62], rindang: [3.6, .55], ketapang: [3.4, .55], bambu: [2.4, .6], kelapa: [1.5, .5], pisang: [1.5, .5], semak: [1.35, .6], semakBunga: [1.2, .6], pakis: [.9, .4], batu: [1.3, .6] }, teduh = [];
  for (const j in T) for (const [x, z, s] of T[j]) teduh.push([x, z, R[j][0] * s, R[j][1]]);
  teduhkan(teduh, TEMBOK.filter(t => t.y0 < tinggi(t.x, t.z) + .8).map(t => [t.x, t.z, t.w, t.d, Math.atan2(t.s, t.c)]),
    LANTAI.filter(t => Math.min(t.ya, t.yb) < tinggi(t.x, t.z) + .9 && tinggi(t.x, t.z) > .5).map(t => [t.x, t.z, t.w, t.d, Math.atan2(t.s, t.c)]).concat(PORTAL.filter(p => !p.tanpaAlas).flatMap(p => [[p.pos.x, p.pos.z, 1.15, 1.15, 0], [p.pos.x, p.pos.z, 1.15, 1.15, .785]])),
    ORANG.filter(o => !o.R && o.gerak !== 'jual' && jalanDi(o.x, o.z) < .4).map(o => [o.x, o.z, 1.9]).concat([[GELANGGANG.x, GELANGGANG.z, 8.2]])); // rumput tidak menutupi kaki warga
  hangatkan([...LAMPU.filter(l => l[0].y - tinggi(l[0].x, l[0].z) < 5.5).map(l => [l[0].x, l[0].z, 6.5, .34]), ...PAMERAN.map(p => [p.pos.x + Math.sin(p.ry) * 1.6, p.pos.z + Math.cos(p.ry) * 1.6, 8.5, .55])]);
  let surya = null; const lama = scene.onBeforeRender; scene.onBeforeRender = (rn, sc, cam, ...x) => { lama?.(rn, sc, cam, ...x); surya ||= sc.children.find(q => q.isDirectionalLight); saring(cam, surya); };
  return { daftar, T };
}

/* ---------- pohon Ketapang raksasa ---------- */
export const POHON = { rBawah: 6.4, tinggiTangga: 30, titikLentera: [], puncak: new THREE.Vector3() };
/** Jari-jari batang raksasa pada tinggi y (dari pangkal) dan sudut a. Dipakai jala dan tabrakan, jadi keduanya selalu sama. Banir di kaki tangga ditiadakan agar anak tangga pertama bisa diinjak. */
const TINGGI_BATANG = 40, jariRaksasa = (y, a) => {
  const t = y / TINGGI_BATANG, dasar = campur(5.2, 3.1, Math.min(1, t * 1.15)), kaki = Math.abs(Math.atan2(Math.sin(a - 1.36), Math.cos(a - 1.36)));
  const banir = Math.exp(-y * .30) * (1.4 + 3.4 * halus(.45, .95, kaki) * Math.max(0, Math.cos(a * 4 + .6 + Math.sin(a * 2) * .5)) ** 3), alur = Math.sin(a * 13 + Math.sin(y * .22) * 2.2) * .13 + Math.sin(a * 29 + y * .35) * .05;
  return dasar + banir + alur * (1 + banir * .4) + (t > .85 ? (t - .85) * 9 : 0);
};
export function buatPohonRaksasa(scene, pb) {
  const y0 = tinggi(0, 0) - .6, HT = TINGGI_BATANG, seg = 44, ring = 34, pos = [], idx = [], col = [], kA = C('#4a3226'), kB = C('#9c7650'), kC = C('#6f8a45');
  const jari = jariRaksasa;
  for (let j = 0; j <= ring; j++) { const y = (j / ring) ** 1.25 * HT; for (let i = 0; i <= seg * 2; i++) { const a = i / (seg * 2) * 6.2832, R = jari(y, a); pos.push(Math.cos(a) * R, y0 + y, Math.sin(a) * R); const s = Math.sin(a * 13 + Math.sin(y * .22) * 2.2) * .5 + .5, m = derau(a * 5 + 9, y * .3), k = kA.clone().lerp(kB, .22 + s * .62); if (m > .56) k.lerp(kC, (m - .56) * 1.7); const ao = halus(-1, 6, y); k.multiplyScalar(.62 + .38 * ao); col.push(k.r, k.g, k.b); } }
  const w = seg * 2 + 1; for (let j = 0; j < ring; j++) for (let i = 0; i < seg * 2; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nP = 118, putar = 2.35, R0 = 8.3, mulai = 1.25, yA = tinggi(R0 * Math.cos(mulai), R0 * Math.sin(mulai)), nTot = POHON.tinggiTangga;
  // tinggi putaran tangga terakhir (atau pelataran) pada sudut a, diukur dari y0: dahan tidak boleh memotong ruang jalannya
  const tanggaDi = a => { let d = (mulai + putar * 6.2832 - a) % 6.2832; if (d < 0) d += 6.2832; if (d > 5.2) d = 0; return yA - y0 + nTot * (1 - Math.max(0, d + .15) / (putar * 6.2832)); };
  const r = acak(123), kayu = [g], bola = [], ujung = [];
  const tingkat = [[33, 25, 9, 7.4], [41, 21, 8, 6.8], [49, 14, 6, 6], [56, 6, 3, 5]];
  tingkat.forEach(([y, R, n, rb], l) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + l * .7 + (r() - .5) * .25, RR = R * (.9 + r() * .2), x = Math.cos(a) * RR, z = Math.sin(a) * RR, yy = y + (r() - .5) * 2.4; let mul = Math.min(HT - 4, y - 7), siku = mul + (yy - mul) * .55; const yT = tanggaDi(a), tg = mul + (yy - mul) * .4; if (tg + 2.6 > yT && tg - 2.6 < yT + 2.3) { mul = Math.min(mul, yT - 3); siku = Math.min(siku, yT - 2.7); } kayu.push(batang([[Math.cos(a) * 2.2, y0 + mul, Math.sin(a) * 2.2], [Math.cos(a) * RR * .45, y0 + siku, Math.sin(a) * RR * .45], [x * .92, y0 + yy - 1.2, z * .92]], 1.15 - l * .16, .28, '#5c4030', '#8d6b48', 8)); bola.push({ x, y: y0 + yy + .6, z, r: rb * (.9 + r() * .25), sy: .42, n: 34, k: .42 }); bola.push({ x: x * .56 + (r() - .5) * 3, y: y0 + yy + 1.4, z: z * .56 + (r() - .5) * 3, r: rb * .92, sy: .42, n: 22, k: .44 }); ujung.push([x, y0 + yy - 2.2, z]); } });
  bola.push({ x: 0, y: y0 + 60, z: 0, r: 7, sy: .5, n: 34, k: .42 });
  const batangM = new THREE.Mesh(rapi(kayu), bahanRaksasa); batangM.castShadow = batangM.receiveShadow = true; batangM.renderOrder = -1; scene.add(batangM);
  const uHidup = { value: 0 };
  const bahan = rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: texDaun, alphaTest: .42, side: THREE.DoubleSide }), { daun: 1, uniforms: { uHidup }, fPars: 'uniform float uHidup;', vBody: '{ float w = sin(uT*.9+position.x*.18+position.z*.13)*.3 + sin(uT*2.1+position.y*.9+position.x)*.09; transformed.x += w; transformed.y += w*.5; }',
    warna: '{ float q = texture2D(uNoise, vW.xz*.03 + vW.y*.02).r; vec3 em = diffuseColor.rgb*mix(vec3(.9,.95,.8), vec3(1.35,1.05,.55), smoothstep(.35,.7,q)); diffuseColor.rgb = mix(em*vec3(.72,.86,1.02), em, uHidup); }',
    akhir: '{ float tb = pow(saturate(dot(normalize(vW-cameraPosition), uSurya)), 2.); outgoingLight += diffuseColor.rgb*vec3(1.1,.95,.35)*tb*.9 + vec3(1.,.72,.2)*uHidup*.035; }' });
  const gd = gumpal(bola, '#1c5a33', '#b7c93c', 777, new THREE.Vector3(0, y0 + 26, 0)); const daun = new THREE.Mesh(gd, bahan); daun.castShadow = daun.receiveShadow = true; daun.renderOrder = .1; scene.add(daun);
  bulatan(0, 0, 5.5, y0 - 2, y0 + HT); batangBerbentuk(0, 0, y0, y0 + HT, 10.8, jariRaksasa);
  // tangga melingkar
  for (let i = 0; i < nP; i++) {
    const t = i / (nP - 1), a = mulai + t * putar * 6.2832, y = yA + t * nTot, R = campur(8.9, 6.9, Math.min(1, t * 1.6)), x = Math.cos(a) * R, z = Math.sin(a) * R, L = R * putar * 6.2832 / nP;
    pb.di(x, y - .16, z, -a + Math.PI / 2, q => { q.kotak(L * .93, .16, 2.7, i % 7 === 0 ? '#a8713c' : '#8d5a30', { mat: 'kayu', tegak: 1 }); if (i % 3 === 0) { q.kotak(.12, 1.15, .12, '#5d3a22', { z: 1.25, y: .1 }); q.pipa([[0, -.1, -1.2], [0, -1.5, -2.6]], .1, '#5d3a22', { segp: 2, seg: 5 }); } });
    lantai(x, z, L * 1.22, 2.7, -a + Math.PI / 2, y);
    if (i % 3 === 0 && i < nP - 3) { const t2 = (i + 3) / (nP - 1), a2 = mulai + t2 * putar * 6.2832, R2 = campur(8.9, 6.9, Math.min(1, t2 * 1.6)), q = (aa, RR, yy) => [Math.cos(aa) * (RR + 1.25), yy + .92, Math.sin(aa) * (RR + 1.25)]; pb.pipa([q(a, R, y), q(a2, R2, yA + t2 * nTot)], .035, '#c9a05a', { segp: 1, seg: 4 }); }
    if (i > 1 && i < nP - 5) tembok(Math.cos(a) * (R + 1.42), Math.sin(a) * (R + 1.42), L * 1.35, .16, -a + Math.PI / 2, y - .1, y + .95);
    if (i % 9 === 4) { pb.lentera(Math.cos(a) * (R + 1.28), y + 1.25, Math.sin(a) * (R + 1.28), '#ffb84d', 1); }
  }
  // pelataran puncak
  const aA = mulai + putar * 6.2832 + .42, yP = yA + nTot, // digeser melewati anak tangga terakhir supaya tangga tiba di tepi pelataran, bukan di bawahnya
    px = Math.cos(aA) * 9, pz = Math.sin(aA) * 9; POHON.puncak.set(px, yP, pz);
  pb.di(px, yP - .3, pz, -aA + Math.PI / 2, q => {
    q.silinder(4.4, 4.4, .3, '#9a6536', { mat: 'kayu', seg: 20 }); q.silinder(4.55, 4.3, .22, '#5d3a22', { y: -.16, seg: 20 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; if (Math.sin(a) > .72 || Math.cos(a) > .86) continue; q.kotak(.14, 1.1, .14, '#5d3a22', { x: Math.cos(a) * 4.2, z: Math.sin(a) * 4.2, y: .3 }); }
    q.di(0, .3, -1.6, 0, g => { for (const s of [-1, 1]) { g.kotak(.26, 3.3, .26, '#7a1f1c', { x: s * 1.25 }); g.lentera(s * 1.25, 3.75, 0, '#ffc65c', 1.2); } g.kotak(3.3, .28, .34, '#7a1f1c', { y: 3.1 }); g.kotak(2.4, .3, .12, '#ffffff', { y: 3.42, mat: 'ukir', uv: 1.2 }); g.silinder(.95, .95, .16, '#d99a2b', { y: 1.95, z: .08, rx: Math.PI / 2, mat: 'emas', seg: 26 }); g.torus(.95, .09, '#b87a1c', { y: 1.95, mat: 'emas', seg: 26 }); g.bola(.24, '#ffd670', { y: 1.95, z: .1, mat: 'emas' }); });
  });
  lantai(px, pz, 6.6, 6.6, -aA, yP); lantai(px, pz, 6.6, 6.6, -aA + .785, yP);
  // akar dan lentera kisah
  ujung.concat(ujung.map(([x, y, z]) => [x * .62, y - 1.5, z * .62])).slice(0, 40).forEach(([x, y, z], i) => { const l = 3 + r() * 5; pb.silinder(.03, .03, l, '#8a744c', { x, y: y - l, z, seg: 4 }); POHON.titikLentera.push(new THREE.Vector3(x, y - l - .5, z)); });
  return { uHidup, daun, dasar: y0 };
}
/** Lentera kisah: 36 bola pada pohon, menyala satu per satu. */
export function buatLenteraKisah(scene, n) {
  const g = new THREE.SphereGeometry(.62, 12, 9), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false }), n), c = new THREE.Color(); m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const p = POHON.titikLentera[i]; _o.position.copy(p); _o.rotation.set(0, 0, 0); _o.scale.set(1, 1.2, 1); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.setColorAt(i, c.set('#b98a4a')); }
  scene.add(m); return { m, nyala(i, on) { m.setColorAt(i, on ? c.setRGB(1.9, .82, .16) : c.set('#b98a4a')); m.instanceColor.needsUpdate = true; } };
}
