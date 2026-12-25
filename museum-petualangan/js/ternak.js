// Hewan kampung: sapi yang merumput, ayam beserta anaknya, dan kucing yang berkeliaran.
// Badan dibangun dengan Raga dari tokoh.js (satu jala bertulang, bahan yang sama dengan warga), jadi satu hewan = satu panggilan gambar.
// Kaki memakai hitungan dua ruas (IK), sehingga telapak menapak saat berjalan, merumput, duduk, dan rebah.
import * as THREE from 'three';
import { tinggi, jepit, halus, campur, derau, acak, jalanDi } from './dunia.js';
import { pijakan, dorong } from './pabrik.js';
import { Raga, rangka, pasangJala, hx, aduk, gelap } from './tokoh.js';
import { RB_S, RB_K, geoSatwa, pasangBulu, BAHAN_SATWA } from './satwa.js'; // bentuk sapi dan kucing

const { sin, cos, abs, max, min, exp, hypot, atan2, acos, sqrt, PI } = Math, TAU = PI * 2, putarD = a => atan2(sin(a), cos(a)), R01 = Math.random, antara = (a, b) => a + R01() * (b - a);
const nomor = L => { const o = {}; L.forEach((r, i) => { o[r[0]] = i; }); return o; }, PUTIH = [1.3, 1.3, 1.25];

/* ================= ayam ================= */
const RB_A = [['badan', '', 0, .25, 0], ['leher', 'badan', 0, .30, .085], ['kepala', 'leher', 0, .435, .135], ['rahang', 'kepala', 0, .440, .180], ['kedip', 'kepala', 0, .452, .140], ['ekor', 'badan', 0, .31, -.14]];
for (const [n, s] of [['L', 1], ['R', -1]]) RB_A.push(['sayap' + n, 'badan', s * .086, .310, .045], ['blk1' + n, 'badan', s * .050, .205, .005], ['blk2' + n, 'blk1' + n, s * .050, .118, -.032], ['blk3' + n, 'blk2' + n, s * .050, .022, .006]);
const WARNA_AYAM = {
  jago: { badan: '#7c2c14', perut: '#1a2422', leher: '#e09a2c', leher2: '#a8431a', sayap: '#93391a', pita: '#1d4a40', ekor: '#12342e', kaki: '#d9a93a', jengger: 1.55, jago: 1 },
  cokelat: { badan: '#a4612f', perut: '#cf9a5e', leher: '#c98238', leher2: '#8a4a22', sayap: '#8c4c25', pita: '#5c2f18', ekor: '#4a2a1a', kaki: '#d3a548', jengger: .75 },
  hitam: { sisik: 1, badan: '#262a30', perut: '#33383e', leher: '#3a3330', leher2: '#1f2226', sayap: '#22282d', pita: '#1c4038', ekor: '#171c20', kaki: '#6d6a5c', jengger: .75 },
  putih: { badan: '#efe7d8', perut: '#f7f1e6', leher: '#f3ead9', leher2: '#e2d4bb', sayap: '#e6dbc6', pita: '#d3c4a8', ekor: '#dccfb6', kaki: '#dcae48', jengger: .85 },
};
function geoAyam(w) {
  const r = new Raga(.70), A = nomor(RB_A), J = w.jago ? 1 : 0, bl = J || w.sisik ? { j: 'rambut', l: 1, uv: [8, 2] } : { j: 'rambut', uv: [26, 8] };
  r.tabung([[0, .325, -.190, .022, .030], [0, .300, -.135, .070, .068], [0, .262, -.035, .104, .098], [0, .258, .055, .095, .094], [0, .288, .125, .056, .062], [0, .300, .148, .020, .020]], { ...bl, depan: [0, 1, 0], nu: 18, nv: 18, w: (u, v, p) => aduk(hx(w.badan), hx(w.perut), halus(.29, .215, p[1])), b: p => { const e = halus(-.11, -.18, p[2]); return [A.badan, 1 - e, A.ekor, e]; } });
  r.tabung([[0, .270, .066, .078, .080], [0, .325, .098, .058, .062], [0, .385, .122, .042, .046], [0, .440, .135, .036, .040]], { ...bl, nu: 16, nv: 14, w: (u, v) => aduk(hx(w.leher2), hx(w.leher), halus(.1, .8, v)), b: p => { const a = halus(.27, .33, p[1]), b = halus(.39, .44, p[1]); return [A.badan, 1 - a, A.leher, a * (1 - b), A.kepala, b]; } });
  if (J) for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; r.di(sin(a) * .046, .385, .120 + cos(a) * .046, PI + cos(a) * .42, 0, sin(a) * .42, q => q.bulu(.135, .026, { w: (u, v) => aduk(hx(w.leher), hx(w.leher2), v), b: A.leher, nv: 5, lengkung: .05 })); }
  r.bola(0, .455, .143, .045, .045, .051, { ...bl, w: w.leher, b: A.kepala, nu: 14, nv: 10 });
  r.tabung([[0, .457, .183, .018, .014], [0, .451, .212, .012, .010], [0, .438, .234, .003, .003]], { j: 'licin', depan: [0, 1, 0], w: '#e0a838', b: A.kepala, nu: 8, nv: 6 }); r.tabung([[0, .441, .180, .014, .006], [0, .437, .207, .008, .005], [0, .434, .218, .002, .002]], { j: 'licin', depan: [0, 1, 0], w: '#c98f2c', b: A.rahang, nu: 7, nv: 5 });
  const g = w.jengger; for (let i = 0; i < 5; i++) r.bola(0, .494 + sin((i + .7) / 5 * PI) * .012 * g, .182 - i * .020 * (.8 + .2 * g), .0075, .020 * g * (.75 + .25 * sin((i + 1) / 6 * PI)), .0125 * (.7 + .3 * g), { j: 'kulit', w: '#d2261d', b: A.kepala, nu: 7, nv: 6 });
  for (const s of [-1, 1]) {
    r.bola(s * .015, .418 - .006 * g, .180, .007, .018 * g, .012 * g, { j: 'kulit', w: '#cf2a20', b: A.kepala, nu: 7, nv: 6 }); r.bola(s * .035, .458, .166, .013, .017, .018, { j: 'kulit', w: '#d5402f', b: A.kepala, nu: 9, nv: 6 });
    r.di(s * .0445, .465, .166, 0, s * 1.35, 0, q => { q.bola(0, 0, 0, .0115, .0115, .006, { j: 'mata', w: '#e88a22', b: A.kepala, nu: 9, nv: 5 }); q.bola(0, 0, .0030, .0072, .0072, .0050, { j: 'mata', w: '#0c0706', b: A.kepala, nu: 8, nv: 5 }); q.bola(-s * .002, .003, .0076, .0025, .0025, .0015, { j: 'mata', w: PUTIH, b: A.kepala, nu: 5, nv: 4 }); q.bola(0, 0, .001, .0135, .0135, .0085, { j: 'kulit', w: '#c98a72', b: A.kedip, nu: 8, nv: 5 }); });
  }
  // ekor: jago berbulu lengkung panjang, betina pendek mengipas
  if (J) for (const [x, k, h, c] of [[0, 1.12, 1.10, 1], [.016, 1, 1, 1.25], [-.016, 1, 1, 1.25], [.030, .84, .84, 1], [-.030, .84, .84, 1], [.040, .66, .62, 1.4], [-.040, .66, .62, 1.4]]) r.tabung([[x * .4, .325, -.150, .005, .016], [x, .325 + .150 * h, -.150 - .070 * k, .005, .026], [x * 1.6, .325 + .185 * h, -.150 - .190 * k, .005, .025], [x * 2.1, .325 + .110 * h, -.150 - .290 * k, .004, .017], [x * 2.3, .325 + .010 * h, -.150 - .330 * k, .002, .003]], { j: 'bulu', depan: [0, 1, 1], w: (u, v) => gelap(w.ekor, c * (.8 + .7 * v)), b: A.ekor, nu: 6, nv: 14 });
  else for (let i = 0; i < 7; i++) { const e = (i / 6 - .5) * 2; r.di(e * .018, .315, -.150, -.95 + abs(e) * .12, 0, -e * .38, q => q.bulu(.150 - abs(e) * .020, .032, { w: (u, v) => gelap(w.ekor, .85 + .5 * v + (i % 2) * .2), b: A.ekor, nv: 6, tumpul: 1.2, lengkung: .05 })); }
  for (const [N, s] of [['L', 1], ['R', -1]]) {
    const Y = A['sayap' + N], b1 = A['blk1' + N], b2 = A['blk2' + N], b3 = A['blk3' + N];
    r.tabung([[s * .080, .305, .085, .014, .030], [s * .103, .290, .030, .020, .062], [s * .108, .278, -.055, .018, .058], [s * .086, .282, -.135, .010, .028], [s * .066, .290, -.180, .004, .006]], { ...bl, depan: [0, 1, 0], w: (u, v) => aduk(hx(w.sayap), hx(w.pita), halus(.42, .52, v) * halus(.74, .64, v)), b: Y, nu: 12, nv: 12 });
    for (let i = 0; i < 4; i++) r.di(s * (.112 - i * .004), .278 - i * .013, -.040 - i * .006, -PI / 2 - .06, s * -.10, 0, z => z.di(0, 0, 0, 0, s * 1.30, 0, q => q.bulu(.140 - i * .012, .019, { w: gelap(w.sayap, .75 + .18 * i), b: Y, nv: 5, lengkung: .03 })));
    r.bola(s * .052, .190, -.004, .036, .054, .046, { ...bl, w: aduk(hx(w.badan), hx(w.perut), .6), b: b1, nu: 10, nv: 7 });
    r.tabung([[s * .050, .145, -.018, .013, .013], [s * .050, .112, -.032, .0105, .011], [s * .050, .060, -.012, .009, .0095], [s * .050, .020, .006, .010, .010]], { j: 'licin', w: w.kaki, nu: 7, nv: 8, b: p => { const a = halus(.135, .110, p[1]); return [b1, 1 - a, b2, a]; } });
    for (const [a, L] of [[-.5, .055], [0, .066], [.5, .055], [PI, .036]]) r.tabung([[s * .050, .017, .006, .0095, .008], [s * .050 + sin(a) * L * .6, .012, .006 + cos(a) * L * .6, .0075, .006], [s * .050 + sin(a) * L, .005, .006 + cos(a) * L, .003, .003]], { j: 'licin', w: w.kaki, b: b3, nu: 6, nv: 4, depan: [0, 1, 0] });
    if (J) r.tabung([[s * .050, .050, -.018, .006, .006], [s * .046, .054, -.040, .002, .002]], { j: 'licin', w: '#e9d7a8', b: b2, nu: 5, nv: 3, depan: [0, 1, 0] }); // taji
  }
  return r.jadi();
}
function geoAnakAyam(c, c2) { // bola kapas berkaki; memakai rangka ayam dewasa lalu dikecilkan
  const r = new Raga(.72), A = nomor(RB_A), bl = { j: 'rambut', uv: [30, 6] }, w = (u, v, p) => aduk(hx(c), hx(c2), .55 * halus(.03, .0, abs(p[0])) * halus(.30, .36, p[1]) + .25 * derau(p[0] * 30, p[2] * 30));
  r.bola(0, .235, -.015, .118, .112, .140, { ...bl, w, b: A.badan, nu: 16, nv: 11 }); r.bola(0, .410, .110, .098, .094, .096, { ...bl, w, b: A.kepala, nu: 16, nv: 11 }); r.tabung([[0, .28, .060, .078, .078], [0, .35, .090, .074, .074]], { ...bl, w, b: A.leher, nu: 12, nv: 4 });
  r.tabung([[0, .400, .195, .024, .017], [0, .392, .228, .014, .010], [0, .384, .246, .003, .003]], { j: 'licin', depan: [0, 1, 0], w: '#e8912e', b: A.kepala, nu: 7, nv: 5 });
  for (const [N, s] of [['L', 1], ['R', -1]]) { r.di(s * .070, .428, .168, 0, s * .75, 0, q => { q.bola(0, 0, 0, .019, .021, .012, { j: 'mata', w: '#120a07', b: A.kepala, nu: 9, nv: 6 }); q.bola(-s * .005, .007, .010, .006, .006, .003, { j: 'mata', w: PUTIH, b: A.kepala, nu: 5, nv: 4 }); q.bola(0, 0, .001, .022, .024, .015, { j: 'polos', w: c, b: A.kedip, nu: 8, nv: 5 }); }); r.bola(s * .112, .240, -.020, .020, .045, .070, { ...bl, w: gelap(c, .92), b: A['sayap' + N], nu: 9, nv: 7 }); r.tabung([[s * .050, .150, -.018, .012, .012], [s * .050, .112, -.032, .011, .011], [s * .050, .015, .006, .011, .011]], { j: 'licin', w: '#e39a3a', nu: 6, nv: 6, b: p => { const a = halus(.135, .110, p[1]); return [A['blk1' + N], 1 - a, A['blk2' + N], a]; } }); for (const [a, L] of [[-.5, .055], [0, .062], [.5, .055]]) r.tabung([[s * .050, .014, .006, .010, .008], [s * .050 + sin(a) * L, .006, .006 + cos(a) * L, .004, .004]], { j: 'licin', w: '#e39a3a', b: A['blk3' + N], nu: 5, nv: 3, depan: [0, 1, 0] }); }
  return r.jadi();
}

const GEO = {}, geo = (jenis, rupa) => GEO[jenis + rupa] ||= jenis === 'ayam' ? geoAyam(WARNA_AYAM[rupa]) : geoAnakAyam(...{ kuning: ['#f6cf4e', '#e0a838'], cokelat: ['#c99a5a', '#6d4222'] }[rupa]);
const RANGKA = { sapi: RB_S, ayam: RB_A, anak: RB_A, kucing: RB_K }, BOLA = { sapi: [.62, 1.45], ayam: [.28, .55], anak: [.28, .5], kucing: [.25, .75] };

/* ================= kaki dua ruas =================
   Semua hitungan pada bidang samping [y, z]. Putaran r memutar +z ke arah bawah, sama dengan rotation.x. */
const putar = (r, y, z) => [y * cos(r) - z * sin(r), y * sin(r) + z * cos(r)];
const KAKI = [['depan', 'L', 1], ['depan', 'R', 1], ['blk', 'L', -1], ['blk', 'R', -1]];
function siapkanKaki(h) {
  h.kaki = []; for (const [n, s] of KAKI) { const a = h.b[n + '1' + s], b = h.b[n + '2' + s], c = h.b[n + '3' + s]; if (!a) continue; const A = a.asal, B = b.asal, C = c.asal, l1 = hypot(B.y - A.y, B.z - A.z), l2 = hypot(C.y - B.y, C.z - B.z); h.kaki.push({ a, b, c, depan: n === 'depan', kiri: s === 'L', l1, l2, ta: atan2(B.z - A.z, A.y - B.y), tb: atan2(C.z - B.z, B.y - C.y), y: C.y, z: C.z, lekuk: h.jenis === 'sapi' && n === 'depan' ? 1 : -1, dy: 0, dz: 0 }); }
}
/** Letakkan telapak kaki di [y, z] (ruang hewan). H: letak pangkal kaki, R: putaran induknya. */
function tapak(k, H, R, y, z, rebah = 0) {
  const dy = y - H[0], dz = z - H[1], D = jepit(hypot(dy, dz), abs(k.l1 - k.l2) + .004, k.l1 + k.l2 - .002), td = atan2(dz, -dy), al = acos(jepit((k.l1 * k.l1 + D * D - k.l2 * k.l2) / (2 * k.l1 * D), -1, 1)), t1 = td + al * k.lekuk;
  const ky = H[0] - k.l1 * cos(t1), kz = H[1] + k.l1 * sin(t1), t2 = atan2(H[1] + sin(td) * D - kz, ky - (H[0] - cos(td) * D)), r1 = k.ta - t1, r2 = k.tb - t2; k.a.rotation.x = putarD(r1 - R); k.b.rotation.x = putarD(r2 - r1); k.c.rotation.x = putarD(rebah - r2);
}
/** Gerak satu telapak dalam siklus langkah: menapak lalu terayun ke depan. u: 0..1 */
const ayunan = (u, napak, A, T) => { u -= Math.floor(u); if (u < napak) return [0, campur(A, -A, u / napak)]; const t = (u - napak) / (1 - napak); return [sin(PI * t) * T, campur(-A, A, halus(0, 1, t))]; };

/* ================= satu hewan ================= */
const BADAN = [[-.42, .30], [-.10, .30], [.25, .30], [.60, .24], [.95, .17]]; // [maju, jari-jari] penampang badan sapi untuk menjaga jarak
const _z = new THREE.Vector3(), SKALA = { sapi: 1.13, ayam: 1.12, anak: .46, kucing: 1.22 }, KEPALA = { sapi: 1.04, ayam: 1.06, anak: 1.06, kucing: 1.14 }, LEBAR = { sapi: .54, ayam: .16, anak: .07, kucing: .17 }, POLA = { depanL: .25, depanR: .75, blkL: 0, blkR: .5 };
class Hewan {
  constructor(scene, jenis, rupa, kawan, o = {}) {
    const R = rangka(RANGKA[jenis]); this.jenis = jenis; this.unggas = jenis === 'ayam' || jenis === 'anak'; this.rupa = rupa; this.kawan = kawan; this.b = R.B; this.akar = new THREE.Group(); this.akar.rotation.order = 'YXZ'; this.bentuk = this.unggas ? null : geoSatwa(jenis, rupa); this.jala = pasangJala(this.bentuk ? this.bentuk.jauh : geo(jenis, rupa), R, this.akar, ...BOLA[jenis]); if (this.bentuk) { this.jala.material = BAHAN_SATWA[jenis]; } this.skala = SKALA[jenis] * (o.skala || antara(.94, 1.06)); this.akar.scale.setScalar(this.skala); scene.add(this.akar);
    this.p = this.akar.position; this.yaw = R01() * TAU; this.vy = 0; this.v = 0; this.f = R01(); this.fase = R01() * 100; this.st = ''; this.t = 0; this.lama = 0; this.S = {}; this.kedip = R01() * 4; this.sisa = 0; this.buntu = 0; this.lihat = 0; this.lihatT = 0; this.tuju = new THREE.Vector3(); this.kecil = o.kecil || 1; this.jago = rupa === 'jago'; this.induk = null; this.kibas = 0; this.lonjak = 0; this.miringD = this.miringS = 0; this.ekorBundel = o.bundel; this.sisih = this.sisihT = this.sisihN = 0;
    for (const n in R.B) R.B[n].rotation.order = 'YXZ'; this.b.kepala.scale.setScalar(KEPALA[jenis] * (o.kecil ? 1.14 : 1)); siapkanKaki(this);
  }
  ganti(st, lama) { this.st = st; this.t = 0; this.lama = lama; this.buntu = this.sisihN = this.sisihT = 0; }
  jarak(x, z) { return hypot(x - this.p.x, z - this.p.z); }
}

/* sikap sasaran tiap jenis; semua nilai disusul pelan supaya perpindahan sikap mengalir */
const NOL = { y: 0, z: 0, pt: 0, dada: 0, l1: 0, l2: 0, kp: 0, ky: 0, kz: 0, rh: 0, mata: 0, e1: 0, e2: 0, ey: 0, dz: 0, bz: 0, dy: 0, sy: 0, sr: 0, tl: 0, by: 0 };
function sikapSapi(h, T, o) {
  const t = T + h.fase, q = { ...NOL }; let k = 5; const jln = h.g;
  q.y = -.012 - .012 * jln + sin(t * 1.3) * .003; q.dada = sin(t * 1.3) * .008; q.l1 = .06 + sin(t * .9) * .03; q.l2 = sin(t * .9 - .6) * .03; q.kp = .02 + sin(t * .7) * .04;
  const rebahan = () => { q.y = -.385; q.dz = .03; q.bz = .02; q.dy = -.012; q.by = -.022; q.sy = .10; };
  switch (h.st) {
    case 'makan': { // moncong menyapu rumput, merenggut, lalu mengunyah
      const r = sin(t * 2.1), s = sin(t * .55); q.y = -.03; q.pt = .055; q.dada = .10; q.l1 = .80 + r * .03; q.l2 = .62 + sin(t * 2.1 - .5) * .05; q.kp = -.42 + max(0, r) * .16; q.ky = s * .22; q.l1y = s * .22; q.rh = .10 + .10 * sin(t * 7.4); break; }
    case 'tengok': q.l1 = -.14; q.l2 = -.10; q.kp = .10; q.rh = .05 + .06 * sin(t * 6.2) * halus(-.2, .4, sin(t * .8)); q.ky = h.lihat * .55; q.l1y = h.lihat * .45; break;
    case 'elus': if (h.tidur) rebahan(); q.l1 = .04; q.l2 = .04; q.kp = -.10 + sin(t * 1.7) * .03 - (h.usapW || 0) * .10; q.ky = h.lihat * .10; q.l1y = h.lihat * -.06; q.kr = h.lihat * -.12 * (h.usapW || 0); q.mata = h.usapW > .3 ? .9 : .3; q.rh = .03; q.tl = -.35; break;
    case 'suap': { // menjulurkan leher ke rumput yang disodorkan, menarik, lalu mengunyah
      if (h.tidur) rebahan(); const s = h.sodor || 0, y = h.kunyah || 0, b = h.buka || 0; q.l1 = campur(-.46, .20, s) - (h.tarik || 0) * .10; q.l2 = campur(-.34, .16, s) - (h.tarik || 0) * .06; q.kp = campur(.62, -.36, s) - b * .10 + (h.tarik || 0) * .16 + y * sin(t * 8.6) * .018; if (h.tidur) { q.l1 -= .40 * s; q.l2 -= .26 * s; q.kp += .22 * s; } q.rh = b * .34 + y * (.09 + .09 * sin(t * 8.6)); q.dr = y * sin(t * 4.3) * .05; q.tl = -.12; q.mata = y && !s ? .8 : 0; k = 6; break; }
    case 'rebah': q.y = -.385; q.l1 = -.10; q.l2 = -.06; q.kp = .10; q.dz = .03; q.bz = .02; q.dy = -.012; q.by = -.022; q.sy = .10; q.rh = .05 + .07 * sin(t * 5.2); q.ky = sin(t * .23) * .5 + h.lihat * .4; q.l1y = sin(t * .23) * .3; q.mata = .30; k = 2.2; break;
  }
  if (h.st === 'rebah' || h.S.y < -.1 && !h.tidur) k = 2.2; q.l1y ??= 0; q.dr ??= q.kr || 0; delete q.kr; return [q, k];
}
function sikapAyam(h, T) {
  const t = T + h.fase, q = { ...NOL }, a = h.f * TAU * 2; let k = 14; q.l1y = 0; q.y = -.010 + abs(sin(a / 2)) * .006 * h.g; q.kz = sin(a) * .020 * h.g; q.e1 = .06 * sin(t * 1.1);
  const tol = Math.floor(t * 1.35 + h.fase), acakT = n => { const s = sin(tol * 12.9898 + h.fase * 78.2 + n * 37.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  switch (h.st) {
    case 'patuk': case 'pakan': { const c = t * (h.st === 'pakan' ? 3.4 : 2.3), u = c - Math.floor(c), turun = halus(0, .22, u) * halus(.62, .36, u), jeda = h.st === 'pakan' ? 1 : (Math.floor(c) % 5 < 3 ? 1 : 0); q.pt = .30 + .42 * turun * jeda; q.l1 = .55 + .75 * turun * jeda; q.kp = -.35 + .30 * turun * jeda; q.rh = .25 * halus(.35, .2, abs(u - .22)); q.e1 = .10; q.ky = jeda ? 0 : acakT(1) * .7; k = 26; break; }
    case 'garuk': { const s = sin(t * 13); q.pt = .34; q.l1 = .45; q.kp = -.45; q.garuk = s; q.y = -.018; k = 16; break; }
    case 'lari': q.pt = .22; q.l1 = .28; q.kp = -.40; q.sy = 1; q.rh = .3; q.kz = 0; k = 20; break;
    case 'kokok': { const m = halus(0, .25, h.t) * halus(2.0, 1.6, h.t); q.pt = -.42 * m; q.l1 = -.12 * m; q.kp = -.38 * m; q.rh = .55 * m * halus(.35, .45, h.t); q.y = .004; q.mata = .8 * m; q.sy = .16 * m; q.l1n = m; k = 12; break; }
    case 'duduk': q.y = -.112; q.pt = -.03; q.l1 = -.18; q.kp = .16; q.mata = .95; q.l1n = -.6; k = 4; break;
    default: q.ky = acakT(2) * .8 * (1 - h.g); q.kp = acakT(3) * .12 * (1 - h.g); q.l1 = -.06 + acakT(4) * .10 * (1 - h.g) + .10 * h.g; q.pt = .04 * h.g;
  }
  q.l1n ??= 0; q.garuk ??= 0; return [q, k];
}
function sikapKucing(h, T) {
  const t = T + h.fase, q = { ...NOL }; let k = 8; q.l1y = 0; q.angkat = 0; q.lipat = 0; q.y = -.012 - .006 * h.g + sin(h.f * TAU * 2) * .004 * h.g; q.dada = .02 * sin(h.f * TAU * 2) * h.g; q.e1 = campur(.35, .95, h.g); q.e2 = .30 + sin(t * 1.6) * .12; q.ey = sin(t * 1.25) * .35; q.ky = (1 - h.g) * sin(t * .43) * .45; q.kp = .04 * sin(t * .8);
  switch (h.st) {
    case 'duduk': case 'jilat': q.y = -.128; q.z = -.03; q.pt = -.60; q.dada = -.06; q.l1 = .26; q.kp = .36; q.bz = .115; q.dz = -.055; q.e1 = -.16; q.e2 = .03; q.ey = 1.25 + sin(t * 1.1) * .10; q.ky = sin(t * .37) * .6 + h.lihat * .5; k = 6;
      if (h.st === 'jilat') { const s = sin(t * 5.2); q.angkat = 1; q.l1 = .62; q.kp = .50 + s * .16; q.ky = .30; q.rh = .16 + .12 * s; q.mata = .82; } break;
    case 'elus': { // kepala menyundul telapak, punggung melengkung, pinggul terangkat saat tangan sampai di belakang
      const w = h.usapW || 0, u = h.usapU || 0, ke = w * halus(.45, 0, u), bl = w * halus(.35, .9, u); if (h.tidur) { q.y = -.142; q.dz = -.02; q.bz = .07; q.l1 = .06 - ke * .14; q.kp = .04 - ke * .22; q.dr = ke * .20; q.mata = .96; q.e1 = -.05; q.e2 = 0; q.ey = 1.15 + sin(t * 2.2) * .12; q.lipat = 1; q.dy = .004; k = 5; break; }
      q.e1 = 1.35; q.e2 = .05 + bl * .10; q.ey = sin(t * 3) * .14; q.pt = -.05 + bl * .16; q.dada = -bl * .07; q.y = -.006 + bl * .012; q.l1 = -.12 - ke * .10; q.kp = -.08 - ke * .26 + sin(t * 1.7) * .03; q.ky = h.lihat * .16; q.dr = h.lihat * -.12 + ke * .22; q.mata = w > .25 ? .96 : .3; k = 7; break; }
    case 'baring': q.y = -.142; q.dz = -.02; q.bz = .07; q.l1 = .10; q.kp = .06 + sin(t * 1.2) * .015; q.mata = .92; q.e1 = -.05; q.e2 = 0; q.ey = 1.15; q.lipat = 1; q.dy = .004; k = 4; break;
    case 'regang': { const m = halus(0, .5, h.t) * halus(h.lama, h.lama - .5, h.t); q.pt = .36 * m; q.dada = .10 * m; q.y = .012 * m; q.dz = .125 * m; q.l1 = -.16 * m; q.kp = .10 * m; q.rh = .7 * m; q.mata = .9 * m; q.e1 = .9; q.e2 = .5; k = 7; break; }
    case 'incar': q.y = -.075; q.pt = .05; q.l1 = .12; q.kp = -.10; q.e1 = .02; q.e2 = .10; q.ey = sin(t * 9) * .22; q.bz = .03; k = 9; break;
  }
  q.dr ??= 0; return [q, k];
}
const SIKAP = { sapi: sikapSapi, ayam: sikapAyam, anak: sikapAyam, kucing: sikapKucing };
const GAYA = { // napak: bagian siklus saat telapak di tanah, A: setengah langkah, T: tinggi ayun, L: ruas panjang per siklus
  sapi: { A: .165, T: .085, napak: .64 }, ayam: { A: .050, T: .045, napak: .56, Al: .092 }, anak: { A: .050, T: .045, napak: .56, Al: .092 }, kucing: { A: .085, T: .040, napak: .60, Al: .13 } };

/** Hitung pose lalu tulis ke tulang. */
function gerakkan(h, dt, T) {
  const b = h.b, S = h.S, g = GAYA[h.jenis], lj = (abs(h.v) + abs(h.vy) * (h.jenis === 'sapi' ? .34 : h.jenis === 'kucing' ? .12 : .05)) / h.skala; h.g = (h.g || 0) + (halus(.02, h.jenis === 'sapi' ? .32 : .22, lj) - (h.g || 0)) * (1 - exp(-dt * 7)); const A = campur(g.A, g.Al || g.A, halus(.6, 2.2, lj)), daur = 2 * A / g.napak; h.f += dt * lj / daur * Math.sign(h.v || 1);
  const [q, k0] = SIKAP[h.jenis](h, T), k = 1 - exp(-dt * k0); for (const n in q) S[n] = S[n] === undefined ? q[n] : S[n] + (q[n] - S[n]) * k;
  // tubuh
  const by = b.badan.asal.y + S.y, bz = b.badan.asal.z + S.z, R = S.pt; b.badan.position.set(b.badan.asal.x, by, bz); b.badan.rotation.x = R;
  let D = [by, bz], Rd = R; if (b.dada) { const q = putar(R, b.dada.asal.y - b.badan.asal.y, b.dada.asal.z - b.badan.asal.z); D = [by + q[0], bz + q[1]]; Rd = R + S.dada; b.dada.rotation.x = S.dada; }
  const ay = sin(h.f * TAU) * h.g; b.badan.rotation.z = ay * (h.unggas ? .07 : .022); b.badan.rotation.y = ay * (h.unggas ? .05 : .03); if (b.dada) { b.dada.rotation.y = -ay * .055 + h.belokH * .10; b.dada.rotation.z = -ay * .02; }
  b.leher.rotation.set(S.l1 - (h.unggas ? 0 : R * .55 + S.dada), S.l1y + h.belokH * .22, 0); if (b.leher2) b.leher2.rotation.set(S.l2, S.l1y * .8, 0); b.kepala.rotation.set(S.kp - (h.unggas ? R * .35 + S.l1 * .25 : 0) + (h.jenis === 'sapi' ? sin(h.f * TAU * 2) * .045 * h.g : 0), S.ky + h.belokH * .18, S.dr || 0); b.rahang.rotation.x = max(0, S.rh); b.kepala.position.copy(b.kepala.diam); if (h.jenis === 'kucing') b.kepala.position.multiplyScalar(.80); if (h.unggas) { b.kepala.position.z += S.kz; b.kepala.position.y += (S.l1n || 0) * .045; }
  h.kedip -= dt; if (h.kedip < 0) h.kedip = 1.6 + R01() * 4; const tutup = h.kedip < .13 ? 1 : S.mata; b.kedip.scale.set(1, 1, 1).multiplyScalar(tutup > .5 ? 1 : .01); if (h.jenis === 'sapi' && S.mata > .5) b.kedip.scale.setScalar(1);
  // kaki
  const garuk = S.garuk || 0; for (const c of h.kaki) {
    const I = c.depan ? D : [by, bz], Rk = c.depan ? Rd : R, as = c.depan ? b.dada.asal : b.badan.asal, q = putar(Rk, c.a.asal.y - as.y, c.a.asal.z - as.z), n = h.unggas ? (c.kiri ? 0 : .5) : POLA[(c.depan ? 'depan' : 'blk') + (c.kiri ? 'L' : 'R')], lari = h.jenis === 'kucing' && lj > 1.7 ? (c.depan ? .5 : 0) + (c.kiri ? .08 : 0) : n, [u, w] = ayunan(h.f + lari, g.napak, A, g.T * (1 + halus(1, 3, lj) * .5));
    let y = c.y + u * h.g + (c.depan ? S.dy : S.by), z = c.z + w * h.g + (c.depan ? S.dz : S.bz), rb = 0; if (h.unggas) { if (!c.kiri && garuk) { y += max(0, garuk) * .035; z += -.02 + garuk * -.055; } rb = u * 6 * h.g; } else rb = u * 5 * h.g;
    if (S.angkat > .01 && c.depan && c.kiri) { const m = S.angkat; y = campur(y, .225 + .012 * sin((T + h.fase) * 5.2), m); z = campur(z, .185, m); rb = campur(rb, -.9, m); c.a.rotation.z = -.35 * m; } else if (h.jenis === 'kucing' && c.depan && c.kiri) c.a.rotation.z = 0;
    if (h.jenis === 'sapi' && !c.depan) c.a.rotation.z = (c.kiri ? 1 : -1) * S.sy * 2.6; tapak(c, [I[0] + q[0], I[1] + q[1]], Rk, y, z, rb);
  }
  // ekor, telinga, sayap
  const t = T + h.fase;
  if (h.unggas) { b.ekor.rotation.x = S.e1 + sin(h.f * TAU * 2) * .05 * h.g; const buka = S.sy, kp = h.lonjak > 0 || h.st === 'lari' ? sin(t * 34) : sin(t * 5) * .2; for (const [n, s] of [['L', 1], ['R', -1]]) { const w = b['sayap' + n]; w.rotation.z = s * buka * (.95 + kp * .60); w.rotation.y = -s * buka * .55; w.rotation.x = -buka * .2; w.scale.set(1, 1 + buka * .55, 1 + buka * .25); } }
  else if (h.jenis === 'sapi') { h.kibas -= dt; if (h.kibas < -antara(1.5, 5)) h.kibas = 1.3; const m = halus(0, .3, h.kibas) * halus(1.3, 1, h.kibas), s = sin(t * 6.2); b.ekor1.rotation.set(.05 + m * -.18, 0, sin(t * 1.1) * .09 + m * s * .55); b.ekor2.rotation.z = sin(t * 1.1 - .7) * .12 + m * sin(t * 6.2 - .9) * .75; b.ekor3.rotation.z = sin(t * 1.1 - 1.4) * .14 + m * sin(t * 6.2 - 1.8) * .85; if (S.y < -.2) { b.ekor1.rotation.y = .5; b.ekor2.rotation.x = -.9; } else { b.ekor1.rotation.y = 0; b.ekor2.rotation.x = 0; } for (const [n, s] of [['L', 1], ['R', -1]]) { const e = sin(t * .9 + s) > .93 ? sin(t * 22) * .35 : 0; b['telinga' + n].rotation.set(0, s * (.18 + S.tl + e), s * (-.10 + S.tl * .8 + e * .4)); } }
  else { const x = [S.e1, S.e2, S.e2 * .8, S.e2 * .7], y = [S.ey * (S.pt < -.3 || S.lipat > .5 ? .75 : .3), S.ey * .55, S.ey * .6 + sin(t * 1.9 - 1.1) * .12, S.ey * .6 + sin(t * 1.9 - 1.8) * .22]; for (let i = 0; i < 4; i++) { const e = b['ekor' + (i + 1)]; e.rotation.set(x[i] - (i ? 0 : R), y[i], 0); } if (h.ekorBundel) { b.ekor3.scale.setScalar(.55); b.ekor3.rotation.x += .7; b.ekor4.scale.setScalar(.2); } for (const [n, s] of [['L', 1], ['R', -1]]) { const e = sin(t * .8 + s * 1.3) > .95 ? sin(t * 26) * .3 : 0; b['telinga' + n].rotation.set(0, s * e, s * (e * .5 - .06 * S.mata)); } }
}

/* ================= kawanan ================= */
// Letak tiap kawanan: x, z, jari-jari jelajah. Sapi di padang, ayam di halaman kampung, kucing dekat orang dan pasar.
const KAWANAN = [
  { n: 'padang tepi jalan', jenis: 'sapi', x: 5, z: 76, R: 7, isi: [['merah'], ['krem'], ['merah', { kecil: .60 }]] },
  { n: 'padang pasar', jenis: 'sapi', x: 41, z: 83, R: 8, isi: [['merah'], ['hitam']] },
  { n: 'padang tengah', jenis: 'sapi', x: 45, z: -5, R: 11, isi: [['merah'], ['merah'], ['hitam', { skala: 1.13 }], ['merah', { kecil: .62 }]] },
  { n: 'padang barat', jenis: 'sapi', x: -61, z: -5, R: 9, isi: [['krem'], ['merah'], ['krem', { kecil: .60 }]] },
  { n: 'halaman gerbang', jenis: 'ayam', x: 27, z: 77, R: 4.5, isi: [['jago'], ['cokelat'], ['putih']] },
  { n: 'halaman dayak', jenis: 'ayam', x: -72, z: -39, R: 7, isi: [['jago'], ['hitam'], ['cokelat'], ['putih']], anak: 3 },
  { n: 'halaman melayu', jenis: 'ayam', x: 66, z: -23, R: 6, isi: [['jago'], ['cokelat'], ['hitam']], anak: 3 },
  { n: 'alun-alun', jenis: 'kucing', x: 13, z: 62, R: 7, isi: [['oren']] },
  { n: 'pasar', jenis: 'kucing', x: 66, z: 80, R: 8, isi: [['belangtiga', { bundel: 1 }], ['abu']] },
  { n: 'serambi melayu', jenis: 'kucing', x: 72, z: -24, R: 6, isi: [['hitamputih', { bundel: 1 }]] },
  { n: 'keraton', jenis: 'kucing', x: 62, z: 31, R: 6, isi: [['oren', { bundel: 1 }]] },
];
const PANDANG = { sapi: 85, ayam: 42, anak: 26, kucing: 46 }, NAMA = { sapi: 'sapi', kucing: 'kucing' };

export class Ternak {
  /** o: { hindari: [{x, z}], percik, suara } */
  constructor(scene, o) {
    this.o = o; this.semua = []; this.K = []; this.pakan = null; this.sela = 3; this.tik = 0; const r = acak(31);
    for (const d of KAWANAN) { const k = { ...d, isi: [] }; for (const [rupa, q = {}] of d.isi) k.isi.push(this.tambah(scene, d.jenis, rupa, k, { ...q, skala: q.kecil || q.skala })); for (let i = 0; i < (d.anak || 0); i++) { const a = this.tambah(scene, 'anak', i % 3 === 2 ? 'cokelat' : 'kuning', k, d.n === 'halaman dayak' ? { skala: 1.36 } : {}); a.induk = k.isi[1]; a.sisi = [antara(-.35, .35), -.28 - i * .13]; k.isi.push(a); } this.K.push(k); }
    // Titipan Warga: anak ayam yang tercecer, barisan di belakang pemain, dan Si Kuning (lihat titipan.js)
    const kd = this.K.find(k => k.n === 'halaman dayak'); this.cecer = kd.isi.filter(h => h.jenis === 'anak'); this.indukCecer = kd.isi[1]; this.barisan = []; this.jejak = []; this.lariT = 0; this.kabari = () => {}; const ks = { jenis: 'ayam', x: kd.x, z: kd.z, R: 2, isi: [] }; this.sahabat = this.tambah(scene, 'anak', 'kuning', ks, { skala: 1.5 }); this.sahabat.titip = 'simpan'; ks.isi.push(this.sahabat);
    // satu jala berisi semua bayangan kontak
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d = dot(v,v); gl_FragColor = vec4(.055,.035,.045, .52*exp(-d*3.2)*smoothstep(1.,.6,d)); }' });
    this.alas = new THREE.InstancedMesh(g, m, this.semua.length); this.alas.frustumCulled = false; this.alas.renderOrder = 1; scene.add(this.alas);
    for (const h of this.semua) { const k = h.kawan; for (let i = 0; i < 60; i++) { const a = r() * TAU, d = sqrt(r()) * k.R * .8; h.p.set(k.x + cos(a) * d, 0, k.z + sin(a) * d); if (h.induk) h.p.copy(h.induk.p).add(_z.set(h.sisi[0], 0, h.sisi[1])); if (this.boleh(h, h.p.x, h.p.z) && (h.induk || !this.semua.some(q => q !== h && q.st && q.jarak(h.p.x, h.p.z) < LEBAR[h.jenis] + LEBAR[q.jenis] + .5))) break; } h.p.y = pijakan(h.p.x, h.p.z, tinggi(h.p.x, h.p.z), .35).h; this.pilih(h, 0); h.t = r() * h.lama * .7; }
  }
  /** Rumput di tempat ternak lebih pendek karena dimakan dan diinjak. */
  pangkas(petak) { this.K.filter(k => k.jenis !== 'kucing').forEach((k, i) => petak[i]?.set(k.x, k.z, k.R + 2, k.jenis === 'sapi' ? .56 : .42)); }
  /** Jala dekat atau jauh, serta selubung bulu, menurut jarak kamera. */
  rinci(h, d, mutu) { const s = h.jenis === 'sapi', g = h.bentuk; if (!g.dekat) return; h.bulu ||= pasangBulu(h.jala, h.jenis, g.bulu); const dekat = h === this.disentuh || d < (s ? 15 : 8) + (h.jala.geometry === g.dekat ? 1.5 : 0); h.jala.geometry = dekat ? g.dekat : g.jauh; h.bulu.visible = dekat && !!mutu && d < (s ? 7.5 : 6) + (h.bulu.visible ? .5 : 0); }
  tambah(scene, jenis, rupa, k, q) { const h = new Hewan(scene, jenis, rupa, k, q); h.belokH = 0; h.no = this.semua.length; this.semua.push(h); return h; }
  /** Tempat yang boleh diinjak: tidak di air, tidak menembus benda, tidak menutupi papan, alas mini game, atau warga. */
  boleh(h, x, z) {
    const y = tinggi(x, z), r = LEBAR[h.jenis] * h.skala; if (y < 1.25 || abs(tinggi(x + .6, z) - tinggi(x - .6, z)) + abs(tinggi(x, z + .6) - tinggi(x, z - .6)) > .85) return false; const jl = jalanDi(x, z); if (h.jenis === 'sapi' && jl > .22) return false;
    for (const q of this.o.hindari) if (hypot(q.x - x, q.z - z) < (q.r || 1.2) + r) return false; _z.set(x, y, z); return !dorong(_z, r + .12, y + .2, y + 1);
  }
  /** Cari titik jelajah baru yang jalurnya bersih. */
  cari(h, dekat = 1.2, jauh = 99) {
    const k = h.kawan, bersih = (x, z, L) => { const n = Math.ceil(L / .9); for (let j = 1; j <= n; j++) { const a = h.p.x + (x - h.p.x) * j / n, b = h.p.z + (z - h.p.z) * j / n; if (!this.boleh(h, a, b)) return false; if (h.jenis === 'sapi' && this.disentuh && hypot(a - this.lensa.x, b - this.lensa.z) < 2.4) return false; if (h.jenis === 'sapi') for (const q of k.isi) if (q !== h) { const d = q.jarak(a, b); if (d < 1.7 && d < q.jarak(h.p.x, h.p.z)) return false; } } h.tuju.set(x, 0, z); return true; };
    for (let i = 0; i < 14; i++) { const a = R01() * TAU, d = sqrt(R01()) * k.R, x = k.x + cos(a) * d, z = k.z + sin(a) * d, L = h.jarak(x, z); if (L < dekat || L > jauh || h.jenis !== 'sapi' && i < 9 && jalanDi(x, z) < .25 && R01() < .7) continue; if (bersih(x, z, L)) return true; }
    // jauh dari rumah dan jalan lurusnya terhalang: maju sedikit demi sedikit, makin lama makin melebar
    if (h.jarak(k.x, k.z) > k.R) for (let i = 0; i < 12; i++) { const a = atan2(k.x - h.p.x, k.z - h.p.z) + antara(-1, 1) * (.4 + i * .2), L = antara(1.4, 4); if (bersih(h.p.x + sin(a) * L, h.p.z + cos(a) * L, L)) return true; } return false;
  }
  /** Pilih kegiatan berikutnya. */
  pilih(h, malam) {
    const a = R01(); if (h.jenis === 'sapi') {
      if (h.st === 'rebah' && R01() < .4) return h.ganti('tengok', antara(2, 4)); if (a < (malam > .6 ? .6 : .10) && !(h.kawan.isi.filter(q => q.st === 'rebah').length > 1 && malam < .6)) return h.ganti('rebah', antara(22, 48)); if (a < .30 && h.st !== 'tengok') return h.ganti('tengok', antara(2.4, 5)); if (a < .55 && h.st !== 'jalan' && this.cari(h, 2.5, 9)) return h.ganti('jalan', 16); return h.ganti('makan', antara(8, 18));
    }
    if (h.unggas) {
      if (malam > .7 && !h.induk) return h.ganti('duduk', antara(14, 30)); if (h.jago && a < .10 && h.st !== 'kokok') return h.ganti('kokok', 2.1); if (a < .45 && h.st !== 'patuk') return h.ganti('patuk', antara(2, 5)); if (a < .58 && h.jenis === 'ayam') return h.ganti('garuk', antara(.9, 1.7)); if (a < .70) return h.ganti('tegak', antara(.8, 2.2)); if (this.cari(h, .6, 5)) return h.ganti('jalan', 12); return h.ganti('patuk', antara(2, 4));
    }
    if (h.st === 'baring' && R01() < .75) return h.ganti('regang', 1.9); if (h.st === 'duduk' && a < .45) return h.ganti('jilat', antara(3, 6)); if (a < .22) return h.ganti('duduk', antara(4, 9)); if (a < (malam > .6 ? .55 : .34)) return h.ganti('baring', antara(12, 28)); if (this.cari(h, 1.5)) return h.ganti('jalan', 20); h.ganti('duduk', antara(3, 7));
  }
  /** Melangkah menuju (x, z). Mengembalikan jarak yang tersisa. */
  langkah(h, dt, x, z, laju, belok) {
    const dx = x - h.p.x, dz = z - h.p.z, L = hypot(dx, dz); if (h.buntu > .3 && !(h.sisihT > 0) && h.st !== 'lari') { h.sisih = this.boleh(h, h.p.x + sin(h.yaw + 1.2) * .7, h.p.z + cos(h.yaw + 1.2) * .7) ? 1.25 : -1.25; h.sisihT = .9; h.sisihN = (h.sisihN || 0) + 1; h.buntu = 0; } h.sisihT = (h.sisihT || 0) - dt; const d = putarD(atan2(dx, dz) + (h.sisihT > 0 ? h.sisih : 0) - h.yaw); h.vy += (jepit(d * 4.5, -belok, belok) - h.vy) * (1 - exp(-dt * 9)); const v = laju * halus(1.7, .5, abs(d)) * halus(0, h.jenis === 'sapi' ? .7 : .25, L + .06); h.v += (v - h.v) * (1 - exp(-dt * (h.jenis === 'sapi' ? 3 : 9))); return L;
  }
  maju(dt, T, o) {
    dt = max(0, dt);
    const { cam, pemain, malam = 0 } = o; this.orang = pemain; this.lensa = cam; this.tik++; this.sela -= dt; if (this.pakan && (this.pakan.t -= dt) < 0) this.pakan = null; const pj = pemain ? hypot(pemain.v.x, pemain.v.z) : 0; this.urusTitip(dt, pemain, pj);
    for (const h of this.semua) {
      if (h.titip === 'simpan') { h.akar.visible = false; continue; }
      const jauh = hypot(h.p.x - cam.x, h.p.z - cam.z), batas = h.titip ? 42 : PANDANG[h.jenis] * (o.mutu ? 1 : .72); if (h.jenis === 'sapi') { let l = 9; if (jauh < 3) for (const [a] of BADAN) l = min(l, hypot(h.p.x + sin(h.yaw) * a * h.skala - cam.x, h.p.z + cos(h.yaw) * a * h.skala - cam.z)); if (h !== this.disentuh && this.disentuh && l < 1.32) h.tutup = 1; else if (l > 1.7 || h === this.disentuh) h.tutup = 0; } // sapi lain yang menempel lensa disembunyikan selama adegan
      if (h.bentuk) this.rinci(h, jauh / h.skala, o.mutu);
      h.akar.visible = jauh < batas && !h.tutup && !(h.jenis === 'sapi' && jauh < 8 && h !== this.disentuh && o.halang?.(h.p.x - cam.x, h.p.z - cam.z)); if (jauh > batas) continue; h.jala.castShadow = jauh < (h.jenis === 'sapi' ? 55 : 24);
      h.sisa += dt; if (jauh > 30 && (this.tik + h.no) % 2) continue; const d = min(h.sisa, .1); h.sisa = 0; const lj = pemain ? h.jarak(pemain.p.x, pemain.p.z) : 99, setara = pemain && abs(pemain.p.y - h.p.y) < 2; h.titip ? this.pikirTitip(h, d, T, lj, setara ? pj : 0, setara, pemain) : this.pikir(h, d, T, lj, setara ? pj : 0, setara, pemain, malam); if (!h.susuri) this.pindah(h, d); gerakkan(h, d, T);
      // suara sekali-sekali, tidak pernah bertumpuk
      if (pemain && !h.titip && this.sela < 0 && lj < 22 && R01() < d * .05 && h.st !== 'rebah' && h.st !== 'baring' && h.st !== 'duduk') { this.sela = antara(3.5, 8); this.bunyi(h, lj); }
    }
    this.letakBayang();
  }
  bunyi(h, d, jenis) { const S = this.o.suara, v = halus(26, 2, d); if (v <= .01) return; if (jenis) S[jenis]?.(v); else if (h.jenis === 'sapi') S.sapi(v * .8, h.kecil < 1 ? 1.5 : h.rupa === 'hitam' ? .85 : 1); else if (h.jenis === 'ayam') S.ayam(v * .8); else if (h.jenis === 'anak') S.anakAyam(v * .8); else S.kucing(v * .7); }
  pikir(h, dt, T, lj, laju, setara, pemain, malam) {
    h.t += dt; const kePemain = () => putarD(atan2(pemain.p.x - h.p.x, pemain.p.z - h.p.z) - h.yaw); let lihat = 0; if (pemain && setara && lj < 6) { const a = kePemain(); if (abs(a) < 2.2) lihat = jepit(a / 1.4, -1, 1); } h.lihat += (lihat - h.lihat) * (1 - exp(-dt * 4)); h.vy *= exp(-dt * 6); const diam = () => { h.v *= exp(-dt * (h.jenis === 'sapi' ? 4 : 10)); };
    if (h.unggas) {
      const kaget = pemain && setara && (lj < 1.15 && laju > .4 || lj < 2.7 && laju > 3.4) && !(this.pakan && laju < 3.4) && !(this.barisan.length && h === this.indukCecer) && !(h.betah > this.tik); if (kaget && h.st !== 'lari') { h.ganti('lari', antara(1.1, 1.8)); const a = atan2(h.p.x - pemain.p.x, h.p.z - pemain.p.z) + antara(-.6, .6); h.arah = a; if (h.jenis === 'ayam') { h.lonjak = .36; this.o.percik(h.p.x, h.p.y + .3, h.p.z, 5, { warna: [WARNA_AYAM[h.rupa].badan, '#fff3e0'], laju: 1.2, naik: 1.4, g: 1.1, umur: 1.1, ukuran: .07, r: .1 }); } if (this.kagetT === undefined || T - this.kagetT > .5) { this.kagetT = T; this.o.suara[h.jenis === 'anak' ? 'anakAyam' : 'ayamKaget'](halus(16, 1, lj)); } }
      if (h.st === 'lari') { if (h.t > h.lama && lj > 3.4 || h.t > 4) { h.ganti('tegak', antara(.6, 1.6)); return; } const k = h.kawan, pulang = hypot(h.p.x - k.x, h.p.z - k.z) > k.R + 2.5; if (pulang) h.arah = atan2(k.x - h.p.x, k.z - h.p.z) + sin(T * 3 + h.fase) * .5; if (h.buntu > .15) { h.arah += antara(1.2, 2.2) * (R01() < .5 ? 1 : -1); h.buntu = 0; } this.langkah(h, dt, h.p.x + sin(h.arah) * 3, h.p.z + cos(h.arah) * 3, h.jenis === 'anak' ? 2.4 : 3.5, 9); return; }
      if (this.pakan && h.jarak(this.pakan.x, this.pakan.z) < 13) { const p = this.pakan; h.pakanA ??= R01() * TAU; const r = h.jenis === 'anak' ? .35 : .62, L = this.langkah(h, dt, p.x + sin(h.pakanA) * r, p.z + cos(h.pakanA) * r, h.jenis === 'anak' ? 1.6 : 2.1, 8); if (L < .16) { diam(); const a = putarD(atan2(p.x - h.p.x, p.z - h.p.z) - h.yaw); h.vy = a * 6; if (h.st !== 'pakan') h.ganti('pakan', 99); } else if (h.st !== 'jalan') h.ganti('jalan', 20); return; } if (h.st === 'pakan') { h.pakanA = undefined; this.pilih(h, malam); }
      if (h.induk) { const m = h.induk, s = sin(m.yaw), c = cos(m.yaw), x = m.p.x + c * h.sisi[0] + s * h.sisi[1], z = m.p.z - s * h.sisi[0] + c * h.sisi[1], L = h.jarak(x, z); if (L > (h.susul ? .12 : .45)) { h.susul = 1; this.langkah(h, dt, x, z, jepit(L * 2.2, .3, 1.9), 9); if (h.st !== 'jalan') h.ganti('jalan', 30); } else { h.susul = 0; diam(); if (h.st !== 'patuk' && h.st !== 'tegak' && h.st !== 'duduk' || h.t > h.lama) h.ganti(m.st === 'duduk' ? 'duduk' : R01() < .7 ? 'patuk' : 'tegak', antara(1, 3)); } return; }
      if (h.st === 'kokok' && h.t - dt < .35 && h.t >= .35) { this.bunyi(h, lj, 'kokok'); this.sela = 6; }
    }
    if (h.jenis === 'sapi') {
      if (pemain && setara && lj < 3.1 && (h.st === 'makan' || h.st === 'jalan') && !(h.jenuh > 0)) { h.ganti('tengok', antara(3, 5)); h.jenuh = 14; } h.jenuh = (h.jenuh || 0) - dt; if (h.st === 'makan') { if (lj < 16 && h.t > 1.5 && sin((T + h.fase) * 2.1) > .9 && !(h.renggut > T)) { h.renggut = T + 1.5; const j = .92 * h.skala; this.o.percik(h.p.x + sin(h.yaw + h.S.ky) * j, h.p.y + .14, h.p.z + cos(h.yaw + h.S.ky) * j, 3, { warna: ['#7fb243', '#a5cc5a'], laju: .5, naik: .8, g: 3, umur: .7, ukuran: .055, r: .07 }); } const m = sin(T * .5 + h.fase) > .72; h.v += ((m ? .16 : 0) - h.v) * (1 - exp(-dt * 2)); h.vy += (m ? sin(h.fase * 3 + Math.floor(T / 9)) * .22 - h.vy : -h.vy) * (1 - exp(-dt * 2)); if (m && (h.buntu > .1 || !this.boleh(h, h.p.x + sin(h.yaw) * 1.1, h.p.z + cos(h.yaw) * 1.1) || hypot(h.p.x + sin(h.yaw) - h.kawan.x, h.p.z + cos(h.yaw) - h.kawan.z) > h.kawan.R)) { h.v *= exp(-dt * 12); if (h.t > 3 && this.cari(h, 2.5, 9)) return h.ganti('jalan', 16); } }
    }
    if (h.jenis === 'kucing') {
      if (h.st === 'ikut') { if (!pemain || h.t > h.lama || lj > 14 || h.sisihN > 4 || !setara) return h.ganti('duduk', antara(3, 6)); const s = sin(pemain.ry), c = cos(pemain.ry), x = pemain.p.x - s * .9 + c * .8, z = pemain.p.z - c * .9 - s * .8; if (lj > 2 || laju > 1) this.langkah(h, dt, x, z, jepit(h.jarak(x, z) * 2.2, .5, 5.4), 8); else { diam(); h.vy = kePemain() * 2.5; } return; }
      const ayam = h.st === 'jalan' && T - (h.incarT || -30) > 25 && this.semua.find(q => q.unggas && !q.titip && q.jarak(h.p.x, h.p.z) < 5); if (ayam) { h.incarT = T; h.mangsa = ayam; h.ganti('incar', antara(3, 5)); } if (h.st === 'incar') { const L = this.langkah(h, dt, h.mangsa.p.x, h.mangsa.p.z, .38, 3); if (L < 1.3) { h.mangsa.st !== 'lari' && (h.mangsa.ganti('lari', 1.2), h.mangsa.arah = atan2(h.mangsa.p.x - h.p.x, h.mangsa.p.z - h.p.z)); return h.ganti('duduk', antara(3, 6)); } }
    }
    if (h.st === 'jalan') { const L = this.langkah(h, dt, h.tuju.x, h.tuju.z, h.jenis === 'sapi' ? (h.kecil < 1 ? .95 : .72) : h.unggas ? .52 : .85, h.jenis === 'sapi' ? .9 : 4); if (L < (h.jenis === 'sapi' ? .55 : .2) || h.buntu > .7 || h.sisihN > 2) return this.pilih(h, malam); }
    else if (h.st === 'elus' || h.st === 'suap') { diam(); h.vy = h.yawT === undefined ? 0 : jepit(putarD(h.yawT - h.yaw) * 5, h.jenis === 'sapi' ? -.95 : -3.2, h.jenis === 'sapi' ? .95 : 3.2); }
    else if (h.st !== 'makan' && h.st !== 'incar') diam();
    if (h.rapat > 0 && this.disentuh !== h) h.rapat = max(0, h.rapat - dt * 1.3); if (h.t > h.lama) this.pilih(h, malam);
  }
  /* ---------- Titipan Warga: h.titip = 'simpan' (tidak ada), 'hilang', 'ikut', 'nunggu', 'sahabat', 'diam' ---------- */
  /** Samakan keadaan anak ayam dengan kemajuan titipan. keadaan(i): '' sudah di rumah, 'hilang' menunggu ditemukan, 'simpan' belum tampak. */
  aturCecer(letak, keadaan) {
    this.cecer.forEach((h, i) => {
      const s = keadaan(i); h.asalCecer = letak[i]; if (s === (h.titip || '') || s === 'hilang' && (h.titip === 'ikut' || h.titip === 'nunggu')) return; this.lepasBaris(h); h.titip = s; h.lonjak = 0; if (s) this.taruh(h, ...letak[i]); else { const m = this.indukCecer.p; this.taruh(h, m.x + h.sisi[0], m.z + h.sisi[1]); }
    });
  }
  taruh(h, x, z, y = tinggi(x, z) + .4) { h.p.set(x, pijakan(x, z, y).h, z); h.v = h.vy = 0; h.rumah = { x, z }; h.ganti('tegak', 1.5); }
  lepasBaris(h) { const i = this.barisan.indexOf(h); if (i >= 0) this.barisan.splice(i, 1); h.susuri = 0; }
  /** Jejak langkah pemain, lalu siapa yang masih bisa mengikutinya. */
  urusTitip(dt, pemain, laju) {
    const J = this.jejak, B = this.barisan, s = this.sahabat, p = pemain?.p, pijak = pemain && (pemain.darat || !pemain.renang && !pemain.melayang); if (p) { const a = J[0], d = a ? hypot(a.x - p.x, a.z - p.z) : 9; if (d > 4 && a) J.length = 0; if (pijak && d > .22) { J.unshift({ x: p.x, y: p.y, z: p.z }); if (J.length > 44) J.pop(); } }
    this.lariT = pemain && laju > 8.4 ? this.lariT + dt : 0; if (B.length && (!pemain || this.lariT > .3 || pemain.renang || pemain.melayang || B[0].jarak(p.x, p.z) > 11)) { for (const h of [...B]) { this.lepasBaris(h); h.titip = 'nunggu'; h.rumah = { x: h.p.x, z: h.p.z }; h.ganti('tegak', 2); } this.kabari('nunggu'); }
    for (const h of [...B]) if (h.jarak(this.indukCecer.p.x, this.indukCecer.p.z) < 3.4) { this.lepasBaris(h); h.titip = ''; h.betah = this.tik + 600; h.ganti('jalan', 30); this.kabari('pulang', h); break; }
    // Si Kuning menghilang saat pemain berenang, melayang, atau berpindah jauh, lalu muncul lagi di dekatnya
    if (s.titip === 'sahabat' || s.titip === 'pergi') { const bisa = pemain && !pemain.renang && !pemain.melayang && s.jarak(p.x, p.z) < 9 && abs(s.p.y - p.y) < 5; if (s.titip === 'sahabat' && !bisa) { s.titip = 'pergi'; s.pulangT = .7; } else if (s.titip === 'pergi') { s.akar.visible = false; if (pemain && pemain.darat) s.pulangT -= dt; if (s.pulangT < 0) { const c = cos(pemain.ry), n = sin(pemain.ry); this.taruh(s, p.x - n * .7 + c * .5, p.z - c * .7 - n * .5, p.y + .3); if (abs(s.p.y - p.y) > .8) this.taruh(s, p.x, p.z, p.y + .3); s.titip = 'sahabat'; s.lonjak = .36; this.o.percik(s.p.x, s.p.y + .2, s.p.z, 9, { warna: ['#ffe27a', '#fff6d8'], laju: 1.2, naik: 1.2, g: 2, umur: .7, ukuran: .10 }); } } }
  }
  /** Titik di jejak pemain, L meter di belakangnya. */
  diJejak(p, L) { let x = p.x, y = p.y, z = p.z; for (const q of this.jejak) { const d = hypot(q.x - x, q.z - z); if (d >= L && d > .001) { const k = L / d; return { x: x + (q.x - x) * k, y: y + (q.y - y) * k, z: z + (q.z - z) * k }; } L -= d; x = q.x; y = q.y; z = q.z; } return { x, y, z }; }
  /** Mengikuti pemain di atas jejaknya sendiri, jadi tidak pernah tersangkut tembok atau tangga. */
  susul(h, dt, T, pemain, L, geser) {
    const q = this.diJejak(pemain.p, L), c = cos(pemain.ry), n = sin(pemain.ry), x = q.x + c * geser, z = q.z - n * geser, dx = x - h.p.x, dz = z - h.p.z, d = hypot(dx, dz), e = 1 - exp(-dt * 10); h.susuri = 1; const jalan = d > (h.jalanS ? .10 : .34); h.jalanS = jalan; h.v += ((jalan ? min(14, .5 + d * 4.6) : 0) - h.v) * e; const m = min(d, h.v * dt); if (d > .001) { h.p.x += dx / d * m; h.p.z += dz / d * m; }
    const y = pijakan(h.p.x, h.p.z, max(h.p.y, q.y) + .1, .5).h; h.p.y += (y - h.p.y) * (abs(y - h.p.y) > .9 ? 1 : 1 - exp(-dt * 18)); const a = putarD((jalan ? atan2(dx, dz) : atan2(pemain.p.x - h.p.x, pemain.p.z - h.p.z)) - h.yaw); h.vy = jepit(a * 9, -12, 12); h.yaw += h.vy * dt; h.belokH += (jepit(h.vy * .35, -1, 1) - h.belokH) * e; if (h.lonjak > 0) h.lonjak -= dt; h.naik = h.lonjak > 0 ? sin(PI * (1 - h.lonjak / .36)) * .3 : h.v > 2 ? abs(sin(T * 15 + h.fase)) * .05 : 0; h.miringD = h.miringS = 0; h.akar.rotation.set(0, h.yaw, 0); h.jala.position.y = h.naik / h.skala; if (jalan) { if (h.st !== 'jalan') h.ganti('jalan', 99); } else if (h.st === 'jalan' || h.t > h.lama) h.ganti(R01() < .45 ? 'patuk' : 'tegak', antara(1, 3)); return d;
  }
  pikirTitip(h, dt, T, lj, laju, setara, pemain) {
    h.t += dt; if (h.titip === 'diam' || !pemain) { h.susuri = 0; h.v *= exp(-dt * 10); h.vy = 0; if (h.t > h.lama) h.ganti('tegak', 3); return; }
    if (h.titip === 'sahabat') { this.susul(h, dt, T, pemain, 1.15, .42); if ((h.cicitT = (h.cicitT ?? 6) - dt) < 0) { h.cicitT = antara(9, 20); this.o.suara.anakAyam(.5); } return; }
    if (h.titip === 'ikut') { this.susul(h, dt, T, pemain, .85 + this.barisan.indexOf(h) * .46, 0); return; }
    // tercecer atau menunggu: berputar kecil di tempatnya, menoleh pada pemain yang mendekat
    h.vy *= exp(-dt * 6); const R = h.rumah; if (setara && lj < 5.5 && laju > 8.4 && h.st !== 'lari') { h.ganti('lari', 1.1); h.lonjak = .36; h.arah = atan2(h.p.x - pemain.p.x, h.p.z - pemain.p.z) + antara(-.5, .5); this.o.suara.anakAyam(1); if (!(T - this.takutT < 6)) { this.takutT = T; this.kabari('takut', h); } }
    if (h.st === 'lari') { this.langkah(h, dt, h.p.x + sin(h.arah) * 3, h.p.z + cos(h.arah) * 3, h.jarak(R.x, R.z) < 2.4 ? 2.4 : 0, 9); if (h.t > h.lama) h.ganti('tegak', 1); return; }
    if (setara && lj < 2.3 && laju < 8.4) { h.titip = 'ikut'; h.lonjak = .36; this.barisan.push(h); this.barisan.sort((a, b) => a.jarak(pemain.p.x, pemain.p.z) - b.jarak(pemain.p.x, pemain.p.z)); this.kabari('ikut', h); return; }
    if (h.jarak(R.x, R.z) > 1.1 && h.st !== 'jalan') h.ganti('jalan', 9); if (h.st === 'jalan') { if (this.langkah(h, dt, R.x, R.z, .8, 6) < .3 || h.t > h.lama) { h.rumah = { x: h.p.x, z: h.p.z }; h.ganti('tegak', 1); } return; } h.v *= exp(-dt * 10); if (lj < 8) h.vy = jepit(putarD(atan2(pemain.p.x - h.p.x, pemain.p.z - h.p.z) - h.yaw) * 3, -4, 4); if (h.t > h.lama) h.ganti(R01() < .4 ? 'patuk' : 'tegak', antara(1, 2.6));
  }
  pindah(h, dt) {
    const p = h.p; h.yaw += h.vy * dt; h.belokH += (jepit(h.vy * (h.jenis === 'sapi' ? 1 : .35), -1, 1) - h.belokH) * (1 - exp(-dt * 6)); const x = p.x + sin(h.yaw) * h.v * dt, z = p.z + cos(h.yaw) * h.v * dt, r = LEBAR[h.jenis] * h.skala, a = pijakan(x, z, p.y, .35).h;
    if (h.v > .02 && (a < .9 || abs(a - p.y) > .4)) { h.buntu += dt * 4; h.v *= .5; } else { _z.set(x, a, z); if (dorong(_z, r, a + .2, a + .9)) h.buntu += dt; else h.buntu = max(0, h.buntu - dt * .5); p.x = _z.x; p.z = _z.z; }
    if (h.jenis === 'sapi') this.jauhi(h, dt); else if (h.st !== 'baring') for (const q of h.kawan.isi) if (q !== h && !(h.induk && q === h.induk)) { const dx = p.x - q.p.x, dz = p.z - q.p.z, m = (LEBAR[h.jenis] * h.skala + LEBAR[q.jenis] * q.skala) * .9, L = hypot(dx, dz); if (L < m && L > .001) { const s = min((m - L), dt * .8) / L; p.x += dx * s; p.z += dz * s; } }
    const y = pijakan(p.x, p.z, p.y, .35).h; p.y = abs(y - p.y) > .6 ? y : p.y + (y - p.y) * (1 - exp(-dt * 14)); if (h.lonjak > 0) h.lonjak -= dt; const naik = h.lonjak > 0 ? sin(PI * (1 - h.lonjak / .36)) * .34 : 0;
    // badan mengikuti kemiringan tanah
    const L = h.jenis === 'sapi' ? .55 : .14, s = sin(h.yaw), c = cos(h.yaw), lantai = y - tinggi(p.x, p.z) > .06, md = lantai ? 0 : atan2(tinggi(p.x - s * L, p.z - c * L) - tinggi(p.x + s * L, p.z + c * L), 2 * L), ms = lantai ? 0 : atan2(tinggi(p.x + c * L * .4, p.z - s * L * .4) - tinggi(p.x - c * L * .4, p.z + s * L * .4), .8 * L), k = 1 - exp(-dt * 6); h.miringD += (jepit(md, -.35, .35) - h.miringD) * k; h.miringS += (jepit(ms, -.25, .25) - h.miringS) * k;
    h.akar.rotation.set(h.miringD, h.yaw, h.miringS); h.naik = naik; h.jala.position.y = naik; if (h.bulu) h.bulu.position.y = naik;
  }
  /** Sapi badannya panjang: jarak dihitung dari pantat sampai moncong (BADAN), bukan dari titik tengahnya. Yang rebah, dielus, atau disuapi tidak bergeser. */
  jauhi(h, dt) {
    if (h.st === 'rebah' || h.st === 'elus' || h.st === 'suap') return; const p = h.p; let m = .14, ux = 0, uz = 0; const s = sin(h.yaw) * h.skala, c = cos(h.yaw) * h.skala;
    const cek = (x, z, r) => { for (const [a, l] of BADAN) { const dx = p.x + s * a - x, dz = p.z + c * a - z, L = hypot(dx, dz), d = L - r - l * h.skala; if (d < m && L > .001) { m = d; ux = dx / L; uz = dz / L; } } };
    for (const q of h.kawan.isi) if (q !== h && h.jarak(q.p.x, q.p.z) < 3.2) { const sq = sin(q.yaw) * q.skala, cq = cos(q.yaw) * q.skala; for (const [a, l] of BADAN) cek(q.p.x + sq * a, q.p.z + cq * a, l * q.skala); }
    if (this.disentuh && this.disentuh !== h && this.orang) { cek(this.orang.p.x, this.orang.p.z, .42); // jangan mendesak pemain yang sedang mengelus
      const x = p.x + s * .8 - this.lensa.x, z = p.z + c * .8 - this.lensa.z; if (hypot(x, z) < 1.7 && x * s + z * c < 0) { h.v *= exp(-dt * 8); h.buntu += dt * 5; } } // jangan lewat tepat di depan kamera
    if (m < .14) { const g = min(.14 - m, dt * 1.1); p.x += ux * g; p.z += uz * g; if (h.st === 'jalan' || h.st === 'makan') h.buntu += dt * 2.5; }
  }
  letakBayang() {
    const q = this._q ||= new THREE.Object3D(); q.rotation.order = 'YXZ'; this.semua.forEach((h, i) => { if (!h.akar.visible) q.scale.setScalar(0); else { const [a, b] = { sapi: [.50, .95], ayam: [.21, .27], anak: [.22, .25], kucing: [.17, .36] }[h.jenis], k = h.skala * (1 - (h.naik || 0)); q.position.copy(h.p).y += .03; q.rotation.set(h.miringD, h.yaw, h.miringS); q.scale.set(a * k, 1, b * k); } q.updateMatrix(); this.alas.setMatrixAt(i, q.matrix); }); this.alas.instanceMatrix.needsUpdate = true;
  }
  /** Sapi itu padat: geser pemain keluar dari badannya. h.rapat: 1 saat ia sedang dielus, jadi pemain boleh merapat ke lehernya. */
  dorong(p) { for (const h of this.semua) if (h.jenis === 'sapi' && abs(h.p.y - p.y) < 1.2) { const s = sin(h.yaw), c = cos(h.yaw), a = jepit((p.x - h.p.x) * s + (p.z - h.p.z) * c, -.42 * h.skala, .55 * h.skala), x = h.p.x + s * a, z = h.p.z + c * a, dx = p.x - x, dz = p.z - z, d = hypot(dx, dz), r = .34 * h.skala + .30 - (h.rapat || 0) * .38; if (d < r && d > .001) { p.x = x + dx / d * r; p.z = z + dz / d * r; } } }
  /** Hewan terdekat yang bisa disapa. */
  dekat(p) {
    let b = null, bd = 9; for (const h of this.semua) { if (h.jenis === 'anak' || !h.akar.visible || abs(h.p.y - p.y) > 1.4 || h.st === 'elus' || h.st === 'suap' || h.st === 'lari') continue; const d = h.jarak(p.x, p.z) - (h.jenis === 'sapi' ? .45 : 0), r = h.jenis === 'ayam' ? 3.4 : h.jenis === 'sapi' ? 1.35 : 1.6, n = d + (h.jenis === 'ayam' ? 2 : 0); if (d < r && n < bd && !(h.jenis === 'ayam' && this.pakan)) { bd = n; b = h; } }
    return b && { h: b, t: b.jenis === 'ayam' ? 'Beri makan ayam' : `Elus ${NAMA[b.jenis]}`, t2: b.jenis === 'sapi' ? 'Beri rumput' : '' };
  }
  /** Taburkan pakan ayam di depan pemain. Mengelus dan menyuapi diatur di elus.js. */
  taburPakan(pemain) {
    const S = this.o.suara, s = sin(pemain.ry), c = cos(pemain.ry), x = pemain.p.x + s * 1.9 - c * 1.0, z = pemain.p.z + c * 1.9 + s * 1.0, y = pijakan(x, z, pemain.p.y, .35).h; this.pakan = { x, z, t: 9 }; for (const q of this.semua) q.pakanA = undefined; this.o.percik(x, y + .7, z, 26, { warna: ['#f4cf5a', '#fff0b0', '#d9a03a'], laju: 1.5, naik: 1.1, g: 6, umur: .9, ukuran: .06, r: .25 }); S.pakan(); S.ayam(.5);
  }
}
