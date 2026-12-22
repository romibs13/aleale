// Sembilan zona museum: bangunan, alat peraga, dan papan kisah.
// Semua koordinat di sini lokal terhadap pusat zona (lihat zona.js).
import * as THREE from 'three';
import { Pabrik, bulatan, lantai, BAHAN } from './pabrik.js';
import { ZONA } from './zona.js';
import { KOLEKSI } from './koleksi.js';
import { tinggi, U, rias } from './dunia.js';

export const PAMERAN = [];   // {id, pos, ry, foto:{...}}
export const ORANG = [];     // warga: {x,y,z,ry,rupa,gerak}
export const PORTAL = [];    // titik mini game: jenis, pos, ry
export const HEWAN = [];     // {jenis,x,y,z,ry}
export const KERANG = [];    // titik kerang ale-ale tambahan di bangunan
const hadap = (x, z) => Math.atan2(-x, -z);
const TAU = Math.PI * 2;

/* ---------- papan kisah ---------- */
function pamer(p, id, x, z, ry = hadap(x, z), y = 0) {
  const k = KOLEKSI[id], w = ZONA[k.zona].warna;
  p.di(x, y, z, ry, q => {
    q.kotak(3.3, .28, 1.0, '#b7a88e', { mat: 'bata', padat: true, uv: 1.6 }); q.kotak(2.95, .14, .72, '#d8c7a6', { y: .28 });
    for (const s of [-1, 1]) { q.kotak(.2, 2.95, .22, '#6b3d1f', { x: s * 1.42, y: .3, mat: 'kayu', tegak: 1 }); q.kotak(.28, .14, .3, '#e0a63a', { x: s * 1.42, y: 2.6, mat: 'emas' }); q.bola(.13, '#ffcf5e', { x: s * 1.42, y: 3.36, mat: 'emas', seg: 8, segh: 6 }); }
    q.padat(3.1, 3.3, .3); q.kotak(2.78, 1.92, .1, '#7d4a26', { y: .92, mat: 'kayu' }); q.kotak(2.62, 1.76, .06, '#e8bf62', { y: 1.0, z: .05, mat: 'emas' });
    q.papan(k.nama, 2.5, .31, { y: .72, z: .13, gaya: { dasar: '#3b2114', huruf: '#ffe7b0', garis: '#d79a3c' } });
    q.atap(3.7, 1.3, .62, '#8e4a2a', { y: 3.0, naik: .22, pelana: .12, gebel: .12, tebal: .1 });
    q.bentuk([[-.5, 0], [0, .62, -.42, .5], [.5, 0, .42, .5]], .08, w, { y: 3.48, mat: 'emas' });
    q.padat(3.2, 3.2, .6); q.lentera(-1.75, 2.45, .3, '#ffb74a', .8); q.lentera(1.75, 2.45, .3, '#ffb74a', .8);
    const pos = q.dunia(0, 0, 0), a = q.arah;
    PAMERAN.push({ id, pos, ry: a, foto: { p: q.dunia(0, 1.9, .125), ry: a }, titik: q.dunia(0, 0, 2.3), pemandu: q.dunia(2.35, 0, 1.0) });
  });
}
const orang = (p, x, z, ry, rupa, gerak = 'diam', y = 0) => { const v = p.dunia(x, y, z); ORANG.push({ x: v.x, y: v.y, z: v.z, ry: p.arah + ry, rupa, gerak }); };
const portal = (p, jenis, x, z, ry, y = 0) => { const v = p.dunia(x, y, z); p.di(x, y, z, ry, q => { q.silinder(1.25, 1.35, .14, '#caa56a', { mat: 'bata', seg: 20 }); q.torus(1.18, .07, '#ffcf5e', { y: .15, rx: Math.PI / 2, mat: 'emas', seg: 26 }); }); PORTAL.push({ jenis, pos: v, ry: p.arah + ry }); };
const pot = (p, x, z, w = '#b5562f') => p.bubut([[0, 0], [.28, 0], [.42, .3], [.34, .55], [.4, .62], [.3, .62], [.28, .5], [0, .5]], w, { x, z, seg: 12 });
const pagar = (p, x0, z0, x1, z1, w1, w2) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.1)), ry = Math.atan2(-(z1 - z0), x1 - x0); p.di((x0 + x1) / 2, 0, (z0 + z1) / 2, ry, q => { q.kotak(L, .1, .08, w2, { y: .78 }); q.kotak(L, .1, .08, w2, { y: .3 }); for (let i = 0; i <= n; i++) q.kotak(.15, 1.05, .15, w1, { x: -L / 2 + i * L / n }); q.padat(L, 1, .2); }); };
function gongBesar(p, x, z, ry, y = 0) { p.di(x, y, z, ry, q => { for (const s of [-1, 1]) { q.kotak(.16, 1.9, .16, '#6d3a1c', { x: s * .85, mat: 'kayu', tegak: 1 }); q.kotak(.2, .12, .8, '#6d3a1c', { x: s * .85 }); } q.kotak(2.1, .2, .2, '#8c2a1c', { y: 1.8 }); q.silinder(.62, .62, .14, '#cf9330', { y: 1.02, z: .07, rx: Math.PI / 2, mat: 'emas', seg: 22 }); q.bola(.17, '#ffd36a', { y: 1.02, z: .1, mat: 'emas' }); }); }
const tikar = (p, x, z, w, d, warna = '#d9b36a', y = .02, ry = 0) => p.kotak(w, .05, d, warna, { x, z, y, ry, mat: 'anyam', uv: 1.2 });
const payung = (p, x, z, h, r, w, y = 0, gantung = false) => { if (!gantung) p.silinder(.05, .06, h, '#e9c15a', { x, z, y, mat: 'emas', seg: 7 }); for (let i = 0; i < 1; i++) p.bubut([[.02, .42], [r * .3, .36], [r * .65, .2], [r, -.04], [r * .97, -.12], [r * .62, .14], [.02, .34]], w, { x, z, y: y + h - .3, mat: 'dua', seg: 12, ao: .3 }); };

/* ---------- gerbang selatan ---------- */
function gerbang(p) {
  for (const s of [-1, 1]) { p.kotak(1.5, .5, 1.5, '#a99c86', { x: s * 4, mat: 'bata' }); p.kotak(1.05, 5.4, 1.05, '#f0b92e', { x: s * 4, y: .5, ao: .1 }); p.padat(1.5, 6, 1.5, { x: s * 4 }); p.kotak(1.3, .26, 1.3, '#1f7a4d', { x: s * 4, y: 5.4 }); p.kotak(1.3, .26, 1.3, '#1f7a4d', { x: s * 4, y: 1.2 }); p.kotak(.72, 2.6, .06, '#ffffff', { x: s * 4, y: 2, z: .54, mat: 'ukir', uv: 1.5 });
    p.lentera(s * 4, 6.3, .0, '#ffb847', 1.5); pagar(p, s * 5, 0, s * 11, 1.2, '#1f7a4d', '#f0b92e'); }
  p.kotak(9.8, .55, .7, '#1f7a4d', { y: 5.6 }); p.kotak(8.8, 1.1, .4, '#f0b92e', { y: 6.15 }); p.papan('MUSEUM KETAPANG', 7.6, .95, { y: 6.7, z: .23, gaya: { dasar: '#0f5a3b', huruf: '#ffe07a', garis: '#ffd05a' } }); p.papan('MUSEUM KETAPANG', 7.6, .95, { y: 6.7, z: -.23, ry: Math.PI });
  p.atap(11.4, 3, 1.7, '#a3502a', { y: 7.2, naik: .8, pelana: .35, gebel: .3 }); p.bentuk([[-1.1, 0], [-.6, .9, -1.1, .7], [0, 1.9, -.5, 1.2], [.6, .9, .5, 1.2], [1.1, 0, 1.1, .7]], .16, '#ffd25a', { y: 8.5, mat: 'emas' });
  for (const s of [-1, 1]) p.pipa([[s * 5.5, 8.1, 0], [s * 6.3, 8.9, 0], [s * 6.1, 9.7, 0], [s * 5.6, 9.5, 0]], .12, '#ffd25a', { mat: 'emas', lancip: .4 });
}
/* ---------- kerang raksasa ---------- */
export function kerang(p, s, w1, w2, buka = .95) {
  const belah = (rx, naik) => { const pos = [], idx = [], n = 26, m = 7, uv = []; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2.75, rib = 1 + Math.abs(Math.sin(i * Math.PI / 2)) * .035; for (let j = 0; j <= m; j++) { const t = j / m, R = Math.sin(t * Math.PI / 2) ** .8 * (1 - Math.abs(a) * .13); const X = Math.sin(a) * R * 1.25 * rib, Z = -.55 + (Math.cos(a) * .82 + .3) * R * rib; const Y = Math.cos(t * Math.PI / 2) ** .62 * .62 + (i % 2 ? .025 : 0) * t; pos.push(X, Y * naik, Z); uv.push(0, 0); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; naik > 0 ? idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1) : idx.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.translate(0, 0, .55); g.rotateX(rx); g.translate(0, 0, -.55); g.scale(s, s, s); return g; };
  p.tambah(belah(-buka, 1), w1, { mat: 'dua', warna2: w2, ao: 0 }); p.tambah(belah(.06, -1), w1, { mat: 'dua', warna2: w2, ao: 0 });
}

/** Ale-ale terbuka: dua cangkang tegak, bagian dalam putih menghadap +z, punggung cokelat bergurat. */
function aleTerbuka(p, s) {
  const luar = [[0, -.42]], dalam = []; for (let i = 1; i <= 11; i++) { const t = i / 11; luar.push([t, -.42 * Math.sqrt(1 - t * t * .97) - (i % 2 ? .035 : 0)]); }
  for (let i = 0; i <= 8; i++) { const t = i / 8 * .985; dalam.push([t, -.33 * Math.sqrt(1 - t * t * .97) + .015]); }
  for (const k of [-1, 1]) for (const [pts, w1, w2] of [[luar, '#7a4a1c', '#cf9138'], [dalam, '#d9ae6c', '#fffaf0']]) {
    const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 20); g.scale(.6 * s, .8 * s, .95 * s); g.rotateX(Math.PI / 2); g.translate(0, .88 * s, 0);
    // meruncing ke engsel seperti kelopak, tepi luar bergelombang halus
    { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const t = Math.min(Math.max(P.getY(i) / (1.83 * s), 0), 1), q = .3 + .78 * Math.sin(Math.min(t * 1.25, 1) * Math.PI / 2) ** .9; P.setX(i, P.getX(i) * q); P.setZ(i, P.getZ(i) * q - .3 * s * t * t); } g.computeVertexNormals(); }
    g.rotateY(-k * .5); g.rotateZ(-k * .62); g.translate(k * .05 * s, 0, 0);
    p.tambah(g, w1, { mat: 'dua', warna2: w2, ao: 0 });
  }
  p.bola(.13 * s, '#b98a45', { y: .02 * s, z: -.06 * s, sx: 1.7, sy: .7, seg: 8, segh: 6 });
}

/** Tugu Ale-Ale di Bundaran Ale-Ale, mengikuti foto/tugu.webp: menara hijau-kuning berjam, atap pelana silang, empat kerang di sudut. */
function tuguAleAle(p) {
  const H = '#8ccf2e', HT = '#5fa322', K = '#e6c02a', KT = '#c99a18', C = '#2c2b30', c = p.dunia(0, 0, 0);
  // tapak bundar: tepi jalan hitam-putih, undakan gelap, tiang rantai, dan tanaman perdu
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; p.kotak(.96, .36, .42, i % 2 ? '#f4f1e8' : '#26262a', { x: Math.cos(a) * 4.42, z: Math.sin(a) * 4.42, ry: -a + Math.PI / 2, ao: .1 }); }
  p.silinder(4.25, 4.25, .3, '#4a7a35', { seg: 32 }); p.silinder(3.5, 3.62, .55, '#2a282b', { seg: 32 }); p.silinder(2.85, 2.95, .85, '#38353a', { seg: 32 });
  const nT = 14, tg = i => { const a = (i + .5) / nT * TAU; return [Math.cos(a) * 3.95, Math.sin(a) * 3.95]; };
  for (let i = 0; i < nT; i++) { const [x, z] = tg(i), [x2, z2] = tg(i + 1); p.silinder(.085, .1, 1.05, '#d59a45', { x, z, y: .25, seg: 8 }); p.silinder(.1, .1, .1, '#b5402a', { x, z, y: 1.22, seg: 8 }); p.pipa([[x, 1.1, z], [(x + x2) / 2, .72, (z + z2) / 2], [x2, 1.1, z2]], .03, '#6b4a34', { segp: 6, seg: 4 }); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, k = i * 7 % 5, r = .36 + k * .05, R = 3.02 + (i % 3 - 1) * .22; p.tambah(new THREE.IcosahedronGeometry(r, 1), ['#2f7a2c', '#3f8f33', '#4a9c38'][i % 3], { x: Math.cos(a) * R, z: Math.sin(a) * R, y: .95 + (i * 5 % 4) * .1, ry: i, rx: i * .7, ao: .45 }); }
  bulatan(c.x, c.z, 4.55, c.y - 1, c.y + 1); p.pijak(6.4, 6.4, .85); p.padat(4.1, 3.1, 4.1); p.padat(2.9, 6.9, 2.9);
  // pelataran berpagar silang
  p.kotak(3.5, 1.2, 3.5, H, { y: .5, ao: .35 }); for (const s of [-1, 1]) for (const x of [-1.25, 0, 1.25]) { p.kotak(.3, 1.25, .16, HT, { x, y: .5, z: s * 1.78 }); p.kotak(.16, 1.25, .3, HT, { z: x, y: .5, x: s * 1.78 }); }
  p.kotak(4.05, .18, 4.05, K, { y: 1.7 });
  for (let k = 0; k < 4; k++) p.di(0, 1.88, 0, k * Math.PI / 2, q => {
    for (const x of [-1.78, -.62, .62]) { q.kotak(.3, 1.0, .3, H, { x, z: 1.78 }); q.kotak(.4, .1, .4, K, { x, z: 1.78, y: 1.0 }); q.kotak(.3, .28, .3, H, { x, z: 1.78, y: 1.1, lancip: .05 }); }
    for (const x of [-1.2, 0, 1.2]) { for (const s of [-1, 1]) q.kotak(.07, 1.02, .07, K, { x: x + s * .37, z: 1.78, y: .08, rz: s * .82 }); q.kotak(.9, .09, .14, K, { x, z: 1.78, y: .82 }); q.kotak(.9, .09, .14, HT, { x, z: 1.78, y: .02 }); }
    q.di(1.78, 1.14, 1.78, Math.PI / 4, g => aleTerbuka(g, 1.12));
  });
  // badan menara: pilaster hijau, dinding kuning berpintu lengkung, lalu ruang jam
  for (const x of [-1, 1]) for (const z of [-1, 1]) { p.kotak(.52, 5.1, .52, H, { x: x * .92, z: z * .92, y: 1.85, ao: .3 }); p.kotak(.24, 2.1, .24, K, { x: x * 1.42, z: z * 1.42, y: 5.1 }); }
  const dinding = () => { const s = new THREE.Shape(); s.moveTo(-.68, 0); s.lineTo(.68, 0); s.lineTo(.68, 3.1); s.lineTo(-.68, 3.1); s.closePath(); const h = new THREE.Path(); h.moveTo(-.38, .55); h.lineTo(-.38, 2.0); h.quadraticCurveTo(-.34, 2.42, 0, 2.62); h.quadraticCurveTo(.34, 2.42, .38, 2.0); h.lineTo(.38, .55); h.closePath(); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: false, curveSegments: 6 }); };
  p.kotak(2.0, .1, 2.0, KT, { y: 1.86 }); p.kotak(3.0, .2, 3.0, K, { y: 4.95 }); p.kotak(2.5, .14, 2.5, H, { y: 4.82 });
  for (let k = 0; k < 4; k++) p.di(0, 0, 0, k * Math.PI / 2, q => {
    q.tambah(dinding(), K, { y: 1.88, z: .86, ao: .15 });
    for (const x of [-.95, .95]) { q.kotak(.2, .16, 1.0, K, { x, y: 4.78, z: 1.75 }); q.kotak(.2, .14, .5, KT, { x, y: 4.62, z: 1.5 }); }
    // jam
    q.kotak(1.36, 1.7, .1, '#3f7d6a', { y: 5.15, z: .98 }); q.silinder(.56, .56, .08, KT, { y: 5.98, z: 1.03, rx: Math.PI / 2, seg: 24 }); q.silinder(.48, .48, .06, '#fdfbf2', { y: 5.98, z: 1.08, rx: Math.PI / 2, seg: 24, ao: 0 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.kotak(.035, i % 3 ? .06 : .11, .02, C, { x: Math.sin(a) * .4, y: 5.98 + Math.cos(a) * .4 - (i % 3 ? .03 : .055), z: 1.145, ao: 0 }); }
    q.bentuk([[-.03, 0], [.03, 0], [.02, .26], [-.02, .26]], .02, C, { y: 5.98, z: 1.155, rz: 1.05, ao: 0 }); q.bentuk([[-.022, 0], [.022, 0], [.014, .37], [-.014, .37]], .02, C, { y: 5.98, z: 1.16, rz: -1.05, ao: 0 }); q.bola(.04, '#b5402a', { y: 5.98, z: 1.165, seg: 6, segh: 4 });
    for (const s of [-1, 1]) for (const m of [-1, 1]) q.kotak(.06, .95, .06, K, { x: s * 1.2, y: 5.35, z: 1.42, rz: m * .32 });
    q.kotak(2.9, .16, .2, K, { y: 6.95, z: 1.42 });
    // papan pelana hijau dengan tepi bawah melengkung, lis kuning mengikuti atap
    q.bentuk([[-2.25, .05], [-1.35, .05], [-1.05, .42], [0, 1.0, -.72, .95], [1.05, .42, .72, .95], [1.35, .05], [2.25, .05], [0, 2.85]], .1, H, { y: 6.85, z: 2.18 });
    for (let i = -4; i <= 4; i++) { const h0 = Math.abs(i) < 3 ? 1.02 - Math.abs(i) * .14 : .5, h1 = 2.72 - Math.abs(i) * .5; if (h1 > h0 + .1) q.kotak(.05, h1 - h0, .04, HT, { x: i * .4, y: 6.85 + h0, z: 2.25, ao: 0 }); }
    for (const s of [-1, 1]) q.bentuk([[0, 2.98], [s * 2.62, -.32], [s * 2.62, -.02], [0, 3.32]], .16, K, { y: 6.85, z: 2.66 });
    // untaian lampu hujan di bawah cucuran atap
    for (let i = 0; i < 9; i++) { const x = -2.0 + i * .5, L = .45 + (i * 5 % 4) * .2, y = 6.85 + Math.min(.1, 0) + (2.25 - Math.abs(x)) * .12; q.kotak(.018, L, .018, '#fff3cf', { x, y: y - L, z: 2.5, mat: 'lampu', ao: 0 }); q.bola(.05, '#ffe6a0', { x, y: y - L, z: 2.5, mat: 'lampu', seg: 6, segh: 4, ao: 0 }); }
  });
  for (const ry of [0, Math.PI / 2]) p.di(0, 6.85, 0, ry, q => q.atap(5.2, 5.0, 3.1, C, { gebel: 1.2, tebal: .14 }));
  p.lentera(0, 3.3, 0, '#ffcf6b', 1.3); for (const [x, z] of [[0, 2.35], [2.35, 0], [0, -2.35], [-2.35, 0]]) p.lentera(x, 1.45, z, '#ffc15a', .7);
}

const BANGUN = {
  aleale(p) {
    tuguAleAle(p);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, x = Math.cos(a) * 11.4, z = Math.sin(a) * 11.4; if (Math.abs(x) < 3.5 || (x > 6 && Math.abs(z) < 5.5)) continue; p.silinder(.09, .13, 3.1, '#1f7a4d', { x, z, seg: 8, padat: true }); p.kotak(.6, .1, .1, '#f0b92e', { x, z, y: 3 }); p.lentera(x, 3.35, z, '#ffc15a', 1.4); }
    pamer(p, 'l2', -9.6, 7.4); pamer(p, 'l4', -10.2, -6.8); pamer(p, 'l3', 8.6, -9.6); pamer(p, 'lobi_busana', 9.8, 9.6, hadap(9.8, 9.6));
    // panggung busana
    const b = [['melayuL', -3.6], ['melayuP', -2.4]], c = [['dayakL', 2.4], ['dayakP', 3.6]]; p.di(9.8, 0, 9.6, hadap(9.8, 9.6), q => { for (const [r, x] of [...b, ...c]) { q.silinder(.55, .6, .3, '#d8c7a6', { x, z: .2, seg: 14 }); orang(q, x, .2, 0, r, 'peraga', .3); } q.padat(8.6, 1, .8, { z: .2 }); });
    // perahu nelayan ale-ale
    p.di(13.5, 0, -11.5, .8, q => { perahu(q, 4.2, '#2c7fb0', '#f3d27a'); for (let i = 0; i < 9; i++) q.di((i % 3 - 1) * .5, .42, (i / 3 | 0) * .5 - .4, i * 1.7, k => kerang(k, .17, '#8a4f2a', '#f4d6a0', .5)); });
    orang(p, 6.5, 5.6, 2.4, 'warga1', 'ngobrol'); orang(p, 7.7, 4.9, -1.2, 'warga2', 'ngobrol');
  },
  pohon(p) {
    pamer(p, 'l1', 9.6, 11.2, .62);
    // kapak perak di tunggul
    p.di(12.6, 0, 8.0, .4, q => { q.silinder(.72, .9, .75, '#7a5a3e', { seg: 12, padat: true }); q.silinder(.66, .66, .03, '#d8b27a', { y: .75, seg: 12 }); q.pipa([[.1, .7, 0], [.55, 1.35, 0], [1.05, 1.95, 0]], .06, '#8a5a33', { segp: 4 }); q.bentuk([[0, 0], [.52, .3, .2, .24], [.52, -.34, .7, 0], [0, -.12, .2, -.2]], .07, '#e8f2f6', { x: -.02, y: .86, rz: -.9, mat: 'emas', ao: 0 }); });
    // dermaga Pawan
    const y = -p.dunia(0, 0, 0).y + 1.15; p.di(-23.5, y, -2, 0, q => { for (let i = 0; i < 11; i++) q.kotak(.86, .14, 2.8, i % 2 ? '#a06d3e' : '#8d5d34', { x: 3 - i * .9, mat: 'kayu', tegak: 1 }); q.pijak(10.4, 2.8, .14, { x: -1.4 }); for (const x of [2, -2, -6]) for (const s of [-1, 1]) q.silinder(.13, .15, 4, '#5d3a22', { x, z: s * 1.35, y: -3, seg: 7 }); q.lentera(-6, 1.35, 1.35, '#ffb847', 1.2); q.lentera(-6, 1.35, -1.35, '#ffb847', 1.2);
      q.di(-4.2, -1.12, 2.7, .1, k => perahu(k, 5, '#c8402f', '#f3d27a')); q.di(-3.4, -1.12, -2.9, -.08, k => perahu(k, 4.6, '#2f8f63', '#f3d27a')); portal(q, 'pawan', -5.2, 0, 0, .14); });
    pamer(p, 'u3', -19.2, 5.8, 1.35); orang(p, -18.6, -3.4, -1.4, 'warga3', 'duduk');
  },
  keraton(p) {
    p.di(9.5, 0, 0, -Math.PI / 2, q => { // istana menghadap barat
      const K = '#f6c21f', Hj = '#14693f', P = '#fff4d8', W = 21, D = 8.5;
      q.kotak(W + 1, 1.0, D + 5, '#c4b394', { z: 1.6, mat: 'bata', padat: false, pijak: true }); q.padat(W + 1, .5, D + 5, { z: 1.6 });
      q.di(0, 1.0, 0, 0, b => {
        b.kotak(W, 4.1, D, K, { z: -1, ao: .12 }); b.padat(W, 4.3, D, { z: -1 }); b.kotak(W + .15, .5, D + .15, Hj, { z: -1 }); b.kotak(W + .2, .28, D + .2, Hj, { z: -1, y: 3.75 });
        for (let i = 0; i < 9; i++) { const x = (i - 4) * 2.35; if (Math.abs(x) < 1.3) continue; b.kotak(1.2, 2.3, .12, Hj, { x, z: 3.27, y: .95 }); b.kotak(.95, 2.05, .1, '#e9f1cf', { x, z: 3.32, y: 1.07 }); for (let k = 0; k < 5; k++) b.kotak(.95, .1, .08, '#1c8652', { x, z: 3.37, y: 1.2 + k * .38 }); b.bentuk([[-.6, 0], [0, .5, -.5, .45], [.6, 0, .5, .45]], .1, P, { x, y: 3.25, z: 3.3 }); }
        b.kotak(2.1, 3, .14, Hj, { z: 3.28 }); b.kotak(1.6, 2.6, .12, '#7a2f1c', { z: 3.34, mat: 'kayu', tegak: 1 }); b.kotak(2.7, .5, .16, '#ffffff', { z: 3.36, y: 3.05, mat: 'songket', uv: 1.4 });
        for (let i = 0; i < 8; i++) b.tiang((i - 3.5) * 2.9, 6.0, 3.9, .17, P, { kepala: Hj }); b.kotak(W + .8, .3, .35, Hj, { z: 6.0, y: 3.8 });
        for (let i = 0; i < 7; i++) { const x = (i - 3) * 2.9; if (Math.abs(x) < 1.2) continue; b.kotak(2.5, .1, .12, Hj, { x, z: 6.0, y: .82 }); for (let k = 0; k < 6; k++) b.kotak(.1, .8, .1, P, { x: x - 1 + k * .4, z: 6.0 }); b.padat(2.7, 1, .2, { x, z: 6.0 }); }
        b.atap(W + 2.6, 4.6, 1.2, '#7c4a30', { y: 4.05, z: 5.0, rab: W + .4, tebal: .12 }); b.atap(W + 2, D + 2.2, 3.1, '#8a5234', { y: 4.55, z: -1, rab: W - 8, cekung: .18 });
        b.kotak(5.4, 1.1, 5, K, { y: 6.2, z: -1 }); b.kotak(5.6, .24, 5.2, Hj, { y: 7.2, z: -1 }); b.atap(7.2, 6.8, 2.5, '#8a5234', { y: 7.35, z: -1, rab: 2, naik: .25, cekung: .15 }); b.bola(.32, '#ffd25a', { y: 10.2, z: -1, mat: 'emas' }); b.silinder(.02, .1, 1.1, '#ffd25a', { y: 10.3, z: -1, mat: 'emas' });
        b.di(-W / 2 - .2, 0, -1.6, 0, t => { t.kotak(4.2, 8.6, 4.2, K, { ao: .1 }); t.padat(4.2, 8.6, 4.2); for (const yy of [4.1, 7.6]) t.kotak(4.5, .3, 4.5, Hj, { y: yy }); for (const s of [-1, 0, 1]) for (const [zx, ry] of [[1, 0], [0, -Math.PI / 2]]) t.di(0, 0, 0, ry, u => { u.kotak(.78, 1.5, .1, Hj, { x: s * 1.15, z: 2.12, y: 5.4 }); u.kotak(.55, 1.25, .1, '#dff0d8', { x: s * 1.15, z: 2.16, y: 5.52 }); }); t.atap(6.2, 6.2, 2.3, '#8a5234', { y: 8.6, rab: .4, naik: .2, cekung: .15 }); t.kotak(1.3, .85, .9, K, { y: 9.5, z: 1.3 }); t.bola(.2, '#ffd25a', { y: 11, mat: 'emas' }); });
      });
      q.tangga(0, 8.1 + 1.36, 4.2, 0, 1.0, 0, '#d8c7a6', { mat: 'bata', isi: 1 }); for (const s of [-1, 1]) { q.di(s * 2.6, 0, 8.9, 0, k => { k.kotak(.7, 1.25, 1.5, K); k.bola(.34, '#ffd25a', { y: 1.5, mat: 'emas' }); k.padat(.7, 1.6, 1.5); }); }
      pamer(q, 'm3', -5.8, 4.45, 0, 1.0); pamer(q, 'u10', 5.8, 4.45, 0, 1.0);
      for (const s of [-1, 1]) payung(q, s * 3.0, 6.9, 3.6, 1.0, '#ffd23f', 1.0);
    });
    // meriam kuning-hijau
    for (const s of [-1, 1]) p.di(-3.4, 0, s * 8.2 - 1, -Math.PI / 2 - s * .25, q => { q.kotak(1.1, .5, 2, '#f0b92e', { padat: true }); q.kotak(.8, .35, 1.4, '#14693f', { y: .5 }); q.silinder(.2, .3, 2.6, '#37464a', { y: 1.1, z: -1.1, rx: Math.PI / 2 + .12, seg: 12 }); q.torus(.24, .07, '#4b5c60', { y: .98, z: 1.45, seg: 12 }); });
    pamer(p, 'm1', -11.5, -8.6); pamer(p, 'm2', -14.6, 6.4); pamer(p, 'm4', -3.2, 14.6);
    // meja peta perpindahan ibu kota
    p.di(-17.2, 0, 2.6, hadap(-17.2, 2.6), q => { q.kotak(2, .8, 1.3, '#7a4a28', { mat: 'kayu', padat: true }); q.kotak(1.9, .06, 1.2, '#efe0b4', { y: .8 }); q.pipa([[-.8, .88, -.4], [-.3, .88, .1], [.2, .88, -.15], [.8, .88, .4]], .035, '#3a9dbb', { segp: 12, seg: 4 }); for (const [x, z] of [[-.75, -.35], [-.3, .12], [.2, -.12], [.75, .36]]) { q.silinder(.02, .02, .3, '#8a4a22', { x, z, y: .86, seg: 4 }); q.kotak(.2, .13, .02, '#e23d3d', { x: x + .1, z, y: 1.04 }); } });
    p.di(-9, 0, -12.5, hadap(-9, -12.5), q => { q.silinder(.5, .6, 1.1, '#d8c7a6', { padat: true, seg: 14 }); q.kotak(.8, .14, .8, '#a51d3a', { y: 1.1 }); q.bubut([[.27, 0], [.29, .12], [.25, .18], [.33, .42], [.1, .5], [.05, .72], [0, .74]], '#ffc93f', { y: 1.24, mat: 'emas', seg: 16 }); });
    for (const [x, z] of [[-6, -14], [-13, 0], [-8, 13], [2, -15]]) { p.silinder(.09, .13, 3.1, '#14693f', { x, z, seg: 8, padat: true }); p.lentera(x, 3.3, z, '#ffc15a', 1.3); }
    orang(p, 2.6, 4.4, -1.57, 'penjaga', 'jaga'); orang(p, 2.6, -4.4, -1.57, 'penjaga', 'jaga');
  },
  melayu(p) {
    const rumah = (x, z, ry, w, d, c1, c2, at) => p.di(x, 0, z, ry, q => {
      const T = 1.25; for (const a of [-1, 0, 1]) for (const b of [-1, 1]) q.kotak(.3, T, .3, '#8d8272', { x: a * w * .42, z: b * d * .38 }); q.kotak(w, .2, d + 2.4, '#9a6a3e', { y: T, z: 1.2, mat: 'kayu', pijak: true }); q.padat(w, T - .3, d + 2, { z: 1 });
      q.di(0, T + .2, 0, 0, b => { b.kotak(w - .4, 2.8, d - .4, c1, { mat: 'kayu' }); b.padat(w - .4, 3, d - .4); b.kotak(w - .3, .22, d - .3, c2, { y: 2.6 }); b.kotak(1.1, 2.2, .1, c2, { z: d / 2 - .18 }); b.kotak(.85, 2, .1, '#7a4a28', { z: d / 2 - .14, mat: 'kayu', tegak: 1 }); for (const s of [-1, 1]) { b.kotak(1.35, 1.25, .1, c2, { x: s * w * .29, z: d / 2 - .18, y: .85 }); b.bidang(1.15, 1.05, '#fff2cf', { x: s * w * .29, z: d / 2 - .11, y: 1.47, mat: 'kisi' }); }
        for (const s of [-1, -.35, .35, 1]) b.tiang(s * (w / 2 - .25), d / 2 + 2.0, 2.4, .09, '#fff2cf'); b.bidang(w - .5, .55, '#fff2cf', { z: d / 2 + 2.02, y: 2.2, mat: 'kisi', uvs: [w / .55 | 0, 1] }); for (const s of [-1, 1]) { b.bidang(w * .3, .7, '#fff2cf', { x: s * w * .31, z: d / 2 + 2.02, y: .42, mat: 'kisi', uvs: [4, 1] }); b.padat(w * .3, .8, .15, { x: s * w * .31, z: d / 2 + 2.02 }); }
        b.atap(w + 1.1, d + 1.4, 2.4, at, { y: 2.75, rab: w * .55, naik: .16, cekung: .12 }); b.atap(w + .7, 3, .8, at, { y: 2.4, z: d / 2 + 1.05, rab: w - .3, tebal: .1 }); for (const s of [-1, 1]) b.pipa([[s * w * .27, 5.1, 0], [s * w * .33, 5.7, 0], [s * w * .30, 6.2, 0]], .07, '#ffd25a', { mat: 'emas', lancip: .3 }); b.lentera(-.9, 1.95, d / 2 + 1.4); b.lentera(.9, 1.95, d / 2 + 1.4); });
      q.tangga(0, d / 2 + 2.4 + 2.0, 1.7, 0, T + .2, 0, '#a8763f'); pot(q, 1.6, d / 2 + 3.2); pot(q, -1.6, d / 2 + 3.2);
    });
    rumah(12.5, 1, -Math.PI / 2, 7.4, 5, '#5fb7a5', '#fff2cf', '#a14e2c'); rumah(9.5, -13.2, -.62, 6.8, 4.8, '#f2c14e', '#1f7a4d', '#8c4630'); rumah(8.6, 14.4, Math.PI + .5, 6.8, 4.8, '#6fa8dc', '#fff2cf', '#a14e2c');
    // panggung syair dan rebana
    p.di(-11.5, 0, -9.5, hadap(-11.5, -9.5), q => { q.kotak(6.5, .5, 4, '#a8763f', { mat: 'kayu', pijak: true }); tikar(q, 0, .2, 5, 2.6, '#d85a6a', .5); for (const s of [-1, 1]) for (const z of [-1.7, 1.7]) q.tiang(s * 3, z, 3.4, .11, '#f0b92e', { kepala: '#1f7a4d' }); q.atap(7.6, 5.2, 1.7, '#1f7a4d', { y: 3.4, rab: 3.4, naik: .3, cekung: .1 }); q.bidang(6, .8, '#ffffff', { y: 3.1, z: 1.76, mat: 'songket', uvs: [6, 1] }); q.bola(.2, '#ffd25a', { y: 5.2, mat: 'emas' });
      orang(q, -1.4, .3, 0, 'syair', 'syair', .55); for (const [x, z] of [[.4, .6], [1.5, .1], [2.2, -.8]]) orang(q, x, z, -.2, 'rebana', 'rebana', .55); });
    pamer(p, 'd2', -13.5, .2); pamer(p, 'u5', -5.6, -14.6); pamer(p, 'd13', -11.6, 9.8); pamer(p, 'd6', -2.2, 15.2); pamer(p, 'd4', 4.6, -9.4, -.6);
    // balai jawe dan tangga tebu
    p.di(-15.8, 0, 6.2, 1.1, q => { q.kotak(1.9, .7, 1.9, '#ffd23f', { y: 1.0, padat: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) q.silinder(.05, .05, 2.6, '#f0b92e', { x: a * .85, z: b * .85, seg: 6 }); q.atap(2.6, 2.6, .9, '#ffd23f', { y: 2.6, rab: .2, naik: .2, mat: 'dua' }); for (const s of [-1, 1]) q.pipa([[s * .35, 0, 1.9], [s * .35, 1.7, 1]], .055, '#b9c65a', { segp: 1 }); for (let i = 0; i < 5; i++) q.pipa([[-.38, .3 + i * .3, 1.75 - i * .16], [.38, .3 + i * .3, 1.75 - i * .16]], .04, '#d7dc7a', { segp: 1 }); for (let i = 0; i < 5; i++) q.silinder(.17, .2, .1, ['#fff', '#ff8aa5', '#8ad3a0', '#ffd36a', '#fff'][i], { x: -.8 + i * .4, z: 2.5, seg: 10 }); });
    // jemuran kain pelangi
    const W = ['#c2185b', '#7b2fbf', '#ff8f1f', '#1e9e8a', '#e53950', '#3f51b5']; p.di(-6.8, 0, 14.4, .35 + Math.PI, q => { for (const s of [-1, 1]) q.silinder(.06, .08, 2.7, '#7a4a28', { x: s * 2.6, seg: 7, padat: true }); q.pipa([[-2.6, 2.6, 0], [2.6, 2.6, 0]], .045, '#7a4a28', { segp: 1 }); for (let i = 0; i < 5; i++) q.bidang(.9, 1.8, W[i], { x: -2 + i, y: 1.7, mat: 'kain', ny: 6, gantung: 1, warna2: '#ffd9a0' }); });
    portal(p, 'batik', 2.6, 13.2, Math.PI);
    // anyaman
    p.di(1.2, 0, -12.6, .2, q => { tikar(q, 0, 0, 2.6, 1.8, '#d14f8a'); tikar(q, .3, .1, 1.6, 1.1, '#f0c35a', .06, .4); for (const [x, z, s, c] of [[-.8, -.5, 1, '#d9b36a'], [.7, -.6, .8, '#c98f45'], [0, .3, .65, '#e6c987']]) q.bubut([[0, 0], [.34 * s, 0], [.46 * s, .5 * s], [.42 * s, .5 * s], [.3 * s, .06], [0, .06]], c, { x, z, y: .08, mat: 'anyam', seg: 14, uvx: 6, uvy: 2 }); });
    orang(p, .4, -13.6, .3, 'warga2', 'duduk'); orang(p, 5.2, 5.6, -2.2, 'warga4', 'diam');
  },
  hutan(p) {
    // pos jagawana
    p.di(8.6, 0, 6.5, hadap(8.6, 6.5), q => { for (const a of [-1, 1]) for (const b of [-1, 1]) q.kotak(.24, 1.5, .24, '#5d3f28', { x: a * 2, z: b * 1.6 }); q.kotak(5, .2, 4.4, '#8d6238', { y: 1.4, mat: 'kayu', pijak: true }); q.padat(4.8, 1.1, 4.2); q.di(0, 1.6, -.5, 0, b => { b.kotak(4.2, 2.4, 2.8, '#7d5a38', { mat: 'kayu', padat: true }); b.kotak(1, 2, .1, '#4a2f1c', { z: 1.42 }); b.kotak(1, .9, .1, '#bfe3d8', { x: 1.35, z: 1.42, y: 1 }); b.atap(6, 5.4, 1.8, '#4f7a3a', { y: 2.4, z: .3 }); b.papan('POS JAGAWANA', 2.6, .4, { y: 2.5, z: 1.5, gaya: { dasar: '#24512f', huruf: '#f5f0c8', garis: '#c9b15a' } }); }); q.tangga(-1.4, 2.2 + 2.3, 1.4, 0, 1.6, 0, '#8d6238'); });
    // landasan Terbang Palung: layang anyaman di atas dua bambu dan cincin cahaya
    portal(p, 'terbang', 2.2, 10.4, 2.75); p.di(.4, 0, 13.6, 2.75, q => {
      for (const s of [-1, 1]) q.silinder(.07, .09, 3.1, '#c9a552', { x: s * 1.5, seg: 8, padat: true }); q.pipa([[-1.5, 3, 0], [1.5, 3, 0]], .05, '#8a5a26', { segp: 1 });
      const L = 3.4, y = x => 3.75 - x * x * .115; for (let i = 0; i < 10; i++) { const x = -L + (i + .5) * L / 5, m = Math.atan2(y(x + .1) - y(x - .1), .2); q.di(x, y(x), 0, 0, b => b.kotak(L / 5 + .03, .05, 1.25 - Math.abs(x) * .16, i === 0 || i === 9 ? '#2c1a10' : i === 1 || i === 8 ? '#b5301f' : '#e2b85a', { rx: .5, rz: m, mat: 'anyam', uv: 1.2 })); }
      q.pipa([-1, -.6, -.2, .2, .6, 1].map(t => [t * L, y(t * L) + .02, -.55 + Math.abs(t) * .22]).map(([a, b, c]) => [a, b + .30 - Math.abs(a) * .035, c]), .06, '#7a4a20', {}); for (const x of [-1.5, 1.5]) q.pipa([[x, 3, 0], [x, y(x), 0]], .035, '#7a4a20', { segp: 1 });
      q.torus(1.05, .07, '#ffcf5e', { y: 1.55, mat: 'emas', seg: 30 }); q.papan('TERBANG PALUNG', 2.7, .42, { y: 2.68, z: .09, gaya: { dasar: '#24512f', huruf: '#ffe39a', garis: '#ffcf5e' } });
    });
    pamer(p, 'u1', -9.6, 5.6); pamer(p, 'd5', -8.4, -8.6); pamer(p, 'd10', 9.4, -7.2);
    // tenggeran enggang
    p.di(-11.5, 0, -11.2, 0, q => { q.silinder(.32, .5, 4.2, '#5e4631', { padat: true, seg: 9 }); q.pipa([[0, 3.9, 0], [1.3, 4.5, .4], [2.6, 4.4, .6]], .15, '#6d5238', { lancip: .5 }); q.pipa([[0, 3.4, 0], [-1.1, 4.1, .6], [-1.7, 4.9, .7]], .13, '#6d5238', { lancip: .5 }); const a = q.dunia(1.6, 4.62, .48), b = q.dunia(-1.45, 4.62, .68); HEWAN.push({ jenis: 'enggang', x: a.x, y: a.y, z: a.z, ry: .5 }, { jenis: 'enggang', x: b.x, y: b.y, z: b.z, ry: 1.1 }); });
    // dahan orangutan
    p.di(13.2, 0, -9.8, 0, q => { q.silinder(.45, .72, 7, '#5e4631', { padat: true, seg: 10 }); q.pipa([[0, 5.2, 0], [-1.8, 5.9, 1], [-4, 5.8, 1.8]], .2, '#6d5238', { lancip: .55 }); const a = q.dunia(-2.9, 5.85, 1.42); HEWAN.push({ jenis: 'orangutan', x: a.x, y: a.y, z: a.z, ry: -.4 }); });
    const a = p.dunia(12.6, 0, -4.2); HEWAN.push({ jenis: 'orangutanDuduk', x: a.x, y: tinggi(a.x, a.z), z: a.z, ry: -1.1 });
    // titian kayu ke air terjun
    for (let i = 0; i < 14; i++) p.di(1.5 + Math.sin(i * .3) * 1.2, .05, -9 - i * .95, Math.sin(i * .3) * .2, q => q.kotak(2.2, .12, .86, i % 2 ? '#a06d3e' : '#8d5d34', { mat: 'kayu' }));
    for (const [x, z] of [[-3, 9], [4.6, 1.4], [-6, -3]]) { p.silinder(.1, .13, 2.2, '#5d3f28', { x, z, seg: 7, padat: true }); p.lentera(x, 2.4, z, '#ffd27a', 1.1); }
  },
  dayak(p) {
    // rumah panjang
    p.di(-1, 0, -13.5, 0, q => {
      const W = 34, D = 7, T = 3.0, V = 3.6; for (let i = 0; i < 12; i++) for (const z of [-D / 2 + .4, 0, D / 2 - .2, D / 2 + V - .4]) q.silinder(.19, .23, T, '#4f3524', { x: -W / 2 + .9 + i * (W - 1.8) / 11, z, seg: 8 }); q.padat(W, T - .6, D, { z: 0 });
      q.kotak(W, .24, D + V, '#8a5c36', { y: T, z: V / 2, mat: 'kayu', pijak: true });
      q.di(0, T + .24, 0, 0, b => {
        b.kotak(W - .3, 2.9, D - .4, '#6e4529', { mat: 'kayu', tegak: 1 }); b.padat(W - .3, 3.2, D - .4); b.kotak(W - .2, .5, .1, '#ffffff', { z: D / 2 - .14, y: 2.3, mat: 'ukir', uv: 1.1 }); b.kotak(W - .2, .3, .1, '#ffffff', { z: D / 2 - .14, y: .05, mat: 'ukir', uv: 1.1 });
        for (let i = 0; i < 7; i++) { const x = -W / 2 + 2.6 + i * 4.8; b.kotak(1.15, 2.0, .12, '#3c2416', { x, z: D / 2 - .16 }); b.kotak(.9, 1.85, .12, '#9c5a2c', { x, z: D / 2 - .12, mat: 'kayu', tegak: 1 }); perisai(b, x + 2.35, 1.35, D / 2 - .05, i); }
        for (let i = 0; i < 12; i++) { const x = -W / 2 + .5 + i * (W - 1) / 11; b.tiang(x, D / 2 + V - .25, 2.55, .11, '#5d3a22'); if (i < 11 && !(i === 5)) { const L = (W - 1) / 11; b.kotak(L, .1, .1, '#7a4c2a', { x: x + L / 2, z: D / 2 + V - .25, y: .85 }); b.kotak(L, .08, .08, '#7a4c2a', { x: x + L / 2, z: D / 2 + V - .25, y: .42 }); b.padat(L, 1, .16, { x: x + L / 2, z: D / 2 + V - .25 }); } if (i % 2) b.lentera(x, 2.2, D / 2 + V - .5, '#ffab3d', 1); }
        for (const s of [-1, 1]) b.padat(.16, 1, V - .3, { x: s * (W / 2 - .1), z: D / 2 + V / 2 });
        b.atap(W + 2.6, D + V + 2.2, 4.6, '#6a4630', { y: 2.5, z: V / 2, pelana: .9, naik: .15, gebel: 1.1 });
        for (const s of [-1, 1]) { b.di(s * (W / 2 + 1.1), 7.7, V / 2, 0, k => { k.pipa([[0, 0, 0], [s * .9, .9, 0], [s * 1.9, 1.3, 0], [s * 2.6, .9, 0]], .19, '#d9372b', { lancip: .35 }); k.pipa([[s * .7, .9, 0], [s * 1.2, 1.9, 0], [s * 1.0, 2.6, 0]], .12, '#ffcf5e', { lancip: .3, mat: 'emas' }); k.bola(.3, '#1c1310', { x: s * 1.7, y: 1.35 }); }); for (const z of [-3.4, 3.4]) b.di(s * (W / 2 + 1.0), 4.4, V / 2 + z, 0, k => k.pipa([[0, -1, 0], [s * .5, 0, z * .1], [s * .9, .8, z * .05]], .12, '#ffcf5e', { lancip: .3 })); }
      });
      const zf = D / 2 + V; q.tangga(-W / 2 + .5 + 5.5 * (W - 1) / 11, zf + 4.6, 2.4, 0, T + .24, 0, '#a8713c', { d: .34, pagar: '#c9a05a' });
      gongBesar(q, -12.6, 4.4, 0, T + .24); gongBesar(q, -9.6, 4.4, 0, T + .24); tikar(q, -11, 5.8, 5.4, 1.7, '#c9453a', T + .25);
      pamer(q, 'd8', -5.6, 4.05, 0, T + .24); pamer(q, 'u11', 9.6, 4.05, 0, T + .24); portal(q, 'gamelan', -14.6, 5.6, 0, T + .24);
      tikar(q, 13.6, 5.2, 3.4, 2, '#e0b04a', T + .25); orang(q, 13.4, 5, -.2, 'tabib', 'duduk', T + .3); for (const [x, z] of [[13, 5.9], [14.2, 6.1]]) pot2(q, x, z, T + .3); orang(q, -11, 5.4, 0, 'dayakL', 'tabuh', T + .3); KERANG.push(q.dunia(4, T + 1, 5.6), q.dunia(1.6, T + 1, 5.6), q.dunia(15.6, T + 1, 5.6));
    });
    pamer(p, 'u2', 8.8, -2.2, .5); pamer(p, 'd9', -8.4, 2.6, 1.1); pamer(p, 'd7', 17.4, 9.6, -.9); pamer(p, 'd1', -13.2, 11.2, 1.9); pamer(p, 'u7', 4.4, 19.6, Math.PI + .2);
    // penari bedansai mengelilingi tiang
    const cx = 2.5, cz = 9.2; p.di(cx, 0, cz, 0, q => { q.silinder(.24, .3, 4.6, '#7a4326', { padat: true, seg: 9 }); q.kotak(.9, .9, .2, '#ffffff', { y: 2, z: .24, mat: 'ukir', uv: 1.4 }); q.bidang(.5, 2.6, '#ffd23f', { y: 3.1, x: .4, mat: 'kain', ny: 6, gantung: 1 }); q.bidang(.5, 2.6, '#e23d3d', { y: 3.1, x: -.4, mat: 'kain', ny: 6, gantung: 1 }); q.pipa([[-.5, 4.6, 0], [0, 5, 0], [.7, 5.3, 0], [1.1, 5.0, 0]], .14, '#ffcf5e', { mat: 'emas', lancip: .4 }); q.torus(3.6, .06, '#e8b23a', { y: .05, rx: Math.PI / 2, seg: 40 }); });
    const v = p.dunia(cx, 0, cz); for (let i = 0; i < 6; i++) ORANG.push({ x: v.x, y: v.y, z: v.z, ry: i / 6 * TAU, rupa: i % 2 ? 'dayakP' : 'dayakL', gerak: 'bedansai', R: 3.6 });
    // jurongk (lumbung)
    p.di(-17.2, 0, 5.4, 1.25, q => { for (const a of [-1, 1]) for (const b of [-1, 1]) { q.silinder(.15, .18, 1.7, '#5d3a22', { x: a * 1.2, z: b * 1.1, seg: 8 }); q.silinder(.36, .36, .07, '#c9a05a', { x: a * 1.2, z: b * 1.1, y: 1.5, seg: 12 }); } q.kotak(3.2, 2.1, 2.9, '#9c6a3a', { y: 1.7, mat: 'kayu', tegak: 1, lancip: 1.16 }); q.padat(3.2, 4, 2.9); q.kotak(1, 1.3, .1, '#4a2c1a', { y: 2.1, z: 1.58 }); q.atap(5, 4.8, 2.5, '#b48a4a', { y: 3.7, pelana: .3 }); q.pipa([[0, 0, 2.9], [0, 2, 1.7]], .13, '#7a4c2a', { segp: 1 }); for (let i = 0; i < 4; i++) { q.bubut([[0, 0], [.34, 0], [.46, .55], [.4, .55], [0, .4]], '#c98f45', { x: 2.3, z: .6 - i * .95, mat: 'anyam', seg: 12, uvx: 6, uvy: 2 }); q.bola(.4, '#e9c55a', { x: 2.3, z: .6 - i * .95, y: .5, sy: .55 }); } });
    // gapura ngalu
    p.di(20.6, 0, 3.4, -1.2, q => { for (const s of [-1, 1]) { q.silinder(.12, .14, 3.8, '#b9c65a', { x: s * 2.1, seg: 8, padat: true }); q.kotak(.7, 1.1, .1, '#ffffff', { x: s * 2.1, y: 1.6, z: .16, mat: 'ukir', uv: 1.4 }); } q.pipa([[-2.1, 3.7, 0], [0, 4.4, 0], [2.1, 3.7, 0]], .1, '#b9c65a', { segp: 10 }); for (let i = 0; i < 15; i++) { const x = -2 + i * 4 / 14; q.bidang(.16, .7 + (i % 3) * .22, i % 2 ? '#e7dc6a' : '#c8d44e', { x, y: 3.55 + (1 - (x / 2) ** 2) * .55, mat: 'kain', ny: 3, gantung: 1 }); } });
    orang(p, 18.6, 1.4, -1.5, 'dayakP', 'sambut'); orang(p, 19.4, 5.6, -1.5, 'dayakP2', 'sambut');
    // patung leluhur
    for (const [x, z, h] of [[-9.6, -4.6, 3.2], [-7.4, -5.0, 2.7], [13.8, -4.4, 3.1]]) p.di(x, 0, z, 0, q => { q.silinder(.3, .36, h, '#6b4428', { seg: 10, padat: true }); for (let i = 0; i < 2; i++) { const y = h * (.42 + i * .4); q.bola(.36, '#7d5232', { y, sy: 1.1 }); for (const s of [-1, 1]) { q.bola(.075, '#fff3d6', { x: s * .13, y: y + .06, z: .31, seg: 8, segh: 6 }); q.bola(.04, '#1c1310', { x: s * .13, y: y + .06, z: .37, seg: 6, segh: 5 }); } q.kotak(.2, .06, .08, '#d9372b', { y: y - .17, z: .32 }); q.torus(.33, .05, '#d9372b', { y: y - .32, rx: Math.PI / 2, seg: 14 }); } q.pipa([[-.3, h, 0], [0, h + .55, 0], [.3, h, 0]], .07, '#ffcf5e', { mat: 'emas' }); });
    portal(p, 'sumpit', -3.6, 17.2, 2.7); p.di(-6.8, 0, 19.6, 2.7, q => { for (const [x, h] of [[-1.3, 1.3], [0, 1.9], [1.3, 1.5]]) { q.silinder(.05, .06, h, '#7a4c2a', { x, seg: 6 }); q.silinder(.5, .5, .1, '#fff3d6', { x, y: h, z: .05, rx: Math.PI / 2, seg: 18 }); q.silinder(.33, .33, .12, '#d9372b', { x, y: h, z: .06, rx: Math.PI / 2, seg: 16 }); q.silinder(.14, .14, .14, '#ffd23f', { x, y: h, z: .07, rx: Math.PI / 2, seg: 12 }); } });
    p.di(8.2, 0, 19.8, 2.8, q => { q.kotak(1.4, .6, .8, '#7a4c2a', { mat: 'kayu', padat: true }); for (let i = 0; i < 7; i++) q.bola(.09, '#8a7a4a', { x: -.5 + i * .16, y: .66, sy: 1.4, seg: 7, segh: 5 }); q.pipa([[-.6, .7, .2], [0, .95, .2], [.6, .7, .2]], .02, '#c8402f', {}); });
    p.di(12.4, 0, 13.4, 0, q => { for (let i = 0; i < 6; i++) q.pipa([[Math.cos(i) * .7, .1, Math.sin(i) * .7], [Math.cos(i + 3) * .5, .22, Math.sin(i + 3) * .5]], .12, '#5e4631', { segp: 1 }); q.bola(.3, '#ff8a2a', { y: .4, sy: 1.6, mat: 'lampu', seg: 8, segh: 6 }); q.bola(.2, '#ffd35a', { y: .62, sy: 1.8, mat: 'lampu', seg: 8, segh: 6 }); for (let i = 0; i < 9; i++) q.bola(.22, '#8d877d', { x: Math.cos(i * .7) * 1.1, z: Math.sin(i * .7) * 1.1, seg: 7, segh: 5 }); q.lentera(0, .9, 0, '#ff8a2a', 2.4); });
  },
  negeribaru(p) {
    // candi bata dalam cungkup
    p.di(-13, 0, -9.5, .5, q => { const B = '#c2613c'; q.kotak(9.4, .3, 7.8, '#b08a5a', { mat: 'polos' }); [[7, .5, 5.6], [5.8, .5, 4.6], [4.4, .6, 3.5], [3.2, .9, 2.6]].reduce((y, [w, h, d], i) => { q.kotak(w, h, d, i % 2 ? '#cf6e45' : B, { y, mat: 'bata', uv: 1.6, padat: i < 3 }); return y + h; }, .3); q.kotak(1.5, 1.1, 1.2, B, { y: 2.8, mat: 'bata', uv: 1.6 }); q.kotak(2.3, .3, 1.9, '#d97f55', { y: 2.7, mat: 'bata' }); q.kotak(.8, 1, .1, '#4a2418', { y: 1.9, z: 1.32 }); for (const [x, z, s] of [[3.9, 2.9, .4], [3.2, 3.3, .3], [-3.9, 2.7, .35], [-3.4, -3.1, .4]]) q.kotak(s * 1.6, s, s, '#cf6e45', { x, z, y: .3, ry: x, mat: 'bata' }); for (const a of [-1, 1]) for (const b of [-1, 1]) q.tiang(a * 4.6, b * 3.8, 4.6, .14, '#6d5238'); q.atap(11.2, 9.4, 1.9, '#5a7a4a', { y: 4.6 }); });
    // masjid tua
    p.di(13.4, 0, -11.6, hadap(13.4, -11.6), q => { const P = '#fbf6e8', G = '#2f8f63'; q.kotak(10, .5, 9.6, '#cfc5ae', { mat: 'bata', pijak: true }); q.padat(10, .3, 9.6); q.di(0, .5, -.9, 0, b => { b.kotak(8.4, 3.4, 6.6, P, { ao: .12, padat: true }); b.kotak(8.6, .3, 6.8, G, { y: 3.2 }); b.kotak(8.6, .25, 6.8, G, {}); for (const s of [-1, 0, 1]) { b.bentuk([[-.65, 0], [-.65, 1.5], [0, 2.5, -.6, 2.2], [.65, 1.5, .6, 2.2], [.65, 0]], .14, s ? G : '#e9c15a', { x: s * 2.7, z: 3.32, y: .2 }); b.bentuk([[-.48, 0], [-.48, 1.45], [0, 2.2, -.45, 2.0], [.48, 1.45, .45, 2.0], [.48, 0]], .14, s ? '#bfe3d8' : '#7a4a28', { x: s * 2.7, z: 3.37, y: .24 }); } b.atap(9.8, 8.2, 1.6, G, { y: 3.4, rab: 3.4, naik: .1 }); b.silinder(1.9, 2.1, 1, P, { y: 4.3, seg: 20 }); b.bubut([[1.9, 0], [2.35, .7], [2.3, 1.5], [1.7, 2.4], [.7, 3.1], [.12, 3.7], [.05, 4.4], [0, 4.4]], '#8b96a0', { y: 5.2, seg: 24, mat: 'sirap', uvx: 8, uvy: 2 }); b.torus(.24, .05, '#ffd25a', { y: 9.75, mat: 'emas', busur: 4.6, rz: .9 }); });
      for (const s of [-1, 1]) q.tiang(s * 3.6, 4.2, 3.4, .16, P, { y: .5, kepala: G }); q.tangga(0, 4.8 + .75, 3, 0, .5, 0, '#d8c7a6', { mat: 'bata', isi: 1 }); q.di(-6.4, 0, 1.5, 0, t => { t.silinder(.85, 1.05, 8, P, { seg: 12, padat: true }); t.silinder(1.3, 1.2, .3, G, { y: 6.6, seg: 12 }); t.silinder(.7, .75, 1.6, P, { y: 8, seg: 12 }); t.bubut([[.85, 0], [.95, .5], [.5, 1.2], [.06, 1.9], [0, 2.3]], G, { y: 9.6, seg: 14 }); }); });
    // kelenteng
    p.di(-14.2, 0, 10.6, hadap(-14.2, 10.6), q => { const M = '#d3271f', E = '#ffc93f'; q.kotak(10.4, .6, 9, '#cfc5ae', { mat: 'bata', pijak: true }); q.padat(10.4, .35, 9); q.di(0, .6, -.8, 0, b => { b.kotak(8.4, 3.5, 5.8, M, { ao: .15, padat: true }); b.kotak(2, 2.8, .14, '#7a1512', { z: 2.94 }); for (const s of [-1, 1]) { b.kotak(.86, 2.6, .14, '#a81a15', { x: s * .47, z: 3.0 }); b.bola(.08, E, { x: s * .16, z: 3.1, y: 1.3, mat: 'emas', seg: 8, segh: 6 }); b.silinder(.95, .95, .12, E, { x: s * 2.9, y: 1.9, z: 2.97, rx: Math.PI / 2, seg: 20, mat: 'emas' }); b.silinder(.72, .72, .16, '#7a1512', { x: s * 2.9, y: 1.9, z: 2.98, rx: Math.PI / 2, seg: 20 }); } b.papan('TUA PEK KONG', 3.4, .62, { y: 3.2, z: 3.05, gaya: { dasar: '#8c0f0c', huruf: '#ffdf70', garis: '#ffc93f' } }); for (const s of [-1.45, -.5, .5, 1.45]) { b.silinder(.2, .22, 3.5, M, { x: s * 2.9, z: 4.4, seg: 12, padat: true }); b.torus(.25, .07, E, { x: s * 2.9, z: 4.4, y: .3, rx: Math.PI / 2, seg: 14 }); b.pipa(Array.from({ length: 10 }, (_, i) => [s * 2.9 + Math.cos(i * 1.1) * .27, .5 + i * .3, 4.4 + Math.sin(i * 1.1) * .27]), .06, E, { mat: 'emas', segp: 30, seg: 5 }); } b.kotak(9, .4, .3, '#167a52', { z: 4.4, y: 3.4 });
        b.atap(11.4, 9, 2.2, '#e0632a', { y: 3.7, z: .7, naik: 1.0, pelana: .6, cekung: .35, gebel: .5 }); b.kotak(5.6, 1.1, 3.6, M, { y: 5.2, z: .3 }); b.atap(7.8, 5.6, 1.7, '#e0632a', { y: 6.2, z: .3, naik: .85, pelana: .5, cekung: .25, gebel: .4 }); for (const s of [-1, 1]) naga(b, s, 7.95, .3); b.bola(.32, '#ff7a3a', { y: 8.55, z: .3, mat: 'lampu', seg: 12, segh: 9 }); for (let i = 0; i < 6; i++) b.lentera(-4 + i * 1.6, 2.75, 4.9, '#ff4a2a', 1.7); }); q.tangga(0, 4.5 + .75, 4, 0, .6, 0, '#d8c7a6', { mat: 'bata', isi: 1 }); q.di(0, .6, 3.9, 0, h => { h.bubut([[0, 0], [.4, 0], [.5, .4], [.42, .6], [0, .5]], '#c78a2a', { mat: 'emas', seg: 14 }); for (let i = 0; i < 3; i++) h.silinder(.02, .02, .5, '#d3271f', { x: (i - 1) * .13, y: .5, seg: 4 }); }); for (const s of [-1, 1]) q.di(s * 4.6, .6, 4, 0, h => { h.kotak(.8, .5, .8, '#cfc5ae'); h.bola(.36, '#b8ad97', { y: .85, sy: 1.1 }); h.bola(.3, '#c6bba4', { y: 1.35, z: .16 }); for (const a of [-1, 1]) h.bola(.08, '#2b2622', { x: a * .11, y: 1.42, z: .43, seg: 6, segh: 5 }); }); });
    // sembilan nisan
    p.di(15.2, 0, 11.6, hadap(15.2, 11.6), q => { q.kotak(8.4, .22, 6.4, '#c9bda3', { mat: 'bata', pijak: true }); for (let i = 0; i < 9; i++) q.di((i % 3 - 1) * 2.4, .22, (i / 3 | 0) * 1.9 - 1.8, 0, n => { n.kotak(.9, .26, 1.35, '#a9a08e', {}); for (const z of [-.5, .5]) n.bentuk([[-.2, 0], [-.24, .5], [0, .92, -.24, .72], [.24, .5, .24, .72], [.2, 0]], .13, '#8f897c', { z, y: .26, bevel: .02 }); n.kotak(.5, .02, .7, '#fff3c4', { y: .27 }); n.padat(.9, .9, 1.3); }); for (const s of [-1, 1]) payung(q, s * 3.8, -2.8, 3.2, .85, '#ffd23f', .2); pagar(q, -4.3, -3.3, 4.3, -3.3, '#efe4c6', '#efe4c6'); });
    pamer(p, 'u6', -4.9, -13.8, .3); pamer(p, 'u12', 5.4, -8.2, -.1); pamer(p, 'u14', -5.4, 14.4, 2.75); pamer(p, 'u13', 10.8, 6.4, -1.9);
    for (const [x, z] of [[-6, -4], [6, -3.4], [-7, 4.4], [8, 18]]) { p.silinder(.09, .13, 3.1, '#6d3a1c', { x, z, seg: 8, padat: true }); p.lentera(x, 3.3, z, '#ffc15a', 1.3); }
    orang(p, 3.6, 4.6, -2.4, 'warga1', 'diam');
  },
  pahlawan(p) {
    // tiang bendera
    p.silinder(2.4, 2.7, .4, '#efe7d8', { mat: 'bata', seg: 24, pijak: false }); p.silinder(1.7, 1.9, .4, '#ffffff', { y: .4, seg: 24 }); p.silinder(.09, .13, 12, '#e9edf0', { y: .8, seg: 10 }); p.bola(.22, '#ffd25a', { y: 12.9, mat: 'emas' }); { const c = p.dunia(0, 0, 0); bulatan(c.x, c.z, 2.6, c.y - 1, c.y + 3); }
    // dinding lengkung bergurat
    for (let i = 0; i < 11; i++) { const a = Math.PI / 2 + (i - 5) * .19, R = 13; p.di(Math.cos(a) * R, 0, Math.sin(a) * R, -a - Math.PI / 2, q => { const h = 3.4 + 2.4 * Math.cos((i - 5) * .3); q.kotak(2.5, h, .7, '#e6ded0', { padat: true, mat: 'bata', uv: 3 }); q.kotak(2.55, .25, .85, '#b8323a', { y: h }); if (i % 2 === 0) q.bentuk([[0, .62], [.15, .2], [.6, .2], [.24, -.07], [.38, -.5], [0, -.24], [-.38, -.5], [-.24, -.07], [-.6, .2], [-.15, .2]], .12, '#ffcf5e', { y: h - 1.1, z: .4, mat: 'emas' }); }); }
    // bambu runcing
    p.di(0, 0, 9.4, Math.PI, q => { q.kotak(5, .7, 2.2, '#cfc5ae', { mat: 'bata', padat: true }); for (let i = 0; i < 7; i++) { const x = (i - 3) * .6, h = 5.6 - Math.abs(i - 3) * .85; q.silinder(.17, .17, h, '#d9b64a', { x, y: .7, seg: 9 }); for (let k = 1; k < h; k++) q.torus(.17, .03, '#a8842c', { x, y: .7 + k, rx: Math.PI / 2, seg: 9 }); q.silinder(.0, .17, .8, '#f1dc8a', { x, y: .7 + h, seg: 9 }); } });
    pamer(p, 'u4', -10.4, 3.2); pamer(p, 'u8', 9.6, 5.6); pamer(p, 'u9', 9.4, -7.4);
    // mandau dan perisai Tentemak; tas dokter
    p.di(12.2, 0, 1.8, hadap(12.2, 1.8), q => { q.silinder(.6, .7, .9, '#cfc5ae', { seg: 14, padat: true }); perisai(q, 0, 1.9, 0, 2); q.bentuk([[0, 0], [.13, 1.3, .2, .7], [0, 1.5, .1, 1.45], [-.05, 0]], .05, '#e8f2f6', { x: .55, y: .95, rz: -.35, mat: 'emas', ao: 0 }); q.kotak(.12, .3, .1, '#6d3a1c', { x: .55, y: .72, rz: -.35 }); });
    p.di(11.6, 0, -3.2, hadap(11.6, -3.2), q => { q.silinder(.6, .7, .9, '#cfc5ae', { seg: 14, padat: true }); q.kotak(.9, .55, .42, '#5b3321', { y: .9 }); q.torus(.17, .035, '#d79a3c', { y: 1.5 }); q.kotak(.3, .1, .03, '#fff', { y: 1.13, z: .22 }); q.kotak(.1, .3, .03, '#e23d3d', { y: 1.03, z: .23 }); });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { p.di(s * 3.6, 0, -4 - i * 3, 0, q => { q.kotak(1.1, .5, 1.1, '#e6ded0', { padat: true, mat: 'bata' }); q.bola(.55, '#3b8a3c', { y: .85, seg: 10, segh: 8 }); for (let k = 0; k < 7; k++) q.bola(.1, k % 2 ? '#e23d3d' : '#fff', { x: Math.cos(k) * .45, z: Math.sin(k) * .45, y: 1.1 + (k % 3) * .12, seg: 6, segh: 5 }); }); }
  },
  pasar(p) {
    const lapak = (x, z, ry, w1, w2, nama, isi) => p.di(x, 0, z, ry, q => { q.kotak(3.4, .9, 1.3, '#9a6a3e', { mat: 'kayu', padat: true }); q.kotak(3.6, .1, 1.5, '#c99a5e', { y: .9, mat: 'kayu' }); for (const a of [-1, 1]) for (const b of [-1, 1]) q.silinder(.06, .07, 2.9, '#7a4a28', { x: a * 1.65, z: b * .9 - .2, seg: 6 }); for (let i = 0; i < 8; i++) { const c = i % 2 ? w2 : w1; q.kotak(.48, .05, 2.6, c, { x: -1.68 + i * .48, y: 2.78, z: .1, rx: .2 }); q.bentuk([[-.24, 0], [-.24, -.2], [0, -.36, -.22, -.36], [.24, -.2, .22, -.36], [.24, 0]], .03, c, { x: -1.68 + i * .48, y: 2.6, z: 1.38, mat: 'dua' }); } q.papan(nama, 2.8, .42, { y: 2.98, z: 1.1, rx: -.1 }); q.kotak(3, .5, .1, '#7a4a28', { y: 2.75, z: 1.04, mat: 'kayu' }); q.di(0, 1.0, 0, 0, isi); q.lentera(-1.4, 2.2, .9); q.lentera(1.4, 2.2, .9); orang(q, 0, -1.02, 0, 'penjual' + (1 + Math.abs(x * 7 + z | 0) % 3), 'jual', .42); q.kotak(1.5, .42, .8, '#7a4a28', { z: -1.1, mat: 'kayu' }); });
    const kantong = (q, w1, w2) => { for (let i = 0; i < 10; i++) q.kotak(.3, .42, .16, i % 2 ? w1 : w2, { x: -1.35 + (i % 5) * .66, z: i < 5 ? .3 : -.12, y: i < 5 ? 0 : .2, rx: -.15, lancip: .86 }); };
    lapak(-8.6, 8.4, hadap(-8.6, 8.4), '#ffd23f', '#e8553a', 'Amplang Berdikari', q => kantong(q, '#f3e33c', '#ffd23f'));
    lapak(-2.4, 12.2, hadap(-2.4, 12.2), '#2f8f63', '#fff4d8', 'DDSHOP Oleh-Oleh', q => { for (let i = 0; i < 12; i++) { q.silinder(.12, .12, .3, i % 3 ? '#b3261e' : '#c8913a', { x: -1.35 + (i % 6) * .54, z: i < 6 ? .35 : -.05, y: i < 6 ? 0 : .16, seg: 9 }); q.silinder(.125, .125, .06, '#ffd36a', { x: -1.35 + (i % 6) * .54, z: i < 6 ? .35 : -.05, y: i < 6 ? .3 : .46, seg: 9 }); } });
    lapak(4.6, 11.4, hadap(4.6, 11.4), '#ff8a2a', '#fff4d8', 'Amplang Obic', q => { kantong(q, '#e2641f', '#ffe9c4'); });
    lapak(10.4, 6.8, hadap(10.4, 6.8), '#c8242c', '#1e2433', 'Alor Galeri', q => { for (let i = 0; i < 5; i++) { q.torus(.2, .05, ['#e0402a', '#e3b822', '#3ab0d8', '#2e9d5a', '#c2385a'][i], { x: -1.2 + i * .6, y: .28, z: .3, rx: -.4 }); } q.kotak(2.8, .06, .5, '#ffffff', { z: -.2, y: .02, mat: 'songket', uv: 1 }); q.bidang(.7, 1.1, '#ffffff', { x: -1.1, y: 1.3, z: -.4, mat: 'songket' }); q.bidang(.7, 1.1, '#ffffff', { x: 1.1, y: 1.3, z: -.4, mat: 'ukir' }); });
    pamer(p, 'd3', -11.6, -2.4); pamer(p, 'd11', -5.4, -11.4); pamer(p, 'd12', 7.6, -10.2);
    // piring ale-ale raksasa, durian, amplang
    p.di(-13.2, 0, 1.6, 1.4, q => { q.silinder(.9, 1, .8, '#9a6a3e', { mat: 'kayu', seg: 14, padat: true }); q.silinder(1.25, .8, .14, '#fff8ea', { y: .8, seg: 24 }); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i) * .27; q.di(Math.cos(a) * r, 1, Math.sin(a) * r, a, k => kerang(k, .26, '#8a4f2a', '#ffe9c4', .9)); } });
    p.di(-9.2, 0, -10.4, .5, q => { for (const [x, z, s] of [[0, 0, .6], [1, .3, .5], [.4, .9, .42]]) { q.bola(s, '#a5a83a', { x, z, y: s * .9, sy: 1.12, seg: 12, segh: 9 }); for (let i = 0; i < 46; i++) { const u = 1 - 2 * (i + .5) / 46, a = i * 2.4, k = Math.sqrt(1 - u * u); q.silinder(0, s * .13, s * .24, '#c8c04a', { x: x + Math.cos(a) * k * s * .96, y: s * .9 + u * s * 1.07, z: z + Math.sin(a) * k * s * .96, rz: -Math.acos(u) * 1, ry: -a, seg: 4 }); } q.silinder(.06, .06, .3, '#7a5a2a', { x, z, y: s * 1.95, seg: 5 }); } q.padat(1.8, 1, 1.6, { x: .4, z: .3 }); });
    p.di(11, 0, -7.6, -.8, q => { q.silinder(.8, .9, .7, '#9a6a3e', { mat: 'kayu', seg: 14, padat: true }); q.bubut([[0, 0], [.7, 0], [1, .4], [.94, .42], [.64, .08], [0, .08]], '#c98f45', { y: .7, mat: 'anyam', seg: 18, uvx: 8, uvy: 2 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * .15; q.bola(.17, i % 3 ? '#e8c48a' : '#d9a865', { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 1.02 + (26 - i) * .013, sy: .8, seg: 7, segh: 5 }); } });
    // tali payung warna-warni seperti di pusat kota
    const W = ['#ff4f6d', '#ffb224', '#2ec4a6', '#3f8efc', '#b861e8', '#ff7a2f', '#ffe14a']; const T = [[-9, -7], [9, -4], [-10, 5], [9.4, 3.4], [-3, -9.4], [.8, 9.6]]; for (const [x, z] of T) p.silinder(.1, .14, 6.4, '#7a4a28', { x, z, seg: 7, padat: true }); let k = 0; for (const [a, b] of [[0, 1], [2, 3], [0, 3], [2, 1], [4, 5]]) { const A = T[a], B = T[b], pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([A[0] + (B[0] - A[0]) * t, 6.3 - Math.sin(t * Math.PI) * .7, A[1] + (B[1] - A[1]) * t]); } p.pipa(pts, .025, '#4a3020', { segp: 12, seg: 4 }); for (let i = 1; i < 10; i++) if (i % 2 || b === 5) payung(p, pts[i][0], pts[i][2], 0, .8, W[k++ % 7], pts[i][1] - .15, true); }
    // dermaga dan perahu
    p.di(4, 0, 16, 0, q => { const y0 = -p.dunia(0, 0, 0).y + 1.2; q.di(0, y0, 0, 0, d => { for (let i = 0; i < 22; i++) d.kotak(2.8, .14, .86, i % 2 ? '#a06d3e' : '#8d5d34', { z: i * .9, mat: 'kayu' }); d.pijak(2.8, 20, .14, { z: 9.6 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) d.silinder(.13, .15, 4.8, '#5d3a22', { x: s * 1.35, z: i * 3.7 + .6, y: -3.6, seg: 7 }); d.lentera(1.35, 1.5, 19.1, '#ffb847', 1.3); d.lentera(-1.35, 1.5, 19.1, '#ffb847', 1.3); portal(d, 'aleale', 0, 17.6, 0, .14); d.di(3.4, -1.18, 14, .1, k => perahu(k, 5, '#2c7fb0', '#fff4d8')); d.di(-3.4, -1.18, 10, -.14, k => perahu(k, 4.6, '#e0632a', '#fff4d8')); }); });
    orang(p, -3.4, 2.4, .6, 'warga3', 'ngobrol'); orang(p, -2.3, 3.3, -2.3, 'warga4', 'ngobrol'); orang(p, 3.4, -4, 2.6, 'warga1', 'diam');
  },
};
function perisai(p, x, y, z, i = 0) { p.di(x, y, z, 0, q => { q.bentuk([[-.3, -.72], [0, -1.05, -.12, -.95], [.3, -.72, .12, -.95], [.36, 0], [.3, .72], [0, 1.05, .12, .95], [-.3, .72, -.12, .95], [-.36, 0]], .08, i % 2 ? '#1c1310' : '#8c1f18', { ao: 0 }); q.bentuk([[-.21, -.66], [0, -.9], [.21, -.66], [.26, 0], [.21, .66], [0, .9], [-.21, .66], [-.26, 0]], .1, i % 2 ? '#d9372b' : '#f3e3bd', { ao: 0 }); for (const s of [-1, 1]) { q.torus(.1, .028, '#1c1310', { x: s * .11, y: .24, z: .06, seg: 12, seg2: 4 }); q.bola(.045, '#ffcf5e', { x: s * .11, y: .24, z: .07, seg: 6, segh: 5 }); q.torus(.13, .025, '#1c1310', { x: s * .08, y: -.32, z: .06, seg: 12, seg2: 4, busur: 4.4, rz: s }); } q.pipa([[-.12, .02, .07], [0, -.07, .07], [.12, .02, .07]], .025, '#1c1310', { segp: 6, seg: 4 }); }); }
const pot2 = (q, x, z, y) => q.bubut([[0, 0], [.14, 0], [.22, .16], [.16, .3], [.2, .34], [0, .3]], '#5a4632', { x, z, y, seg: 10 });
function naga(p, s, y, z) { const pts = []; for (let i = 0; i < 12; i++) pts.push([s * (.8 + i * .27), y + Math.sin(i * 1.05) * .26 + i * .04, z]); p.pipa(pts, .15, '#ffc93f', { mat: 'emas', segp: 40, seg: 7, lancip: .25 }); p.bola(.23, '#ffc93f', { x: s * .72, y: y + .05, z, mat: 'emas', sx: 1.3, seg: 9, segh: 7 }); for (const a of [-1, 1]) p.pipa([[s * .78, y + .16, z + a * .1], [s * 1.0, y + .5, z + a * .22]], .04, '#ff7a3a', { segp: 2, seg: 4 }); }
export function perahu(p, L, w1, w2) { // lambung sampan
  const n = 14, pos = [], idx = [], uv = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, b = (1 - Math.abs(t) ** 2.6) * .55 + .03, y0 = Math.abs(t) ** 3 * .5, y1 = .52 + Math.abs(t) ** 2.4 * .52; for (const [x, y] of [[-b, y1], [-b * .82, y0 + .16], [0, y0], [b * .82, y0 + .16], [b, y1]]) { pos.push(x, y, t * L / 2); uv.push(y, t * L / 4); } } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); p.tambah(g, w1, { mat: 'dua', y: -.12, ao: .3 });
  for (const s of [0, 4]) p.pipa(Array.from({ length: n + 1 }, (_, i) => [pos[(i * 5 + s) * 3], pos[(i * 5 + s) * 3 + 1] - .1, pos[(i * 5 + s) * 3 + 2]]), .05, w2, { segp: 16, seg: 5 }); for (const z of [-.22, .1, .34]) p.kotak(.98, .06, .28, '#b98a55', { z: z * L, y: .28 });
}
/* ---------- jembatan ---------- */
function jembatanPawan(p) { // lengkung kuning khas Ketapang
  const L = 31, n = 15; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y = t => Math.sin(t * Math.PI) * 1.75, x = -L / 2 + (i + .5) * L / n, a = Math.atan2(y(t1) - y(t0), L / n); p.kotak(L / n * 1.03, .3, 5, i % 2 ? '#cfc3ae' : '#c4b79f', { x, y: (y(t0) + y(t1)) / 2 - .3, rz: a, mat: 'bata', uv: 3 }); const v = p.dunia(x, 0, 0); lantai(v.x, v.z, 5, L / n * 1.06, p.arah + Math.PI / 2, v.y + y(t0), v.y + y(t1)); for (const s of [-1, 1]) { p.kotak(L / n * 1.03, .12, .14, '#f6c21f', { x, z: s * 2.4, y: (y(t0) + y(t1)) / 2 + .88, rz: a }); p.kotak(L / n * 1.03, .1, .1, '#14693f', { x, z: s * 2.4, y: (y(t0) + y(t1)) / 2 + .42, rz: a }); p.kotak(.12, 1.0, .12, '#f6c21f', { x: x - L / n / 2, z: s * 2.4, y: y(t0) }); } }
  p.padat(L, 5, .3, { z: 2.5, y: -.5 }); p.padat(L, 5, .3, { z: -2.5, y: -.5 });
  for (const s of [-1, 1]) { const bz = s * 2.75, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([-L / 2 + 1 + t * (L - 2), .1 + Math.sin(t * Math.PI) * 7.4, bz]); } p.pipa(pts, .27, '#f6c21f', { segp: 40, seg: 8 }); p.pipa(pts.map(([x, y, z]) => [x, y - .85, z]), .15, '#f6c21f', { segp: 40, seg: 6 }); for (let i = 1; i < 16; i++) { const [x, y] = pts[i], yb = Math.sin(((x + L / 2) / L) * Math.PI) * 1.75; if (y - yb > .8) p.silinder(.05, .05, y - yb, '#ffe28a', { x, z: bz, y: yb, seg: 5 }); } }
  for (let i = 5; i <= 11; i += 2) { const t = i / 16; p.kotak(.26, .26, 5.5, '#f6c21f', { x: -L / 2 + 1 + t * (L - 2), y: Math.sin(t * Math.PI) * 7.4 }); } for (const x of [-5.4, 5.4]) for (const s of [-1, 1]) p.silinder(.5, .6, 6, '#b8ad97', { x, z: s * 1.8, y: -4.6, seg: 10 });
  for (const x of [-L / 2 + .6, L / 2 - .6]) for (const s of [-1, 1]) p.lentera(x, 1.7, s * 2.4, '#ffc15a', 1.5);
}
function jembatanKayu(p) { const L = 28, n = 20; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y = t => Math.sin(t * Math.PI) * 1.1, x = -L / 2 + (i + .5) * L / n, a = Math.atan2(y(t1) - y(t0), L / n); p.kotak(L / n * .92, .16, 3.4, i % 2 ? '#a06d3e' : '#8d5d34', { x, y: (y(t0) + y(t1)) / 2 - .16, rz: a, mat: 'kayu', tegak: 1 }); const v = p.dunia(x, 0, 0); lantai(v.x, v.z, 3.4, L / n * 1.1, p.arah + Math.PI / 2, v.y + y(t0), v.y + y(t1)); if (i % 2 === 0) for (const s of [-1, 1]) { p.kotak(.14, 1.1, .14, '#5d3a22', { x, z: s * 1.6, y: y(t0) - .1 }); if (i % 4 === 0) p.lentera(x, y(t0) + 1.25, s * 1.6, '#ffb847', .9); } }
  for (const s of [-1, 1]) { p.pipa(Array.from({ length: 11 }, (_, i) => [-L / 2 + i * L / 10, Math.sin(i / 10 * Math.PI) * 1.1 + .92, s * 1.6]), .05, '#c9a05a', { segp: 24, seg: 5 }); p.padat(L, 4, .25, { z: s * 1.65, y: -.5 }); for (const x of [-7, -2.4, 2.4, 7]) p.silinder(.16, .2, 5, '#5d3a22', { x, z: s * 1.4, y: -4, seg: 7 }); } }

/* ---------- bangun semuanya ---------- */
export function bangunTempat(scene) {
  const grup = {};
  for (const k in BANGUN) { const z = ZONA[k], p = new Pabrik(z.x, z.y, z.z); BANGUN[k](p); grup[k] = p.jadi(scene); }
  const g = new Pabrik(20, tinggi(20, 95), 95); gerbang(g); grup.gerbang = g.jadi(scene);
  const j1 = new Pabrik(-24.2, 1.62, 41.6, 0); jembatanPawan(j1); grup.j1 = j1.jadi(scene);
  const j2 = new Pabrik(-28.6, 1.55, -22.4, -Math.atan2(-11, -22)); jembatanKayu(j2); grup.j2 = j2.jadi(scene);
  // merah putih berkibar
  const bz = ZONA.pahlawan, kain = new THREE.PlaneGeometry(4.2, 2.7, 16, 8), c = []; const P = kain.attributes.position; for (let i = 0; i < P.count; i++) { P.getY(i) > 0 ? c.push(.86, .06, .07) : c.push(1, 1, 1); } kain.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); kain.translate(2.1, 0, 0);
  const bendera = new THREE.Mesh(kain.toNonIndexed(), rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { rim: .2, vBody: '{ float k = position.x/4.2; transformed.z += sin(position.x*1.9 - uT*5.)*.34*k; transformed.y += sin(position.x*1.2 - uT*4.)*.12*k - k*.15; }' }));
  { const q = bendera.geometry, col = q.attributes.color, pp = q.attributes.position; for (let i = 0; i < pp.count; i += 3) { const y = (pp.getY(i) + pp.getY(i + 1) + pp.getY(i + 2)) / 3; for (let k = 0; k < 3; k++) y > 0 ? col.setXYZ(i + k, .82, .035, .05) : col.setXYZ(i + k, .97, .95, .92); } }
  bendera.position.set(bz.x + .1, bz.y + 11.2, bz.z); bendera.rotation.y = -.5; bendera.castShadow = true; scene.add(bendera); grup.bendera = bendera;
  // air terjun
  const mt = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float uT; uniform sampler2D uNoise; void main(){ float n = texture2D(uNoise, vec2(v.x*.9, v.y*.35+uT*.42)).r, m = texture2D(uNoise, vec2(v.x*2.2+.3, v.y*.7+uT*.75)).g; vec3 c = mix(vec3(.30,.68,.74), vec3(1.05,1.08,1.05), smoothstep(.40,.66,n*.6+m*.45)); float a = smoothstep(.0,.16,v.x+(n-.5)*.16)*smoothstep(1.,.84,v.x+(m-.5)*.16); c = mix(c, vec3(1.1), smoothstep(.2,.0,v.y)*.8); gl_FragColor=vec4(c,a*.96); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const puncak = 13, geo = new THREE.PlaneGeometry(7.5, 1, 8, 20), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getY(i) + .5, x = q.getX(i); q.setXYZ(i, x * (.8 + (1 - t) * .3), -.2 + t * puncak, -Math.max(0, t - .8) * 14 - t * 1.6 + Math.sin(x) * .3); } geo.computeVertexNormals(); const at = new THREE.Mesh(geo, mt); at.position.set(43, 0, -101.5); at.rotation.y = -.25; at.renderOrder = 3; scene.add(at); grup.airTerjun = at;
  const b = new Pabrik(43, 0, -101.5, -.25); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, y = (i / 26) * 12; b.bola(1.7 + (i * 7 % 5) * .32, i % 3 ? '#77716a' : '#5f5b57', { x: s * (4.9 + (i * 13 % 7) * .22), y, z: -1.5 - (y > 10 ? 2 : 0) - (i % 4) * .3, sy: .85, seg: 7, segh: 5, ao: .4 }); } for (let i = 0; i < 9; i++) b.bola(2.6, '#66615b', { x: -3.6 + (i % 5) * 1.8, y: 1 + (i / 5 | 0) * 6 + (i % 2) * 2, z: -4.2 - (i / 5 | 0) * 1.2, seg: 7, segh: 5 }); for (let i = 0; i < 9; i++) b.bola(.7 + (i % 3) * .3, '#77716a', { x: -5 + i * 1.3, z: 2.2 + (i % 2) * 1.4, y: -.2, sy: .6, seg: 7, segh: 5 }); grup.batuTerjun = b.jadi(scene);
  return grup;
}
