// Panggung Pangkak Gasing: gelanggang yang sama dengan di dunia museum, dengan cahaya, bayangan, dan penonton sendiri.
import * as THREE from 'three';
import * as D from '../../js/dunia.js';
import { GELANGGANG as G } from '../../js/zona.js';
import { LAMPU, buatPendar } from '../../js/pabrik.js';
import { buatHutan } from '../../js/vegetasi.js';
import { bangunSekitarGelanggang } from '../../js/tempat.js';
import { buatBendera } from '../../js/gelanggang.js';
import { buatTanahGasing } from '../../js/gasing.js';
import { buatTokoh, animasiTokoh } from '../../js/tokoh.js';

const V3 = THREE.Vector3, C = s => new THREE.Color(s), { jepit, campur, halus, U } = D, { sin, cos, exp, hypot, atan2, random, min, PI } = Math;
export const R = 3, PUSAT = new V3(G.x, 0, G.z);
const putarD = a => atan2(sin(a), cos(a));

/* ---------- cahaya: 0 cerah, 2 senja, 1 malam, sama dengan pilihan suasana di museum ---------- */
const CAHAYA = {
  0: { surya: C('#ffd9a0'), terang: 4.1, tinggi: .46, isi: 2.25, langit: C('#b9d4ff'), tanah: C('#b08c5c'), kabut: C('#a9c6dc'), kabutS: C('#ffd49a'), atas: C('#2f78c4'), tengah: C('#86bfe0'), bawah: C('#ffdfae'), pantul: C('#000').setRGB(.17, .150, .085), malam: 0, senja: 0, pendar: .55 },
  2: { surya: C('#ffb274'), terang: 5.0, tinggi: .26, isi: 1.95, langit: C('#aab4ea'), tanah: C('#a67850'), kabut: C('#bf9a9c'), kabutS: C('#ff9636'), atas: C('#37599f'), tengah: C('#dc9a7c'), bawah: C('#ffa84e'), pantul: C('#000').setRGB(.170, .118, .078), malam: 0, senja: 1, pendar: .95 },
  1: { surya: C('#9db8ff'), terang: 1.25, tinggi: .46, isi: 1.05, langit: C('#b9d4ff'), tanah: C('#b08c5c'), kabut: C('#1c2f52'), kabutS: C('#4a5f96'), atas: C('#0a1433'), tengah: C('#1c3266'), bawah: C('#5a5f9a'), pantul: C('#000').setRGB(.17, .150, .085), malam: 1, senja: 0, pendar: 1.25 },
};

/* Penonton di barat, utara, dan selatan; sisi timur dibiarkan terbuka untuk kamera dan pemain. [rupa, x, z, jongkok] */
const PENONTON = [
  ['gasA3', -3.30, 2.05, 1], ['gasA1', -2.45, 3.05, 1], ['gasA4', -3.55, -1.95, 1], ['gasI1', -4.75, 1.35, 0], ['gasP2', -4.60, -1.55, 0], ['warga1', -3.85, -3.15, 0], ['gasB1', -2.55, -3.85, 0], ['warga2', -1.25, -4.30, 0],
  ['warga4', -.10, -3.95, 0], ['warga3', 1.05, -4.55, 0], ['gasP1', -1.35, 4.15, 0], ['gasA2', -.35, 3.75, 1], ['penjual1', .55, 4.75, 0], ['makLong', -4.95, .15, 0],
];

export class Arena {
  constructor(scene, r) { this.scene = scene; this.r = r; this.S = []; this.sorak = 0; this.tegang = 0; this.fokus = new V3(); this.now = {}; for (const k in CAHAYA[0]) { const v = CAHAYA[0][k]; this.now[k] = v.isColor ? v.clone() : v; } this.kini = -1; this.tuju = 0; }
  dasar() {
    const s = this.scene; this.surya = new THREE.DirectionalLight('#fff', 4); this.langitL = new THREE.HemisphereLight('#fff', '#fff', 2); s.add(this.surya, this.surya.target, this.langitL);
    const b = this.surya.shadow; this.surya.castShadow = true; b.mapSize.set(2048, 2048); Object.assign(b.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 10, far: 120 }); b.bias = -.0005; b.normalBias = .022;
    D.buatTanah(s); D.buatLangit(s); this.air = D.buatAir(s); this.air.position.set(-20, 0, 40); this.y = D.tinggi(G.x, G.z); PUSAT.y = this.y; this.tanah = buatTanahGasing(R, { x: G.x, y: this.y, z: G.z }); s.add(this.tanah); D.pulihkan(0, 0, 240, true); U.uUtuh.value = 1;
  }
  bangunan() { bangunSekitarGelanggang(this.scene, ['negeribaru']); buatBendera(this.scene); }
  tanaman() { const h = buatHutan(this.scene, .8); this.rumput = D.buatRumput(this.scene, 11000); this.pendar = buatPendar(this.scene, LAMPU); D.hangatkan([[G.x, G.z, 9, .72]]); return h; }
  /** tanpa: rupa yang sedang bertanding, jadi tidak boleh ikut menonton. */
  warga() { for (const [rupa, x, z, rendah] of PENONTON) { const t = buatTokoh(rupa); t.akar.position.set(G.x + x, D.tinggi(G.x + x, G.z + z), G.z + z); t.akar.rotation.y = atan2(-x, -z); this.scene.add(t.akar); this.S.push({ t, rupa, rendah, dasar: atan2(-x, -z), tepuk: 0, n: this.S.length }); }
    this.kakek = buatTokoh('gasK1'); const k = this.kakek.akar; k.position.set(G.x - 3.72, this.y + .56, G.z + 4.68); k.rotation.y = atan2(3.72, -4.68); this.scene.add(k); }
  tanpa(rupa) { this.larang = rupa; }
  suasana(w, langsung) { this.tuju = w; if (langsung) this.cahaya(9, true); }
  cahaya(dt, paksa) {
    if (this.kini === this.tuju && !paksa) return; const T = CAHAYA[this.tuju], N = this.now, k = paksa ? 1 : 1 - exp(-dt * 1.5); let beda = 0; for (const q in T) { if (N[q].isColor) N[q].lerp(T[q], k); else { beda += Math.abs(T[q] - N[q]); N[q] += (T[q] - N[q]) * k; } } if (beda < .004) this.kini = this.tuju; else this.kini = -1;
    this.surya.color.copy(N.surya); this.surya.intensity = N.terang; this.langitL.intensity = N.isi; this.langitL.color.copy(N.langit); this.langitL.groundColor.copy(N.tanah); U.uPantul.value.copy(N.pantul); U.uKabut.value.copy(N.kabut); U.uKabutS.value.copy(N.kabutS); U.uAtas.value.copy(N.atas); U.uTengah.value.copy(N.tengah); U.uBawah.value.copy(N.bawah); U.uMalam.value = N.malam; U.uSenja.value = N.senja;
    D.ARAH_SURYA.set(-.62, N.tinggi, -.52).normalize(); if (this.pendar) this.pendar.material.uniforms.uK.value = N.pendar; const t = this.surya.target.position.set(G.x - 1, this.y, G.z); this.surya.position.copy(t).addScaledVector(D.ARAH_SURYA, 60);
  }
  /** Sorak: lama dalam detik. kuat 1: semua melompat dan bertepuk. */
  ramai(lama, kuat = 1) { this.sorak = Math.max(this.sorak, lama); this.kuat = kuat; for (const s of this.S) s.tunda = random() * .35; }
  maju(dt, T, cam, ringan) {
    this.cahaya(dt); D.perbaruiDunia(dt); if (this.pendar) { this.pendar.material.uniforms.uT.value = T; this.pendar.material.uniforms.uP.value = this.uP || 700; } this.rumput.uK.value.set(cam.p.x + (cam.l.x - cam.p.x) * .9, cam.p.z + (cam.l.z - cam.p.z) * .9); this.sorak -= dt; this.genap = !this.genap;
    for (const s of this.S) { const t = s.t, q = t.akar.position, dx = q.x - cam.p.x, dz = q.z - cam.p.z, d = hypot(dx, dz); t.akar.visible = s.rupa !== this.larang && d > 1.25; if (!t.akar.visible) continue; t.jarak = ringan ? d * 1.9 : min(d, 9); if (ringan && (s.n & 1) === (this.genap ? 1 : 0)) { s.dt = dt; continue; } const h = dt + (s.dt || 0); s.dt = 0; s.tunda = (s.tunda || 0) - h; const giat = this.sorak > 0 && s.tunda < 0; s.tepuk = campur(s.tepuk, giat ? 1 : 0, 1 - exp(-h * 7)); const a = putarD(atan2(this.fokus.x - q.x, this.fokus.z - q.z) - s.dasar); t.akar.rotation.y = campur(t.akar.rotation.y, s.dasar + jepit(a, -1.2, 1.2) * .35, 1 - exp(-h * 2.5));
      if (giat && this.kuat && s.n % 3 !== 1 && !s.rendah) animasiTokoh(t, h, T + s.n * .37, { gerak: 'sorak' }); else animasiTokoh(t, h, T, { gerak: 'nonton', rendah: s.rendah, samping: jepit(putarD(atan2(this.fokus.x - q.x, this.fokus.z - q.z) - t.akar.rotation.y), -1.2, 1.2), tunduk: s.rendah ? .20 : .30, tepuk: s.tepuk, girang: giat || this.tegang > .5 && s.n % 2, mulut: giat ? .6 : this.tegang * .35 }); }
    this.kakek.akar.visible = this.larang !== 'gasK1'; if (this.kakek.akar.visible) animasiTokoh(this.kakek, dt, T, { gerak: 'duduk' });
  }
}
