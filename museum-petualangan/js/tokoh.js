// Tokoh: pembangun karakter, animasi prosedural, burung enggang, orangutan, dan kawanan burung.
import * as THREE from 'three';
import { Pabrik, BAHAN, songketKanvas } from './pabrik.js';
import { kanvas, tekstur, rias, campur, jepit, acak } from './dunia.js';

const TAU = Math.PI * 2, RIM = { rim: .85 };
BAHAN.tk = rias(new THREE.MeshLambertMaterial({ vertexColors: true }), RIM);
BAHAN.tkDua = rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { rim: .6 });
BAHAN.tkEmas = rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: 1.6, akhir: 'outgoingLight += diffuseColor.rgb*.28;' });
BAHAN.tkUkir = rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: BAHAN.ukir.map, side: THREE.DoubleSide }), RIM);
const kainS = (a, b) => rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: tekstur(songketKanvas(a, b), { srgb: true }), side: THREE.DoubleSide }), RIM);
BAHAN.tkMerah = kainS('#9c1735', '#ffce58'); BAHAN.tkHijau = kainS('#0f5f48', '#ffd76a'); BAHAN.tkUngu = kainS('#5b2a86', '#ffcf66'); BAHAN.tkBiru = kainS('#1d4f91', '#ffe08a'); BAHAN.tkEmasK = kainS('#d99a1c', '#fff0b8');

const wajahCache = {};
function wajah(kulit, o = {}) {
  const key = kulit + JSON.stringify(o); if (wajahCache[key]) return wajahCache[key];
  const buat = tutup => rias(new THREE.MeshLambertMaterial({ map: tekstur(kanvas(1024, 512, g => {
    g.fillStyle = kulit; g.fillRect(0, 0, 1024, 512); const X = 256, Y = 268;
    for (const s of [-1, 1]) { const gr = g.createRadialGradient(X + s * 78, Y + 42, 2, X + s * 78, Y + 42, 30); gr.addColorStop(0, 'rgba(238,92,80,.5)'); gr.addColorStop(1, 'rgba(238,92,80,0)'); g.fillStyle = gr; g.fillRect(X + s * 78 - 32, Y + 10, 64, 64); }
    for (const s of [-1, 1]) {
      const x = X + s * 50;
      if (tutup) { g.strokeStyle = '#2b1710'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(x, Y - 8, 17, .35, Math.PI - .35); g.stroke(); }
      else { g.fillStyle = '#fffaf2'; g.beginPath(); g.ellipse(x, Y, 21, 27, 0, 0, TAU); g.fill(); g.fillStyle = o.mata || '#3a1d10'; g.beginPath(); g.ellipse(x - s * 2, Y + 2, 15, 21, 0, 0, TAU); g.fill(); g.fillStyle = '#140806'; g.beginPath(); g.ellipse(x - s * 2, Y + 1, 9, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, Y - 8, 6, 0, TAU); g.fill(); g.beginPath(); g.arc(x - 6, Y + 10, 3, 0, TAU); g.fill(); g.strokeStyle = '#2b1710'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, Y, 22, 28, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); if (o.lentik) { g.lineWidth = 4; g.beginPath(); g.moveTo(x + s * 19, Y - 13); g.lineTo(x + s * 30, Y - 22); g.stroke(); } }
      g.strokeStyle = o.alis || '#2b1710'; g.lineWidth = o.lentik ? 5 : 8; g.beginPath(); g.moveTo(x - s * 16, Y - 44); g.quadraticCurveTo(x + s * 4, Y - 54, x + s * 22, Y - 43); g.stroke();
    }
    g.strokeStyle = 'rgba(120,50,30,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(X, Y + 24, 6, .3, Math.PI - .3); g.stroke();
    g.fillStyle = '#8c2a25'; g.beginPath(); g.moveTo(X - 20, Y + 47); g.quadraticCurveTo(X, Y + 55, X + 20, Y + 47); g.quadraticCurveTo(X, Y + 80, X - 20, Y + 47); g.fill(); g.fillStyle = '#ff8f86'; g.beginPath(); g.ellipse(X, Y + 62, 8, 4, 0, 0, TAU); g.fill();
    if (o.kumis) { g.strokeStyle = o.kumis; g.lineWidth = 9; g.beginPath(); g.moveTo(X - 26, Y + 42); g.quadraticCurveTo(X, Y + 28, X + 26, Y + 42); g.stroke(); }
    if (o.keriput) { g.strokeStyle = 'rgba(110,55,35,.45)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.arc(X + s * 50, Y + 20, 24, .5, 2.6); g.stroke(); } }
  }), { srgb: true, aniso: 8 }) }), RIM);
  return (wajahCache[key] = { buka: buat(false), tutup: buat(true) });
}

/* ---------- lemari busana ---------- */
const K1 = '#c98a5e', K2 = '#b87548', K3 = '#d9a074', RB = '#1d1310', PUTIH = '#e8e4dc';
export const RUPA = {
  melayuL: { nama: 'Awang', kulit: K1, baju: '#0f7a68', tepi: '#ffd05a', bawah: '#0c5f52', samping: 'tkMerah', topi: 'tanjak', warnaTopi: '#8c1733', rambut: 'pendek' },
  melayuP: { nama: 'Dayang', kulit: K3, baju: '#f0b31f', tepi: '#b4232f', rok: 'tkEmasK', topi: 'sunting', rambut: 'sanggul', lentik: 1, selendang: '#b4232f' },
  dayakL: { nama: 'Lanting', kulit: K2, baju: '#1c1310', rompi: 1, tepi: '#d9372b', bawah: '#3a1a14', samping: 'tkUkir', topi: 'enggang', warnaTopi: '#d2322a', rambut: 'panjang', kalung: 1, lenganBuka: 1 },
  dayakP: { nama: 'Bibinge', kulit: K1, baju: '#7d1420', rompi: 1, tepi: '#ffcf4a', rok: 'tkUkir', topi: 'manik', rambut: 'panjang', kalung: 1, lentik: 1, lenganBuka: 1 },
  dayakP2: { kulit: K3, baju: '#1c1310', rompi: 1, tepi: '#ffcf4a', rok: 'tkUkir', topi: 'manik', rambut: 'panjang', kalung: 1, lentik: 1, lenganBuka: 1 },
  makLong: { kulit: K1, baju: '#d9487d', tepi: '#ffe6a8', rok: 'tkUngu', topi: 'tudung', warnaTopi: '#ffd9e4', lentik: 1, keriput: 1 },
  datok: { kulit: K1, baju: '#f0b92e', tepi: '#0f6a45', bawah: '#d9a01f', samping: 'tkHijau', topi: 'tanjak', warnaTopi: '#e0a32a', rambut: 'pendek', alis: PUTIH, warnaRambut: PUTIH, kumis: PUTIH, keriput: 1 },
  encik: { kulit: K3, baju: '#2f9e86', tepi: '#ffd76a', rok: 'tkMerah', topi: 'tudung', warnaTopi: '#fff1cf', lentik: 1 },
  rimba: { kulit: K2, baju: '#5b7a34', tepi: '#d9c27a', bawah: '#5a4a34', topi: 'rimba', warnaTopi: '#7a6a3c', rambut: 'pendek', tas: '#8a5a33' },
  apai: { kulit: K2, baju: '#1c1310', rompi: 1, tepi: '#ffcf4a', bawah: '#2a1410', samping: 'tkUkir', topi: 'enggang', warnaTopi: '#e2b02a', rambut: 'panjang', warnaRambut: '#8d8780', alis: '#8d8780', kumis: '#8d8780', kalung: 1, keriput: 1, lenganBuka: 1 },
  aliong: { kulit: '#e0b088', baju: '#c4261f', tepi: '#ffd05a', bawah: '#1d1a26', topi: 'songkokCina', warnaTopi: '#1d1a26', rambut: 'pendek', kancing: 1 },
  hasan: { kulit: K1, baju: '#e9e3d2', tepi: '#c4261f', bawah: '#6d6148', topi: 'peci', warnaTopi: '#1b1b20', rambut: 'pendek', warnaRambut: PUTIH, alis: PUTIH, kumis: PUTIH, keriput: 1, slempang: 1 },
  mina: { kulit: K1, baju: '#ff8a4c', tepi: '#fff0d0', rok: 'tkBiru', topi: 'caping', warnaTopi: '#e2bd72', rambut: 'panjang', lentik: 1 },
  jagaPohon: { kulit: K2, baju: '#3f7d46', tepi: '#e9d27a', bawah: '#3b2c20', samping: 'tkEmasK', topi: 'daun', warnaTopi: '#7cc043', rambut: 'panjang', warnaRambut: '#e6e0d0', alis: '#e6e0d0', kumis: '#e6e0d0', keriput: 1 },
  penjaga: { kulit: K1, baju: '#f0b92e', tepi: '#14693f', bawah: '#14693f', samping: 'tkHijau', topi: 'tanjak', warnaTopi: '#14693f', rambut: 'pendek', kumis: RB, tombak: 1 },
  syair: { kulit: K1, baju: '#1d5fa8', tepi: '#ffd05a', bawah: '#174a84', samping: 'tkEmasK', topi: 'tanjak', warnaTopi: '#1d4f91', rambut: 'pendek', gulungan: 1 },
  rebana: { kulit: K3, baju: '#b4232f', tepi: '#ffd05a', bawah: '#8c1733', samping: 'tkEmasK', topi: 'peci', warnaTopi: '#1b1b20', rambut: 'pendek', rebana: 1 },
  tabib: { kulit: K2, baju: '#6b4428', rompi: 1, tepi: '#ffcf4a', bawah: '#2a1410', samping: 'tkUkir', topi: 'ikat', warnaTopi: '#e8e0cc', rambut: 'panjang', warnaRambut: '#cfc8ba', alis: '#cfc8ba', kalung: 1, keriput: 1, lenganBuka: 1 },
  warga1: { kulit: K3, baju: '#4f8fd6', tepi: '#fff', bawah: '#4a4038', topi: 'peci', warnaTopi: '#1b1b20', rambut: 'pendek' },
  warga2: { kulit: K1, baju: '#a86bd1', tepi: '#ffe6a8', rok: 'tkUngu', topi: 'tudung', warnaTopi: '#e7d3f5', lentik: 1 },
  warga3: { kulit: K2, baju: '#ef7f4d', tepi: '#fff', bawah: '#3f4a5a', topi: 'caping', warnaTopi: '#e2bd72', rambut: 'pendek' },
  warga4: { kulit: '#e0b088', baju: '#3fb08a', tepi: '#fff', bawah: '#39445a', rambut: 'kuncir', lentik: 1 },
  penjual1: { kulit: K1, baju: '#ffd23f', tepi: '#e8553a', bawah: '#4a4038', topi: 'peci', warnaTopi: '#3a2a22', rambut: 'pendek' },
  penjual2: { kulit: K3, baju: '#2f8f63', tepi: '#fff4d8', rok: 'tkHijau', topi: 'tudung', warnaTopi: '#fff4d8', lentik: 1 },
  penjual3: { kulit: K2, baju: '#c8242c', tepi: '#ffcf4a', rompi: 1, bawah: '#2a1410', topi: 'ikat', warnaTopi: '#d9372b', rambut: 'pendek', lenganBuka: 1 },
};
export const PEMANDU = { aleale: 'makLong', keraton: 'datok', melayu: 'encik', hutan: 'rimba', dayak: 'apai', negeribaru: 'aliong', pahlawan: 'hasan', pasar: 'mina', pohon: 'jagaPohon' };

const bulu = (p, x, y, z, rz, rx, L, w1, w2) => p.di(x, y, z, 0, q => { const b = (l, w, c, o) => q.bentuk([[0, 0], [w, l * .55, w * 1.1, l * .2], [0, l, w * .8, l * .9], [-w, l * .55, -w * .8, l * .9], [0, 0, -w * 1.1, l * .2]], .012, c, { mat: 'tkDua', rz, rx, ao: 0, ...o }); b(L, .055, w1); b(L * .34, .046, w2, { x: -Math.sin(rz) * L * .5, y: Math.cos(rz) * Math.cos(rx) * L * .5, z: Math.sin(rx) * L * .5 + .006 }); });

export function buatTokoh(nama) {
  const c = RUPA[nama] || RUPA.warga1, akar = new THREE.Group(), tubuh = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), tL = new THREE.Group(), tR = new THREE.Group(), kL = new THREE.Group(), kR = new THREE.Group();
  akar.add(tubuh); tubuh.add(badan, kL, kR); badan.position.y = .47; badan.add(kepala, tL, tR); kepala.position.y = .50; tL.position.set(.215, .40, 0); tR.position.set(-.215, .40, 0); kL.position.set(.1, .47, 0); kR.position.set(-.1, .47, 0);
  const P = () => new Pabrik(0, 0, 0), T = { mat: 'tk' }, bayang = {};
  { const p = P(); p.bubut([[0, -.06], [.17, -.05], [.2, .02], [.185, .16], [.215, .32], [.2, .42], [.11, .49], [.075, .56], [0, .56]], c.baju, { ...T, seg: 18, sz: .82, ao: .12 }); p.silinder(.076, .09, .1, c.kulit, { ...T, y: .47, seg: 12 }); p.torus(.1, .026, c.tepi, { mat: 'tkEmas', y: .475, rx: Math.PI / 2, seg: 16, sy: .9 });
    if (c.rompi) { p.kotak(.05, .42, .02, c.tepi, { ...T, y: .02, z: .165, rx: -.1 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.torus(.035, .011, i % 2 ? '#fff' : c.tepi, { mat: 'tkEmas', x: s * .095, y: .1 + i * .11, z: .165 + i * .006, seg: 10, seg2: 4 }); }
    else { p.kotak(.055, .2, .02, c.tepi, { mat: 'tkEmas', y: .27, z: .168, rx: .04 }); for (let i = 0; i < 3; i++) p.bola(.017, '#fff3c0', { mat: 'tkEmas', y: .3 + i * .065, z: .186, seg: 6, segh: 5 }); }
    if (c.kancing) for (let i = 0; i < 4; i++) p.kotak(.14, .02, .02, c.tepi, { mat: 'tkEmas', y: .08 + i * .1, z: .178 });
    if (c.samping) { p.bubut([[.196, .06], [.225, -.04], [.262, -.24], [.25, -.24], [.2, .0]], '#ffffff', { mat: c.samping, seg: 20, sz: .88, uvx: 3, uvy: 1, ao: .1 }); p.bubut([[.2, .1], [.215, .07], [.21, .03], [.195, .03]], c.tepi, { mat: 'tkEmas', seg: 18, sz: .88 }); p.kotak(.1, .09, .03, '#ffd25a', { mat: 'tkEmas', y: .02, z: .185 }); }
    if (c.rok) { p.bubut([[.196, .06], [.23, -.06], [.27, -.28], [.285, -.40], [.27, -.40], [.2, .0]], '#ffffff', { mat: c.rok, seg: 22, sz: .9, uvx: 3, uvy: 1, ao: .12 }); p.bubut([[.2, .09], [.217, .06], [.21, .02], [.195, .03]], c.tepi, { mat: 'tkEmas', seg: 18, sz: .88 }); }
    if (c.kalung) for (let i = 0; i < 2; i++) p.torus(.13 + i * .035, .018, i ? '#ffcf4a' : '#e8402f', { mat: 'tkEmas', y: .415 - i * .045, z: .035 + i * .012, rx: Math.PI / 2 - .5, seg: 18, seg2: 5 });
    if (c.selendang) { p.pipa([[-.19, .42, .06], [-.05, .3, .19], [.12, .1, .19], [.2, -.05, .1]], .035, c.selendang, { ...T, segp: 12 }); p.pipa([[-.19, .42, .04], [-.12, .3, -.16], [.05, .1, -.19], [.18, -.05, -.05]], .035, c.selendang, { ...T, segp: 12 }); p.kotak(.1, .34, .025, c.selendang, { ...T, x: .24, y: -.36, z: .03, rz: .12 }); }
    if (c.slempang) p.torus(.23, .024, '#c4261f', { ...T, y: .22, rz: .78, rx: 0, ry: Math.PI / 2, seg: 20, sx: 1 });
    if (c.tas) { p.kotak(.3, .32, .15, c.tas, { ...T, y: .08, z: -.27 }); p.kotak(.32, .1, .17, '#6d4424', { ...T, y: .32, z: -.27 }); p.silinder(.06, .06, .34, '#7f9a5a', { ...T, x: -.17, y: .46, z: -.27, rz: -Math.PI / 2 }); }
    p.jadi(badan); }
  const w = wajah(c.kulit, { lentik: c.lentik, alis: c.alis, kumis: c.kumis, keriput: c.keriput }), R = .30;
  const kepalaM = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), w.buka); kepalaM.scale.set(1.02, .97, .96); kepalaM.position.y = .26; kepalaM.castShadow = true; kepala.add(kepalaM);
  { const p = P(), h = c.warnaRambut || RB, tt = c.warnaTopi, Y = .26; if (c.topi !== 'tudung') for (const s of [-1, 1]) p.bola(.058, c.kulit, { ...T, x: s * .298, y: Y - .02, z: -.01, sx: .55, seg: 8, segh: 7 });
    if (c.rambut) { p.bola(R * 1.07, h, { ...T, y: Y + .02, z: -.035, tutup: 1.75, rx: -.42, seg: 20, segh: 12, ao: .1 }); for (let i = 0; i < 5; i++) p.bola(.095, h, { ...T, x: -.17 + i * .085, y: Y + .235 - Math.abs(i - 2) * .022, z: .185 - Math.abs(i - 2) * .02, sy: .72, seg: 8, segh: 6 }); for (const s of [-1, 1]) p.bola(.075, h, { ...T, x: s * .27, y: Y + .06, z: .06, sy: 1.5, sx: .6, seg: 7, segh: 6 }); }
    if (c.rambut === 'panjang') p.bubut([[0, .1], [.27, .06], [.3, -.1], [.25, -.34], [.12, -.4], [0, -.36]], h, { ...T, y: Y - .02, z: -.09, sz: .72, seg: 16 }); if (c.rambut === 'sanggul') p.bola(.16, h, { ...T, y: Y + .13, z: -.3, seg: 12, segh: 9 }); if (c.rambut === 'kuncir') p.pipa([[0, Y + .16, -.28], [0, Y + .1, -.44], [.02, Y - .1, -.42], [0, Y - .24, -.36]], .08, h, { ...T, lancip: .3, segp: 10 });
    if (c.topi === 'tanjak') { p.bubut([[.305, .0], [.325, .05], [.315, .13], [.28, .16], [.29, .02]], tt, { ...T, y: Y + .1, seg: 20, sz: .97 }); p.bentuk([[-.3, 0], [-.2, .2, -.3, .12], [.1, .5, -.05, .3], [.22, .28, .12, .4], [.3, 0, .3, .15]], .1, tt, { ...T, y: Y + .18, z: -.02, rx: -.12, bevel: .02, warna2: '#ffd05a' }); p.bentuk([[-.2, 0], [0, .24, -.1, .16], [.2, 0, .1, .16]], .04, '#ffd05a', { mat: 'tkEmas', y: Y + .15, z: .27, rx: -.25 }); p.bola(.04, '#e8402f', { ...T, y: Y + .21, z: .3, seg: 8, segh: 6 }); }
    if (c.topi === 'sunting') { p.torus(.285, .03, '#ffd05a', { mat: 'tkEmas', y: Y + .17, rx: Math.PI / 2 - .12, seg: 24 }); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.3; p.pipa([[Math.sin(a) * .2, Y + .22, .13], [Math.sin(a) * .34, Y + .28 + Math.cos(a) * .16, .11]], .012, '#ffd05a', { mat: 'tkEmas', segp: 2, seg: 4 }); p.bola(.036, i % 2 ? '#ffe690' : '#ff5a4a', { mat: 'tkEmas', x: Math.sin(a) * .36, y: Y + .3 + Math.cos(a) * .17, z: .11, seg: 7, segh: 6 }); } p.bola(.05, '#ff5a4a', { ...T, x: .24, y: Y + .15, z: .15, seg: 8, segh: 6 }); }
    if (c.topi === 'enggang') { p.bubut([[.3, 0], [.325, .03], [.322, .11], [.295, .13]], tt, { ...T, y: Y + .09, seg: 20 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.bola(.024, i % 2 ? '#ffe690' : '#fff', { mat: 'tkEmas', x: Math.sin(a) * .325, y: Y + .16, z: Math.cos(a) * .325, seg: 5, segh: 4 }); } bulu(p, 0, Y + .16, -.27, 0, -.28, .74, '#f8f3e6', '#171012'); bulu(p, .1, Y + .15, -.25, -.34, -.22, .62, '#f8f3e6', '#171012'); bulu(p, -.1, Y + .15, -.25, .34, -.22, .62, '#f8f3e6', '#171012'); bulu(p, .17, Y + .12, -.21, -.7, -.12, .46, '#e8402f', '#ffcf4a'); bulu(p, -.17, Y + .12, -.21, .7, -.12, .46, '#e8402f', '#ffcf4a'); }
    if (c.topi === 'manik') { p.bubut([[.3, 0], [.325, .03], [.318, .14], [.29, .16]], '#ffcf4a', { mat: 'tkEmas', y: Y + .07, seg: 20 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; p.bola(.03, ['#e8402f', '#fff', '#1d1310', '#2ec4a6'][i % 4], { mat: 'tkEmas', x: Math.sin(a) * .327, y: Y + .15, z: Math.cos(a) * .327, seg: 6, segh: 5 }); } for (let i = 0; i < 5; i++) { const a = (i - 2) * .3; bulu(p, Math.sin(a) * .2, Y + .18, .12, -a * .9, .1, .36 - Math.abs(i - 2) * .05, i % 2 ? '#e8402f' : '#fdf6e4', '#1d1310'); } for (const s of [-1, 1]) p.pipa([[s * .3, Y + .06, .06], [s * .31, Y - .14, .07]], .02, '#e8402f', { mat: 'tkEmas', segp: 1 }); }
    if (c.topi === 'tudung') { p.bola(R * 1.13, tt, { ...T, y: Y + .01, z: -.045, tutup: 1.98, rx: -.62, seg: 24, segh: 16, ao: .08 }); p.bubut([[.12, .08], [.27, -.02], [.31, -.14], [.33, -.24], [.3, -.24], [.2, -.05]], tt, { ...T, y: Y - .2, seg: 22, sz: .86, warna2: '#ffffff' }); p.torus(.258, .035, tt, { ...T, y: Y + .0, z: .13, seg: 26, sy: 1.06 }); p.bola(.03, '#ffd05a', { mat: 'tkEmas', x: .1, y: Y - .27, z: .24, seg: 7, segh: 6 }); }
    if (c.topi === 'peci') p.bubut([[.29, 0], [.305, .01], [.285, .19], [.26, .215], [0, .22]], tt, { ...T, y: Y + .115, seg: 20, sz: .97, rx: -.08 }); if (c.topi === 'songkokCina') { p.bola(.305, tt, { ...T, y: Y + .06, tutup: 1.45, rx: -.14 }); p.bola(.045, '#e8402f', { ...T, y: Y + .37, z: -.05, seg: 8, segh: 6 }); p.torus(.3, .022, '#ffd05a', { mat: 'tkEmas', y: Y + .1, rx: Math.PI / 2 - .14, seg: 22 }); }
    if (c.topi === 'caping') { p.bubut([[.52, -.04], [.53, -.02], [.3, .13], [.1, .27], [0, .31], [0, .28], [.1, .24]], tt, { mat: 'tkDua', y: Y + .13, seg: 22, warna2: '#c48f45' }); } if (c.topi === 'rimba') { p.bubut([[.45, -.01], [.46, .01], [.3, .035], [.285, .17], [.2, .22], [0, .23], [0, .2], [.27, .02]], tt, { mat: 'tkDua', y: Y + .13, seg: 22 }); p.torus(.295, .02, '#3f2f1c', { ...T, y: Y + .19, rx: Math.PI / 2, seg: 20 }); }
    if (c.topi === 'daun') for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; bulu(p, Math.sin(a) * .27, Y + .14, Math.cos(a) * .27, -Math.sin(a) * .8, Math.cos(a) * .8, .26 + (i % 3) * .05, i % 2 ? '#8fd14a' : '#4f9e3a', '#c9e67a'); } if (c.topi === 'ikat') { p.bubut([[.3, 0], [.325, .03], [.315, .1], [.29, .11]], tt, { ...T, y: Y + .1, seg: 20 }); p.kotak(.05, .2, .03, tt, { ...T, x: .1, y: Y - .04, z: -.31, rz: .25 }); p.kotak(.05, .17, .03, tt, { ...T, x: .03, y: Y - .02, z: -.32, rz: -.1 }); }
    p.jadi(kepala); }
  for (const [g, s] of [[tL, 1], [tR, -1]]) { const p = P(); if (c.lenganBuka) { p.bubut([[0, -.36], [.05, -.35], [.058, -.18], [.07, -.03], [.045, .035], [0, .04]], c.kulit, { ...T, seg: 10 }); p.torus(.066, .017, '#ffcf4a', { mat: 'tkEmas', y: -.1, rx: Math.PI / 2, seg: 10 }); p.torus(.058, .015, '#e8402f', { mat: 'tkEmas', y: -.3, rx: Math.PI / 2, seg: 10 }); } else { p.bubut([[0, -.3], [.092, -.31], [.088, -.2], [.078, -.04], [.05, .035], [0, .04]], c.baju, { ...T, seg: 11 }); p.torus(.088, .014, c.tepi, { mat: 'tkEmas', y: -.295, rx: Math.PI / 2, seg: 12 }); }
    p.bola(.068, c.kulit, { ...T, y: -.385, sy: 1.1, seg: 9, segh: 8 }); p.bola(.028, c.kulit, { ...T, y: -.37, z: .055, x: -s * .02, seg: 6, segh: 5 });
    if (c.tombak && s < 0) { p.pipa([[0, -1.0, .06], [0, 1.1, .06]], .022, '#7a4a28', { ...T, segp: 1 }); p.bentuk([[-.06, 0], [0, .28, -.07, .14], [.06, 0, .07, .14]], .03, '#e9f1f5', { mat: 'tkEmas', y: 1.08, z: .06 }); p.bola(.06, '#e8402f', { ...T, y: 1.05, z: .06, seg: 7, segh: 6 }); }
    if (c.gulungan && s < 0) { p.kotak(.36, .5, .012, '#fff4d2', { mat: 'tkDua', x: .1, y: -.62, z: .12 }); p.silinder(.03, .03, .42, '#d79a3c', { mat: 'tkEmas', x: .31, y: -.12, z: .12, rz: Math.PI / 2 }); p.silinder(.03, .03, .42, '#d79a3c', { mat: 'tkEmas', x: .31, y: -.64, z: .12, rz: Math.PI / 2 }); }
    if (c.rebana && s > 0) { p.silinder(.21, .19, .09, '#8a5a33', { ...T, x: -.06, y: -.5, z: .08, rx: Math.PI / 2, seg: 18 }); p.silinder(.195, .195, .012, '#fff1d2', { ...T, x: -.06, y: -.5, z: .17, rx: Math.PI / 2, seg: 18 }); }
    p.jadi(g); }
  for (const [g, s] of [[kL, 1], [kR, -1]]) { const p = P(), kk = c.rok ? c.kulit : c.bawah || c.baju; p.bubut([[0, -.4], [.078, -.4], [.085, -.22], [.1, 0], [.06, .04], [0, .04]], kk, { ...T, seg: 11 }); p.bola(.09, c.lenganBuka ? c.kulit : '#3b2216', { ...T, y: -.415, z: .045, sz: 1.55, sy: .66, seg: 10, segh: 8 }); p.jadi(g); void s; }
  // payung kuning untuk melayang
  const payung = new THREE.Group(); { const p = P(); p.silinder(.022, .022, 1.15, '#7a4a28', { ...T, seg: 7 }); p.bubut([[.02, .5], [.4, .42], [.78, .2], [1.02, -.06], [.98, -.13], [.74, .12], [.02, .4]], '#ffcb2e', { mat: 'tkDua', y: .78, seg: 14, warna2: '#ffe884' }); p.torus(1.0, .035, '#e23d3d', { ...T, y: .69, rx: Math.PI / 2, seg: 28 }); for (let i = 0; i < 14; i++) p.bola(.045, '#ff5a4a', { mat: 'tkEmas', x: Math.cos(i / 14 * TAU), z: Math.sin(i / 14 * TAU), y: .6, seg: 6, segh: 5 }); p.bola(.06, '#ffe08a', { mat: 'tkEmas', y: 1.3, seg: 8, segh: 6 }); p.jadi(payung); } payung.visible = false; payung.position.set(-.2, .62, .1); badan.add(payung);
  return { akar, tubuh, badan, kepala, tL, tR, kL, kR, payung, kepalaM, wajah: w, fase: Math.random() * TAU, kedip: 1 + Math.random() * 3, gerak: 'diam', jongkok: 0, laju: 0, nama };
}

const kejar = (a, b, k) => a + (b - a) * k;
/** Jalankan satu bingkai animasi. o: {laju, vy, darat, renang, melayang, bicara} */
export function animasiTokoh(t, dt, T, o = {}) {
  const g = o.gerak || t.gerak, k = 1 - Math.exp(-dt * 14), P = { bx: 0, by: 0, bz: 0, y: 0, kx: 0, ky: 0, kz: 0, lx: .06, lz: .13, rx: .06, rz: -.13, ax: 0, cx: 0, tx: 0 }, s = T + t.fase;
  t.kedip -= dt; if (t.kedip < 0) { t.kepalaM.material = t.wajah.tutup; if (t.kedip < -.12) { t.kepalaM.material = t.wajah.buka; t.kedip = 1.6 + Math.random() * 3.4; } }
  const L = Math.min(1, (o.laju || 0) / 7);
  if (g === 'main') {
    if (o.renang) { t.fase += dt * (3 + L * 6); const f = t.fase; P.tx = L * 1.05; P.lx = -1.5 + Math.sin(f) * 1.0 * (.4 + L); P.rx = -1.5 + Math.sin(f + Math.PI * L) * 1.0 * (.4 + L); P.lz = .6; P.rz = -.6; P.ax = Math.sin(f * 1.6) * .5; P.cx = -P.ax; P.kx = -L * .7; P.y = Math.sin(T * 2.4) * .05; }
    else if (o.melayang) { P.lx = -2.5; P.lz = .45; P.rx = -3.0; P.rz = -.02; P.ax = .35 + Math.sin(T * 3) * .14; P.cx = .1 + Math.sin(T * 3 + 1.4) * .14; P.tx = .14 + L * .12; P.kx = -.1; }
    else if (!o.darat) { const up = jepit((o.vy || 0) / 8, -1, 1); P.lz = .95; P.rz = -.95; P.lx = -.6 - up * .8; P.rx = -.6 - up * .8; P.ax = up > 0 ? -.75 : -.3; P.cx = up > 0 ? .5 : .28; P.tx = .1; P.kx = -up * .22; }
    else if (L > .04) { t.fase += dt * (5.2 + (o.laju || 0) * 1.12); const f = t.fase, a = .32 + L * .72; P.ax = Math.sin(f) * a; P.cx = -Math.sin(f) * a; P.lx = -Math.sin(f) * a * 1.05 - L * .18; P.rx = Math.sin(f) * a * 1.05 - L * .18; P.lz = .13 + L * .14; P.rz = -P.lz; P.y = Math.abs(Math.cos(f)) * .075 * L; P.tx = .05 + L * .17; P.by = Math.sin(f) * .13; P.ky = -P.by * .7; P.kx = -.05 - L * .07 + Math.abs(Math.sin(f)) * .04; P.bz = Math.cos(f) * .03; }
    else { P.y = Math.sin(s * 2) * .011; P.kx = Math.sin(s * 2 + .5) * .025; P.ky = Math.sin(s * .55) * .22; P.lz = .13 + Math.sin(s * 2) * .025; P.rz = -P.lz; }
  } else if (g === 'sorak') { const f = Math.abs(Math.sin(T * 6.5)); P.y = f * .26; P.lx = -2.7 + Math.sin(T * 13) * .2; P.rx = -2.7 - Math.sin(T * 13) * .2; P.lz = .42; P.rz = -.42; P.ax = -f * .3; P.cx = f * .25; P.kx = -.2; }
  else if (g === 'jalan') { t.fase += dt * 10; const f = t.fase; P.ax = Math.sin(f) * .6; P.cx = -P.ax; P.lx = -P.ax * .9; P.rx = P.ax * .9; P.y = Math.abs(Math.cos(f)) * .045; P.by = Math.sin(f) * .08; }
  else if (g === 'bicara') { P.y = Math.sin(s * 2) * .012; P.rx = -1.05 + Math.sin(T * 2.7) * .42; P.rz = -.35 - Math.sin(T * 1.9) * .2; P.lx = -.55 + Math.sin(T * 2.1 + 1) * .3; P.lz = .25; P.kx = Math.sin(T * 5.2) * .045; P.kz = Math.sin(T * 1.7) * .08; P.ky = Math.sin(T * 1.1) * .14; }
  else if (g === 'duduk' || g === 'tabuh' || g === 'rebana' || g === 'syair') { P.y = -.33; P.ax = -1.42; P.cx = -1.42; P.kx = Math.sin(s * 1.6) * .05; if (g === 'tabuh') { P.lx = -1.1 + Math.max(0, Math.sin(T * 6)) * .6; P.rx = -1.1 + Math.max(0, -Math.sin(T * 6)) * .6; } else if (g === 'rebana') { P.lx = -1.25; P.lz = -.15; P.rx = -1.2 + Math.max(0, Math.sin(T * 7 + t.fase)) * .35; P.rz = .3; P.bz = Math.sin(T * 3.5) * .08; } else if (g === 'syair') { P.y = 0; P.ax = P.cx = 0; P.rx = -1.35; P.rz = .2; P.lx = -1.3 + Math.sin(T * 1.4) * .2; P.lz = -.1; P.bz = Math.sin(T * 1.2) * .06; P.kx = -.05 + Math.sin(T * 2.4) * .07; } else { P.lx = -.7; P.rx = -.7 + Math.sin(T * 2 + t.fase) * .2; } }
  else if (g === 'bedansai') { const f = T * 3.1; P.ax = Math.sin(f) * .34; P.cx = -P.ax; P.y = Math.abs(Math.cos(f)) * .05; P.lx = -.9 + Math.sin(f * .5) * .3; P.rx = -.9 - Math.sin(f * .5) * .3; P.lz = 1.15 + Math.sin(f) * .18; P.rz = -1.15 + Math.sin(f) * .18; P.bz = Math.sin(f) * .09; P.kz = -Math.sin(f) * .1; }
  else if (g === 'sambut') { P.lx = -1.15; P.rx = -1.15; P.lz = -.28; P.rz = .28; const b = Math.max(0, Math.sin(s * .9)) ** 6; P.tx = b * .35; P.kx = b * .25; P.y = Math.sin(s * 2) * .01; }
  else if (g === 'jaga') { P.rx = -.22; P.rz = -.24; P.y = Math.sin(s * 1.6) * .008; P.ky = Math.sin(s * .4) * .35; }
  else if (g === 'jual') { const m = Math.sin(s * .7) > .4; P.rx = m ? -2.5 : -.6; P.rz = m ? -.3 + Math.sin(T * 8) * .3 : -.15; P.lx = -.6; P.y = Math.sin(s * 2) * .012; P.ky = Math.sin(s * .5) * .25; }
  else if (g === 'ngobrol') { P.y = Math.sin(s * 2) * .012; P.rx = -.8 + Math.sin(s * 2.2) * .35; P.lx = -.2; P.kx = Math.sin(s * 3.1) * .05; P.ky = Math.sin(s * .8) * .15; }
  else if (g === 'peraga') { P.lx = -.12; P.lz = .22; P.rz = -.22; }
  else { P.y = Math.sin(s * 2) * .011; P.kx = Math.sin(s * 1.7) * .03; P.ky = Math.sin(s * .5) * .28; P.lz = .13 + Math.sin(s * 2) * .02; P.rz = -P.lz; }
  t.payung.visible = !!o.melayang;
  t.tubuh.position.y = kejar(t.tubuh.position.y, P.y, g === 'main' && L > .1 ? .8 : k); t.tubuh.rotation.x = kejar(t.tubuh.rotation.x, P.tx, k * .7);
  const b = t.badan.rotation; b.x = kejar(b.x, P.bx, k); b.y = kejar(b.y, P.by, k); b.z = kejar(b.z, P.bz + (o.miring || 0), k); const h = t.kepala.rotation; h.x = kejar(h.x, P.kx + (o.tatapX || 0), k * .6); h.y = kejar(h.y, P.ky + (o.tatapY || 0), k * .6); h.z = kejar(h.z, P.kz, k * .6);
  const q = g === 'main' && L > .1 && o.darat ? .75 : k; t.tL.rotation.x = kejar(t.tL.rotation.x, P.lx, q); t.tL.rotation.z = kejar(t.tL.rotation.z, P.lz, k); t.tR.rotation.x = kejar(t.tR.rotation.x, P.rx, q); t.tR.rotation.z = kejar(t.tR.rotation.z, P.rz, k); t.kL.rotation.x = kejar(t.kL.rotation.x, P.ax, q); t.kR.rotation.x = kejar(t.kR.rotation.x, P.cx, q);
  t.jongkok = kejar(t.jongkok, 0, 1 - Math.exp(-dt * 11)); const e = 1 - t.jongkok; t.tubuh.scale.set(1 + t.jongkok * .5, e, 1 + t.jongkok * .5);
}

/* ---------- enggang ---------- */
export function buatEnggang(s = 1) {
  const a = new THREE.Group(), tubuh = new THREE.Group(), sL = new THREE.Group(), sR = new THREE.Group(), kep = new THREE.Group(); a.add(tubuh); tubuh.add(sL, sR, kep); const T = { mat: 'tk' };
  { const p = new Pabrik(); p.bola(.2, '#17191f', { ...T, sz: 1.6, sy: .95, seg: 16, segh: 12 }); p.bola(.15, '#fbf6ea', { ...T, y: -.09, z: -.13, sz: 1.3, sy: .8 }); for (let i = -2; i <= 2; i++) { p.kotak(.075, .018, .42, '#fbf6ea', { ...T, x: i * .055, y: .0, z: -.46, ry: i * -.13 }); p.kotak(.077, .02, .12, '#17191f', { ...T, x: i * .055 + i * .022, y: .001, z: -.56, ry: i * -.13 }); } for (const x of [-.06, .06]) p.kotak(.03, .1, .03, '#8a7a4a', { ...T, x, y: -.25, z: .02 }); p.jadi(tubuh); }
  { const p = new Pabrik(); p.pipa([[0, 0, 0], [0, .1, .1], [0, .16, .2]], .1, '#fbf6ea', { ...T, segp: 6, seg: 10 }); p.bola(.13, '#17191f', { ...T, y: .2, z: .22, seg: 14, segh: 10 }); p.pipa([[0, .2, .3], [0, .2, .46], [0, .13, .62]], .07, '#ffb21f', { ...T, lancip: .18, segp: 8, seg: 9 }); p.pipa([[0, .15, .3], [0, .13, .44], [0, .08, .55]], .045, '#f08c14', { ...T, lancip: .2, segp: 6, seg: 8 }); p.pipa([[0, .29, .2], [0, .35, .32], [0, .36, .44]], .062, '#e8402a', { ...T, lancip: .55, segp: 8, seg: 9 }); for (const s of [-1, 1]) { p.bola(.036, '#fff', { ...T, x: s * .1, y: .23, z: .29, seg: 8, segh: 6 }); p.bola(.022, '#1a0a08', { ...T, x: s * .125, y: .232, z: .305, seg: 7, segh: 5 }); } p.jadi(kep); kep.position.set(0, .03, .18); }
  for (const [g, s] of [[sL, 1], [sR, -1]]) { const p = new Pabrik(); p.bentuk([[0, .16], [s * .4, .2, s * .2, .25], [s * .78, -.02, s * .7, .16], [s * .6, -.2], [s * .42, -.24], [s * .2, -.24], [0, -.16]], .022, '#1b1e26', { mat: 'tkDua', rx: Math.PI / 2, ao: 0 }); p.bentuk([[s * .2, -.2], [s * .72, -.02], [s * .6, -.26], [s * .42, -.31], [s * .2, -.3]], .026, '#fbf6ea', { mat: 'tkDua', rx: Math.PI / 2, ao: 0 }); p.jadi(g); g.position.set(s * .13, .07, .02); }
  a.scale.setScalar(s); return { akar: a, tubuh, sL, sR, kep, f: Math.random() * 6 };
}
export function animasiEnggang(b, dt, kepak) { b.f += dt * (kepak ? 13 : 0); const w = kepak ? Math.sin(b.f) * .85 : 1.25, q = 1 - Math.exp(-dt * (kepak ? 40 : 9)); if (kepak) { b.sL.rotation.z = w; b.sR.rotation.z = -w; b.sL.rotation.y = b.sR.rotation.y = 0; } else { b.sL.rotation.z = kejar(b.sL.rotation.z, -1.35, q); b.sR.rotation.z = kejar(b.sR.rotation.z, 1.35, q); b.sL.rotation.y = kejar(b.sL.rotation.y, .9, q); b.sR.rotation.y = kejar(b.sR.rotation.y, -.9, q); } b.tubuh.position.y = kepak ? -Math.sin(b.f) * .05 : 0; b.tubuh.rotation.x = kejar(b.tubuh.rotation.x, kepak ? -.08 : -.55, .1); b.kep.rotation.x = kejar(b.kep.rotation.x, kepak ? 0 : .5, .1); }

/* ---------- orangutan ---------- */
export function buatOrangutan(duduk) {
  const a = new THREE.Group(), b = new THREE.Group(); a.add(b); const p = new Pabrik(), T = { mat: 'tk' }, M = '#b4531f', G = '#8a3a14', M2 = '#d9742e', H = '#5b3a2c';
  p.bola(.48, M, { ...T, y: .62, sy: 1.12, sz: .85, seg: 16, segh: 12, warna2: M2 }); p.bola(.3, M2, { ...T, y: .6, z: .2, seg: 12, segh: 9 }); p.bola(.33, M, { ...T, y: 1.3, z: .08, seg: 16, segh: 12, warna2: M2 }); p.bola(.27, H, { ...T, y: 1.27, z: .2, sy: .95, sx: 1.18, sz: .62, seg: 14, segh: 10 }); p.bola(.16, '#c49a80', { ...T, y: 1.17, z: .32, sy: .78, seg: 12, segh: 9 }); p.kotak(.15, .015, .02, '#3a1e14', { ...T, y: 1.14, z: .475 }); for (const s of [-1, 1]) { p.bola(.05, '#fff6e6', { ...T, x: s * .095, y: 1.36, z: .345, seg: 8, segh: 6 }); p.bola(.033, '#1a0a06', { ...T, x: s * .09, y: 1.355, z: .38, seg: 7, segh: 5 }); p.bola(.07, H, { ...T, x: s * .31, y: 1.33, z: .04, sx: .5, seg: 7, segh: 6 }); }
  if (duduk) { for (const s of [-1, 1]) { p.pipa([[s * .42, .95, .05], [s * .72, .6, .3], [s * .5, .2, .55]], .14, M, { ...T, lancip: .72, segp: 10, seg: 9 }); p.bola(.12, H, { ...T, x: s * .5, y: .17, z: .58, seg: 8, segh: 6 }); p.pipa([[s * .25, .3, .1], [s * .55, .35, .45], [s * .42, .08, .7]], .16, G, { ...T, lancip: .7, segp: 8, seg: 8 }); } p.bola(.14, '#ffa62b', { ...T, x: .46, y: .32, z: .68, seg: 10, segh: 8 }); }
  else { p.pipa([[.4, .95, 0], [.62, 1.5, .02], [.45, 2.2, 0]], .14, M, { ...T, lancip: .7, segp: 10, seg: 9 }); p.pipa([[-.4, .95, 0], [-.7, 1.4, .02], [-.75, 2.18, 0]], .14, M, { ...T, lancip: .7, segp: 10, seg: 9 }); for (const [x, y] of [[.45, 2.25], [-.75, 2.24]]) p.bola(.12, H, { ...T, x, y, seg: 8, segh: 6 }); for (const s of [-1, 1]) { p.pipa([[s * .22, .25, .05], [s * .38, -.05, .25], [s * .26, -.4, .12]], .15, G, { ...T, lancip: .65, segp: 8, seg: 8 }); p.bola(.11, H, { ...T, x: s * .26, y: -.45, z: .16, sz: 1.3, seg: 8, segh: 6 }); } b.position.y = -2.25; }
  p.jadi(b); return { akar: a, ayun: b, duduk, f: Math.random() * 6 };
}
export const animasiOrangutan = (o, T) => { if (o.duduk) { o.ayun.rotation.y = Math.sin(T * .7 + o.f) * .2; o.ayun.scale.y = 1 + Math.sin(T * 1.8 + o.f) * .012; } else { o.akar.children[0].rotation.z = Math.sin(T * 1.1 + o.f) * .1; } };

/* ---------- kawanan burung dan kupu-kupu ---------- */
export function buatKawanan(scene, n, o = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, 0, 0, -.25, 1, 0, -.05, 0, 0, .3, -1, 0, -.05, 0, 0, -.25], 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 0], 1));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: { value: 0 } }, vertexShader: `attribute float aW; varying vec3 vC; uniform float uT; void main(){ vec3 p=position; float ph=instanceMatrix[3].x+instanceMatrix[3].z; p.y += aW*sin(uT*${(o.kepak || 7).toFixed(1)}+ph)*.7; vC = instanceColor; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.); }`, fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const me = new THREE.InstancedMesh(g, m, n), r = acak(o.seed || 9), D = []; me.frustumCulled = false; const c = new THREE.Color(), W = o.warna || ['#3a4a58']; for (let i = 0; i < n; i++) { D.push({ a: r() * TAU, R: (o.R || 60) * (.4 + r() * .8), y: (o.y || 40) + r() * (o.dy || 12), v: (o.v || .12) * (.7 + r() * .6), s: (o.s || .8) * (.7 + r() * .6), x: (o.x || 0) + (r() - .5) * (o.sebar || 40), z: (o.z || 0) + (r() - .5) * (o.sebar || 40) }); me.setColorAt(i, c.set(W[i % W.length])); } scene.add(me); const q = new THREE.Object3D();
  return { me, maju(T, tinggiFn) { m.uniforms.uT.value = T; D.forEach((d, i) => { const a = d.a + T * d.v; let y = d.y + Math.sin(T * .9 + d.a * 5) * (o.goyang || 1.5); const x = d.x + Math.cos(a) * d.R + (o.kecil ? Math.sin(T * 1.7 + i) * 1.2 : 0), z = d.z + Math.sin(a) * d.R; if (tinggiFn) y += Math.max(tinggiFn(x, z), 0); q.position.set(x, y, z); q.rotation.set(0, -a, 0); q.scale.setScalar(d.s); q.updateMatrix(); me.setMatrixAt(i, q.matrix); }); me.instanceMatrix.needsUpdate = true; } };
}
export { campur };
