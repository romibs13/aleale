// Teman perjalanan: daftar pilihan di menu dan Uci si orangutan yang ikut berjalan, melompat, dan berenang.
// Model Uci diambil dari mini game Terbang Palung dan baru dimuat saat dipilih.
import * as THREE from 'three';
import { ARAH_SURYA, tinggi, jepit, campur } from './dunia.js';
import { pijakan, dorong } from './pabrik.js';
import { pasangTeduh, letakTeduh } from './tokoh.js';

const V3 = THREE.Vector3, putarKe = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };
export const TEMAN = {
  enggang: { nama: 'Tingang', jenis: 'Burung rangkong', ket: 'Terbang di depan, menunjukkan jalan', warna: '#1f8a63' },
  uci: { nama: 'Uci', jenis: 'Orangutan kecil', ket: 'Berlari di sampingmu, ikut melompat', warna: '#b8501c' },
};
const BESAR = .98, PINGGUL = .372, APUNG = -.52;

/** Muat model lalu buat Uci. k: { percik, bunyi }. */
export async function buatUci(scene, lapis, k) {
  const [{ Uci }, { U }] = await Promise.all([import('../main/terbang/uci.js'), import('../main/terbang/alam.js')]);
  class TemanUci extends Uci {
    constructor() {
      super(scene, lapis); this.sayap.g.removeFromParent(); this.tubuh.position.y = PINGGUL; this.g.scale.setScalar(BESAR);
      this.pos = new V3(); this.v = new V3(); this.tuju = new V3(); this.yaw = 0; this.darat = true; this.fase = 0; this.sisi = 1; this.sisiT = 0; this.diamT = 0; this.macet = 0; this.tinggiT = 0; this.lompatT = 0; this.pemainDarat = true; this.jalan = false; this.lon = null; this.gendong = 0; this.renang = false; this.kuyup = false; this.kibasT = 0; this.condong = 0; this.riakT = 0; this.rebah = 0; this.kecil = 1;
      // bayangan kontak di bawah kaki, menipis saat Uci melompat
      this.alas = new THREE.Group(); scene.add(this.alas); this.alasY = 0; this.teduh = pasangTeduh(this.alas, (L, R, B) => { const p = this.pos, h = Math.max(0, p.y - this.alasY), s = Math.sin(this.yaw), c = Math.cos(this.yaw), a = Math.exp(-h * 3); L.set(p.x + c * .10, p.z - s * .10, .17, .5 * a); R.set(p.x - c * .10, p.z + s * .10, .17, .5 * a); B.set(p.x, p.z, .40 + h * .1, .42 * Math.exp(-h * .8)); });
      // mutu ringan menggambar langsung ke layar, jadi pemetaan nada dan warna dikerjakan di sini
      const M = new Set([this.mBulu]); this.g.traverse(q => { if (q.isMesh) M.add(q.material); }); for (const m of M) { m.fragmentShader = m.fragmentShader.replace('void main()', 'void gambarUci()') + '\nvoid main(){ gambarUci();\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'; m.needsUpdate = true; }
      // badan pengganti yang hanya tampak oleh peta bayangan
      const mb = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), bay = (r, y, sy, ind) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mb); m.position.y = y; m.scale.y = sy; m.castShadow = true; m.frustumCulled = false; ind.add(m); };
      bay(.23, .08, 1.4, this.b[0]); bay(.23, .15, 1, this.b[2]); for (const i of [3, 5]) bay(.075, -.16, 2.6, this.b[i]); for (const i of [4, 6]) bay(.075, -.14, 2.4, this.b[i]);
    }
    set tampak(a) { this.g.visible = this.mesh.visible = this.alas.visible = a; } get tampak() { return this.g.visible; }
    /** Samakan cahaya dan kabut dengan suasana museum saat ini. */
    selaras(T, D, surya, langit) {
      const m = D.uMalam.value, s = surya.intensity / Math.PI; U.uT.value = T; U.uS.value.copy(ARAH_SURYA); U.uSW.value.copy(surya.color).multiplyScalar(s * 1.95);
      U.uLA.value.copy(langit.color).multiplyScalar(langit.intensity / Math.PI * 1.35); U.uLB.value.copy(langit.groundColor).multiplyScalar(langit.intensity / Math.PI * 1.3);
      U.uKD.value.copy(D.uKabut.value); U.uKH.value.copy(D.uKabutS.value).multiplyScalar(campur(1.35, .5, m)); U.uZ.value.copy(D.uAtas.value); U.uHz.value.copy(D.uTengah.value); U.uKp.value = .05;
    }
    taruh(x, y, z, yaw = this.yaw) { this.pos.set(x, y, z); this.v.set(0, 0, 0); this.yaw = yaw; this.lon = null; this.gendong = 0; this.darat = true; this.macet = this.tinggiT = this.rebah = 0; this.kecil = 1; this.angin.set(0, 0, 0); }
    /** Lompat melengkung ke tujuan yang boleh bergerak. */
    loncat(ke, naik = 1.2) { const d = this.pos.distanceTo(ke); if (d > 17) { this.taruh(ke.x, ke.y, ke.z); this.poof = 1.2; k.percik(ke.x, ke.y + .6, ke.z, 16, { warna: ['#ffd98c', '#e8874a'], laju: 2.2, naik: 1, g: 2, umur: .6, ukuran: .15, bulat: 1 }); return; } this.lon = { a: this.pos.clone(), t: 0, lama: jepit(.34 + d * .035, .38, .8), naik: naik + d * .06 }; this.darat = false; this.ganti('lompat'); }
    sasaran(t, o) {
      const s = Math.sin, c = Math.cos, f = this.fase, R = Array.from({ length: 11 }, () => [0, 0, 0]); let y = 0;
      const lengan = (a, b, d, e) => { R[3] = a; R[4] = b; R[5] = [d[0], -d[1], -d[2]]; R[6] = [e[0], -e[1], -e[2]]; }, kaki = (a, b, d, e, z) => { R[7] = [a, 0, z]; R[8] = [b, 0, 0]; R[9] = [d, 0, -z]; R[10] = [e, 0, 0]; };
      switch (this.pose) {
        case 'jalan': lengan([s(f) * .55 - .1, 0, .3], [-.35, 0, 0], [-s(f) * .55 - .1, 0, .3], [-.35, 0, 0]); kaki(-s(f) * .65, .3 + c(f) * .28, s(f) * .65, .3 - c(f) * .28, .16); R[0] = [.12, 0, s(f) * .12]; R[1] = [0, s(f) * .14, 0]; R[2] = [-.12, 0, -s(f) * .13]; y = Math.abs(c(f)) * .024 - .02; break;
        // lari terhuyung dengan tangan terangkat, khas orangutan muda
        case 'lari': lengan([-2.45 + s(f) * .3, 0, .62 + c(f) * .12], [-.55 + c(f) * .3, 0, 0], [-2.45 - s(f) * .3, 0, .62 + c(f) * .12], [-.55 - c(f) * .3, 0, 0]); kaki(-s(f) * 1.0, .5 + c(f) * .5, s(f) * 1.0, .5 - c(f) * .5, .14); R[0] = [.24, 0, s(f) * .15]; R[1] = [.04, s(f) * .22, 0]; R[2] = [-.22, 0, -s(f) * .17]; y = Math.abs(c(f)) * .07 - .01; break;
        case 'lompat': { const n = this.lon ? this.lon.t < .55 : this.v.y > 0; lengan([-2.7, 0, .55], [-.25, 0, 0], [-2.7, 0, .55], [-.25, 0, 0]); n ? kaki(-1.15, 1.3, -.75, 1.1, .2) : kaki(-.35, .3, .1, .35, .26); R[0] = [n ? .1 : -.08, 0, 0]; R[2] = [-.25, 0, 0]; break; }
        case 'gendong': lengan([-1.72, 0, -.28], [-.5, 0, -.5], [-1.72, 0, -.28], [-.5, 0, -.5]); kaki(-1.15 + s(t * 3) * .08, 1.05, -1.15 - s(t * 3) * .08, 1.05, .5); R[0] = [.12, 0, 0]; R[2] = [-.3, s(t * .9) * .4, 0]; break;
        case 'duduk': lengan([-.72, 0, .18], [-.55, 0, -.15], [-.72 + s(t * 1.3) * .05, 0, .18], [-.55, 0, -.15]); kaki(-1.42, .28, -1.42, .34, .36); R[0] = [-.10, 0, 0]; R[1] = [.12 + s(t * 1.9) * .025, 0, 0]; R[2] = [-.04 + s(t * .7) * .06, s(t * .5) * .4, s(t * .8) * .08]; y = -.255; break;
        case 'tunjuk': lengan([.05, 0, .2], [-.35, 0, 0], [-1.72 + s(t * 6) * .06, 0, .06], [-.06, 0, 0]); kaki(-.08, .14, -.08, .14, .15); R[1] = [0, .16, 0]; R[2] = [-.12, s(t * 1.1) > .2 ? .55 : 0, .06]; y = Math.abs(s(t * 6)) * .012; break;
        case 'bicara': lengan([-.95 + s(t * 3.1) * .3, 0, .22], [-.85 + s(t * 4) * .3, 0, 0], [-.6 + s(t * 2.3 + 1) * .3, 0, .22], [-.8, 0, 0]); kaki(-.08, .14, -.08, .14, .15); R[1] = [s(t * 2) * .03, s(t * 1.4) * .08, 0]; R[2] = [-.10 + s(t * 5) * .04, .06, s(t * 2.1) * .11]; y = Math.abs(s(t * 2.6)) * .012; break;
        default: return super.sasaran(t, o);
      }
      return [R, y];
    }
    lepasAir(dt) { if (this.riakT > 0) this.riakT -= dt; else { this.riakT = .05; const p = this.pos; k.percik(p.x, p.y + .5 + Math.random() * .4, p.z, 3, { warna: ['#eafcff', '#9fe3df'], naik: 1.6, laju: 3.4, g: 9, umur: .45, ukuran: .09, r: .2 }); } }
    /** Mengikuti pemain. o: { pm, target, sorak, tenang } */
    ikut(dt, T, o) {
      const { pm } = o, p = this.pos, A = this.tuju, laju = Math.hypot(pm.v.x, pm.v.z), idle = pm.darat && laju < .4;
      // menempel di punggung selama pemain melayang dengan payung
      if (pm.melayang && !this.gendong) { this.gendong = .001; this.lon = null; k.bunyi.uci(); } if (this.gendong && (pm.darat || pm.renang)) { this.gendong = 0; this.sisiT = 0; const s = Math.sin(pm.ry), c = Math.cos(pm.ry); A.set(p.x + c * this.sisi * 1.1, 0, p.z - s * this.sisi * 1.1); A.y = pijakan(A.x, A.z, pm.p.y, .8).h; this.loncat(A, .5); }
      if (this.gendong) { this.gendong = Math.min(1, this.gendong + dt * 4); const q = this.gendong * this.gendong * (3 - 2 * this.gendong), s = Math.sin(pm.ry), c = Math.cos(pm.ry); const maju = Math.min(1, Math.hypot(pm.v.x, pm.v.z) / 9.6), mundur = .37 + maju * .15; A.set(pm.p.x - s * mundur + c * .15, pm.p.y + .33 + maju * .10, pm.p.z - c * mundur - s * .15); this.rebah = campur(this.rebah, .06 + maju * .26, Math.min(1, dt * 7)); this.kecil = campur(this.kecil, .80, Math.min(1, dt * 7)); p.lerp(A, q); this.v.copy(pm.v); this.darat = false; this.renang = false; this.yaw = putarKe(this.yaw, pm.ry, Math.min(1, dt * 14)); this.ganti('gendong'); this.diamT = 0; return; }
      this.rebah *= Math.exp(-dt * 10); this.kecil = campur(this.kecil, 1, Math.min(1, dt * 7));
      // tempat di samping pemain, condong ke sisi tujuan berikutnya
      this.sisiT -= dt; if (this.sisiT < 0 && !this.lon) { this.sisiT = 2.5; const c = Math.cos(pm.ry), s = Math.sin(pm.ry); if (o.target) { const d = (o.target.x - pm.p.x) * c - (o.target.z - pm.p.z) * s; if (Math.abs(d) > 4) this.sisi = Math.sign(d); } }
      const s = Math.sin(pm.ry), c = Math.cos(pm.ry), maju = idle ? .25 : .75; A.set(pm.p.x + c * this.sisi * 1.3 + s * maju, 0, pm.p.z - s * this.sisi * 1.3 + c * maju); const gA = pijakan(A.x, A.z, pm.p.y + .2, .7).h; A.y = pm.darat && Math.abs(gA - pm.p.y) > 1.3 ? (A.x = pm.p.x - s * .8, A.z = pm.p.z - c * .8, pijakan(A.x, A.z, pm.p.y + .2, .7).h) : gA; k.orang(A); if (dorong(A, .3, A.y + .35, A.y + .95)) A.y = pijakan(A.x, A.z, pm.p.y + .2, .7).h; if (A.y < APUNG) A.y = APUNG;
      if (this.lon) { const L = this.lon; L.t += dt / L.lama; const q = Math.min(1, L.t); p.lerpVectors(L.a, A, q); p.y += Math.sin(q * Math.PI) * L.naik; const dx = A.x - L.a.x, dz = A.z - L.a.z; if (dx * dx + dz * dz > .1) this.yaw = putarKe(this.yaw, Math.atan2(dx, dz), Math.min(1, dt * 14)); this.ganti('lompat'); this.v.set(pm.v.x, 0, pm.v.z); if (q >= 1) { this.lon = null; this.darat = true; this.mendarat(); } return; }
      let dx = A.x - p.x, dz = A.z - p.z, d = Math.hypot(dx, dz); const beda = pm.p.y - p.y;
      if (idle ? d > (this.jalan ? .3 : 1.15) : d > .12) this.jalan = true; else this.jalan = false;
      const mau = this.jalan ? Math.min(d * 4.5, Math.max(laju * 1.12, 3.2) + Math.max(0, d - 1.2) * 1.6, 15) : 0, e = 1 - Math.exp(-dt * (this.darat ? 9 : 3)); if (d > .01) { this.v.x += (dx / d * mau - this.v.x) * e; this.v.z += (dz / d * mau - this.v.z) * e; }
      const n = Math.max(1, Math.ceil(Math.hypot(this.v.x, this.v.z) * dt / .25)), x0 = p.x, z0 = p.z; for (let i = 0; i < n; i++) { p.x += this.v.x * dt / n; p.z += this.v.z * dt / n; k.orang(p); dorong(p, .27, p.y + .35, p.y + .95); } const px = p.x - pm.p.x, pz = p.z - pm.p.z, pd = Math.hypot(px, pz); if (pd < .74 && Math.abs(beda) < 1) { const q = pd > .01 ? .74 / pd : 0; p.x = pm.p.x + (q ? px * q : c * .74); p.z = pm.p.z + (q ? pz * q : -s * .74); }
      const nyata = Math.hypot(p.x - x0, p.z - z0) / Math.max(dt, .001); this.macet = d > 1.9 && nyata < mau * .3 ? this.macet + dt : 0; this.tinggiT = pm.darat && Math.abs(beda) > 1.1 && d < 4 ? this.tinggiT + dt : 0;
      // melompat bersama pemain
      if (this.pemainDarat && !pm.darat && !pm.renang && pm.v.y > 4) this.lompatT = .09; this.pemainDarat = pm.darat; if (this.lompatT > 0 && (this.lompatT -= dt) <= 0 && (this.darat || this.renang)) { this.v.y = 8.3; this.darat = false; this.renang = false; }
      if (!this.renang) this.v.y -= 23 * dt; const y0 = p.y; if (!this.darat || this.renang) p.y += this.renang ? 0 : this.v.y * dt; const h = pijakan(p.x, p.z, Math.max(y0, p.y), this.darat ? .75 : .35).h;
      if (h < APUNG - .05 && p.y <= APUNG + .08) { if (!this.renang) { this.renang = true; k.percik(p.x, .08, p.z, 14, { warna: ['#eafcff', '#9fe3df'], naik: 2.6, laju: 2, g: 10, umur: .6, ukuran: .13 }); } this.kuyup = true; this.darat = false; this.v.y = 0; p.y += (APUNG + Math.sin(T * 2.4) * .03 - p.y) * Math.min(1, dt * 8); if (nyata > .8) { this.riakT -= dt; if (this.riakT < 0) { this.riakT = .11; k.percik(p.x, .04, p.z, 2, { warna: '#e2fbfa', naik: .4, laju: .9, g: 1.6, umur: .6, ukuran: .13, datar: 1, r: .25 }); } } }
      else { this.renang = false; if (p.y <= h || (this.darat && this.v.y <= 0 && p.y - h < .6)) { if (!this.darat) this.mendarat(); this.darat = true; this.v.y = 0; p.y = p.y < h ? campur(p.y, h, Math.min(1, dt * 22)) : h; if (p.y < h - .3) p.y = h - .3; } else this.darat = false; }
      if ((d > 8 && !(nyata > 9 && d < 11)) || this.macet > .55 || this.tinggiT > .45) { this.macet = this.tinggiT = 0; if (pm.darat || pm.renang || d > 8) { this.loncat(A); return; } }
      // pose dan arah hadap
      this.diamT = idle && !this.jalan ? this.diamT + dt : 0; if (this.kuyup && !this.renang && this.diamT > .5 && this.kibasT <= 0) { this.kibasT = 1.9; this.ganti('kibas'); } let hadap = this.yaw, cepat = 5;
      if (this.kibasT > 0) { this.kibasT -= dt; if (this.jalan && this.kibasT < 1.5) this.kibasT = 0; if (this.kibasT > .5 && this.kibasT < 1.7) this.lepasAir(dt); if (this.kibasT <= .2) this.kuyup = false; }
      if (this.kibasT > 0) this.ganti('kibas'); else if (this.renang) { this.ganti('renang'); if (nyata > .5) hadap = Math.atan2(this.v.x, this.v.z); } else if (!this.darat && Math.abs(p.y - h) > .15) this.ganti('lompat'); else if (nyata > 4.3) { this.ganti('lari'); hadap = Math.atan2(this.v.x, this.v.z); cepat = 11; } else if (nyata > .35) { this.ganti('jalan'); hadap = Math.atan2(this.v.x, this.v.z); cepat = 9; }
      else { const q = this.diamT, g = o.target, siklus = q % 15; if (o.sorak > 0) { this.ganti('girang'); hadap = o.kam; } else if (g && siklus > 1.3 && siklus < 4.6) { this.ganti('tunjuk'); hadap = Math.atan2(g.x - p.x, g.z - p.z); } else if (siklus > 7.5) { this.ganti('duduk'); hadap = o.kam; } else { this.ganti(q > 5.2 && q < 7.4 && !g ? 'lambai' : 'diam'); hadap = campurSudut(pm.ry, o.kam, .35); } }
      const dy = putarKe(this.yaw, hadap, 1) - this.yaw; this.condong = campur(this.condong, nyata > 3 ? jepit(-dy * .35, -.22, .22) : 0, Math.min(1, dt * 8)); this.yaw = putarKe(this.yaw, hadap, 1 - Math.exp(-dt * cepat)); this.fase += dt * Math.min(3.2 + nyata * 1.75, 15.5);
    }
    mendarat() { const p = this.pos; this.poof = Math.max(this.poof, .25); k.percik(p.x, p.y + .06, p.z, 4, { warna: '#e6d3a8', naik: .3, laju: 1.3, g: .8, umur: .45, ukuran: .17, datar: 1 }); }
    /** Diam di tempat dengan pose tertentu: menyapa, mendengarkan kisah, atau di layar pilih. */
    tenang(dt, pose, yaw) { this.ganti(pose); this.yaw = putarKe(this.yaw, yaw, 1 - Math.exp(-dt * 7)); this.v.set(0, 0, 0); this.condong *= .9; this.rebah *= .9; this.kecil = campur(this.kecil, 1, .12); if (this.lon) { const L = this.lon; L.t += dt / L.lama; const q = Math.min(1, L.t); this.pos.lerpVectors(L.a, this.tuju, q).y += Math.sin(q * Math.PI) * L.naik; this.ganti('lompat'); if (q >= 1) { this.lon = null; this.darat = true; this.mendarat(); } } if (pose === 'bicara') this.senang = Math.max(this.senang, .22 + .22 * Math.sin(this.tP * 13)); }
    gambar(dt, T, cam) { this.g.position.copy(this.pos); this.alas.position.copy(this.pos); this.alasY = letakTeduh(this.teduh, this.pos, 0); this.teduh.visible = !this.renang && !this.gendong && this.alasY > -.45 && this.pos.y - this.alasY < 5; this.g.rotation.set(this.rebah, this.yaw, this.condong, 'YXZ'); this.g.scale.setScalar(BESAR * this.kecil); this.basah = this.renang ? 1 : this.kuyup ? .75 : 0; this.maju(dt, T, { angin: _an.set(this.v.x, this.v.y * .6, this.v.z).multiplyScalar(-.055).clampLength(0, .55), by: 1 }); cam.getWorldDirection(_ar); this.mesh.visible = this.g.visible && _ar.dot(_an.subVectors(this.pos, cam.position)) > -1.2; }
  }
  return new TemanUci();
}
const _an = new V3(), _ar = new V3(), campurSudut = (a, b, k) => putarKe(a, b, k);
