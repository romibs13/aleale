// Pabrik bentuk: mengumpulkan geometri kecil lalu menggabungkannya per bahan,
// sekaligus mencatat tembok dan lantai untuk tabrakan.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acak, kanvas, tekstur, rias, tinggi, jepit } from './dunia.js';

const r0 = acak(11);
/* ---------- tekstur pola ---------- */
const kayu = kanvas(512, 512, (g, W) => { // papan: tiap bilah beda rona, serat, mata kayu, tepi atas terang
  for (let i = 0; i < 6; i++) {
    const h = W / 6, y = i * h, b = 186 + r0() * 58 | 0; g.fillStyle = `rgb(${b},${b - 3},${b - 8})`; g.fillRect(0, y, W, h);
    for (let k = 0; k < 20; k++) { const t = r0() > .72; g.strokeStyle = t ? `rgba(255,250,240,${.10 + r0() * .16})` : `rgba(58,46,40,${.07 + r0() * .17})`; g.lineWidth = 1 + r0() * 2.6; const yy = y + 6 + r0() * (h - 12), d = () => r0() * 9 - 4.5; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(160, yy + d(), 340, yy + d(), W, yy); g.stroke(); }
    if (i % 2) { const x = 60 + r0() * 380, yy = y + h * .5; for (let k = 4; k > 0; k--) { g.strokeStyle = `rgba(56,42,36,${.42 - k * .07})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, yy, k * 6, k * 3.1, 0, 0, 7); g.stroke(); } }
    g.fillStyle = 'rgba(28,22,20,.72)'; g.fillRect(0, y, W, 5); g.fillStyle = 'rgba(255,248,232,.42)'; g.fillRect(0, y + 5, W, 4); g.fillStyle = 'rgba(28,22,20,.2)'; g.fillRect(0, y + h - 9, W, 9);
    const s = 40 + r0() * (W - 80); g.fillStyle = 'rgba(28,22,20,.6)'; g.fillRect(s, y, 5, h); g.fillStyle = 'rgba(255,248,232,.28)'; g.fillRect(s + 5, y, 3, h); g.fillStyle = 'rgba(28,22,20,.6)'; for (const q of [-13, 17]) for (const v of [.27, .73]) { g.beginPath(); g.arc(s + q, y + h * v, 3, 0, 7); g.fill(); }
  }
});
const sirap = kanvas(512, 512, (g, W) => { // sirap: bilah tak rata, ujung terang, bayangan di bawah tiap baris
  g.fillStyle = '#6d6a68'; g.fillRect(0, 0, W, W);
  for (let j = 0; j < 8; j++) { for (let i = -1; i < 10; i++) {
    const w = W / 9, x = i * w + (j % 2) * w / 2, y = j * 64, b = 150 + r0() * 100 | 0, l = 50 + r0() * 12; g.fillStyle = `rgb(${b},${b - 2},${b - 6})`; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + w - 2, y); g.lineTo(x + w - 2, y + l - 8); g.quadraticCurveTo(x + w / 2, y + l + 8, x + 2, y + l - 8); g.fill();
    g.strokeStyle = 'rgba(255,250,240,.34)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 3, y + l - 9); g.quadraticCurveTo(x + w / 2, y + l + 6, x + w - 3, y + l - 9); g.stroke();
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(40,34,30,${.06 + r0() * .1})`; g.fillRect(x + 6 + r0() * (w - 12), y, 2, l - 8); } }
    const h = g.createLinearGradient(0, j * 64, 0, j * 64 + 26); h.addColorStop(0, 'rgba(20,16,18,.62)'); h.addColorStop(1, 'rgba(20,16,18,0)'); g.fillStyle = h; g.fillRect(0, j * 64, W, 26); }
});
const bata = kanvas(512, 512, (g, W) => { // batu potong: lebar tak seragam, sudut tumpul, tepi atas terang
  g.fillStyle = '#7d7872'; g.fillRect(0, 0, W, W);
  for (let j = 0; j < 6; j++) { const h = W / 6, y = j * h; let x = (j % 2) * 46; const potong = [118, 84, 140, 92, 78]; let k = j * 2; const akhir = x + W; while (x < akhir - 1) { let w = Math.min(potong[k++ % 5], akhir - x); if (akhir - x - w < 46) w = akhir - x; const b = 172 + r0() * 76 | 0, c = r0() * 12 | 0;
    for (const o of [0, -W]) { const X = x + o + 3, Y = y + 3, P = w - 6, Q = h - 6; g.fillStyle = `rgb(${b},${b - 3 - c / 3 | 0},${b - 6 - c})`; g.beginPath(); g.roundRect(X, Y, P, Q, 11); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,252,244,.34)'; g.fillRect(X, Y, P, 6); g.fillRect(X, Y, 5, Q); g.fillStyle = 'rgba(52,44,46,.26)'; g.fillRect(X, Y + Q - 8, P, 8); g.fillRect(X + P - 5, Y, 5, Q); g.restore(); }
    for (let n = 0; n < 5; n++) { g.fillStyle = `rgba(60,52,50,${.05 + r0() * .12})`; g.beginPath(); g.ellipse((x + 14 + r0() * (w - 28)) % W, y + 14 + r0() * (h - 28), 2 + r0() * 7, 1 + r0() * 3, r0() * 3, 0, 7); g.fill(); } x += w; } }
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

/* ---------- judul papan kisah: huruf besar, satu atau dua baris ---------- */
const JH = 113; let noJudul = 0; const judulKanvas = kanvas(AT, AH, g => { g.fillStyle = '#2b1710'; g.fillRect(0, 0, AT, AH); }), judulTex = tekstur(judulKanvas, { ulang: false, srgb: true, aniso: 8 });
export function tulisJudul(teks) {
  const no = noJudul++, kol = no % 2 * AT / 2, y = (no >> 1) * JH, W = AT / 2, g = judulKanvas.getContext('2d'); const gambar = () => {
    const F = s => { g.font = `${s}px "Lilita One", "Trebuchet MS", sans-serif`; }, muat = (b, m) => { let s = m; do F(s); while (Math.max(...b.map(t => g.measureText(t).width)) > W - 44 && (s -= 2) > 20); return s; };
    g.fillStyle = '#2b1710'; g.fillRect(kol, y, W, JH); g.strokeStyle = 'rgba(224,170,82,.75)'; g.lineWidth = 3; g.strokeRect(kol + 6, y + 6, W - 12, JH - 12);
    let baris = [teks], s = muat(baris, 74); const k = teks.split(' '); if (s < 54 && k.length > 1) { let b = null, bs = 0; for (let i = 1; i < k.length; i++) { const c = [k.slice(0, i).join(' '), k.slice(i).join(' ')], q = muat(c, 50); if (q > bs || q === bs && Math.abs(c[0].length - c[1].length) < Math.abs(b[0].length - b[1].length)) { bs = q; b = c; } } if (bs > s * .92) { baris = b; s = bs; } }
    F(s); g.fillStyle = '#ffeec6'; g.textAlign = 'center'; g.textBaseline = 'middle'; baris.forEach((t, i) => g.fillText(t, kol + W / 2, y + JH / 2 + 3 + (i - (baris.length - 1) / 2) * s * .96)); judulTex.needsUpdate = true;
  };
  gambar(); document.fonts?.load('50px "Lilita One"').then(gambar).catch(() => {});
  return [kol / AT, 1 - (y + JH) / AH, kol / AT + .5, 1 - y / AH];
}
/* ---------- foto kecil papan yang jauh: menggantikan panel kosong sebelum foto besar dimuat ---------- */
const KL = 1024, KW = 170, KH = 110; let noKilas = 0; const kilasKanvas = kanvas(KL, KL, g => { g.fillStyle = '#4b3a2c'; g.fillRect(0, 0, KL, KL); }), kilasTex = tekstur(kilasKanvas, { ulang: false, srgb: true, aniso: 4 }), antreKilas = [];
export function tulisKilas(foto, warna) {
  const no = noKilas++, x = no % 6 * KW, y = (no / 6 | 0) * KH, g = kilasKanvas.getContext('2d'); g.fillStyle = '#3d2d23'; g.fillRect(x, y, KW, KH); g.fillStyle = warna; g.globalAlpha = .55; g.beginPath(); g.moveTo(x, y + KH); g.lineTo(x, y + 74); g.quadraticCurveTo(x + 44, y + 40, x + 88, y + 70); g.quadraticCurveTo(x + 128, y + 44, x + KW, y + 66); g.lineTo(x + KW, y + KH); g.fill(); g.globalAlpha = .9; g.beginPath(); g.arc(x + 124, y + 34, 13, 0, 7); g.fill(); g.globalAlpha = 1;
  antreKilas.push([foto, x, y]); return [x / KL, 1 - (y + KH) / KL, (x + KW) / KL, 1 - y / KL];
}
/** Foto mengisi kotak W x H. Foto tegak (potret orang) tampil utuh di tengah, di atas bayangan buram foto itu sendiri, supaya kepala tidak terpotong. */
export function gambarFoto(g, im, x, y, W, H) {
  const isi = (c, a, b, w, h) => { const s = Math.max(w / im.width, h / im.height), u = w / s, v = h / s; c.drawImage(im, (im.width - u) / 2, (im.height - v) * .3, u, v, a, b, w, h); };
  if (im.width / im.height >= .9) return isi(g, x, y, W, H);
  g.drawImage(kanvas(14, 9, c => isi(c, 0, 0, 14, 9)), x, y, W, H); g.fillStyle = 'rgba(34,22,14,.5)'; g.fillRect(x, y, W, H);
  const h = H * .97, w = h * im.width / im.height; g.drawImage(im, x + (W - w) / 2, y + (H - h) / 2, w, h);
}
/** Memuat foto satu per satu saat senggang. Berkasnya sama dengan foto papan, jadi foto besar langsung siap dari simpanan peramban. */
export function muatKilas() {
  if (navigator.connection?.saveData) return; const g = kilasKanvas.getContext('2d'), lanjut = () => { const q = antreKilas.shift(); if (!q) return; const im = new Image(), usai = () => setTimeout(lanjut, 60); im.onload = () => { gambarFoto(g, im, q[1], q[2], KW, KH); kilasTex.needsUpdate = true; usai(); }; im.onerror = usai; im.src = q[0]; }; setTimeout(lanjut, 1500);
}

/* ---------- hiasan lantai: medali batu bertatah, digambar sebagai batu bersambungan ---------- */
const HK = 512; let noHias = 0; const hiasKanvas = kanvas(HK * 3, HK * 2, () => {}), hiasTex = tekstur(hiasKanvas, { ulang: false, srgb: true, aniso: 8 });
export function tulisHias(dasar, garis, tua, n = 8) {
  const no = noHias++, g = hiasKanvas.getContext('2d'), ox = no % 3 * HK, oy = (no / 3 | 0) * HK, R = 246, q = acak(71 + no * 13), C = new THREE.Color(), rona = (w, k) => { C.set(w); return `rgb(${Math.min(255, C.r ** .4545 * 255 * k) | 0},${Math.min(255, C.g ** .4545 * 255 * k) | 0},${Math.min(255, C.b ** .4545 * 255 * k) | 0})`; };
  g.save(); g.beginPath(); g.rect(ox, oy, HK, HK); g.clip(); g.translate(ox + HK / 2, oy + HK / 2);
  // batu melingkar per cincin; tepi luar tidak rata supaya menyatu dengan jalan
  const cincin = [0, 34, 78, 124, 136, 178, 220, 232, R]; for (let c = 1; c < cincin.length; c++) { const r0c = cincin[c - 1], r1 = cincin[c], pita = c === 4 || c === 7, m = c === 1 ? 6 : Math.round(r1 * (pita ? .3 : .16)), geser = q() * .5; for (let i = 0; i < m; i++) { const a = (i + geser) / m * 6.2832, b = (i + 1 + geser) / m * 6.2832, k = .9 + q() * .17, luar = c === 8 ? r1 - q() * 13 : r1, d = 1.5 / r1; g.fillStyle = rona(pita ? garis : dasar, k); g.beginPath(); g.arc(0, 0, luar - 1, a + d, b - d); g.arc(0, 0, r0c + 1.5, b - d, a + d, true); g.fill(); } }
  g.globalCompositeOperation = 'source-atop';
  // bintang tatahan: tiap lengan terbelah terang dan gelap
  for (const [L, w, kt, kg] of [[176, .5, .82, .66], [214, .62, 1, .78]]) for (let i = 0; i < n; i++) { const a = (i + (L < 200 ? .5 : 0)) / n * 6.2832, s = 6.2832 / n / 2 * w; for (const t of [-1, 1]) { g.fillStyle = rona(L < 200 ? dasar : tua, t > 0 ? kt : kg); g.globalAlpha = .92; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a + t * s) * L * .42, Math.sin(a + t * s) * L * .42); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.fill(); g.strokeStyle = 'rgba(58,46,40,.5)'; g.lineWidth = 1.6; g.stroke(); } }
  // sambungan batu menembus bintang, retak, dan bagian yang aus
  g.globalAlpha = 1; for (const r of cincin.slice(1, 8)) { g.strokeStyle = 'rgba(66,54,46,.34)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,248,230,.24)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r + 2, 0, 7); g.stroke(); }
  for (let i = 0; i < 110; i++) { const a = q() * 6.28, r = Math.sqrt(q()) * R, k = q() > .5; g.fillStyle = k ? `rgba(255,248,228,${.05 + q() * .11})` : `rgba(74,60,48,${.05 + q() * .11})`; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 4 + q() * 20, 3 + q() * 9, q() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { let a = q() * 6.28, r = 60 + q() * 170, x = Math.cos(a) * r, y = Math.sin(a) * r; g.strokeStyle = 'rgba(60,48,42,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += q() * 1.4 - .7; x += Math.cos(a) * 11; y += Math.sin(a) * 11; g.lineTo(x, y); } g.stroke(); }
  g.restore(); hiasTex.needsUpdate = true; return [ox / (HK * 3), 1 - (oy + HK) / (HK * 2), (ox + HK) / (HK * 3), 1 - oy / (HK * 2)];
}

/* ---------- daftar bahan ---------- */
const T = c => tekstur(c, { aniso: 8 }), S = c => tekstur(c, { srgb: true, aniso: 8 });
const BINTIK = `{ vec3 q = texture2D(uNoise, vW.xz*.35 + vW.y*.27).rgb; float lr = texture2D(uNoise, vec2((vW.x + vW.z*.83)*.31, vW.y*.045)).g;
  diffuseColor.rgb *= (.80 + .22*q.r + .18*lr)*mix(vec3(.95,.98,1.05), vec3(1.05,1.,.94), q.g);
  if (vTp.z > .01) { vec2 e2 = min(vTp.xy, vTp.zw - vTp.xy); float e = min(e2.x, e2.y), px = fwidth(e), lb = min(.055, .17*min(vTp.z, vTp.w)), aus = smoothstep(lb + px, lb*.3, e + (q.b - .5)*lb*1.2)*clamp(lb/(px*1.2), 0., 1.); diffuseColor.rgb += (diffuseColor.rgb*.42 + .035)*aus; } }`;
const TEPI = { vPars: 'attribute vec4 aTepi; varying vec4 vTp;', vBody: 'vTp = aTepi;', fPars: 'varying vec4 vTp;' };
export const BAHAN = {
  polos: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { ...TEPI, warna: BINTIK, rim: .5 }),
  dua: rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { ...TEPI, warna: BINTIK, rim: .3 }),
  cadas: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: .35, warna: `{ vec3 a = texture2D(uNoise, vec2(vW.x + vW.z*.6, vW.y*.8)*.052).rgb, b = texture2D(uNoise, vec2(vW.x*.9 - vW.z, vW.y*2.6 + a.r*3.)*.075).rgb, c = texture2D(uNoise, (vW.xz + vW.yx*.8)*.31).rgb;
    float r1 = (1. - smoothstep(.0, .030, abs(a.g - .5)))*smoothstep(.36, .62, c.g), r2 = (1. - smoothstep(.0, .020, abs(b.b - .47)))*smoothstep(.62, .40, c.b), px = clamp(1.6 - length(fwidth(vW))*5., 0., 1.);
    diffuseColor.rgb *= (.66 + .42*b.r + .34*c.r)*mix(vec3(.92,.97,1.06), vec3(1.10,1.01,.88), a.b)*(1. - (.34*r1 + .20*r2)*px); }` }),
  kayu: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(kayu) }), { ...TEPI, warna: BINTIK, rim: .4 }),
  sirap: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(sirap) }), { ...TEPI, warna: BINTIK, rim: .4 }),
  bata: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(bata) }), { ...TEPI, warna: BINTIK, rim: .4 }),
  anyam: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(anyam), side: THREE.DoubleSide }), { rim: .3 }),
  ukir: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: S(ukir), side: THREE.DoubleSide }), { rim: .3 }),
  songket: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: S(songketKanvas('#a51d3a', '#ffd061')), side: THREE.DoubleSide }), { rim: .3 }),
  kisi: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: T(kisi), alphaTest: .5, side: THREE.DoubleSide }), { rim: .3 }),
  judul: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: judulTex }), { rim: .15, akhir: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .42);' }),
  kilas: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: kilasTex }), { rim: .1, warna: 'if (vViewPosition.z < 33.) discard;', akhir: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .45);' }),
  hias: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: hiasTex, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), { warna: '{ float q = texture2D(uNoise, vW.xz*.35).r; diffuseColor.rgb *= .88 + .24*q; }' }),
  papan: rias(new THREE.MeshLambertMaterial({ vertexColors: true, map: papanTex }), { rim: .2, akhir: 'outgoingLight += diffuseColor.rgb*.22;' }),
  emas: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: 1.5, akhir: '{ vec3 hv = normalize((viewMatrix*vec4(uSurya,0.)).xyz + normalize(vViewPosition)); outgoingLight += vec3(1.,.78,.35)*pow(saturate(dot(normal,hv)),26.)*1.6 + diffuseColor.rgb*.16; }' }),
  lampu: rias(new THREE.MeshLambertMaterial({ vertexColors: true }), { akhir: 'outgoingLight = diffuseColor.rgb*1.75;' }),
  kain: rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { rim: .3, vBody: '{ float k = uv.y; transformed.z += sin(uT*2.6 + position.x*1.7 + position.y*1.3)*.14*k; transformed.x += sin(uT*1.9 + position.y*2.1)*.06*k; }' }),
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
const buatM = (o) => new THREE.Matrix4().compose(_v.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), _s.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));

/* ---------- tabrakan ---------- */
export const TEMBOK = [], LANTAI = [], BULATAN = [];
/** {x,z,r}: yang tidak menahan pemain tetapi dihindari pemandu, misalnya sisi tangga, kain jemuran, dan api unggun. */
export const SEKAT = [];
const kunci = (x, z) => (Math.floor(x / 8) + 64) * 256 + Math.floor(z / 8) + 64;
const kisiT = new Map(), kisiL = new Map(), kisiB = new Map();
function masuk(peta, it, x, z, r) { for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) { const k = (i + 64) * 256 + j + 64; let a = peta.get(k); if (!a) peta.set(k, a = []); a.push(it); } }
const kisiK = new Map(), kisiD = new Map();
/** Benda padat biasa (tiang, meja, pot, nisan). Hanya menahan pemain; kamera dan bayangan tanah tidak memakainya. */
export const BENDA = [];
const benda = (t, r) => { BENDA.push(t); masuk(kisiD, t, t.x, t.z, r + .5); };
/** Batang dengan jari-jari menurut tinggi dan sudut: R(y, a), y diukur dari y0. */
export const BATANG = [];
export function batangBerbentuk(x, z, y0, y1, maks, R) { BATANG.push({ x, z, y0, y1, maks, R }); }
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
/** Benar bila di atas (x, z) ada lantai yang terlalu tinggi untuk dinaiki dan terlalu rendah untuk dilewati di bawahnya, misalnya kolong anak tangga. */
export function kolongRendah(x, z, y) { for (const t of kisiL.get(kunci(x, z)) || []) { const [a, b] = lokal(t, x, z); if (Math.abs(a) > t.w || Math.abs(b) > t.d) continue; const q = t.ya + (t.yb - t.ya) * (b / t.d * .5 + .5); if (q > y + .62 && q < y + 1.5) return true; } return false; }
function dorongKotak(p, r, t) {
  const [a, b] = lokal(t, p.x, p.z); const ca = jepit(a, -t.w, t.w), cb = jepit(b, -t.d, t.d); let dx = a - ca, dz = b - cb, d = Math.hypot(dx, dz), na, nb;
  if (d >= r) return false; if (d > 1e-4) { na = ca + dx / d * r; nb = cb + dz / d * r; } else { const ex = t.w - Math.abs(a), ez = t.d - Math.abs(b); if (ex < ez) { na = Math.sign(a || 1) * (t.w + r); nb = b; } else { nb = Math.sign(b || 1) * (t.d + r); na = a; } }
  p.x = t.x + na * t.c + nb * t.s; p.z = t.z - na * t.s + nb * t.c; return true;
}
function dorongBulat(p, r, t) { const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz), m = t.r + r; if (d >= m) return false; const k = d > .001 ? m / d : 0; p.x = t.x + (k ? dx * k : m); p.z = t.z + dz * k; return true; }
function dorongBatang(p, r, t, y) { // keluar tegak lurus permukaan, jadi pemain meluncur di sisi akar banir
  let kena = false; for (let i = 0; i < 4; i++) { const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz) || .001, a = Math.atan2(dz, dx), f = d - t.R(y, a) - r; if (f >= -.001) break; const g = -(t.R(y, a + .02) - t.R(y, a - .02)) / .04 / d, k = -f / (1 + g * g), c = dx / d, s = dz / d; p.x += (c - s * g) * k; p.z += (s + c * g) * k; kena = true; } return kena;
}
export function dorong(p, r, y0, y1) { // geser posisi keluar dari tembok
  let kena = false;
  for (const t of BATANG) { if (y1 < t.y0 || y0 > t.y1 || Math.hypot(p.x - t.x, p.z - t.z) > t.maks + r) continue; if (dorongBatang(p, r, t, Math.max(0, y0 - .3 - t.y0))) kena = true; }
  for (const t of kisiD.get(kunci(p.x, p.z)) || []) { if (y1 < t.y0 || y0 > t.y1) continue; if (t.r ? dorongBulat(p, r, t) : dorongKotak(p, r, t)) kena = true; }
  for (const t of kisiB.get(kunci(p.x, p.z)) || []) { if (y1 < t.y0 || y0 > t.y1) continue; if (dorongBulat(p, r, t)) kena = true; }
  for (const t of kisiT.get(kunci(p.x, p.z)) || []) {
    if (y1 < t.y0 || y0 > t.y1) continue; if (dorongKotak(p, r, t)) kena = true;
  }
  return kena;
}
export function terhalang(x, y, z) { // dipakai kamera
  if (y < tinggi(x, z) + .25) return true;
  for (const t of BATANG) if (y > t.y0 && y < t.y1) { const d = Math.hypot(x - t.x, z - t.z); if (d < t.maks && d < t.R(y - t.y0, Math.atan2(z - t.z, x - t.x)) + .15) return true; }
  for (const t of kisiB.get(kunci(x, z)) || []) if (y > t.y0 && y < t.y1 && Math.hypot(x - t.x, z - t.z) < t.r + .15) return true;
  for (const t of kisiT.get(kunci(x, z)) || []) { if (y < t.y0 || y > t.y1) continue; const [a, b] = lokal(t, x, z); if (Math.abs(a) < t.w + .15 && Math.abs(b) < t.d + .15) return true; }
  for (const t of kisiK.get(kunci(x, z)) || []) { if (y < t.y0 || y > t.y1) continue; const [a, b] = lokal(t, x, z); if (Math.abs(a) < t.w && Math.abs(b) < t.d) return true; }
  return false;
}

/* ---------- pabrik ---------- */
const LEWAT = new Set(['kain', 'lampu', 'papan', 'judul', 'kilas', 'hias', 'sirap']), BULAT = new Set(['CylinderGeometry', 'SphereGeometry', 'LatheGeometry', 'IcosahedronGeometry', 'TubeGeometry']);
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
    if (!g.attributes.aTepi) g.setAttribute('aTepi', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    for (const a in g.attributes) if (!['position', 'normal', 'uv', 'color', 'aTepi'].includes(a)) g.deleteAttribute(a);
    this.tahan(g, o); if (!o.belum) g.applyMatrix4(_m.copy(this.m).multiply(buatM(o))); /* belum: pemanggil yang memasang matriksnya */ (this.isi[o.mat || 'polos'] ||= []).push(g); return g;
  }
  /** Tabrakan otomatis dari bentuk benda, supaya tidak ada benda padat yang bisa ditembus. o.lewat: tidak menahan. */
  tahan(g, o) {
    const j = g.type; if (o.lewat || LEWAT.has(o.mat) || j === 'PlaneGeometry' || j === 'TorusGeometry' || j === 'BufferGeometry' && o.mat !== 'dua') return;
    const b = g.boundingBox, s = this.m.elements, sk = Math.hypot(s[0], s[1], s[2]), miring = Math.abs(o.rx || 0) + Math.abs(o.rz || 0); let x0, x1, y0, y1, z0, z1, ry = o.ry || 0, px = o.x || 0, pz = o.z || 0;
    if (miring > .02) { const q = b.clone().applyMatrix4(_m.copy(buatM({ ...o, x: 0, z: 0 }))); if (miring < .7 && (b.max.y - b.min.y) * (o.sy || o.s || 1) < .45) return; ({ x: x0, y: y0, z: z0 } = q.min); ({ x: x1, y: y1, z: z1 } = q.max); ry = 0; if (Math.min(x1 - x0, z1 - z0) > 1.2) return; }
    else { const a = o.sx || o.s || 1, c = o.sy || o.s || 1, d = o.sz || o.s || 1; x0 = b.min.x * a; x1 = b.max.x * a; y0 = b.min.y * c + (o.y || 0); y1 = b.max.y * c + (o.y || 0); z0 = b.min.z * d; z1 = b.max.z * d; }
    const w = (x1 - x0) * sk, d = (z1 - z0) * sk, h = (y1 - y0) * sk; if (h < .45 || Math.max(w, d) < .08) return;
    if (j === 'TubeGeometry' && Math.max(w, d) > .8 || j === 'ExtrudeGeometry' && Math.max(w, d) > 2.2) return; // lengkung dan gapura: lubangnya harus bisa dilewati
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, c = Math.cos(ry), n = Math.sin(ry), p = this.dunia(px + mx * c + mz * n, y0, pz - mx * n + mz * c), bulat = BULAT.has(j) && Math.max(w, d) < Math.min(w, d) * 1.35, t = { x: p.x, z: p.z, y0: p.y - .1, y1: p.y + h - (o.pijak ? .2 : .03) };
    if (bulat) { t.r = (w + d) / 4 * (j === 'SphereGeometry' || j === 'IcosahedronGeometry' ? .85 : 1); benda(t, t.r); } else { const r = this.arah + ry; benda({ ...t, w: w / 2, d: d / 2, c: Math.cos(r), s: Math.sin(r) }, Math.hypot(w, d) / 2); }
  }
  /** Kotak dengan alas di y. padat: menghalangi; pijak: bisa diinjak. */
  kotak(w, h, d, warna, o = {}) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, k = o.uv || 2, sk = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], tp = new Float32Array(96); for (let i = 0; i < 24; i++) { const [a, b] = sk[i >> 2]; tp.set([uv.getX(i) * a, uv.getY(i) * b, a, b], i * 4); } g.setAttribute('aTepi', new THREE.BufferAttribute(tp, 4));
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
    const T = (u, v, z, e = 0) => [u * campurA(a, r, v), v * h + (o.cekung ? Math.sin(v * Math.PI) * -o.cekung : 0) + naik * Math.abs(u) ** 3 * (1 - v * .15) + (o.pelana ? o.pelana * u * u * v : 0) + e, z * b * (1 - v)], O = { x: o.x, y: o.y, z: o.z, ry: o.ry, lewat: 1 }, U9 = [-1, -.8, -.5, 0, .5, .8, 1], V4 = [0, .34, .67, 1];
    if (o.nok) { const R = o.nokR || .1; this.pipa(U9.map(u => T(u, 1, 0, .03)), R, o.nok, { ...O, segp: 12, seg: 5 }); if (rab < w - .01) for (const s of [1, -1]) for (const z of [1, -1]) this.pipa(V4.map(v => T(s, v, z, .02)), R * .85, o.nok, { ...O, segp: 6, seg: 5 }); }
    if (o.lis) { const H = o.lisT || .26; for (const z of [1, -1]) this.pita(U9.map(u => T(u, 0, z, .05)), H, [0, 0, z * .09], o.lis, O); for (const s of [1, -1]) if (rab < w - .01) this.pita([1, 0, -1].map(z => { const p = T(s, 0, 1, .05); p[2] = z * b; return p; }), H, [s * .09, 0, 0], o.lis, O); else for (const z of [1, -1]) this.pita(V4.map(v => T(s, v, z, .1)), H * 1.35, [s * .12, 0, 0], o.lis, O); }
    return this.tambah(g, warna, { mat: 'sirap', ao: .25, lewat: 1, ...o });
  }
  /** Papan pipih mengikuti garis: H tinggi ke bawah, n arah dan tebalnya. */
  pita(pts, H, n, warna, o = {}) { const pos = [], P = pts.map(([x, y, z]) => [[x, y, z], [x + n[0], y, z + n[2]], [x + n[0], y - H, z + n[2]], [x, y - H, z]]); for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 4; j++) { const A = P[i][j], B = P[i + 1][j], C = P[i + 1][(j + 1) % 4], D = P[i][(j + 1) % 4]; pos.push(...A, ...B, ...C, ...A, ...C, ...D); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return this.tambah(g, warna, { mat: 'dua', ao: 0, lewat: 1, ...o }); }
  /** Semak berdaun: inti gelap dan helai daun yang mengarah keluar. bunga: daftar warna. */
  semak(r, w1, w2, o = {}) {
    const n = o.n || 64, pos = [], nor = [], idx = [], d = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3(), sy = o.pipih || .82, X = o.x || 0, Y = o.y || 0, Z = o.z || 0, acakS = this.r;
    this.tambah(new THREE.IcosahedronGeometry(r * .8, 1), w1, { x: X, y: Y + r * sy * .62, z: Z, sy, ao: .6, lewat: o.lewat });
    for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n * 1.42, a = i * 2.39996 + acakS() * .5, k = Math.sqrt(1 - u * u), l = r * (o.daun || .46) * (.8 + acakS() * .45); d.set(Math.cos(a) * k, u, Math.sin(a) * k); t.set(acakS() - .5, .55 + acakS() * .5, acakS() - .5).addScaledVector(d, .35).normalize(); b.crossVectors(t, d).normalize(); t.addScaledVector(d, .55).normalize(); const c = pos.length / 3; q.copy(d).multiplyScalar(r * .74);
      for (const [f, s, e] of [[0, 0, 0], [.5, -.3, .05], [.5, .3, .05], [1.05, 0, -.12]]) { pos.push(q.x + t.x * l * f + b.x * l * s + d.x * l * e, (q.y + t.y * l * f + b.y * l * s + d.y * l * e) * sy + r * sy * .62, q.z + t.z * l * f + b.z * l * s + d.z * l * e); nor.push(d.x * .8 + b.x * s, d.y * .8 + .35, d.z * .8 + b.z * s); } idx.push(c, c + 1, c + 3, c, c + 3, c + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.normalizeNormals(); g.setIndex(idx); this.tambah(g, w1, { x: X, y: Y, z: Z, mat: 'dua', warna2: w2, ao: .3, lewat: 1 });
    if (o.bunga) for (let i = 0; i < (o.nb || 7); i++) { const a = i * 2.39996 + r * 9, u = .25 + .7 * ((i * .618) % 1), k = Math.sqrt(1 - u * u) * r * 1.04, w = o.bunga[i % o.bunga.length], R = (o.rb || .13) * (.85 + acakS() * .3); this.di(X + Math.cos(a) * k, Y + u * r * sy * 1.06 + r * sy * .62, Z + Math.sin(a) * k, a, f => { f.tambah(new THREE.ConeGeometry(R, R * .55, 5, 1, true), w, { rz: -1.0, mat: 'dua', ao: 0, warna2: '#7d1020', lewat: 1 }); f.kotak(R * .22, R * .9, R * .22, '#ffd65a', { rz: -1.0, ao: 0, lewat: 1 }); }); }
  }
  /** Batu alam: bola yang dipapas beberapa bidang, lumut di sisi atas. */
  batu(r, warna, o = {}) {
    const g = new THREE.IcosahedronGeometry(r, o.rinci ?? 2), P = g.attributes.position, v = new THREE.Vector3(), B = []; const kp = o.papas || 0; for (let i = 0; i < 11; i++) B.push([new THREE.Vector3(this.r() - .5, kp ? this.r() * .26 : (this.r() - .5) * .9, this.r() - .5).normalize(), r * (.62 - kp + this.r() * .24)]); if (kp) B.push([new THREE.Vector3(.12, 1, .1).normalize(), r * .7]);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); for (const [n, c] of B) { const k = v.dot(n); if (k > c) v.addScaledVector(n, c - k); } P.setXYZ(i, v.x * (o.px || 1.12), v.y, v.z); } g.computeVertexNormals();
    this.tambah(g, warna, { ao: .42, mat: 'cadas', ...o }); if (o.lumut) { const N = g.attributes.normal, C = g.attributes.color; _c.set(o.lumut); for (let i = 0; i < N.count; i++) { const k = jepit((N.getY(i) - .45) * 3.2, 0, .88); C.setXYZ(i, C.getX(i) * (1 - k) + _c.r * k, C.getY(i) * (1 - k) + _c.g * k, C.getZ(i) * (1 - k) + _c.b * k); } }
    return g;
  }
  /** Judul besar papan kisah dan foto kecilnya. */
  judul(u, w, h, o = {}) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? u[2] : u[0], uv.getY(i) ? u[3] : u[1]); return this.tambah(g, '#ffffff', { ao: 0, mat: 'judul', ...o }); }
  tiang(x, z, h, r, warna, o = {}) { this.kotak(r * 2, h, r * 2, warna, { x, z, y: o.y || 0, mat: o.mat, ao: .35 }); const p = this.dunia(x, o.y || 0, z); if (o.padat !== false) bulatan(p.x, p.z, r * 1.2, p.y - .2, p.y + h); if (o.kepala) { this.kotak(r * 3.2, .16, r * 3.2, o.kepala, { x, z, y: (o.y || 0) + h - .16 }); this.kotak(r * 3, .22, r * 3, o.kepala, { x, z, y: o.y || 0 }); } }
  /** Tangga lurus naik ke arah -z lokal; kaki tangga ada di z. */
  tangga(x, z, w, y0, y1, ry, warna, o = {}) {
    const n = Math.max(2, Math.round((y1 - y0) / .24)), d = o.d || .34, L = n * d;
    this.di(x, 0, z, ry, q => { for (let i = 0; i < n; i++) q.kotak(w, (y1 - y0) / n + (o.isi ? i * (y1 - y0) / n : 0), d + .03, warna, { y: y0 + (o.isi ? 0 : i * (y1 - y0) / n), z: -d * (i + .5), mat: o.mat || 'kayu', lewat: 1 }); q.tanjakan(0, -L / 2 + .05, w, L + .5, 0, y1 + .04, y0 - .04); if (o.pagar) for (const s of [1, -1]) q.pipa([[s * w / 2, y0 + .9, 0], [s * w / 2, y1 + .9, -L]], .06, o.pagar, { segp: 1 }); for (const s of [1, -1]) for (let e = 0; e <= L; e += .3) { const v = q.dunia(s * w / 2, 0, -e); SEKAT.push({ x: v.x, z: v.z, r: .04 }); } }); return L;
  }
  /** Cahaya saja, tanpa bola lampu: untuk api. */
  cahaya(x, y, z, warna, s = 1) { LAMPU.push([this.dunia(x, y, z), warna, s]); }
  lentera(x, y, z, warna = '#ffb347', s = 1) { this.bola(.17 * s, warna, { x, y, z, sy: 1.15, mat: 'lampu', seg: 8, segh: 6, ao: 0 }); this.silinder(.07 * s, .1 * s, .06 * s, '#7a3b1c', { x, y: y + .17 * s, z, seg: 6 }); LAMPU.push([this.dunia(x, y, z), warna, s]); }
  jadi(scene, o = {}) {
    const G = new THREE.Group(); for (const k in this.isi) { const g = mergeGeometries(this.isi[k]); this.isi[k].forEach(q => q.dispose()); if (!g) { console.warn('gagal gabung', k); continue; } const me = new THREE.Mesh(g, BAHAN[k]); me.castShadow = k !== 'lampu' && k !== 'hias' && o.bayang !== false; me.receiveShadow = true; me.name = k; G.add(me); } this.isi = {}; scene.add(G); return G;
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
