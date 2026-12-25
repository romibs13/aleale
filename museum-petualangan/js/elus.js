// Mengelus kucing dan sapi, serta menyuapi sapi seikat rumput.
// Urutannya: tokoh berjalan ke tempat yang pas, merendah sesuai tinggi hewannya, lalu telapak tangannya ditempelkan ke titik-titik bulu yang sebenarnya,
// sehingga sentuhan tetap pas untuk sapi besar, anak sapi, kucing berdiri, maupun hewan yang sedang rebah. Bergerak, melompat, atau menekan E mengakhirinya.
import * as THREE from 'three';
import { tinggi, jepit, halus, campur } from './dunia.js';
import { pijakan, dorong, terhalang } from './pabrik.js';
import { tanganKe, buatIkatRumput } from './tokoh.js';

const { sin, cos, abs, max, min, exp, hypot, atan2, PI } = Math, V3 = THREE.Vector3, putarD = a => atan2(sin(a), cos(a)), lembut = x => halus(0, 1, x);
const PINK = ['#ff6f91', '#ff9db3', '#ffc3cf'], HIJAU = ['#7fb243', '#a5cc5a', '#5f9a35'];

/* Jalur usapan pada bentuk awal hewan, dari kepala ke badan: [titik, arah keluar kulit]. Titik kulit terdekat dicari sekali untuk tiap bentuk.
   Untuk sapi, nilai x dikalikan sisi tempat tokoh berdiri. */
const JALUR = {
  kucing: [[[0, .389, .196], [0, 1, 0]], [[0, .345, .140], [0, 1, 0]], [[0, .285, .070], [0, 1, 0]], [[0, .265, -.010], [0, 1, 0]], [[0, .274, -.090], [0, 1, 0]]],
  sapi: [[[.074, .905, .580], [.87, .5, 0]], [[.092, .870, .495], [.87, .5, 0]], [[.118, .835, .405], [.87, .5, 0]], [[.155, .790, .320], [.87, .5, 0]]],
}, MULUT = [0, -.262, .252]; // celah mulut sapi terhadap tulang kepala
const ingat = new WeakMap();
function jalurKulit(h, sisi) {
  if (h.bentuk) { h.bentuk.lengkapi(); h.jala.geometry = h.bentuk.dekat; } const g = h.jala.geometry, m = ingat.get(g) || {}; ingat.set(g, m); if (m[sisi]) return m[sisi]; const P = g.attributes.position, N = g.attributes.normal;
  return m[sisi] = JALUR[h.jenis].map(([p, n]) => { let b = 0, bd = 9; const x = p[0] * sisi, nx = n[0] * sisi; for (let i = 0; i < P.count; i++) { if (N.getX(i) * nx + N.getY(i) * n[1] + N.getZ(i) * n[2] < .72) continue; const d = hypot(P.getX(i) - x, P.getY(i) - p[1], P.getZ(i) - p[2]); if (d < bd) { bd = d; b = i; } } return b; });
}
const _a = new V3(), _b = new V3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), ATAS = new V3(0, 1, 0);
const rm = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

export class Elusan {
  /** o: { pm, ternak, suara, percik, kamera: { mulai(f, usai), hidup(), lepas() } } */
  constructor(scene, o) {
    Object.assign(this, o); this.h = null; this.fase = ''; this.t = 0; this.rendah = 0; this.w = 0; this.arahV = null; this.rumput = buatIkatRumput(); scene.add(this.rumput);
    this.titik = [0, 1, 2, 3, 4].map(() => [new V3(), new V3()]); this.s = { p: new V3(), n: new V3(), j: new V3() }; this.dari = { p: new V3(), n: new V3(), j: new V3() }; this.tuju = { p: new V3(), n: new V3(), j: new V3() }; this.mulut = new V3(); this.tempat = { x: 0, z: 0, yaw: 0 }; this.v = new V3(); this.lalu = new V3(); this.lebih = 0;
  }
  get aktif() { return !!this.h; }
  /** Tokoh sudah di tempatnya dan memakai gerak 'sentuh'. */
  get menyentuh() { return this.h && this.fase !== 'jalan'; }

  /* ---------- tempat berdiri ---------- */
  /** Tempat dan arah berdiri untuk hewan h. sd: tangan yang dipakai (+1 kiri, -1 kanan), sisi: sisi sapi. */
  letak(h, jenis, yaw, sd, sisi, tg) {
    const k = h.skala, s = sin(yaw), c = cos(yaw); let x, z, arah;
    if (h.jenis === 'kucing') { arah = yaw + sd * (PI / 2 + .20); const maju = .315 * tg, smp = sd * .150 * tg; return this.dariTokoh(h.p.x, h.p.z, arah, maju, smp); }
    if (jenis === 'suap') { arah = yaw + PI; const d = 1.035 * k; return this.dariTokoh(h.p.x + s * d, h.p.z + c * d, arah, .440 * tg, sd * .10 * tg); }
    // di samping leher; badan sedikit menghadap ke kepala sapi
    arah = yaw - sisi * (PI / 2 - .34); const d = .475 * k; x = h.p.x + s * d; z = h.p.z + c * d; return this.dariTokoh(x, z, arah, .245 * tg + .110 * k, sd * .13 * tg);
  }
  /** Titik (x, z) harus berada `maju` di depan dan `smp` di kiri tokoh yang menghadap `arah`. */
  dariTokoh(x, z, arah, maju, smp) { const s = sin(arah), c = cos(arah); return { x: x - s * maju - c * smp, z: z - c * maju + s * smp, yaw: arah }; }
  /** Titik tujuan sementara supaya tokoh memutari sapi, tidak menabrak badannya. */
  lewat(h, q) {
    const p = this.pm.p, k = h.skala, s = sin(h.yaw), c = cos(h.yaw), a = (p.x - h.p.x) * s + (p.z - h.p.z) * c, b = (p.x - h.p.x) * c - (p.z - h.p.z) * s, ta = (q.x - h.p.x) * s + (q.z - h.p.z) * c, tb = (q.x - h.p.x) * c - (q.z - h.p.z) * s, tepi = .34 * k + .42, seberang = this.jenis === 'elus' && b * tb < 0; let wa = ta, wb = tb;
    if (h.jenis !== 'sapi' || !seberang && ta < 1.25 * k) return q; if (a < 1.25 * k) { wb = (b < 0 ? -1 : 1) * max(abs(b), tepi); wa = abs(b) < tepi * .9 ? a + .25 : 1.5 * k; } else if (seberang) { wa = 1.6 * k; wb = Math.sign(tb) * .5; } else return q; return { x: h.p.x + s * wa + c * wb, z: h.p.z + c * wa - s * wb, yaw: q.yaw, antara: 1 };
  }
  lapang(h, q) { const y = pijakan(q.x, q.z, h.p.y + .3, .4).h; if (abs(y - h.p.y) > .34 || y < .1) return false; _a.set(q.x, y, q.z); return !dorong(_a, .38, y + .4, y + 1.45); }

  /* ---------- mulai dan selesai ---------- */
  mulai(h, jenis) {
    const pm = this.pm; if (this.h || !pm.darat || pm.renang || pm.kunci) return false; const tg = pm.t.rupa.tinggi || 1, dari = atan2(h.p.x - pm.p.x, h.p.z - pm.p.z), calon = [];
    if (h.jenis === 'kucing') { for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, PI]) for (const sd of [-1, 1]) { const yaw = dari + o - sd * (PI / 2 + .20), q = this.letak(h, jenis, yaw, sd, 1, tg), rebah = h.st === 'baring'; calon.push({ q, yaw, sd, sisi: 1, n: abs(o) * .9 + abs(putarD(yaw - h.yaw)) * (rebah ? .9 : .35) }); } }
    else { const kiri = (pm.p.x - h.p.x) * cos(h.yaw) - (pm.p.z - h.p.z) * sin(h.yaw) > 0 ? 1 : -1; // bila tempat berdirinya terhalang pohon atau pagar, sapinya yang berputar sedikit; sapi rebah tidak dipaksa berputar
      for (const o of h.st === 'rebah' ? [0] : [0, .5, -.5, 1, -1, 1.5, -1.5]) for (const s of [kiri, -kiri]) { const sd = jenis === 'suap' ? -s : s, yaw = h.yaw + o, q = this.letak(h, jenis, yaw, sd, s, tg); if (o && dorong(_a.set(h.p.x + sin(yaw) * .75 * h.skala, h.p.y, h.p.z + cos(yaw) * .75 * h.skala), .34 * h.skala, h.p.y + .3, h.p.y + 1)) continue; calon.push({ q, yaw, sd, sisi: s, n: abs(o) * 4 + (s === kiri ? 0 : 3) }); } }
    calon.sort((a, b) => a.n - b.n); const r = calon.find(c => this.lapang(h, c.q)); if (!r) return false;
    this.h = h; this.jenis = jenis; this.sd = r.sd; this.sisi = r.sisi; this.tg = tg; this.tidur = h.st === 'rebah' || h.st === 'baring'; h.tidur = this.tidur; h.ganti(jenis, 40); h.yawT = r.yaw; h.usapW = h.usapU = h.buka = h.kunyah = h.sodor = 0; this.ternak.disentuh = h; this.yaw = r.yaw;
    this.fase = 'jalan'; this.t = this.ke = this.w = this.rendah = this.lebih = this.gigit = this.macet = this.putar = 0; this.lalu.copy(pm.p); this.condong = h.jenis === 'sapi' && jenis === 'elus' ? .16 : 0; this.bebas = false; this.bunyiK = -1; this.girang = 0; this.habis = 1; pm.kunci = 1; pm.sorak = 0; this.jalur = jalurKulit(h, r.sisi); this.tempat = r.q; if (h.jenis === 'sapi') this.suara.sapi(.35, h.kecil < 1 ? 1.5 : h.rupa === 'hitam' ? .85 : 1); else this.suara.kucing(.45);
    this.ternak.sela = 9; this.pasangKamera(); return true;
  }
  selesai() {
    const h = this.h; if (!h) return; this.h = null; this.fase = ''; this.arahV = null; this.rumput.visible = false; this.pm.kunci = 0; this.pm.hadap = null; this.ternak.disentuh = null; h.yawT = undefined; h.usapW = h.buka = h.kunyah = h.sodor = 0;
    if (h.st === 'elus' || h.st === 'suap') { if (h.jenis === 'kucing') this.tidur ? h.ganti('baring', 8) : h.ganti('ikut', 14); else if (this.tidur) h.ganti('rebah', 14); else h.ganti('tengok', 2.5); } h.tidur = false; h.jenuh = 14; this.ternak.sela = 5; this.kamera.lepas();
  }
  /** Jalan tokoh terhalang benda: sapinya yang berputar menghampiri. */
  putarSapi() {
    const h = this.h, p = this.pm.p; this.putar = 1; if (h.jenis !== 'sapi' || this.tidur) return; const ke = atan2(p.x - h.p.x, p.z - h.p.z), kiri = (p.x - h.p.x) * cos(h.yaw) - (p.z - h.p.z) * sin(h.yaw) > 0 ? 1 : -1;
    for (const o of [0, .4, -.4, .8, -.8]) for (const s of [kiri, -kiri]) { const sd = this.jenis === 'suap' ? this.sd : s, yaw = ke + o - (this.jenis === 'suap' ? 0 : s * .95); if (!this.lapang(h, this.letak(h, this.jenis, yaw, sd, s, this.tg)) || dorong(_a.set(h.p.x + sin(yaw) * .75 * h.skala, h.p.y, h.p.z + cos(yaw) * .75 * h.skala), .34 * h.skala, h.p.y + .3, h.p.y + 1)) continue; this.yaw = h.yawT = yaw; this.sd = sd; this.sisi = s; this.jalur = jalurKulit(h, s); this.t = min(this.t, 1.5); this.tempat = this.letak(h, this.jenis, yaw, sd, s, this.tg); this.pasangKamera(); return; }
  }
  pindahFase(n) { this.fase = n; this.t = 0; this.ke = 0; this.dari.p.copy(this.s.p); this.dari.n.copy(this.s.n); this.dari.j.copy(this.s.j); }

  /* ---------- kamera ---------- */
  /** Bidikan dekat dari sudut yang tidak terhalang, bergeser pelan selama adegan. */
  pasangKamera() {
    const h = this.h, q = this.tempat, k = h.skala, y0 = h.p.y, s = sin(this.yaw), c = cos(this.yaw), lebar = this.kamera.lebar(), P = lebar < 1 ? 1.32 : 1, kc = h.jenis === 'kucing', L = [];
    const mx = (h.p.x + q.x) / 2, mz = (h.p.z + q.z) / 2; let t, r, tk, fov = 40;
    if (kc) { t = new V3(campur(h.p.x, q.x, .45), y0 + .53, campur(h.p.z, q.z, .45)); r = 2.45 * P; tk = .50; const a = q.yaw; for (const o of [.60, .40, .85, .15, 1.1, -.15, -.4, -.7, 1.4, -1.1]) L.push(a + o * -this.sd); }
    else if (this.jenis === 'suap') { const d = 1.18 * k; t = new V3(h.p.x + s * d, y0 + campur(.60, .92, halus(.6, 1.1, k)), h.p.z + c * d); r = campur(2.5, 3.1, halus(.6, 1.1, k)) * P; tk = .50; for (const o of [1.55, 1.75, 1.35, -1.55, -1.75, -1.35, 1.1, -1.1, 2.1, -2.1]) L.push(this.yaw + o * -this.sd); }
    else { const d = .62 * k; t = new V3(campur(h.p.x + s * d, q.x, .5), y0 + campur(.62, .95, halus(.6, 1.1, k)), campur(h.p.z + c * d, q.z, .5)); r = campur(2.5, 3.2, halus(.6, 1.1, k)) * P; tk = .62; for (const o of [.62, .82, .42, 1.05, .2, -.3]) L.push(this.yaw + o * this.sisi); }
    const lihat = (a, f) => { for (let i = 1; i <= 10; i++) { const e = i / 10 * r, x = t.x + sin(a) * e, z = t.z + cos(a) * e, y = t.y + tk * i / 10; if (y < tinggi(x, z) + (i > 4 ? .45 : .1) || i > 2 && (terhalang(x, y, z) || dorong(_a.set(x, y, z), .16 + .045 * i, y - .1, y + .1))) return false; if (f && i > 2) for (const g of this.ternak.semua) if (g !== h && g.jenis === 'sapi' && g.jarak(x, z) < .8) return false; } return true; };
    const a = L.find(o => lihat(o, 1)) ?? L.find(o => lihat(o, 0)); if (this.jenis === 'suap' && a !== undefined && putarD(a - this.yaw) * this.sd > 0) { this.sd *= -1; if (!this.lapang(h, this.letak(h, 'suap', this.yaw, this.sd, this.sisi, this.tg))) this.sd *= -1; } // rumput dipegang di sisi kamera
    this.kam = a === undefined ? null : { a, r, t, tk, fov, geser: (this.sd || 1) * .05 }; const sesi = this.sesi = {}; // kamera adegan sebelumnya yang masih memudar tidak boleh mengakhiri adegan baru
    this.kamera.mulai((p, l, T, biasa) => { const K = this.kam; if (!K) return biasa(); const g = this.kamera.tenang() ? 0 : (lembut(T / 9) - .5) * 2, A = K.a + g * K.geser * 2.4, R = K.r * (1 - g * .05); p.set(K.t.x + sin(A) * R, K.t.y + K.tk, K.t.z + cos(A) * R); p.y = max(p.y, tinggi(p.x, p.z) + .4); l.copy(K.t); if (kc) l.y += .30 * (1 - this.rendah); return K.fov; }, () => { if (this.sesi === sesi) this.selesai(); });
  }

  /* ---------- tiap bingkai, sebelum tokoh bergerak ---------- */
  /** mau: besar masukan gerak pemain 0..1. Mengatur langkah menuju tempat berdiri dan urutan fase. */
  maju(dt, mau) {
    const h = this.h; if (!h) return; const pm = this.pm; this.t += dt; this.ke += dt; this.umur = this.fase === 'jalan' && this.t === dt ? dt : (this.umur || 0) + dt;
    if (mau < .2) this.bebas = true; if (mau > .3 && (this.bebas || this.umur > 1.3) || !this.kamera.hidup() || !pm.darat || h.st !== this.jenis) return this.selesai();
    if (this.fase === 'jalan') {
      const q = this.tempat = this.letak(h, this.jenis, this.yaw, this.sd, this.sisi, this.tg), j = this.lewat(h, q), dx = j.x - pm.p.x, dz = j.z - pm.p.z, L = hypot(dx, dz) + (j.antara ? .6 : 0); if (!j.antara) h.rapat = max(h.rapat || 0, halus(1.1, .5, L)); const cepat = min(L > .5 ? 2.3 : .48, L * 5); const N = hypot(dx, dz), geser = hypot(pm.p.x - this.lalu.x, pm.p.z - this.lalu.z); this.lalu.copy(pm.p); this.macet = L > .2 && geser < dt * .25 ? this.macet + dt : max(0, this.macet - dt * .5); if (this.macet > .4 && !this.putar) this.putarSapi(); this.arahV = N > .012 ? this.v.set(dx / N * cepat, 0, dz / N * cepat) : this.v.set(0, 0, 0); if (L < .55) pm.hadap = q.yaw;
      const beda = abs(putarD(q.yaw - pm.ry)); if (abs(putarD(h.yawT - h.yaw)) < .10 && (L < .05 && beda < .30 && hypot(pm.v.x, pm.v.z) < .3 || this.t > 3.4 && L < .16)) { this.arahV = null; this.s.p.set(0, 0, 0); this.pindahFase(this.jenis === 'suap' ? 'petik' : 'usap'); } else if (this.t > 5) this.selesai(); return;
    }
    pm.hadap = this.tempat.yaw;
  }
  /** Pilihan gerak untuk animasiTokoh. */
  gaya() {
    const pm = this.pm, h = this.h, g = this.g ||= { gerak: 'sentuh' }; h.b.kepala.getWorldPosition(_a); const y = pm.p.y + campur(1.12, .72, this.rendah) * this.tg, d = max(.25, hypot(_a.x - pm.p.x, _a.z - pm.p.z)); if (this.fase === 'petik' && this.t < .85) _a.lerp(this.s.p, .8);
    g.rendah = this.rendah; g.laju = 0; g.darat = true; g.tunduk = jepit(atan2(y - _a.y, d) * (h.jenis === 'kucing' ? .72 : 1), -.2, h.jenis === 'kucing' ? .50 : .8); g.samping = jepit(putarD(atan2(_a.x - pm.p.x, _a.z - pm.p.z) - pm.ry), -.9, .9); g.tangan = this.sd > 0 ? 'L' : 'R'; g.genggam = this.fase === 'sodor' || this.fase === 'suap' || this.fase === 'petik' && this.t > .5 ? 1.35 : .20; g.girang = this.girang > 0; g.condong = this.condong || 0; g.miringK = -this.sd * .06; return g;
  }

  /* ---------- tiap bingkai, sesudah tokoh dan hewan bergerak ---------- */
  /** Titik usapan u (0 kepala .. 1 badan) pada kulit hewan yang sedang bergerak. */
  kulit(u, p, n) {
    const T = this.titik, J = this.jalur, N = J.length - 1, a = jepit(u, 0, 1) * N, i = min(N - 1, a | 0), f = a - i, G = [max(0, i - 1), i, i + 1, min(N, i + 2)]; const at = this.h.jala.geometry.attributes;
    for (const j of new Set(G)) { const [P, Q] = T[j]; P.fromBufferAttribute(at.position, J[j]); Q.fromBufferAttribute(at.normal, J[j]).multiplyScalar(.05).add(P); this.h.jala.applyBoneTransform(J[j], P); this.h.jala.applyBoneTransform(J[j], Q); P.applyMatrix4(this.h.jala.matrixWorld); Q.applyMatrix4(this.h.jala.matrixWorld).sub(P).normalize(); }
    for (const k of ['x', 'y', 'z']) { p[k] = rm(T[G[0]][0][k], T[i][0][k], T[i + 1][0][k], T[G[3]][0][k], f); n[k] = campur(T[i][1][k], T[i + 1][1][k], f); } n.normalize();
  }
  pasang(dt, T) {
    const h = this.h; if (!h) return; const pm = this.pm, k = exp(-dt * 5), kc = h.jenis === 'kucing'; h.akar.updateMatrixWorld(true); this.girang -= dt; if (this.fase === 'jalan') return;
    const F = _b.set(sin(pm.ry), 0, cos(pm.ry)).clone(), Ki = new V3(cos(pm.ry), 0, -sin(pm.ry)), C = new V3(sin(h.yaw), 0, cos(h.yaw)), t = this.t, G = this.tuju, S = this.suara; let w = 1, tr = 0, angkat = 0, cepat = .45, acuan;
    // seberapa rendah tokoh harus turun supaya bahunya sedikit di atas titik yang disentuh
    const turun = y => jepit((.965 - ((y - pm.p.y) / this.tg + .17)) / .40, 0, 1);
    if (this.fase === 'usap') {
      const L = kc ? 1.65 : 1.9, N = 3, a = .62, tt = t - a, akhir = a + L * N + 1.75; acuan = this.yTengah ??= 0; this.kulit(.5, G.p, G.n); tr = turun(G.p.y); let u = 0, sentuh = 0;
      if (tt < 0) { u = 0; angkat = .09; } else if (tt < L * N) { const n = tt / L | 0, f = tt / L - n; if (n !== this.bunyiK) { this.bunyiK = n; S.usap(kc ? .8 : 1); if (n === 0) { kc ? S.dengkur(1) : 0; } if (n === 1) { this.girang = 1.5; this.hati(5); } if (n === 2 && kc) S.dengkur(1); } if (f < .70) { u = lembut(f / .70); sentuh = halus(0, .10, f) * halus(.70, .62, f); angkat = .07 * (1 - halus(0, .10, f)) * (n ? 1 : 1.2); } else { const r = (f - .70) / .30; u = 1 - lembut(r); angkat = .07 * sin(min(1, r * 1.25) * PI / 2); } }
      else { if (this.bunyiK < 9) { this.bunyiK = 9; this.girang = 1.4; this.hati(8); kc ? S.kucing(.35) : S.sapi(.4, h.kecil < 1 ? 1.5 : 1); } const q = tt - L * N; u = .09 + sin(q * 12) * .07 * halus(0, .3, q); sentuh = halus(0, .2, q); angkat = .07 * (1 - halus(0, .16, q)); }
      this.kontak = sentuh; if (!kc) u = campur(.14, 1, u); h.usapU = u; h.usapW += (sentuh - h.usapW) * (1 - exp(-dt * 8)); this.kulit(u, G.p, G.n); G.p.addScaledVector(G.n, .016 + angkat); if (kc) G.j.copy(F).addScaledVector(C, .30); else G.j.copy(ATAS).multiplyScalar(.75).addScaledVector(C, .62).addScaledVector(F, .1);
      w = halus(.10, .60, t) * halus(akhir, akhir - .45, t); if (t > akhir - .35) tr = 0; if (t > akhir + (tr || this.rendah > .5 ? .30 : .05)) return this.selesai();
    } else {
      // rumput: dipetik dari tanah, disodorkan, digigit tiga kali, lalu sisanya dikunyah
      const P = h.b.kepala.localToWorld(this.mulut.set(...MULUT)), pj = this.habis * .255 + .045, arah = _a.copy(ATAS).multiplyScalar(.62).addScaledVector(F, .78).normalize().clone(), kn = Ki.clone().multiplyScalar(this.sd);
      const pegang = G2 => { G2.p.copy(P).addScaledVector(arah, -pj); G2.n.copy(kn); G2.j.copy(F).multiplyScalar(.62).addScaledVector(ATAS, -.78); };
      if (this.fase === 'petik') { const x = pm.p.x + F.x * .24 + kn.x * .24, z = pm.p.z + F.z * .24 + kn.z * .24; G.p.set(x, pijakan(x, z, pm.p.y, .3).h + .23 * this.tg - .05 * sin(PI * jepit(t / .62, 0, 1)), z); G.n.copy(F).addScaledVector(kn, .5).normalize(); G.j.copy(ATAS).negate().addScaledVector(F, .35); tr = .92; w = halus(.08, .45, t); if (t > .62 && !this.rumput.visible) { this.rumput.visible = true; S.renggut(1); this.percik(x, G.p.y, z, 9, { warna: HIJAU, laju: .9, naik: 1.3, g: 4.5, umur: .7, ukuran: .06, r: .08 }); } if (t > .86) { this.pindahFase('sodor'); h.sodor = 1; } }
      else if (this.fase === 'sodor') { pegang(G); G.p.addScaledVector(F, -.075); tr = turun(G.p.y); cepat = .75; h.buka = halus(.75, 1.0, t); if (t > 1.05) { this.pindahFase('suap'); h.kunyah = 0; } }
      else if (this.fase === 'suap') { // satu gigitan: mulut menutup dan menarik, sebagian rumput putus, lalu mengunyah
        const L = 1.12, n = min(2, t / L | 0), f = t / L - n; pegang(G); tr = turun(G.p.y); if (n !== this.bunyiK && f > .16) { this.bunyiK = n; this.gigit = 1; S.renggut(.8); this.percik(P.x, P.y, P.z, 5, { warna: HIJAU, laju: .6, naik: .7, g: 4, umur: .6, ukuran: .05, r: .05 }); if (n === 1) { this.girang = 1.6; this.hati(4); } } const sisa = 1 - (this.bunyiK + 1) / 3; if (this.bunyiK >= 0) this.habis += (max(.04, sisa) - this.habis) * (1 - exp(-dt * 7)); h.buka = f < .16 ? .8 : 0; h.kunyah = f > .26 ? 1 : 0; h.tarik = halus(.10, .20, f) * halus(.42, .24, f); if (h.kunyah && T - (this.kunyahT || 0) > .36) { this.kunyahT = T; S.kunyah(.9); }
        if (t > L * 2 + .42) { this.rumput.visible = false; h.buka = 0; h.kunyah = 1; this.pindahFase('habis'); this.girang = 1.7; this.hati(8); S.sapi(.45, h.kecil < 1 ? 1.5 : h.rupa === 'hitam' ? .85 : 1); } }
      else { pegang(G); G.p.addScaledVector(F, -.10); tr = 0; h.kunyah = 1; h.tarik = 0; if (t > .3) h.sodor = 0; if (T - (this.kunyahT || 0) > .40 && t < 1.5) { this.kunyahT = T; S.kunyah(.6); } w = halus(.62, .08, t); if (t > 1.75) return this.selesai(); }
    }
    // perpindahan antarfase dihaluskan dari letak tangan terakhir
    const e = this.fase === 'usap' || !this.dari.p.lengthSq() ? 1 : lembut(this.ke / cepat), s = this.s; s.p.lerpVectors(this.dari.p, G.p, e); s.n.lerpVectors(this.dari.n, G.n, e).normalize(); s.j.lerpVectors(this.dari.j, G.j, e).normalize(); if (e < 1 && this.fase === 'sodor') s.p.addScaledVector(F, -.10 * sin(e * PI));
    this.rendah += (tr - this.rendah) * (1 - k); this.w = w; if (this.fase !== 'petik' && this.fase !== 'sodor') this.condong = jepit(this.condong + (w < .6 && t > 1 ? -.8 : this.lebih > .006 ? this.lebih * 10 : -.05) * dt, 0, .46); // condong sedikit bila tangan belum sampai
    this.lebih = tanganKe(pm.t, this.sd > 0 ? 'L' : 'R', s.p, s.n, s.j, w);
    if (this.rumput.visible) { const b = pm.t.b['tangan' + (this.sd > 0 ? 'L' : 'R')]; b.updateWorldMatrix(true, false); const r = this.rumput; r.position.set(-this.sd * .016, -.052, .004); b.localToWorld(r.position); if (this.fase === 'petik') _a.copy(ATAS); else _a.copy(P0(h, this.mulut)).sub(r.position).normalize(); r.quaternion.slerp(_q.setFromUnitVectors(ATAS, _a), 1 - exp(-dt * 14)); const pj = this.fase === 'petik' ? 1 : campur(.30, 1, this.habis); r.scale.set(1.25, 1.3 * pj, 1.25); }
  }
  hati(n) { const h = this.h, b = h.b.kepala.getWorldPosition(_a), kc = h.jenis === 'kucing'; this.percik(b.x, b.y + (kc ? .16 : .26), b.z, n, { warna: PINK, laju: .35, naik: .62, g: -.25, umur: 1.5, ukuran: kc ? -.12 : -.16, r: kc ? .12 : .18 }); }
}
const P0 = (h, v) => h.b.kepala.localToWorld(v.set(...MULUT));
