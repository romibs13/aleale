// Gelanggang gasing di barat Bundaran Ale-Ale: warga dari anak sampai kakek bermain gasing bergantian.
// Yang tampak di sini hanya tontonan yang hidup; permainannya sendiri ada di main/gasing/ dan baru dimuat saat dibuka.
import * as THREE from 'three';
import { jepit, campur, halus, rias, tinggi } from './dunia.js';
import { GELANGGANG as G } from './zona.js';
import { buatTokoh, animasiTokoh, tanganKe } from './tokoh.js';
import { Gasing, Tali, adu, buatTanahGasing } from './gasing.js';

const V3 = THREE.Vector3, { sin, cos, max, min, abs, hypot, exp, atan2, random, PI } = Math, TAU = PI * 2;
const putarD = a => atan2(sin(a), cos(a)), _a = new V3(), _b = new V3(), _c = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), ATAS = new V3(0, 1, 0);
/* Letak terhadap pusat gelanggang: x ke timur (arah Bundaran), z ke selatan. */
const PEMAIN = [['gasP1', 'leban', -2.75, -2.35], ['gasB1', 'belian', 1.0, 3.70]];
const PENONTON = [['gasA1', -3.70, .75, 1], ['gasA3', -3.30, 1.95, 1], ['gasA4', .15, -3.75, 0], ['gasP2', 1.45, -4.15, 0], ['gasI1', -4.55, -.45, 0]];
const LATIHAN = ['gasA2', 'kecil', 4.15, -3.55, -2.35];

/** Titik di telapak tangan n. maju: sejauh apa ke arah jari. */
export function telapak(t, n, o, maju = .055, dalam = .02) { const h = t.b['tangan' + n]; h.updateWorldMatrix(true, false); return o.set(n === 'L' ? -dalam : dalam, -maju, .004).applyMatrix4(h.matrixWorld); }
/** Letakkan gasing di tangan: k 0 = ditopang tangan kiri saat dililit, 1 = digenggam tangan kanan saat hendak dilempar. */
export function genggam(t, g, k, condong = .22) {
  telapak(t, 'L', _a, .060, .012); _a.y -= g.tinggi * .16; telapak(t, 'R', _b, .066, .020); t.b.tanganR.getWorldQuaternion(_q); _c.set(0, -1, 0).applyQuaternion(_q); _b.addScaledVector(_c, g.tinggi * .30).addScaledVector(ATAS, -g.tinggi * .35); _a.lerp(_b, k);
  const ry = t.akar.rotation.y; _e.set(campur(condong, -.75, k), ry, campur(-.10, .35, k), 'YXZ'); g.pegang(_a, _q.setFromEuler(_e)); g.badan.rotation.y = 0;
}

/** Bendera segitiga di antara tiang bambu; ujungnya melambai. */
export function buatBendera(scene) {
  const T = G.TIANG.map(([x, z]) => [G.x + x, tinggi(G.x + x, G.z + z) + G.tinggiTiang - .12, G.z + z]), pos = [], col = [], ayun = [], W = ['#c8372b', '#f1bd3c', '#f4ecd8', '#1f7a68', '#2f6ba6'].map(c => new THREE.Color(c)), tali = []; let n = 0;
  for (let i = 0; i < T.length - 1; i++) { const [a, b] = [T[i], T[i + 1]], L = hypot(b[0] - a[0], b[2] - a[2]), m = Math.round(L / .42), di = t => [campur(a[0], b[0], t), campur(a[1], b[1], t) - sin(t * PI) * L * .085, campur(a[2], b[2], t)]; for (let k = 0; k <= 16; k++) tali.push(di(k / 16)); tali.push(null);
    for (let k = 0; k < m; k++) { const p = di((k + .18) / m), q = di((k + .86) / m), c = W[n++ % 5], h = .40, x = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - h, (p[2] + q[2]) / 2], S = 3; const r = (t, s) => { const l = [campur(p[0], q[0], s), campur(p[1], q[1], s), campur(p[2], q[2], s)]; return l.map((v, j) => campur(v, x[j], t)); }; for (let j = 0; j < S; j++) { const t0 = j / S, t1 = (j + 1) / S, A = r(t0, 0), B = r(t0, 1), C = r(t1, 0), D = r(t1, 1); for (const [v, t] of j === S - 1 ? [[A, t0], [C, t1], [B, t0]] : [[A, t0], [C, t1], [B, t0], [B, t0], [C, t1], [D, t1]]) { pos.push(...v); col.push(c.r, c.g, c.b); ayun.push(t, n); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aAyun', new THREE.Float32BufferAttribute(ayun, 2)); g.computeVertexNormals();
  const m = rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { rim: .3, vPars: 'attribute vec2 aAyun; varying float vK;', vBody: '{ float k = aAyun.x, s = sin(uT*2.6 + aAyun.y*1.3) + .5*sin(uT*4.7 + aAyun.y*2.1), a = .5 + .5*sin(uT*.6 + aAyun.y*.21); transformed.x += (.05 + .10*a)*s*k; transformed.z += (.10 + .13*a)*s*k; transformed.y += abs(s)*.04*k; vK = k; }', fPars: 'varying float vK;', warna: 'diffuseColor.rgb *= (.80+.24*texture2D(uNoise, vW.xy*.9).r)*(1.-.25*smoothstep(.06,.0,vK));', akhir: 'outgoingLight += diffuseColor.rgb*vec3(.55,.42,.28)*(1.-uMalam);' });
  const j = new THREE.Mesh(g, m); j.castShadow = true; scene.add(j); const tp = [], ti = []; for (let i = 0; i < tali.length; i++) { const q = tali[i] || tali[i - 1], k = tp.length / 3; tp.push(q[0], q[1] - .010, q[2], q[0], q[1] + .012, q[2]); if (tali[i] && tali[i + 1]) ti.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setIndex(ti); tg.computeVertexNormals(); const tm = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#3a2c22', side: THREE.DoubleSide })); scene.add(tm); return [j, tm];
}

export class Gelanggang {
  constructor(scene, o) {
    this.scene = scene; this.o = o; this.y = tinggi(G.x, G.z); this.pusat = new V3(G.x, this.y, G.z); this.waktu = 0; this.warga = []; this.aktif = true; this.sorak = 0; this.fokus = new V3().copy(this.pusat);
    this.tanah = buatTanahGasing(3, { x: G.x, y: this.y, z: G.z }); scene.add(this.tanah); this.hias = buatBendera(scene);
    const orang = (rupa, x, z, ry) => { const t = buatTokoh(rupa); t.akar.position.set(G.x + x, this.y, G.z + z); t.akar.rotation.y = ry ?? atan2(-x, -z); scene.add(t.akar); this.warga.push(t); return t; }, og = { lantai: this.y, pusat: this.pusat };
    this.P = PEMAIN.map(([rupa, jenis, x, z], i) => ({ t: orang(rupa, x, z), i, rumah: new V3(G.x + x, this.y, G.z + z), hadap: atan2(-x, -z), g: new Gasing(scene, jenis, { ...og, liar: .10 }), k: i ? 'nonton' : 'lilit', u: 0, sudut: 0, lil: i ? 0 : .35, rendah: 0, pindah: 0, laju: 0 }));
    this.S = PENONTON.map(([rupa, x, z, rendah], i) => ({ t: orang(rupa, x, z), rendah, tepuk: 0, dasar: atan2(-x, -z), n: i, lompat: 0, samping: 0 }));
    { const [rupa, jenis, x, z, ry] = LATIHAN; this.L = { t: orang(rupa, x, z, ry), g: new Gasing(scene, jenis, { lantai: this.y, pusat: new V3(G.x + x + sin(ry) * .95, this.y, G.z + z + cos(ry) * .95), cekung: 1.4 }), k: 'lilit', u: 0, lil: .2, sudut: 0, rendah: 0, hadap: ry, rumah: new V3(G.x + x, this.y, G.z + z) }; }
    this.tali = new Tali(scene, { n: 14, r: .0085 }); this.tali2 = new Tali(scene, { n: 10, r: .0075 }); this.tali.lantai = this.tali2.lantai = this.y;
    this.P[1].g.taruh(G.x + .1, G.z - .1, .85); this.P[1].g.aus = .25; this.giliran = 0; this.jeda = 0;
  }
  debu(x, z, n, k = 1) { this.o.percik(x, this.y + .04, z, n, { warna: ['#b98f62', '#cda678', '#9a7448'], laju: 1.1 * k, naik: .5 * k, g: 2.2, umur: .7, ukuran: .11, r: .06 }); }
  suara(nama, k = 1) { const v = halus(24, 4, this.jarak) * k; if (v > .02) this.o.suara[nama]?.(v); }
  beradu(h) { this.debu(h.x, h.z, 5 + h.k * 7 | 0, .8 + h.k * .6); this.o.percik(h.x, this.y + .13, h.z, 3 + h.k * 5 | 0, { warna: ['#ffe2a6', '#e8b46a'], laju: 2.2, naik: 1.2, g: 8, umur: .35, ukuran: .055, terang: 1.6 }); this.suara('gasingAdu', jepit(.3 + h.k * .6, 0, 1)); }

  /** Dipanggil tiap bingkai. cam: letak kamera, halang(x, z): warga yang menutupi pemain dari kamera. */
  maju(dt, T, cam, halang) {
    const d = this.jarak = hypot(cam.x - G.x, cam.z - G.z), dekat = d < 66; if (dekat !== this.aktif) { this.aktif = dekat; for (const t of this.warga) t.akar.visible = dekat; for (const p of [...this.P, this.L]) p.g.tampak(dekat); this.tali.jala.visible = this.tali2.jala.visible = false; for (const h of this.hias) h.visible = dekat; } if (!dekat) return;
    this.waktu += dt; this.sorak = max(0, this.sorak - dt); this.T = T; const [A, B] = this.P, cepat = d > 34;
    for (const p of this.P) this.majuPemain(p, this.P[1 - p.i], dt);
    for (const p of this.P) { const s = p.g.maju(dt); if (s === 'mendarat') this.debu(p.g.p.x, p.g.p.z, 8); if (s === 'roboh') this.debu(p.g.p.x, p.g.p.z, 4, .6); }
    if (A.g.keadaan !== 'pegang' && B.g.keadaan !== 'pegang') this.sentuhan(A, B);
    // pandangan warga mengikuti gasing yang sedang jadi pusat perhatian
    const S = this.P[this.giliran], lawan = this.P[1 - this.giliran]; _a.copy(S.k === 'lempar' && S.u < .58 ? S.t.akar.position : lawan.g.keadaan === 'pegang' ? S.g.p : lawan.g.p); this.fokus.lerp(_a, 1 - exp(-dt * 5));
    if (!cepat || (this.lewat = !this.lewat)) { const h = cepat ? dt * 2 : dt; this.majuPenonton(h, T, cam, halang); for (const p of this.P) this.pose(p, h, T); this.majuLatihan(h, T); }
    for (const t of this.warga) { const q = t.akar.position, dx = q.x - cam.x, dz = q.z - cam.z; t.akar.visible = !(halang && hypot(dx, dz) < 8 && halang(dx, dz)) && hypot(dx, dz) > .9; }
    this.majuTali(dt);
  }
  sentuhan(A, B) {
    const p = A.g.keadaan === 'terbang' || A.k === 'lempar' ? A : B, q = p === A ? B : A; if (p.g.keadaan === 'terbang') return; const h = adu(p.g, q.g); if (!h) return; this.beradu(h);
    if (!p.kena) { p.kena = 1; // pukulan pertama sesudah lemparan: gasing yang ditahan terpental ke arah pemiliknya atau oleng
      const g = q.g, telak = random() < .62, a = atan2(q.rumah.z - G.z, q.rumah.x - G.x) + (random() - .5) * 1.1; if (telak) { const k = campur(2.5, 3.3, random()); g.v.set(cos(a) * k, 0, sin(a) * k); g.s = min(g.s, .20); g.cekung = .1; g.goyah = .5; } else { g.s = min(g.s, .17); g.goyah = .45; } g.aus = 1.3; p.g.v.multiplyScalar(.5); p.g.aus = .22; this.sorak = telak ? 3.2 : 2.0; this.debu(h.x, h.z, 16, 1.4); this.suara('gasingAdu', 1); this.suara('sorakKecil', telak ? 1 : .6); }
  }
  majuPemain(p, lain, dt) {
    const t = p.t, q = t.akar.position; p.u += dt;
    // melempar bila gasing lawan berputar di arena; kalau lawan juga sedang melilit, arena kosong dan lemparan ini yang mengisinya
    if (p.k === 'lilit') { p.laju = jepit((p.u - .3) * 2, 0, 1) * 8.4 * (1 + .12 * sin(p.u * 2.3)); p.sudut += p.laju * dt; p.lil = min(1, p.lil + dt * p.laju * .036); p.g.lilit(p.lil); if (p.lil >= 1 && p.u > 1.2 && this.jeda <= 0 && (lain.k === 'nonton' && lain.g.keadaan === 'putar' || lain.k === 'lilit')) { p.k = 'lempar'; p.u = 0; p.kena = 0; p.lepas = 0; this.giliran = p.i; } }
    else if (p.k === 'lempar') {
      const lama = 1.25, u = p.u / lama; if (!p.lepas && u > .555) { p.lepas = 1; const g = lain.g, T0 = .42, isi = g.keadaan === 'pegang', meleset = !isi && random() < .16; if (isi) { _a.copy(this.pusat); p.kena = 1; } else _a.copy(g.p).addScaledVector(g.v, T0); const s = random() * TAU, r = meleset ? .55 : .10 + random() * .10; _a.x += cos(s) * r; _a.z += sin(s) * r; _a.y = this.y; telapak(t, 'R', _b); p.g.lempar(_b, _a, T0, .95, .28); p.g.aus = .22; p.g.cekung = .55; p.g.liar = .10; if (meleset) p.susul = 1.1; }
      if (p.lepas && p.susul > 0 && !p.kena && p.g.keadaan === 'putar') { p.susul -= dt; const g = lain.g; _a.subVectors(g.p, p.g.p).setY(0); const l = _a.length() || 1; p.g.v.addScaledVector(_a, 2.4 * dt / l); if (p.susul <= 0) p.susul = 1; }
      if (u >= 1 && p.lepas && p.g.keadaan !== 'terbang') { p.k = 'nonton'; p.u = 0; }
    } else if (p.k === 'nonton') {
      const g = p.g; if ((g.keadaan === 'roboh' && g.tR > 1.5 || g.keadaan === 'diam') && (lain.k === 'nonton' || lain.k === 'lilit')) { p.k = 'ambil'; p.u = 0; g.v.set(0, 0, 0); }
    } else if (p.k === 'ambil' || p.k === 'pulang') {
      const tj = p.k === 'ambil' ? _a.copy(p.g.p) : _a.copy(p.rumah), dx = tj.x - q.x, dz = tj.z - q.z, L = hypot(dx, dz), henti = p.k === 'ambil' ? .40 : .05; p.v = campur(p.v || 0, L > henti ? min(1.5, .35 + (L - henti) * 2.6) : 0, 1 - exp(-dt * 7));
      if (L > henti + .002) { const s = min(L - henti, p.v * dt); q.x += dx / L * s; q.z += dz / L * s; p.arah = atan2(dx, dz); p.jalan = 1; } else { p.jalan = 0; if (p.k === 'ambil') { p.k = 'pungut'; p.u = 0; p.arah = atan2(dx, dz); } else { p.k = 'lilit'; p.u = 0; p.lil = 0; p.v = 0; p.arah = null; this.jeda = .4; } }
    } else if (p.k === 'pungut') { p.rendah = p.u < 1.0 ? halus(0, .62, p.u) : halus(1.75, 1.10, p.u); if (p.u > .80 && p.g.keadaan !== 'pegang') { p.g.keadaan = 'pegang'; p.pungut = 0; } if (p.u > 1.75) { p.k = 'pulang'; p.u = 0; p.rendah = 0; } }
    this.jeda -= dt; const tuju = p.arah ?? p.hadap, ry = t.akar.rotation.y; t.akar.rotation.y = ry + putarD(tuju - ry) * (1 - exp(-dt * 6.5));
  }
  lihat(t, titik) { const q = t.akar.position; return jepit(putarD(atan2(titik.x - q.x, titik.z - q.z) - t.akar.rotation.y), -1.2, 1.2); }
  pose(p, dt, T) {
    const t = p.t, k = p.k, s = this.lihat(t, k === 'lilit' ? this.pusat : this.fokus), senang = this.sorak > .2 && this.giliran === p.i ? 1 : 0;
    if (k === 'lilit') animasiTokoh(t, dt, T, { gerak: 'lilit', sudut: p.sudut }); else if (k === 'lempar') animasiTokoh(t, dt, T, { gerak: 'lempar', ayun: jepit(p.u / 1.25, 0, 1), samping: s * .4 });
    else if (k === 'nonton') senang && this.sorak > .6 ? animasiTokoh(t, dt, T, { gerak: 'sorak' }) : animasiTokoh(t, dt, T, { gerak: 'nonton', rendah: 0, samping: s, tunduk: .30, girang: senang });
    else if (k === 'pungut') animasiTokoh(t, dt, T, { gerak: 'sentuh', rendah: p.rendah, tunduk: .7, tangan: 'R', genggam: 1 }); else animasiTokoh(t, dt, T, p.jalan ? { gerak: 'jalan' } : { gerak: 'nonton', tunduk: .3 });
    // letak gasing di tangan sesudah pose jadi
    const g = p.g; if (k === 'lilit') { p.alih = 0; genggam(t, g, 0); } else if (k === 'lempar' && !p.lepas) { p.alih = halus(.02, .22, p.u / 1.25); genggam(t, g, p.alih); }
    else if (k === 'pungut') { _c.copy(g.p); _c.y = this.y + g.R * .9; if (p.u < .85) tanganKe(t, 'R', _c, ATAS, _b.set(sin(t.akar.rotation.y), 0, cos(t.akar.rotation.y)), halus(.2, .6, p.u) * (1 - halus(.8, 1.1, p.u))); if (g.keadaan === 'pegang') { p.pungut = min(1, (p.pungut || 0) + dt * 5); _a.copy(g.akar.position); _q.copy(g.akar.quaternion); const w = p.pungut; const pa = _a.clone(), qa = _q.clone(); genggam(t, g, 1); g.akar.position.lerpVectors(pa, g.akar.position, w); g.akar.quaternion.slerpQuaternions(qa, g.akar.quaternion.clone(), w); } }
    else if (k === 'pulang') genggam(t, g, 1);
  }
  majuPenonton(dt, T, cam, halang) {
    const ramai = this.sorak > 0;
    for (const s of this.S) { const t = s.t, a = atan2(this.fokus.x - t.akar.position.x, this.fokus.z - t.akar.position.z); if (ramai && s.beda === undefined) s.beda = random(); if (!ramai) s.beda = undefined; const giat = ramai && this.sorak < 3.1 - (s.beda || 0) * .5; s.tepuk = campur(s.tepuk, giat ? 1 : 0, 1 - exp(-dt * 6)); const ry = t.akar.rotation.y; t.akar.rotation.y = ry + putarD(s.dasar + putarD(a - s.dasar) * .35 - ry) * (1 - exp(-dt * 2));
      if (giat && s.n === 2) animasiTokoh(t, dt, T + s.n * .3, { gerak: 'sorak' }); else animasiTokoh(t, dt, T, { gerak: 'nonton', rendah: s.rendah, samping: this.lihat(t, this.fokus), tunduk: s.rendah ? .22 : .34, tepuk: s.tepuk, girang: giat || sin(T * .37 + s.n * 2.1) > .8 }); }
  }
  /** Anak yang berlatih sendiri dengan gasing kecil di luar gelanggang. */
  majuLatihan(dt, T) {
    const p = this.L, t = p.t, g = p.g; p.u += dt; g.maju(dt) === 'mendarat' && this.debu(g.p.x, g.p.z, 5, .7);
    if (p.k === 'lilit') { p.sudut += 9.5 * dt; p.lil = min(1, p.lil + dt * .34); g.lilit(p.lil); animasiTokoh(t, dt, T, { gerak: 'lilit', sudut: p.sudut }); genggam(t, g, 0); if (p.lil >= 1) { p.k = 'lempar'; p.u = 0; p.lepas = 0; } }
    else if (p.k === 'lempar') { const u = p.u / 1.1; animasiTokoh(t, dt, T, { gerak: 'lempar', ayun: jepit(u, 0, 1) }); if (!p.lepas) { if (u > .555) { p.lepas = 1; telapak(t, 'R', _b); g.lempar(_b, _a.copy(g.pusat).setY(this.y), .36, .62, .16); } else genggam(t, g, halus(.02, .22, u)); } if (u >= 1.1) { p.k = 'nonton'; p.u = 0; } }
    else if (p.k === 'nonton') { p.rendah = campur(p.rendah, 1, 1 - exp(-dt * 4)); animasiTokoh(t, dt, T, { gerak: 'nonton', rendah: p.rendah, samping: this.lihat(t, g.p), tunduk: .42, tepuk: p.u > .8 && p.u < 2.6 ? 1 : 0, girang: p.u < 3.4 }); if (g.keadaan === 'diam' || g.keadaan === 'roboh' && g.tR > 1.6) { p.k = 'pungut'; p.u = 0; } }
    else { p.rendah = p.u < .9 ? 1 : halus(1.7, 1.0, p.u); animasiTokoh(t, dt, T, { gerak: 'sentuh', rendah: p.rendah, tunduk: .7, tangan: 'R', genggam: 1 }); _c.copy(g.p); _c.y = this.y + g.R * .9; if (p.u < .8) tanganKe(t, 'R', _c, ATAS, _b.set(sin(t.akar.rotation.y), 0, cos(t.akar.rotation.y)), halus(0, .45, p.u)); else { const w = halus(.75, 1.05, p.u), pa = g.akar.position.clone(), qa = g.akar.quaternion.clone(); genggam(t, g, 1); g.akar.position.lerpVectors(pa, g.akar.position, w); g.akar.quaternion.slerpQuaternions(qa, g.akar.quaternion.clone(), w); } if (p.u > 1.75) { p.k = 'lilit'; p.lil = 0; p.u = 0; } }
  }
  majuTali(dt) {
    const satu = (tl, p, pjg) => { if (!p || this.jarak > 22) { tl.jala.visible = false; return; } const g = p.g, lil = p.k === 'lilit', lem = p.k === 'lempar'; if (!lil && !lem) { tl.jala.visible = false; return; } telapak(p.t, 'R', _a, .07); let ujung = null; if (lil || !p.lepas || g.keadaan === 'terbang' && g.t < g.tT * .62) ujung = g.ujungTali(_b); tl.L = campur(tl.L, lil ? .20 + .10 * (1 - p.lil) : p.lepas ? pjg : .22, 1 - exp(-dt * (p.lepas ? 26 : 8))); if (!tl.jala.visible) { tl.L = .25; tl.bentang(_a, ujung || _c.copy(_a).setY(_a.y - .3)); } tl.maju(dt, _a, ujung); };
    const S = this.P.find(p => p.k === 'lempar') || this.P.find(p => p.k === 'lilit'); if (S !== this.taliP) { this.taliP = S; this.tali.jala.visible = false; } satu(this.tali, S, 1.7); satu(this.tali2, this.L, 1.0);
  }
}
