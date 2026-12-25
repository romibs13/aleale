// Titipan Warga: tiga permintaan tolong yang boleh dilewati. Tiap warga yang ditolong memberi satu bait syair dan satu hadiah.
// Berkas ini memegang isi, kemajuan, dan perilaku titipan; main.js hanya memanggilnya. Gerak anak ayam ada di ternak.js.
import * as THREE from 'three';
import { kanvas, tekstur, tinggi, jepit, campur, halus } from './dunia.js';
import { pijakan, terhalang, BULATAN } from './pabrik.js';
import { Raga, gelap, hx, BAHAN_UTAMA } from './tokoh.js';

const { sin, cos, hypot, atan2, max, min, exp, PI } = Math, V3 = THREE.Vector3, putarD = a => atan2(sin(a), cos(a));

/* ================= isi: ubah kata-kata di sini ================= */
// pemberi: [rupa, gerak] warga di tempat.js; yang pertama ditemukan dipakai.
export const TITIPAN = [
  {
    id: 'lembar', nama: 'Lembar yang Terbang', zona: 'melayu', pemberi: ['syair', 'syair'], sebut: 'Penyair', warna: '#1f8a63', letak: 'panggung Kampung Melayu', pulang: 'Kembali ke penyair di panggung',
    kabar: 'Penyair di Kampung Melayu tampak bingung.', ajak: 'Bantu penyair',
    minta: ['Aduh, naskah syairku diterbangkan angin.', 'Tiga lembar. Tanpa itu, aku lupa baitnya, dan rebana pun ikut diam.', 'Maukah kamu mengejarnya?'],
    lagi: n => [`Masih ada ${n} lembar yang beterbangan.`], jadi: 'Itu dia, ketiga lembarnya! Sekarang aku ingat baitnya.', beri: 'Bawalah gulungan ini. Syair ini milikmu juga.',
    bait: ['Angin berhembus membawa naskah,', 'tiga lembarnya jatuh terpisah.', 'Dikumpul tangan tanpa berkesah,', 'syair kembali, hati pun cerah.'],
    hadiah: { id: 'gulungan', nama: 'Gulungan syair', ket: 'Tergantung di punggungmu.' },
  },
  {
    id: 'ayam', nama: 'Pulang ke Induk', zona: 'dayak', pemberi: ['dayakP', 'sambut'], sebut: 'Penyambut tamu', warna: '#c8472c', letak: 'gerbang Kampung Dayak', pulang: 'Kembali ke penyambut tamu di gerbang',
    kabar: 'Penyambut tamu di Kampung Dayak tampak gelisah.', ajak: 'Bantu penyambut tamu',
    minta: ['Dengar? Ada yang mencicit di rumput.', 'Tiga anak ayam kami tercecer. Induknya gelisah sejak pagi.', 'Jalan pelan-pelan saja. Kalau kamu lari, mereka takut.'],
    lagi: n => [`Masih ${n} ekor yang belum pulang. Ikuti cicitnya, lalu jalan pelan-pelan.`], jadi: 'Tiga-tiganya sudah pulang. Dengar, induknya tenang lagi.', beri: 'Satu anak ayam ingin ikut denganmu. Namanya Si Kuning.',
    bait: ['Anak ayam tersesat di jalan,', 'dituntun pulang perlahan-lahan.', 'Induk menanti di ujung halaman,', 'tak satu pun tertinggal di hutan.'],
    hadiah: { id: 'kuning', nama: 'Si Kuning', ket: 'Anak ayam yang berlari kecil di belakangmu.' },
  },
  {
    id: 'teka', nama: 'Teka-teki Penjaga', zona: 'keraton', pemberi: ['penjaga', 'jaga'], sebut: 'Penjaga', warna: '#a8431f', letak: 'kaki tangga Keraton Matan', pulang: 'Kembali ke penjaga di kaki tangga istana',
    kabar: 'Penjaga Keraton Matan tampak ragu.', ajak: 'Bantu penjaga',
    minta: ['Berhenti sebentar, tamu istana.', 'Aku hafal tiap foto di sini, tetapi kabut mencampur nama-namanya.', 'Tolong tunjukkan tiga papan yang kumaksud.'],
    lagi: (n, t) => [t], jadi: 'Tepat semua. Nama-nama itu kembali ke tempatnya.', beri: 'Bawalah lentera keraton ini. Ia menyala saat hari mulai gelap.',
    bait: ['Istana kuning menyimpan cerita,', 'meriam tua, potret, dan takhta.', 'Siapa rajin membaca kata,', 'kenangan lama terbuka nyata.'],
    hadiah: { id: 'lentera', nama: 'Lentera keraton', ket: 'Tergantung di pinggangmu, menyala saat Senja dan Malam.' },
  },
];
const PENUTUP = ['Kabut Lupa perlahan berlalu,', 'kisah lama kembali bertemu.', 'Siapa menjaga cerita dahulu,', 'negerinya tak pernah layu.'];
/** Letak tiap lembar dari pusat Kampung Melayu: a tempat pertama, b tempat ia hinggap sesudah terbang sekali. */
const LEMBAR = [
  { a: [-6.4, 12.4], b: [-4, 19.4], teks: 'Tersangkut di antara kain warna-warni' },
  { a: [-.9, -11.6], b: [3.6, -17.6], teks: 'Hinggap di dekat keranjang pandan' },
  { a: [4.6, 1], b: [.8, 9.2], teks: 'Jatuh di kaki tangga rumah berdinding hijau' },
];
/** Tempat anak ayam tercecer, dari pusat Kampung Dayak. */
const TERCECER = [[-20, 10], [15, -5.6], [16, 17]];
const TEKA = [
  { tanya: 'Moncongku hitam, tubuhku berat. Aku diam di rumput, di depan dinding kuning.', papan: 'm1', bantu: 'Cari yang bisa berdentum.' },
  { tanya: 'Jalanku lurus, putih di tengah, gelap di tepi. Aku menuntunmu ke atap yang lebar.', papan: 'm2', bantu: 'Lihat ke lantainya, bukan ke orangnya.' },
  { tanya: 'Akulah penguasa terakhir. Tahun 1922 aku diangkat menjadi Panembahan.', papan: 'u10', bantu: 'Cari potret seseorang.', khusus: { m3: 'Itu istananya. Cari wajahnya.', m4: 'Itu istananya. Cari wajahnya.' } },
];
const LARI = 8.4; // laju di atas ini dianggap berlari

/* ================= bentuk ================= */
/** Selembar naskah melengkung bertulisan. */
function geoNaskah() { const g = new THREE.PlaneGeometry(.72, 1, 6, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i); p.setZ(i, sin(v * 5.2) * .075 + p.getX(i) ** 2 * .36); } g.computeVertexNormals(); return g; }
const gambarNaskah = () => kanvas(128, 176, (g, W, H) => { g.fillStyle = '#ffeebf'; g.fillRect(0, 0, W, H); g.fillStyle = '#c98a2e'; g.fillRect(0, 0, W, 9); g.fillRect(0, H - 9, W, 9); g.strokeStyle = '#6b3c1c'; g.lineWidth = 3.4; g.lineCap = 'round'; for (let j = 0; j < 8; j++) { const y = 30 + j * 16; g.beginPath(); for (let x = 16; x < W - 16 - (j % 2) * 22; x += 3) { const q = y + sin(x * .55 + j * 2) * 2.6; x === 16 ? g.moveTo(x, q) : g.lineTo(x, q); } g.stroke(); } });
const gambarPendar = () => kanvas(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,120,1)'); r.addColorStop(.35, 'rgba(255,170,60,.42)'); r.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
/** Gulungan emas pada cakram gelap, tanda di atas kepala pemberi titipan. */
const gambarTanda = () => kanvas(128, 128, g => { g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fillStyle = '#ffd257'; g.fill(); g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fillStyle = '#7a2f16'; g.fill(); g.fillStyle = '#ffe7a8'; g.fillRect(41, 40, 46, 48); g.fillStyle = '#ffc83d'; for (const y of [32, 84]) { g.beginPath(); g.roundRect(32, y, 64, 13, 6.5); g.fill(); } g.strokeStyle = '#8a4a22'; g.lineWidth = 4; g.lineCap = 'round'; for (const [y, x] of [[56, 78], [65, 72], [74, 78]]) { g.beginPath(); g.moveTo(50, y); g.lineTo(x, y); g.stroke(); } });

let geoGulung = null, geoLentera = null;
/** Gulungan syair bertali, melintang di punggung. Titik asalnya di tengah gulungan. */
function buatGulungan() {
  geoGulung ||= (() => {
    const r = new Raga(1); r.tabung([[0, -.215, 0, .036, .036], [0, .215, 0, .036, .036]], { j: 'polos', w: (u, v) => gelap(hx('#f0dca8'), .84 + .16 * (sin(v * 46) > .86 ? 0 : 1)), nu: 16, nv: 12 });
    for (const s of [-1, 1]) { r.tabung([[0, s * .205, 0, .042, .042], [0, s * .232, 0, .042, .042]], { j: 'licin', w: '#8a4f28', nu: 14, nv: 3 }); r.tabung([[0, s * .232, 0, .013, .013], [0, s * .272, 0, .013, .013]], { j: 'licin', w: '#6b3a1c', nu: 9, nv: 3 }); r.bola(0, s * .284, 0, .021, .021, .021, { j: 'emas', w: '#f2b632', nu: 10, nv: 7 }); }
    r.tabung([[0, -.040, 0, .0395, .0395], [0, .040, 0, .0395, .0395]], { j: 'songket', l: 'songket', uv: [3, .7], w: '#a01c32', nu: 16, nv: 3 }); return r.jadi();
  })(); const m = new THREE.Mesh(geoGulung, BAHAN_UTAMA); m.castShadow = true; return m;
}
/** Lentera kuning-hijau keraton. Titik asalnya di gantungan, badannya menjuntai ke bawah. */
function buatLentera() {
  geoLentera ||= (() => {
    const r = new Raga(1), e = { j: 'emas', w: '#f2b632' }; r.cincin(0, -.012, 0, .016, .016, .004, { ...e, nu: 12 }); r.tabung([[0, -.025, 0, .004, .004], [0, -.060, 0, .004, .004]], { ...e, nu: 6, nv: 2 });
    r.tabung([[0, -.055, 0, .010, .010], [0, -.066, 0, .030, .030], [0, -.080, 0, .050, .050], [0, -.088, 0, .052, .052]], { j: 'licin', w: '#14693f', nu: 12, nv: 6 }); r.tabung([[0, -.186, 0, .048, .048], [0, -.202, 0, .034, .034], [0, -.212, 0, .010, .010]], { j: 'licin', w: '#14693f', nu: 12, nv: 5 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; r.tabung([[sin(a) * .046, -.084, cos(a) * .046, .0045, .0045], [sin(a) * .050, -.136, cos(a) * .050, .0045, .0045], [sin(a) * .045, -.190, cos(a) * .045, .0045, .0045]], { ...e, nu: 5, nv: 4 }); } r.bola(0, -.222, 0, .009, .012, .009, { ...e, nu: 8, nv: 5 }); return r.jadi();
  })();
  const g = new THREE.Group(), m = new THREE.Mesh(geoLentera, BAHAN_UTAMA), kaca = new THREE.Mesh(new THREE.SphereGeometry(.042, 12, 9).scale(1, 1.2, 1).translate(0, -.136, 0), new THREE.MeshBasicMaterial({ color: '#d8a24a', toneMapped: false })); m.castShadow = true; g.add(m, kaca); g.kaca = kaca.material; return g;
}

/* ================= titipan ================= */
export class Titipan {
  /** o: alat dari main.js (lihat pemanggilannya di bangun()). */
  constructor(scene, o) {
    this.o = o; this.scene = scene; this.data = this.rapikan(o.data); this.T = 0; this.tk = 0; this.cari = 0; this.teksKini = ''; this.adegan = null;
    this.P = TITIPAN.map(g => ({ ...g, orang: o.warga.find(w => w.o.rupa === g.pemberi[0] && w.o.gerak === g.pemberi[1]) }));
    const mt = new THREE.SpriteMaterial({ map: tekstur(gambarTanda(), { ulang: false, srgb: true }), transparent: true, depthWrite: false, depthTest: false, fog: false }); // tetap terlihat di bawah atap panggung
    for (const g of this.P) { g.tanda = new THREE.Sprite(mt.clone()); g.tanda.renderOrder = 6; g.tanda.visible = false; scene.add(g.tanda); }
    // tiga lembar naskah
    const zm = o.ZONA.melayu, gn = geoNaskah(), mn = new THREE.MeshBasicMaterial({ map: tekstur(gambarNaskah(), { ulang: false, srgb: true }), side: THREE.DoubleSide, color: new THREE.Color(1.12, 1.02, .82), toneMapped: false }), tp = tekstur(gambarPendar(), { ulang: false, srgb: true }); this.bahanPendar = new THREE.SpriteMaterial({ map: tp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .42, toneMapped: false });
    const titik = ([x, z], h) => { x += zm.x; z += zm.z; return new V3(x, pijakan(x, z, tinggi(x, z) + .3).h + h, z); };
    this.lembar = LEMBAR.map((l, i) => { const m = new THREE.Mesh(gn, mn), s = new THREE.Sprite(this.bahanPendar); s.scale.setScalar(2.3); s.renderOrder = -1; m.add(s); m.visible = false; scene.add(m); const a = titik(l.a, 1.35); m.position.copy(a); return { i, m, a, b: titik(l.b, 1.05), st: 0, t: 0 }; });
    // hadiah
    this.pakaian = {}; this.pasangPendarLentera(tp);
    const zd = o.ZONA.dayak; this.letakAyam = TERCECER.map(([x, z]) => [zd.x + x, zd.z + z]); o.ternak.kabari = (apa, h) => this.dariAyam(apa, h); this.aturAyam();
  }
  /** Simpanan lama atau rusak tetap terbaca: yang tidak dikenal dibuang, yang hilang diisi. */
  rapikan(data) {
    const q = data.titipan && typeof data.titipan === 'object' ? data.titipan : {}, t = {}; for (const { id } of TITIPAN) { const a = q.t?.[id] || {}; t[id] = { kabar: a.kabar ? 1 : 0, mulai: a.mulai ? 1 : 0, usai: a.usai ? 1 : 0, isi: Array.isArray(a.isi) ? [...new Set(a.isi)].filter(n => n === 0 || n === 1 || n === 2) : [] }; }
    const aktif = t[q.aktif]?.mulai && !t[q.aktif].usai ? q.aktif : ''; return data.titipan = { aktif, t, lepas: Array.isArray(q.lepas) ? q.lepas.filter(n => TITIPAN.some(g => g.hadiah.id === n)) : [] };
  }
  get aktif() { return this.data.aktif; }
  t(id) { return this.data.t[id]; }
  g(id) { return this.P.find(q => q.id === id); }
  /** Titipan terbuka setelah dua papan di tempat itu didengar. */
  terbuka(g) { return this.o.jumlahKisah(g.zona) > 1; }
  lengkap(id) { return this.t(id).isi.length > 2; }
  get jumlah() { return TITIPAN.filter(g => this.t(g.id).usai).length; }
  dipakai(h) { const g = TITIPAN.find(q => q.hadiah.id === h); return !!this.t(g.id).usai && !this.data.lepas.includes(h); }
  /** Bait yang sudah didapat, ditambah bait penutup bila lengkap. */
  bait() { const b = TITIPAN.filter(g => this.t(g.id).usai).map(g => g.bait); return b.length === TITIPAN.length ? [...b, PENUTUP] : b; }

  /* ---------- panel misi dan cahaya penunjuk ---------- */
  teks() {
    const id = this.aktif; if (!id) return ''; if (this.lengkap(id)) return this.g(id).pulang; const isi = this.t(id).isi; if (id === 'lembar') return LEMBAR[[0, 1, 2].find(i => !isi.includes(i))].teks; if (id === 'teka') return TEKA[isi.length].tanya;
    const A = this.o.ternak; if (A.barisan.length) return A.barisan.length > 1 ? 'Antar mereka ke induknya, jalan pelan-pelan' : 'Antar ia ke induknya, jalan pelan-pelan'; if (this.tunggu()) return 'Anak ayam menunggu. Dekati dengan berjalan'; const d = this.dekatAyam?.d ?? 99; return d < 8 ? 'Dekat sekali. Jalan pelan-pelan' : d < 17 ? 'Cicitnya makin dekat' : 'Dengarkan cicitnya di rumput';
  }
  /** undefined: tidak ada titipan aktif; null: aktif tanpa cahaya penunjuk, supaya pemain mencari sendiri. */
  target() {
    const id = this.aktif; if (!id) return undefined; const g = this.g(id), T = (pos, naik = 2.6) => ({ pos, nama: g.nama, titip: 1, naik }); if (this.lengkap(id)) return T(g.orang.akar.position, 3.2);
    const z = this.o.ZONA[g.zona], p = this.o.pm.p; if (hypot(p.x - z.x, p.z - z.z) > z.r + 6) return T((this.pusat ||= new V3()).set(z.x, z.y, z.z), 4);
    if (id === 'lembar') { const l = this.lembar.find(q => !this.t(id).isi.includes(q.i)); return T(l.m.position, 1.6); }
    if (id === 'ayam') { const A = this.o.ternak; if (A.barisan.length) return T(A.indukCecer.p, 2); const w = this.tunggu(); if (w) return T(w.p, 1.6); if (this.cari > 45 && this.dekatAyam) return T(this.dekatAyam.h.p, 1.6); } return null;
  }
  tunggu() { return this.o.ternak.cecer.find(h => h.titip === 'nunggu'); }
  panel() { const g = this.g(this.aktif), n = this.t(g.id).isi.length, $ = s => document.querySelector(s); $('#misiIkon').innerHTML = '<use href="#i-gulung"/>'; $('#misi').style.setProperty('--c', '#ffd257'); $('#misiZona').textContent = g.nama; $('#misiTitik').innerHTML = [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); $('#misiTeks').textContent = this.teksKini = this.teks(); }
  /** Pemberi yang menunggu disapa, untuk peta kecil. */
  tandaPeta() { return this.P.filter(g => g.orang && g.nampak).map(g => g.orang.akar.position); }

  /* ---------- ajakan, dialog, dan kemajuan ---------- */
  ajakan(coba) { for (const g of this.P) { if (!g.orang || !this.terbuka(g) || this.t(g.id).usai) continue; const q = g.orang.akar.position, a = this.aktif === g.id; coba(q.x, q.y, q.z, 2.9, { j: 'titipan', g, t: a ? this.lengkap(g.id) ? `Temui ${g.sebut.toLowerCase()}` : `Tanya ${g.sebut.toLowerCase()}` : this.t(g.id).mulai ? `Lanjutkan: ${g.nama}` : g.ajak }); } }
  bicara(g) {
    const t = this.t(g.id), o = this.o, w = g.orang; let baris, usai; if (this.lengkap(g.id)) { baris = [g.jadi, g.bait.join(' \n '), g.beri]; usai = () => this.serahkan(g); } else if (!t.mulai) { baris = g.minta; usai = () => this.mulai(g.id); } else { baris = g.lagi(3 - t.isi.length, g.id === 'teka' ? TEKA[t.isi.length].tanya : ''); usai = () => { if (this.aktif !== g.id) this.mulai(g.id); }; }
    o.mulaiBicara({ nama: g.sebut, warna: g.warna, baris, siapa: w, bidik: () => this.bidik(w), usai });
  }
  /** Arah kamera yang memperlihatkan kedua wajah tanpa tertutup tiang, dinding, atau pagar. s: arah dari warga ke pemain. */
  arahBidik(s, q, p, y, mx, mz, R) {
    const dekat = BULATAN.filter(b => hypot(b.x - mx, b.z - mz) < R + 1.5 && b.y1 > y + .5 && b.y0 < y + 1.5); let baik = 0, bn = 1e9;
    for (const sisi of [1, -1]) for (const o of [1, 1.25, .75, 1.5, 1.8, .5]) {
      const a = s + sisi * o, x = mx + sin(a) * R, z = mz + cos(a) * R; let n = Math.abs(o - 1) * .7 + (putarD(this.o.kam.yaw - s) * sisi > 0 ? 0 : .3);
      for (const w of [q, p]) for (const g of [-.22, .22]) { const X = w.x + cos(a) * g, Z = w.z - sin(a) * g, L = hypot(X - x, Z - z); for (let u = 0; u < L - .5; u += .3) { const k = u / L, px = x + (X - x) * k, pz = z + (Z - z) * k; if (terhalang(px, y + 1.5 - .35 * k, pz)) { n += 1.5; break; } } for (const b of dekat) { const k = jepit(((b.x - x) * (X - x) + (b.z - z) * (Z - z)) / L ** 2, 0, 1); if (k < .94 && hypot(b.x - x - (X - x) * k, b.z - z - (Z - z) * k) < b.r + .1) n += 1; } }
      if (n < bn) { bn = n; baik = a; }
    }
    return baik;
  }
  /** Terlalu rapat: pemain mundur pelan sampai 1,5 m, supaya warga yang membungkuk tidak menabraknya. */
  mundur(q, s) {
    const { pm } = this.o; this.geser = null; for (const r of [1.5, 1.3]) { if (hypot(pm.p.x - q.x, pm.p.z - q.z) >= r) return; const x = q.x + sin(s) * r, z = q.z + cos(s) * r; if (!terhalang(x, pm.p.y + .8, z) && !BULATAN.some(b => hypot(b.x - x, b.z - z) < b.r + .3 && b.y1 > pm.p.y + .3 && b.y0 < pm.p.y + 1.5) && Math.abs(pijakan(x, z, pm.p.y + .3).h - pm.p.y) < .12) { this.geser = { x, z, t: .5 }; return; } }
  }
  /** Pemain dan warga berhadapan dalam satu bidikan. */
  bidik(w) {
    const { pm, kam, cam } = this.o, q = w.akar.position, s = atan2(pm.p.x - q.x, pm.p.z - q.z); this.mundur(q, s); w.akar.rotation.y = s; pm.hadap = null; pm.ry = s + PI; pm.t.akar.rotation.y = pm.ry; const y = max(q.y, pm.p.y), P = this.geser || pm.p, mx = campur(q.x, P.x, .45), mz = campur(q.z, P.z, .45), R = cam.aspect < 1 ? 5.6 : 4.5, a = this.sudut = this.arahBidik(s, q, P, y, mx, mz, R);
    kam.p.set(mx + sin(a) * R, y + 1.5, mz + cos(a) * R); kam.l.set(mx, y + (cam.aspect < 1 ? .2 : .58), mz); kam.fov = 40;
  }
  mulai(id) {
    const g = this.g(id), t = this.t(id), lama = this.aktif, baru = !t.mulai; t.mulai = t.kabar = 1; this.data.aktif = id; this.cari = 0; this.aturAyam(); this.o.simpan(); this.o.perbarui(); this.o.bunyi.zona(); if (lama && lama !== id) this.o.kabar(`${this.g(lama).nama} ditunda.`, 'Lanjutkan kapan saja dari Paspor.'); else if (baru) this.o.kabar(g.nama, 'Boleh ditunda dari Paspor.'); this.o.hadapTujuan();
  }
  tunda() { this.data.aktif = ''; this.aturAyam(); this.o.simpan(); this.o.perbarui(); }
  tambah(id, n) { const t = this.t(id); if (t.isi.includes(n)) return; t.isi.push(n); this.cari = 0; this.o.simpan(); this.o.bunyi.benar(t.isi.length - 1); if (this.lengkap(id)) this.o.kabar({ lembar: 'Tiga lembar terkumpul!', ayam: 'Semua sudah pulang!', teka: 'Semua teka-teki terjawab!' }[id], this.g(id).pulang + '.'); this.o.perbarui(); }

  /* ---------- Teka-teki Penjaga ---------- */
  /** Teks tombol kedua di papan p, atau kosong. */
  tunjuk(p) { return this.aktif === 'teka' && !this.lengkap('teka') && p.k.zona === 'keraton' ? 'Tunjukkan papan ini' : ''; }
  tunjukkan(p) {
    const n = this.t('teka').isi.length, q = TEKA[n], { pm, bunyi, percik, petunjuk } = this.o; pm.hadap = atan2(p.pos.x - pm.p.x, p.pos.z - pm.p.z);
    if (p.id === q.papan) { pm.sorak = 1.1; percik(p.pos.x + p.f.x * .3, p.pos.y + 2.6, p.pos.z + p.f.z * .3, 34, { warna: ['#ffd257', '#fff3c0', '#ffce3a'], laju: 3.6, naik: 1.8, g: 5, umur: 1.1, ukuran: .17, terang: 1.6, r: .7 }); petunjuk(`Tepat! Itu papan ${p.k.nama}.`, 4); this.tambah('teka', n); }
    else { bunyi.salah(); petunjuk(q.khusus?.[p.id] || q.bantu, 5); }
  }

  /* ---------- Lembar yang Terbang ---------- */
  majuLembar(dt, T, main) {
    const isi = this.t('lembar').isi, on = this.aktif === 'lembar', { pm, percik, bunyi } = this.o;
    for (const l of this.lembar) {
      const m = l.m; m.visible = on && !isi.includes(l.i); if (!m.visible) { if (!on) l.st = 0; continue; } const d = hypot(m.position.x - pm.p.x, m.position.z - pm.p.z), dy = Math.abs(m.position.y - 1 - pm.p.y), kam = atan2(this.o.cam.position.x - m.position.x, this.o.cam.position.z - m.position.z);
      if (l.st === 0) { m.position.copy(l.a); m.position.y += sin(T * 2.1 + l.i) * .10; m.rotation.set(-.2 + sin(T * 1.7 + l.i) * .25, kam + sin(T * .9 + l.i) * .8, sin(T * 2.3) * .2); if (main && d < 3.4 && dy < 2.6) { l.st = 1; l.t = 0; bunyi.kertas(); } }
      else if (l.st === 1) { l.t += dt / 1.45; const e = min(1, l.t), s = e * e * (3 - 2 * e), g = sin(e * PI); m.position.lerpVectors(l.a, l.b, s); m.position.y += g * 3.1; m.position.x += sin(e * 9) * .5 * g; m.rotation.set(sin(e * 11) * .9, T * 5, cos(e * 8) * .7); if (Math.random() < dt * 40) percik(m.position.x, m.position.y, m.position.z, 1, { warna: ['#ffd98c', '#fff6d8'], laju: .5, naik: 0, g: .8, umur: .8, ukuran: .15, terang: 1.5 }); if (e >= 1) l.st = 2; }
      else { m.position.copy(l.b); m.position.y += sin(T * 2.1 + l.i) * .07; m.rotation.set(-.2 + sin(T * 1.7) * .18, kam + sin(T * 1.1) * .7, sin(T * 2.3) * .14); if (main && d < 1.35 && dy < 2) { const p = m.position; percik(p.x, p.y, p.z, 26, { warna: ['#ffd98c', '#fff6d8', '#ffce3a'], laju: 3, naik: 1.2, g: 5, umur: .8, ukuran: .16, terang: 1.6, bulat: 1 }); m.visible = false; this.tambah('lembar', l.i); } }
    }
  }

  /* ---------- Pulang ke Induk ---------- */
  /** Selaraskan keadaan anak ayam dengan kemajuan. */
  aturAyam() { const t = this.t('ayam'), A = this.o.ternak; A.aturCecer(this.letakAyam, i => t.usai || t.isi.includes(i) ? '' : this.aktif === 'ayam' ? 'hilang' : 'simpan'); }
  dariAyam(apa, h) {
    const { bunyi, percik, petunjuk } = this.o; if (apa === 'ikut') { this.cari = 0; bunyi.cicit(1, 0); percik(h.p.x, h.p.y + .4, h.p.z, 10, { warna: ['#ffe27a', '#fff6d8'], laju: 1.4, naik: 1.6, g: 3, umur: .7, ukuran: .11, terang: 1.4 }); this.o.perbarui(); }
    else if (apa === 'takut') petunjuk('Jalan pelan-pelan. Kalau kamu lari, ia takut.', 4); else if (apa === 'nunggu') { petunjuk(this.o.pm.renang ? 'Anak ayam tidak bisa berenang. Mereka menunggu di tepi.' : 'Mereka berhenti dan menunggu. Jemput dengan berjalan.', 4); this.o.perbarui(); }
    else if (apa === 'pulang') { percik(h.p.x, h.p.y + .4, h.p.z, 18, { warna: ['#ffe27a', '#ff9fb0', '#fff6d8'], laju: 1.8, naik: 1.8, g: 3, umur: 1, ukuran: .13, terang: 1.4 }); this.tambah('ayam', this.o.ternak.cecer.indexOf(h)); }
  }
  majuAyam(dt, main) {
    if (this.aktif !== 'ayam' || this.lengkap('ayam')) { this.dekatAyam = null; return; } const { pm, kam, bunyi, percik, ternak } = this.o; let b = null, bd = 1e9; for (const h of ternak.cecer) if (h.titip === 'hilang' || h.titip === 'nunggu') { const d = h.jarak(pm.p.x, pm.p.z); if (d < bd) { bd = d; b = h; } } this.dekatAyam = b && { h: b, d: bd };
    if (!main || !b) return; if (!ternak.barisan.length) this.cari += dt; if ((this.sela = (this.sela || 0) - dt) > 0 || bd > 34) return;
    // makin dekat makin sering dan makin keras; datang dari arahnya
    this.sela = campur(.8, 2.3, jepit(bd / 30, 0, 1)) + Math.random() * .35; const dx = b.p.x - pm.p.x, dz = b.p.z - pm.p.z; bunyi.cicit(campur(.16, 1.25, (1 - bd / 34) ** 1.7), jepit((dx * cos(kam.yaw) - dz * sin(kam.yaw)) / max(bd, 2), -1, 1)); if (bd < 16) { b.lonjak = .3; percik(b.p.x, b.p.y + .55, b.p.z, 2, { warna: '#ffe27a', laju: .5, naik: 1.5, g: .4, umur: 1, ukuran: .13, terang: 1.5 }); }
  }

  /* ---------- hadiah ---------- */
  pasangPendarLentera(tp) { const s = this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false, fog: false })); s.scale.setScalar(.85); s.visible = false; const k = this.kolam = new THREE.Mesh(new THREE.CircleGeometry(2.3, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: tp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); k.renderOrder = 2; k.visible = false; this.scene.add(s, k); }
  /** Kenakan hadiah pada tokoh t (pemain, atau tokoh di piagam). */
  hias(t) {
    const h = {}, G = h.gulungan = buatGulungan(), L = h.lentera = buatLentera(), c = t.rupa; G.position.set(.01, .035, c.rambut === 'panjang' || c.rambut === 'kepang' || c.rambut === 'ekor' ? -.235 : -.195); G.rotation.set(0, 0, .82); t.b.dada.add(G); L.position.set(.176, .062, .072); L.rotation.order = 'ZXY'; t.b.pinggul.add(L); G.visible = this.dipakai('gulungan'); L.visible = this.dipakai('lentera'); return h;
  }
  pasang(t) { this.tokoh = t; this.pakaian = this.hias(t); this.segarkan(); }
  segarkan() { const p = this.pakaian; if (p.gulungan) { p.gulungan.visible = this.dipakai('gulungan'); p.lentera.visible = this.dipakai('lentera'); } this.o.ternak.sahabat.titip = this.dipakai('kuning') ? 'sahabat' : 'simpan'; }
  majuHadiah(dt, T, gelapN) {
    const L = this.pakaian.lentera, t = this.tokoh; if (!L) return; const on = L.visible && t.akar.visible, n = on ? halus(.05, .5, gelapN) : 0; this.nyala = (this.nyala || 0) + (n - (this.nyala || 0)) * (1 - exp(-dt * 3)); const k = this.nyala * (.92 + .08 * sin(T * 9) * sin(T * 5.3)), h = this.halo, q = this.kolam;
    if (on) { const e = 1 - exp(-dt * 9); L.rotation.x += (jepit(-t.b.pinggul.rotation.x + t.maju * .05, -.9, .9) - L.rotation.x) * e; L.rotation.z += (jepit(.16 - t.samping * .05, -.3, .7) - L.rotation.z) * e; L.kaca.color.setRGB(campur(.62, 2.7, k), campur(.42, 1.55, k), campur(.16, .48, k)); }
    h.visible = q.visible = k > .02; if (!h.visible) return; L.getWorldPosition(h.position); h.position.y -= .13; h.material.opacity = k * .62; const p = t.akar.position, y = pijakan(p.x, p.z, p.y + .2).h; q.visible = p.y - y < 1.6; q.position.set(p.x, max(y, .02) + .06, p.z); q.material.opacity = k * .34;
  }
  /** Adegan 3,8 detik: warga menyerahkan hadiah dan tokoh langsung memakainya. */
  serahkan(g) {
    const { pm, bunyi, percik, mulaiAdegan, ternak, cam } = this.o, w = g.orang, h = g.hadiah, q = w.akar.position, p = pm.p, a = this.sudut ?? 0; let benda = null, terima = 0; this.data.aktif = ''; pm.kunci = 1; pm.v.set(0, 0, 0); this.adegan = g; this.o.perbarui();
    if (h.id === 'kuning') { const s = ternak.sahabat, x = campur(q.x, p.x, .22), z = campur(q.z, p.z, .22); s.p.set(x, pijakan(x, z, q.y + .4).h, z); s.yaw = atan2(p.x - q.x, p.z - q.z); s.titip = 'diam'; } else { benda = h.id === 'gulungan' ? buatGulungan() : buatLentera(); benda.scale.setScalar(1.25); this.scene.add(benda); }
    const dari = new V3(campur(q.x, p.x, .18), q.y + (h.id === 'lentera' ? 1.12 : 1.0), campur(q.z, p.z, .18)), ke = new V3(campur(p.x, q.x, .06), p.y + .92, campur(p.z, q.z, .06)), mx = campur(q.x, p.x, .5), mz = campur(q.z, p.z, .5), y = max(q.y, p.y), R = cam.aspect < 1 ? 5.4 : 4.1;
    const pakai = () => { if (terima) return; terima = 1; if (benda) this.scene.remove(benda); this.t(g.id).usai = 1; this.data.lepas = this.data.lepas.filter(n => n !== h.id); this.o.simpan(); this.segarkan(); bunyi.kisah(); if (g.id === 'lembar') bunyi.rebana(); pm.sorak = 1.5; percik(p.x, p.y + 1.1, p.z, 40, { warna: ['#ffd257', '#fff3c0', g.warna], laju: 4, naik: 2, g: 5, umur: 1.1, ukuran: .17, terang: 1.6 }); this.o.spanduk(h.nama, `Hadiah dari ${g.sebut.toLowerCase()}`, '#ffd257', 'kecil'); };
    mulaiAdegan((t, _p, _l) => {
      if (benda && !terima) { const e = halus(.7, 1.75, t); benda.position.lerpVectors(dari, ke, e); benda.position.y += sin(e * PI) * .28 + sin(t * 3) * .02; benda.rotation.set(0, t * 1.6, h.id === 'gulungan' ? PI / 2 : 0); } if (t > 1.8) pakai();
      const b = a + (this.o.tenang() ? 0 : t * .05); _p.set(mx + sin(b) * R, y + 1.35, mz + cos(b) * R); _l.set(mx, y + (cam.aspect < 1 ? .55 : .82), mz); return 40;
    }, { lama: 3.8, keluar: 1.2, kunci: 1.9, kelas: 'momen', dekat: .6, usai: () => {
      pakai(); pm.kunci = 0; pm.sorak = 0; this.adegan = null; const n = this.jumlah; this.o.perbarui(); if (n === 3) this.o.kabar('Tiga bait terkumpul!', 'Bait penutup dan Piagam Penjaga Kisah ada di Paspor.'); else this.o.kabar('Satu bait syair didapat.', 'Baca lagi di Paspor, bagian Titipan Warga.'); this.o.hadapTujuan();
    } });
  }

  /** Benar selama kamera menyorot pemain dan pemberi titipan; pemandu yang berdiri di depan lensa disembunyikan. */
  get disorot() { return !!this.adegan || this.P.some(g => this.o.bicaraDengan(g.orang)); }

  /* ---------- gaya warga ---------- */
  /** Gerak khusus warga w, atau undefined bila seperti biasa. */
  gaya(w) {
    if (this.o.bicaraDengan(w)) return { gerak: this.o.mengucap() ? 'bicara' : 'diam' }; if (this.adegan?.orang === w) return { gerak: 'sambut' };
    if (!this.t('lembar').usai && (w.o.gerak === 'syair' || w.o.gerak === 'rebana')) return { gerak: w.o.gerak === 'rebana' ? 'duduk' : 'diam' };
  }

  /* ---------- tiap bingkai ---------- */
  maju(dt, T, n) {
    const o = this.o, main = n === 'main' && !o.beradegan(); this.majuLembar(dt, T, main); this.majuAyam(dt, main);
    const m = this.geser; if (m) { const k = Math.min(1, dt / m.t), p = o.pm.p, a = o.pm.t.akar.position; p.x += (m.x - p.x) * k; p.z += (m.z - p.z) * k; a.x = p.x; a.z = p.z; if ((m.t -= dt) <= 0) this.geser = null; }
    for (const g of this.P) {
      const w = g.orang; if (!w) continue; const q = w.akar.position, t = this.t(g.id), s = g.tanda; if (!o.bicaraDengan(w) && this.adegan !== g) w.akar.rotation.y += putarD(w.o.ry - w.akar.rotation.y) * (1 - exp(-dt * 3));
      g.nampak = this.terbuka(g) && !t.usai && (this.aktif !== g.id || this.lengkap(g.id)); const d = hypot(q.x - o.cam.position.x, q.z - o.cam.position.z), a = g.nampak && (n === 'main' || n === 'modal') && !this.adegan ? halus(68, 52, d) * halus(1.6, 3, d) : 0; s.visible = a > .01; if (s.visible) { s.material.opacity = a; const k = .62 * max(1, d / 13); s.scale.setScalar(k); s.position.set(q.x, q.y + 2.02 + k * .5 + sin(T * 2.2) * .05, q.z); }
    }
    if (!main) return; if ((this.tk -= dt) < 0) { this.tk = .4; const k = o.zonaKini(), g = this.P.find(q => q.zona === k); if (g && this.terbuka(g)) { const t = this.t(g.id); if (!t.kabar && !t.usai) { t.kabar = 1; o.simpan(); o.kabar(g.kabar, 'Cari gulungan emas.', () => !t.mulai); } } }
    if (this.aktif) { const s = this.teks(); if (s !== this.teksKini) document.querySelector('#misiTeks').textContent = this.teksKini = s; }
  }

  /* ---------- Paspor ---------- */
  htmlPaspor() {
    const kartu = g => {
      const t = this.t(g.id), buka = this.terbuka(g), a = this.aktif === g.id, n = t.isi.length, h = g.hadiah, z = this.o.ZONA[g.zona].nama, s = 2 - this.o.jumlahKisah(g.zona); let isi, tombol = '';
      if (t.usai) { const p = this.dipakai(h.id); isi = `<p class="baitP">${g.bait.join('<br>')}</p><p><b>${h.nama}.</b> ${h.ket}</p>`; tombol = `<button data-titip="pakai:${h.id}" class="${p ? 'arah' : ''}" aria-pressed="${p}">${p ? 'Lepas hadiah' : 'Pakai hadiah'}</button>`; }
      else if (a) { isi = `<p>${this.teks()}.</p>`.replace('..', '.'); tombol = `<button data-titip="tunda" class="arah">Tunda</button>`; } else if (t.mulai) { isi = `<p>Ditunda. Kemajuanmu tersimpan.</p>`; tombol = `<button data-titip="lanjut:${g.id}">Lanjutkan</button>`; }
      else if (buka) isi = `<p>${g.sebut} di ${g.letak} butuh bantuan. Dekati gulungan emas di atas kepalanya.</p>`; else isi = `<p>Dengarkan ${s === 1 ? 'satu kisah lagi' : 'dua kisah'} di ${z} untuk membukanya.</p>`;
      return `<article class="${buka || t.mulai || t.usai ? '' : 'kunci'}"><h4>${buka || t.mulai || t.usai ? g.nama : 'Titipan di ' + z}</h4>${t.mulai && !t.usai ? `<div class="titik">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>` : ''}${isi}${tombol}</article>`;
    }, tuntas = this.jumlah === 3;
    return `<div class="kepalaZ"><div><h3>Titipan Warga</h3><p>Kabut Lupa membuat tiga warga lupa sesuatu. Menolong mereka tidak wajib.</p></div></div><div class="gridT">${TITIPAN.map(kartu).join('')}<article class="piagamT ${tuntas ? '' : 'kunci'}"><h4>Piagam Penjaga Kisah</h4>${tuntas ? `<p class="baitP">${PENUTUP.join('<br>')}</p><button data-titip="piagam">Lihat piagam</button>` : `<p>Terbuka setelah ketiga titipan selesai.</p>`}</article></div>`;
  }
  get ringkas() { return `${this.jumlah} dari ${TITIPAN.length} selesai`; }
  /** Tombol di Paspor. Mengembalikan 'piagam' bila piagam diminta. */
  klik(s) { const [a, b] = s.split(':'), L = this.data.lepas; if (a === 'tunda') this.tunda(); else if (a === 'lanjut') this.mulai(b); else if (a === 'pakai') { this.data.lepas = L.includes(b) ? L.filter(n => n !== b) : [...L, b]; this.o.simpan(); this.segarkan(); } return a; }

  /* ---------- bait di adegan gong ---------- */
  mulaiBait() { this.b = { L: this.bait(), i: -1, t: 3 }; }
  /** Benar bila semua bait sudah tampil. */
  majuBait(dt) {
    const b = this.b; if (!b || b.i >= b.L.length) return true; if ((b.t -= dt) > 0) return false; const e = document.querySelector('#bait'); if (b.jeda) { b.jeda = 0; b.i++; } else if (b.i < 0) b.i = 0; else { e.classList.remove('on'); b.jeda = 1; b.t = .6; return false; }
    if (b.i >= b.L.length) return true; e.innerHTML = b.L[b.i].map((s, n) => `<span style="animation-delay:${n * .55}s">${s}</span>`).join(''); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.o.bunyi.zona(); b.t = 6.4; return false;
  }
  lanjutBait() { const b = this.b; if (b && b.i >= 0 && b.i < b.L.length && !b.jeda && b.t < 5.4) b.t = 0; }
  tutupBait() { document.querySelector('#bait').classList.remove('on'); this.b = null; }

  /* ---------- Piagam Penjaga Kisah ---------- */
  /** Gambar 1080 x 1350, dibuat seluruhnya di perangkat pemain. potret: kanvas tokoh. */
  async piagam(potret, d) {
    await Promise.all(['400 60px "Bagel Fat One"', '400 60px "Lilita One"', '700 30px "Nunito"'].map(f => document.fonts.load(f).catch(() => {}))); const W = 1080, H = 1350, J = '"Lilita One","Trebuchet MS",sans-serif', N = '"Nunito","Segoe UI",sans-serif';
    return kanvas(W, H, g => {
      const tengah = (s, y, f, w) => { g.font = f; g.fillStyle = w; g.fillText(s, W / 2, y); }, pas = (s, u, L) => { let f = u; do g.font = `400 ${f}px ${J}`; while (g.measureText(s).width > L && (f -= 2) > 24); return f; };
      g.fillStyle = '#7a2f16'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff3d9'; g.fillRect(34, 34, W - 68, H - 68); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      // bingkai pucuk rebung
      const rebung = (x, y, a, n, s) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < n; i++) { g.fillStyle = '#ffc83d'; g.beginPath(); g.moveTo(i * s, 0); g.lineTo((i + .5) * s, -26); g.lineTo((i + 1) * s, 0); g.fill(); g.fillStyle = '#b4322a'; g.beginPath(); g.moveTo((i + .27) * s, 0); g.lineTo((i + .5) * s, -12); g.lineTo((i + .73) * s, 0); g.fill(); } g.restore(); }; const nx = 22, ny = 28, sx = (W - 68) / nx, sy = (H - 68) / ny; rebung(34, 60, 0, 0, sx); rebung(W - 34, 34, PI, nx, sx); rebung(34, H - 34, 0, nx, sx); rebung(34, 34, PI / 2, ny, sy); rebung(W - 34, H - 34, -PI / 2, ny, sy);
      tengah('BEKESAH SEJARAH', 142, `400 40px ${J}`, '#a8431f'); tengah('Piagam Penjaga Kisah', 218, `400 74px "Bagel Fat One",${J}`, '#7a2f16');
      // tokoh pemain di dalam lengkung
      const x = 330, y = 250, w = 420, h = 470; g.save(); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + 210); g.arc(W / 2, y + 210, 210, PI, 0); g.lineTo(x + w, y + h); g.closePath(); const lt = g.createRadialGradient(W / 2, y + 230, 30, W / 2, y + 230, 330); lt.addColorStop(0, '#ffe9ae'); lt.addColorStop(1, '#e9b45c'); g.fillStyle = lt; g.fill(); g.clip(); if (potret) g.drawImage(potret, x, y, w, h); g.restore(); g.lineWidth = 9; g.strokeStyle = '#e0912a'; g.stroke();
      tengah(d.nama, 794, `400 ${pas(d.nama, 66, 780)}px ${J}`, '#33211a'); tengah(`${d.kisah} kisah  ·  ${d.kerang} ale-ale`, 842, `700 31px ${N}`, '#7a5a3e');
      // empat bait, dua kolom
      g.fillStyle = '#e0912a'; g.fillRect(W / 2 - 110, 868, 220, 4); d.bait.forEach((b, i) => { const X = i % 2 ? 768 : 312, Y = 922 + (i >> 1) * 178; b.forEach((s, j) => { g.font = `700 25px ${N}`; g.fillStyle = '#4a2c1c'; g.fillText(s, X, Y + j * 37); }); });
      tengah(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), 1278, `700 26px ${N}`, '#7a5a3e');
    });
  }
}
