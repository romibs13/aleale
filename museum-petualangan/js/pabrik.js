// Pabrik bentuk: mengumpulkan geometri kecil lalu menggabungkannya per bahan,
// sekaligus mencatat tembok dan lantai untuk tabrakan.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acak, kanvas, tekstur, rias, tinggi, jepit } from './dunia.js';

const r0 = acak(11);
/* ---------- tekstur pola ---------- */
const kayu = kanvas(256, 256, (g, W) => {
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 4; i++) {
    const y = i * 64, b = 200 + r0() * 50 | 0; g.fillStyle = `rgb(${b},${b},${b})`; g.fillRect(0, y, W, 64);
    for (let k = 0; k < 16; k++) { g.strokeStyle = `rgba(70,70,70,${.06 + r0() * .16})`; g.lineWidth = 1 + r0() * 2; const yy = y + 5 + r0() * 54; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(80, yy + r0() * 8 - 4, 170, yy + r0() * 8 - 4, W, yy); g.stroke(); }
    g.fillStyle = 'rgba(40,40,40,.62)'; g.fillRect(0, y, W, 3); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, y + 3, W, 2);
    const s = r0() * W; g.fillStyle = 'rgba(40,40,40,.5)'; g.fillRect(s, y, 3, 64);
  }
});
const sirap = kanvas(256, 256, (g, W) => {
  g.fillStyle = '#888'; g.fillRect(0, 0, W, W);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) {
    const x = i * 32 + (j % 2) * 16, y = j * 32, b = 168 + r0() * 80 | 0; g.fillStyle = `rgb(${b},${b},${b})`; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 31, y); g.lineTo(x + 31, y + 22); g.quadraticCurveTo(x + 16, y + 38, x + 1, y + 22); g.fill();
    g.fillStyle = 'rgba(30,30,30,.36)'; g.fillRect(x, y, 32, 5);
  }
});
const bata = kanvas(256, 256, (g, W) => {
  g.fillStyle = '#8f8a84'; g.fillRect(0, 0, W, W);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const b = 178 + r0() * 72 | 0; g.fillStyle = `rgb(${b},${b - 6},${b - 10})`; g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 4); }
});
const anyam = kanvas(128, 128, (g) => {
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const a = (i + j) % 2; g.fillStyle = a ? '#f4f4f4' : '#a8a8a8'; g.fillRect(i * 16, j * 16, 16, 16); g.fillStyle = 'rgba(0,0,0,.25)'; a ? g.fillRect(i * 16, j * 16, 2, 16) : g.fillRect(i * 16, j * 16, 16, 2); }
});
// Sulur ukiran: pilin dan pakis yang lazim pada ragam hias Kalimantan.
const ukir = kanvas(512, 256, (g, W, Hh) => {
  g.fillStyle = '#1c1310'; g.fillRect(0, 0, W, Hh); g.lineCap = 'round';
  const pilin = (x, y, s, a, warna, w) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = warna; g.lineWidth = w; g.beginPath(); for (let t = 0; t < 1; t += .02) { const q = t * 8.2, R = s * (1 - t * .84); const X = Math.cos(q) * R, Y = Math.sin(q) * R; t ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.restore(); };
  for (const [w, k] of [['#f3e3bd', 15], ['#d2412a', 7]]) for (let i = 0; i < 4; i++) { const x = 64 + i * 128; pilin(x, 78, 44, i * Math.PI, w, k); pilin(x, 178, 44, i * Math.PI + 3.14, w, k); g.strokeStyle = w; g.lineWidth = k; g.beginPath(); g.moveTo(x + 44, 78); g.quadraticCurveTo(x + 64, 128, x + 44 + 40, 178); g.stroke(); }
  g.fillStyle = '#e8b23a'; for (let i = 0; i < 32; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 8, 14); g.lineTo(i * 16 + 16, 0); g.fill(); g.beginPath(); g.moveTo(i * 16, Hh); g.lineTo(i * 16 + 8, Hh - 14); g.lineTo(i * 16 + 16, Hh); g.fill(); }
});
// Songket: pucuk rebung dan bunga tabur.
export const songketKanvas = (dasar, emas) => kanvas(256, 256, (g, W) => {
  g.fillStyle = dasar; g.fillRect(0, 0, W, W); g.fillStyle = emas;
  for (let i = 0; i < 4; i++) { const x = i * 64; g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 32, 180); g.lineTo(x + 64, 256); g.fill(); g.fillStyle = dasar; g.beginPath(); g.moveTo(x + 16, 256); g.lineTo(x + 32, 214); g.lineTo(x + 48, 256); g.fill(); g.fillStyle = emas; }
  g.fillRect(0, 168, W, 5); g.fillRect(0, 158, W, 3);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + 32 + (j % 2) * 32, y = 24 + j * 50; for (let k = 0; k < 4; k++) { g.save(); g.translate(x, y); g.rotate(k * Math.PI / 2 + .785); g.beginPath(); g.ellipse(0, -9, 4.5, 9, 0, 0, 7); g.fill(); g.restore(); } }
});
const kisi = kanvas(256, 256, (g, W) => { // kerawang: ukiran tembus rumah Melayu
  g.clearRect(0, 0, W, W); g.strokeStyle = '#fff'; g.lineWidth = 13; g.strokeRect(6, 6, W - 12, W - 12); g.lineWidth = 10;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = 64 + i * 128, y = 64 + j * 128; g.beginPath(); g.arc(x, y, 40, 0, 7); g.stroke(); for (let k = 0; k < 4; k++) { g.save(); g.translate(x, y); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(16, -22, 0, -40); g.quadraticCurveTo(-16, -22, 0, 0); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.moveTo(28, -28); g.lineTo(62, -62); g.stroke(); g.restore(); } }
});

/* ---------- papan nama: satu atlas untuk semua tulisan ---------- */
const AT = 1024, AH = 2048, ROW = 64; let baris = 0;
const papanKanvas = kanvas(AT, AH, g => { g.fillStyle = '#4a2a17'; g.fillRect(0, 0, AT, AH); });
const papanTex = tekstur(papanKanvas, { ulang: false, srgb: true, aniso: 8 });
export function tulisPapan(teks, { dasar = '#4a2a17', huruf = '#ffe2a0', garis = '#d79a3c' } = {}) {
  const no = baris++, kol = (no >> 5) * AT / 2, y = (no & 31) * ROW, g = papanKanvas.getContext('2d'); const gambar = () => {
    g.fillStyle = dasar; g.fillRect(kol, y, AT / 2, ROW); g.strokeStyle = garis; g.lineWidth = 3; g.strokeRect(kol + 5, y + 5, AT / 2 - 10, ROW - 10);
    g.fillStyle = huruf; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 34; do { g.font = `${s}px "Lilita One", "Trebuchet MS", sans-serif`; s -= 2; } while (g.measureText(teks).width > AT / 2 - 40 && s > 12);
    g.fillText(teks, kol + AT / 4, y + ROW / 2 + 2); papanTex.needsUpdate = true;
  };
  gambar(); document.fonts?.load('34px "Lilita One"').then(gambar).catch(() => {});
  return [kol / AT, 1 - (y + ROW) / AH, kol / AT + .5, 1 - y / AH];
}

/* ---------- daftar bahan ---------- */
const T = c => tekstur(c, { aniso: 8 }), S = c => tekstur(c, { srgb: true, aniso: 8 });
const BINTIK = '{ float q = texture2D(uNoise, vW.xz*.35 + vW.y*.27).r; diffuseColor.rgb *= .88 + .24*q; }';
export const BAHAN = {
  polos: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { warna: BINTIK, rim: .5 }),
  dua: rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { warna: BINTIK, rim: .3 }),
  kayu: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(kayu) }), { warna: BINTIK, rim: .4 }),
  sirap: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(sirap) }), { warna: BINTIK, rim: .4 }),
  bata: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(bata) }), { warna: BINTIK, rim: .4 }),
  anyam: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(anyam), side: THREE.DoubleSide }), { rim: .3 }),
  ukir: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: S(ukir), side: THREE.DoubleSide }), { rim: .3 }),
  songket: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: S(songketKanvas('#a51d3a', '#ffd061')), side: THREE.DoubleSide }), { rim: .3 }),
  kisi: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(kisi), alphaTest: .5, side: THREE.DoubleSide }), { rim: .3 }),
  papan: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: papanTex }), { rim: .2, akhir: 'outgoingLight += diffuseColor.rgb*.22;' }),
  emas: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: 1.5, akhir: '{ vec3 hv = normalize((viewMatrix*vec4(uSurya,0.)).xyz + normalize(vViewPosition)); outgoingLight += vec3(1.,.78,.35)*pow(saturate(dot(normal,hv)),26.)*1.6 + diffuseColor.rgb*.16; }' }),
  lampu: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { akhir: 'outgoingLight = diffuseColor.rgb*1.75;' }),
  kain: rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { rim: .3, vBody: '{ float k = uv.y; transformed.z += sin(uT*2.6 + position.x*1.7 + position.y*1.3)*.14*k; transformed.x += sin(uT*1.9 + position.y*2.1)*.06*k; }' }),
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
const buatM = (o) => new THREE.Matrix4().compose(_v.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), _s.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));

/* ---------- tabrakan ---------- */
export const TEMBOK = [], LANTAI = [], BULATAN = [];
const kunci = (x, z) => (Math.floor(x / 8) + 64) * 256 + Math.floor(z / 8) + 64;
const kisiT = new Map(), kisiL = new Map(), kisiB = new Map();
function masuk(peta, it, x, z, r) { for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) { const k = (i + 64) * 256 + j + 64; let a = peta.get(k); if (!a) peta.set(k, a = []); a.push(it); } }
const kisiK = new Map();
/** Kotak yang hanya menghalangi kamera, misalnya atap. */
export function penutup(x, z, w, d, ry, y0, y1) { const t = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), y0, y1 }; masuk(kisiK, t, x, z, Math.hypot(w, d) / 2 + .5); }
export function tembok(x, z, w, d, ry, y0, y1) { const t = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), y0, y1 }; TEMBOK.push(t); masuk(kisiT, t, x, z, Math.hypot(w, d) / 2 + .5); return t; }
/** Lantai berputar; ya di sisi -z lokal, yb di sisi +z lokal (sama = datar). */
export function lantai(x, z, w, d, ry, ya, yb = ya) { const t = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), ya, yb }; LANTAI.push(t); masuk(kisiL, t, x, z, Math.hypot(w, d) / 2 + .3); return t; }
export function bulatan(x, z, r, y0, y1) { const t = { x, z, r, y0, y1 }; BULATAN.push(t); masuk(kisiB, t, x, z, r + .5); return t; }
const lokal = (t, x, z) => { const dx = x - t.x, dz = z - t.z; return [dx * t.c - dz * t.s, dx * t.s + dz * t.c]; };
/** Permukaan pijakan tertinggi yang tidak melebihi y + naik. */
export function pijakan(x, z, y, naik = .62) {
  let h = tinggi(x, z), t0 = null;
  for (const t of kisiL.get(kunci(x, z)) || []) { const [a, b] = lokal(t, x, z); if (Math.abs(a) <= t.w && Math.abs(b) <= t.d) { const q = t.ya + (t.yb - t.ya) * (b / t.d * .5 + .5); if (q <= y + naik && q > h) { h = q; t0 = t; } } }
  return { h, lantai: t0 };
}
export function dorong(p, r, y0, y1) { // geser posisi keluar dari tembok
  let kena = false;
  for (const t of kisiB.get(kunci(p.x, p.z)) || []) { if (y1 < t.y0 || y0 > t.y1) continue; const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz), m = t.r + r; if (d < m) { const k = d > .001 ? m / d : 0; p.x = t.x + (k ? dx * k : m); p.z = t.z + dz * k; kena = true; } }
  for (const t of kisiT.get(kunci(p.x, p.z)) || []) {
    if (y1 < t.y0 || y0 > t.y1) continue; const [a, b] = lokal(t, p.x, p.z); const ca = jepit(a, -t.w, t.w), cb = jepit(b, -t.d, t.d); let dx = a - ca, dz = b - cb, d = Math.hypot(dx, dz), na, nb;
    if (d >= r) continue; if (d > 1e-4) { na = ca + dx / d * r; nb = cb + dz / d * r; } else { const ex = t.w - Math.abs(a), ez = t.d - Math.abs(b); if (ex < ez) { na = Math.sign(a || 1) * (t.w + r); nb = b; } else { nb = Math.sign(b || 1) * (t.d + r); na = a; } }
    p.x = t.x + na * t.c + nb * t.s; p.z = t.z - na * t.s + nb * t.c; kena = true;
  }
  return kena;
}
export function terhalang(x, y, z) { // dipakai kamera
  if (y < tinggi(x, z) + .25) return true;
  for (const t of kisiB.get(kunci(x, z)) || []) if (y > t.y0 && y < t.y1 && Math.hypot(x - t.x, z - t.z) < t.r + .15) return true;
  for (const t of kisiT.get(kunci(x, z)) || []) { if (y < t.y0 || y > t.y1) continue; const [a, b] = lokal(t, x, z); if (Math.abs(a) < t.w + .15 && Math.abs(b) < t.d + .15) return true; }
  for (const t of kisiK.get(kunci(x, z)) || []) { if (y < t.y0 || y > t.y1) continue; const [a, b] = lokal(t, x, z); if (Math.abs(a) < t.w && Math.abs(b) < t.d) return true; }
  return false;
}

/* ---------- pabrik ---------- */
export class Pabrik {
  constructor(x = 0, y = 0, z = 0, ry = 0) { this.M = [new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, 1, 1))]; this.isi = {}; this.r = acak((x * 31 + z * 17 + 999) | 0); this.sudut = [ry]; }
  get m() { return this.M[this.M.length - 1]; }
  di(x, y, z, ry, fn, s = 1) { this.M.push(this.m.clone().multiply(buatM({ x, y, z, ry, s }))); this.sudut.push(this.sudut[this.sudut.length - 1] + ry); fn(this); this.M.pop(); this.sudut.pop(); return this; }
  dunia(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.m); }
  get arah() { return this.sudut[this.sudut.length - 1]; }
  tambah(g, warna, o = {}) {
    if (!g.index) { const n = g.attributes.position.count, a = new Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(a); }
    const n = g.attributes.position.count, c = new Float32Array(n * 3), P = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, dy = Math.max(g.boundingBox.max.y - y0, .001);
    _c.set(warna); const j = 1 + (this.r() - .5) * .09, r = _c.r * j, gg = _c.g * j, b = _c.b * j, c2 = o.warna2 ? new THREE.Color(o.warna2) : null, ao = o.ao ?? .2;
    for (let i = 0; i < n; i++) { const t = (P.getY(i) - y0) / dy, k = 1 - ao * (1 - t); c[i * 3] = (c2 ? r + (c2.r - r) * t : r) * k; c[i * 3 + 1] = (c2 ? gg + (c2.g - gg) * t : gg) * k; c[i * 3 + 2] = (c2 ? b + (c2.b - b) * t : b) * (k * .97 + .03); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (const a in g.attributes) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a);
    g.applyMatrix4(_m.copy(this.m).multiply(buatM(o))); (this.isi[o.mat || 'polos'] ||= []).push(g); return g;
  }
  /** Kotak dengan alas di y. padat: menghalangi; pijak: bisa diinjak. */
  kotak(w, h, d, warna, o = {}) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, k = o.uv || 2, sk = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    if (o.mat && o.mat !== 'papan') for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const q = f * 4 + i; let a = uv.getX(q) * sk[f][0] / k, b = uv.getY(q) * sk[f][1] / k; if (o.tegak) [a, b] = [b, a]; uv.setXY(q, a, b); }
    if (o.lancip) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * o.lancip); p.setZ(i, p.getZ(i) * o.lancip); } g.computeVertexNormals(); }
    g.translate(0, h / 2, 0);
    if (o.padat) this.padat(w, h, d, o); if (o.pijak) this.pijak(w, d, h, o);
    return this.tambah(g, warna, o);
  }
  padat(w, h, d, o = {}) { const p = this.dunia(o.x || 0, o.y || 0, o.z || 0); tembok(p.x, p.z, w, d, this.arah + (o.ry || 0), p.y - .1, p.y + h - .12); }
  pijak(w, d, h, o = {}) { const p = this.dunia(o.x || 0, (o.y || 0) + h, o.z || 0); lantai(p.x, p.z, w, d, this.arah + (o.ry || 0), p.y); }
  /** Bidang miring untuk berjalan: dari y0 di z-lokal negatif ke y1 di z positif. */
  tanjakan(x, z, w, d, ry, y0, y1) { const p = this.dunia(x, 0, z); lantai(p.x, p.z, w, d, this.arah + ry, p.y + y0, p.y + y1); }
  silinder(r1, r2, h, warna, o = {}) { const g = new THREE.CylinderGeometry(r1, r2, h, o.seg || 12, o.segh || 1, !!o.buka); if (o.mat) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(r2 * 3)), uv.getY(i) * h / 2); } g.translate(0, h / 2, 0); if (o.padat) { const p = this.dunia(o.x || 0, o.y || 0, o.z || 0); bulatan(p.x, p.z, Math.max(r1, r2), p.y - .2, p.y + h); } return this.tambah(g, warna, o); }
  bola(r, warna, o = {}) { return this.tambah(new THREE.SphereGeometry(r, o.seg || 14, o.segh || 10, 0, 6.2832, 0, o.tutup || Math.PI), warna, { ao: .25, ...o }); }
  torus(r, t, warna, o = {}) { return this.tambah(new THREE.TorusGeometry(r, t, o.seg2 || 6, o.seg || 20, o.busur || 6.2832), warna, { ao: 0, ...o }); }
  bubut(pts, warna, o = {}) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 18); if (o.mat) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (o.uvx || 4), uv.getY(i) * (o.uvy || 1)); } return this.tambah(g, warna, o); }
  pipa(pts, r, warna, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const g = new THREE.TubeGeometry(c, o.segp || pts.length * 5, r, o.seg || 6, false); if (o.lancip) { const P = g.attributes.position, s = (o.seg || 6) + 1, L = P.count / s; for (let i = 0; i < L; i++) { const t = i / (L - 1), q = c.getPointAt(Math.min(t, 1)), k = 1 - (1 - o.lancip) * t; for (let j = 0; j < s; j++) { const n = i * s + j; P.setXYZ(n, q.x + (P.getX(n) - q.x) * k, q.y + (P.getY(n) - q.y) * k, q.z + (P.getZ(n) - q.z) * k); } } } return this.tambah(g, warna, { ao: 0, ...o }); }
  bentuk(titik, tebal, warna, o = {}) { const s = new THREE.Shape(); titik.forEach((p, i) => i ? (p.length > 2 ? s.quadraticCurveTo(p[2], p[3], p[0], p[1]) : s.lineTo(p[0], p[1])) : s.moveTo(p[0], p[1])); const g = new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -tebal / 2); return this.tambah(g, warna, { ao: .1, ...o }); }
  bidang(w, h, warna, o = {}) { const g = new THREE.PlaneGeometry(w, h, o.nx || 1, o.ny || 1); if (o.uvs) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * o.uvs[0], uv.getY(i) * o.uvs[1]); } if (o.gantung) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); } return this.tambah(g, warna, { ao: .1, ...o }); }
  papan(teks, w, h, o = {}) { const g = new THREE.PlaneGeometry(w, h), a = tulisPapan(teks, o.gaya), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? a[2] : a[0], uv.getY(i) ? a[3] : a[1]); return this.tambah(g, '#ffffff', { ao: 0, ...o, mat: 'papan' }); }
  /** Atap dari dua atau empat bidang. w sejajar bubungan (x), d lebar (z), rab: panjang bubungan. */
  atap(w, d, h, warna, o = {}) { { const c = this.dunia(o.x || 0, o.y || 0, o.z || 0); penutup(c.x, c.z, w * .96, d * .92, this.arah + (o.ry || 0), c.y - .25, c.y + h * .7); }
    const rab = o.rab ?? w, tb = o.tebal ?? .16, a = w / 2, b = d / 2, r = rab / 2, naik = o.naik || 0, seg = 8, pos = [], uv = [], idx = [], L = Math.hypot(b, h);
    const lay = (sisi, tt) => { const k = pos.length / 3; for (let i = 0; i <= seg; i++) for (let j = 0; j <= 3; j++) { const u = i / seg * 2 - 1, v = j / 3, cek = o.cekung ? Math.sin(v * Math.PI) * -o.cekung : 0; const x = campurA(u * a, u * r, v), y = v * h + cek + naik * Math.abs(u) ** 3 * (1 - v * .15) + (o.pelana ? o.pelana * u * u * v : 0); pos.push(x, y - tt, sisi * b * (1 - v)); uv.push(x / 2, v * L / 2); } for (let i = 0; i < seg; i++) for (let j = 0; j < 3; j++) { const p = k + i * 4 + j, q = p + 4; const f = (sisi > 0) === (tt === 0); f ? idx.push(p, q, p + 1, q, q + 1, p + 1) : idx.push(p, p + 1, q, q, p + 1, q + 1); } return k; };
    for (const s of [1, -1]) { const k0 = lay(s, 0), k1 = lay(s, tb); for (let i = 0; i < seg; i++) { const p = k0 + i * 4, q = k1 + i * 4; s > 0 ? idx.push(p, q, p + 4, p + 4, q, q + 4) : idx.push(p, p + 4, q, p + 4, q + 4, q); } }
    if (rab < w - .01) for (const s of [1, -1]) { const k = pos.length / 3; for (let j = 0; j <= 3; j++) { const v = j / 3, cek = o.cekung ? Math.sin(v * Math.PI) * -o.cekung : 0; for (const zz of [1, -1]) { pos.push(s * campurA(a, r, v), v * h + cek + naik * (1 - v * .15) + (o.pelana ? o.pelana * v : 0), zz * b * (1 - v)); uv.push(zz * b * (1 - v) / 2, v * L / 2); } } for (let j = 0; j < 3; j++) { const p = k + j * 2; s > 0 ? idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2) : idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); } }
    else for (const s of [1, -1]) { const k = pos.length / 3; pos.push(s * (a - (o.gebel ?? .3)), 0, b * .94, s * (a - (o.gebel ?? .3)), 0, -b * .94, s * (r - (o.gebel ?? .3)), h * .94 + (o.pelana || 0), 0); uv.push(0, 0, d / 2, 0, d / 4, h / 2); s > 0 ? idx.push(k, k + 1, k + 2) : idx.push(k, k + 2, k + 1); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
    return this.tambah(g, warna, { mat: 'sirap', ao: .25, ...o });
  }
  tiang(x, z, h, r, warna, o = {}) { this.kotak(r * 2, h, r * 2, warna, { x, z, y: o.y || 0, mat: o.mat, ao: .35 }); const p = this.dunia(x, o.y || 0, z); if (o.padat !== false) bulatan(p.x, p.z, r * 1.2, p.y - .2, p.y + h); if (o.kepala) { this.kotak(r * 3.2, .16, r * 3.2, o.kepala, { x, z, y: (o.y || 0) + h - .16 }); this.kotak(r * 3, .22, r * 3, o.kepala, { x, z, y: o.y || 0 }); } }
  /** Tangga lurus naik ke arah -z lokal; kaki tangga ada di z. */
  tangga(x, z, w, y0, y1, ry, warna, o = {}) {
    const n = Math.max(2, Math.round((y1 - y0) / .24)), d = o.d || .34, L = n * d;
    this.di(x, 0, z, ry, q => { for (let i = 0; i < n; i++) q.kotak(w, (y1 - y0) / n + (o.isi ? i * (y1 - y0) / n : 0), d + .03, warna, { y: y0 + (o.isi ? 0 : i * (y1 - y0) / n), z: -d * (i + .5), mat: o.mat || 'kayu' }); q.tanjakan(0, -L / 2 + .05, w, L + .5, 0, y1 + .04, y0 - .04); if (o.pagar) for (const s of [1, -1]) q.pipa([[s * w / 2, y0 + .9, 0], [s * w / 2, y1 + .9, -L]], .06, o.pagar, { segp: 1 }); }); return L;
  }
  lentera(x, y, z, warna = '#ffb347', s = 1) { this.bola(.17 * s, warna, { x, y, z, sy: 1.15, mat: 'lampu', seg: 8, segh: 6, ao: 0 }); this.silinder(.07 * s, .1 * s, .06 * s, '#7a3b1c', { x, y: y + .17 * s, z, seg: 6 }); LAMPU.push([this.dunia(x, y, z), warna, s]); }
  jadi(scene, o = {}) {
    const G = new THREE.Group(); for (const k in this.isi) { const g = mergeGeometries(this.isi[k]); this.isi[k].forEach(q => q.dispose()); if (!g) { console.warn('gagal gabung', k); continue; } const me = new THREE.Mesh(g, BAHAN[k]); me.castShadow = k !== 'lampu' && o.bayang !== false; me.receiveShadow = true; me.name = k; G.add(me); } this.isi = {}; scene.add(G); return G;
  }
}
const campurA = (a, b, t) => a + (b - a) * t;
export const LAMPU = []; // titik pendar lentera

/** Sprite pendar tambahan untuk semua lentera: satu panggilan gambar. */
export function buatPendar(scene, daftar) {
  const n = daftar.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n); const k = new THREE.Color();
  daftar.forEach(([v, w, z], i) => { p.set([v.x, v.y, v.z], i * 3); k.set(w); c.set([k.r, k.g, k.b], i * 3); s[i] = z; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uP: { value: 500 }, uK: { value: .55 } }, vertexColors: true,
    vertexShader: 'attribute float aS; varying vec3 vC; varying float vA; uniform float uT,uP; void main(){ vC=color; vec4 q=modelViewMatrix*vec4(position,1.); vA = (.85+.15*sin(uT*3.+position.x*7.))*smoothstep(130.,60.,-q.z); gl_PointSize = min(aS*2.6*uP/-q.z, 260.); gl_Position=projectionMatrix*q; gl_Position.z -= .0006*gl_Position.w; }',
    fragmentShader: 'varying vec3 vC; varying float vA; uniform float uK; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-d,0.),2.6); gl_FragColor=vec4(vC*a*vA*uK,1.); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; scene.add(o); return o;
}
