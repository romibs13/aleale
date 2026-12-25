// Gasing: model kayu bubut, lilitan tali, tali lepas, tanah gelanggang, dan fisika putarannya.
// Dipakai bersama oleh warga yang bermain di dunia (gelanggang.js) dan oleh permainannya sendiri (main/gasing/).
import * as THREE from 'three';
import { kanvas, tekstur, acak, jepit, campur, halus, rias } from './dunia.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2, { sin, cos, max, min, abs, hypot, exp, sqrt } = Math;

/* ================= bentuk =================
   Titik [jari-jari, tinggi] dalam satuan jari-jari gasing, dari paksi sampai ujung kepala.
   leher: indeks titik tempat lilitan dimulai, pinggang: indeks titik terlebar. */
const BENTUK = {
  jantung: { t: [[0, 0], [.026, .012], [.040, .06], [.046, .16], [.085, .17], [.20, .23], [.46, .40], [.74, .60], [.93, .79], [.995, .93], [1, 1.02], [.965, 1.11], [.88, 1.185], [.875, 1.20], [.70, 1.27], [.46, 1.335], [.27, 1.375], [.185, 1.42], [.170, 1.50], [.195, 1.565], [.235, 1.60], [.235, 1.665], [.185, 1.715], [.09, 1.735], [0, 1.74]], leher: 18, pinggang: 10 },
  leper: { t: [[0, 0], [.028, .012], [.045, .06], [.052, .17], [.10, .18], [.22, .25], [.46, .43], [.74, .62], [.94, .76], [.995, .86], [1, .95], [.975, 1.035], [.92, 1.075], [.915, 1.09], [.76, 1.135], [.52, 1.175], [.33, 1.21], [.225, 1.255], [.200, 1.34], [.215, 1.40], [.245, 1.43], [.245, 1.49], [.195, 1.53], [.10, 1.55], [0, 1.555]], leher: 18, pinggang: 10 },
  ramping: { t: [[0, 0], [.028, .014], [.042, .07], [.048, .18], [.085, .19], [.19, .29], [.40, .53], [.64, .82], [.85, 1.10], [.97, 1.32], [1, 1.46], [.975, 1.58], [.89, 1.68], [.72, 1.77], [.50, 1.84], [.30, 1.89], [.20, 1.95], [.180, 2.05], [.205, 2.12], [.245, 2.15], [.245, 2.21], [.19, 2.26], [.09, 2.28], [0, 2.285]], leher: 17, pinggang: 10 },
};
/* berat, putar, dan tahan adalah angka permainan, bukan hasil ukur. */
export const GASING = {
  leban: { nama: 'Leban', bentuk: 'jantung', R: .130, berat: 1, putar: 1, tahan: 1, kayu: ['#6d4527', '#c08d57', '#e0b580'], pita: [['b', .30, .52, '#a8321f'], ['b', .56, .62, '#e9b840'], ['k', .30, .55, '#1e5a4c']] },
  nangka: { nama: 'Nangka', bentuk: 'ramping', R: .112, berat: .78, putar: 1.14, tahan: 1.06, kayu: ['#8a5716', '#d99a34', '#f3c766'], pita: [['b', .24, .40, '#1f6a5c'], ['b', .46, .52, '#f3e2b4'], ['k', .30, .55, '#a8321f']] },
  belian: { nama: 'Belian', bentuk: 'leper', R: .148, berat: 1.42, putar: .98, tahan: .98, kayu: ['#3a2114', '#7a4a2c', '#a87246'], pita: [['b', .22, .30, '#d9a63a'], ['b', .52, .60, '#d9a63a']] },
  ukir: { nama: 'Berukir', bentuk: 'jantung', R: .136, berat: 1.14, putar: 1.10, tahan: 1.10, kayu: ['#4a2214', '#8f4a28', '#bb6f3e'], ukir: 1, pita: [] },
  biru: { nama: 'Biru', bentuk: 'jantung', R: .122, berat: .9, putar: 1, tahan: 1, kayu: ['#70492b', '#c49360', '#e3bb8a'], pita: [['b', .18, .60, '#2a5f9e'], ['b', .66, .72, '#f3e2b4']] },
  kecil: { nama: 'Kecil', bentuk: 'ramping', R: .088, berat: .6, putar: .9, tahan: .8, kayu: ['#7d5530', '#cfa06a', '#eac794'], pita: [['b', .28, .54, '#d9792c']] },
};

/** Titik profil halus per panjang busur. Mengembalikan daftar {r, y, v} dan letak leher serta pinggang pada v. */
function profil(nama, n) {
  const { t, leher, pinggang } = BENTUK[nama], S = [0]; for (let i = 1; i < t.length; i++) S.push(S[i - 1] + hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1])); const L = S[S.length - 1], P = [];
  const di = s => { let i = 1; while (i < t.length - 1 && S[i] < s) i++; const f = jepit((s - S[i - 1]) / (S[i] - S[i - 1]), 0, 1), a = t[max(0, i - 2)], b = t[i - 1], c = t[i], d = t[min(t.length - 1, i + 1)], q = k => { const m0 = (c[k] - a[k]) / 2, m1 = (d[k] - b[k]) / 2, f2 = f * f, f3 = f2 * f; return campur(b[k] + (c[k] - b[k]) * f, (2 * f3 - 3 * f2 + 1) * b[k] + (f3 - 2 * f2 + f) * m0 + (3 * f2 - 2 * f3) * c[k] + (f3 - f2) * m1, .6); }; return [max(0, q(0)), q(1)]; };
  const V = S.map(s => s / L), U = new Set(V.map(v => +v.toFixed(5))); for (let i = 0; i <= n; i++) U.add(+(i / n).toFixed(5)); for (const v of [...U].sort((a, b) => a - b)) if (!P.length || v - P[P.length - 1].v > .004) { const [r, y] = di(v * L); P.push({ r, y, v }); }
  return { P, L, di: v => di(v * L), vLeher: V[leher], vPing: V[pinggang], vPaksi: V[3], tinggi: t[t.length - 1][1], yPing: t[pinggang][1] };
}
const simpanan = {};
const ambilProfil = (b, n) => simpanan[b + n] ||= profil(b, n);

function geoGasing(b, R, rinci) {
  const pr = ambilProfil(b, rinci ? 44 : 20), P = pr.P, U = rinci ? 56 : 22, pos = [], nor = [], uv = [], idx = [], n = P.length;
  for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], c = P[min(n - 1, i + 1)]; let nr = c.y - a.y, ny = -(c.r - a.r); const l = hypot(nr, ny) || 1; nr /= l; ny /= l; for (let j = 0; j <= U; j++) { const t = j / U * TAU; pos.push(cos(t) * P[i].r * R, P[i].y * R, -sin(t) * P[i].r * R); nor.push(cos(t) * nr, ny, -sin(t) * nr); uv.push(j / U, P[i].v); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < U; j++) { const a = i * (U + 1) + j, d = a + U + 1; idx.push(a, a + 1, d, a + 1, d + 1, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

/* ================= kayu dan hiasan =================
   Perut memperlihatkan serat tegak, bahu dan kepala memperlihatkan lingkar tahun, seperti kayu yang dibubut searah batangnya. */
function lukis(j, W, H) {
  const c = GASING[j], pr = ambilProfil(c.bentuk, 44), r = acak(j.length * 71 + c.R * 9999 | 0), [w1, w2, w3] = c.kayu, k = W / 1024, yv = v => (1 - v) * H;
  return kanvas(W, H, g => {
    g.fillStyle = w2; g.fillRect(0, 0, W, H);
    const yB = yv(pr.vPing), rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
    // serat tegak di perut
    for (let i = 0; i < 620; i++) { const x = r() * W, y0 = yB - r() * H * .05, y1 = campur(y0, H, .4 + r() * .6), b = (r() - .5) * 26 * k; g.strokeStyle = rgba(r() < .55 ? w1 : w3, .05 + r() * .20); g.lineWidth = (.6 + r() * r() * 5) * k; for (const q of [-W, 0, W]) { if (x + q < -40 || x + q > W + 40) continue; g.beginPath(); g.moveTo(x + q, y0); g.quadraticCurveTo(x + q + b, (y0 + y1) / 2, x + q + b * .4, y1); g.stroke(); } }
    // lingkar tahun di bahu dan kepala: pusat kayunya sedikit bergeser, jadi garisnya mengalun sekali per putaran
    for (let y = 0; y < yB; y += (2.2 + r() * 4.6) * k) { const f = y / yB, a1 = campur(3, 15, f) * k, h1 = r() * .5 + 1.1, a2 = (1 + r() * 2.2) * k, h2 = r() * TAU; g.strokeStyle = rgba(r() < .62 ? w1 : w3, .10 + r() * .30); g.lineWidth = (.7 + r() * 2.6) * k; g.beginPath(); for (let x = 0; x <= W; x += 8) { const u = x / W * TAU; g.lineTo(x, y + sin(u + h1) * a1 + sin(u * 3 + h2) * a2); } g.stroke(); }
    // gelap di ujung bawah dan di sekitar leher, sisa pegangan tangan
    { const z = g.createLinearGradient(0, H, 0, yB); z.addColorStop(0, rgba(w1, .75)); z.addColorStop(1, rgba(w1, 0)); g.fillStyle = z; g.fillRect(0, yB, W, H - yB); const yl = yv(pr.vLeher), q = g.createLinearGradient(0, yl - H * .05, 0, yl + H * .06); q.addColorStop(0, rgba(w1, 0)); q.addColorStop(.5, rgba(w1, .7)); q.addColorStop(1, rgba(w1, 0)); g.fillStyle = q; g.fillRect(0, yl - H * .05, W, H * .11); }
    // pita cat: 'b' di bahu (dari pinggang ke leher), 'k' di kepala; cat aus di beberapa tempat
    const letak = (m, q) => m === 'b' ? campur(pr.vPing, pr.vLeher, q) : campur(pr.vLeher, 1, q), pita = (y0, y1, w) => { g.save(); g.beginPath(); g.rect(0, y1, W, y0 - y1); g.clip(); g.fillStyle = w; g.globalAlpha = .93; g.fillRect(0, y1, W, y0 - y1); g.globalAlpha = 1; for (let i = 0; i < 90; i++) { g.fillStyle = rgba(r() < .5 ? w2 : w3, .10 + r() * .35); const x = r() * W, y = campur(y0, y1, r() < .5 ? r() * .16 : 1 - r() * .16), l = (6 + r() * 40) * k; g.fillRect(x, y, l, (1 + r() * 2.4) * k); } for (let y = y1; y < y0; y += 3 * k) { g.fillStyle = `rgba(0,0,0,${r() * .07})`; g.fillRect(0, y, W, 1.2 * k); } g.restore(); };
    for (const [m, a, b, w] of c.pita) pita(yv(letak(m, a)), yv(letak(m, b)), w);
    if (c.ukir) { // pucuk rebung emas berjajar di bahu, di atas cat merah tua
      const y0 = yv(letak('b', .04)), y1 = yv(letak('b', .86)), n = 12, w = W / n; pita(y0, y1, '#6d1420'); const mas = g.createLinearGradient(0, y0, 0, y1); mas.addColorStop(0, '#d9952a'); mas.addColorStop(.5, '#ffdf8a'); mas.addColorStop(1, '#c8821f');
      for (let i = 0; i < n; i++) { const x = i * w, h = y0 - y1, seg = (a, b, wr) => { g.fillStyle = wr; g.beginPath(); g.moveTo(x + w * a, y0 - h * .13); g.quadraticCurveTo(x + w * (.5 - (.5 - a) * .55), y0 - h * .52, x + w * .5, y0 - h * b); g.quadraticCurveTo(x + w * (.5 + (.5 - a) * .55), y0 - h * .52, x + w * (1 - a), y0 - h * .13); g.fill(); }; seg(.07, .93, mas); seg(.17, .78, '#4a0d16'); seg(.29, .62, mas); seg(.40, .44, '#4a0d16'); g.fillStyle = mas; g.beginPath(); g.ellipse(x + (i ? 0 : 0), y0 - h * .74, w * .10, h * .12, 0, 0, TAU); g.fill(); if (!i) { g.beginPath(); g.ellipse(W, y0 - h * .74, w * .10, h * .12, 0, 0, TAU); g.fill(); } }
      g.fillStyle = mas; g.fillRect(0, y0 - (y0 - y1) * .10, W, 5 * k); g.fillRect(0, y1 + 3 * k, W, 6 * k); const yh = yv(letak('k', .42)); for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse((i + .5) * W / 16, yh, W / 52, 8 * k, 0, 0, TAU); g.fill(); }
    }
    // alur bubut: garis gelap berpasangan dengan garis terang
    for (const q of c.ukir ? [-.10, .92] : [-.05, .06, .72, .80]) { const y = yv(letak('b', q)); g.fillStyle = 'rgba(20,8,2,.62)'; g.fillRect(0, y - 1.6 * k, W, 3.6 * k); g.fillStyle = 'rgba(255,232,190,.26)'; g.fillRect(0, y + 2 * k, W, 1.8 * k); }
    for (let y = 0; y < H; y += 2.5 * k) { g.fillStyle = `rgba(30,14,4,${r() * .075})`; g.fillRect(0, y, W, 1 * k); }
    // bekas benturan di bagian terlebar
    for (let i = 0; i < 46; i++) { const x = r() * W, y = yB + (r() - .5) * H * .09, l = (3 + r() * 16) * k; g.save(); g.translate(x, y); g.rotate((r() - .5) * 1.2); g.fillStyle = 'rgba(28,12,4,.5)'; g.beginPath(); g.ellipse(0, 0, l, (1 + r() * 2.6) * k, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,226,176,.30)'; g.beginPath(); g.ellipse(0, 2 * k, l * .8, 1.2 * k, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = '#8d8f94'; g.fillRect(0, yv(pr.vPaksi), W, H); // paksi logam
  });
}
/** Rata-rata tiap baris: tampilan pola saat berputar cepat. */
function rataBaris(c) { const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; return kanvas(2, H, g => { const o = g.createImageData(2, H); for (let y = 0; y < H; y++) { let a = 0, b = 0, e = 0; for (let x = 0; x < W; x += 2) { const i = (y * W + x) * 4; a += d[i]; b += d[i + 1]; e += d[i + 2]; } const n = W / 2; for (let x = 0; x < 2; x++) { const i = (y * 2 + x) * 4; o.data[i] = a / n; o.data[i + 1] = b / n; o.data[i + 2] = e / n; o.data[i + 3] = 255; } } g.putImageData(o, 0, 0); }); }
const petaKayu = {};
const ambilPeta = (j, rinci) => petaKayu[j + rinci] ||= (() => { const c = lukis(j, rinci ? 1024 : 512, rinci ? 512 : 256), a = tekstur(c, { srgb: true, aniso: rinci ? 8 : 2 }), b = tekstur(rataBaris(c), { srgb: true, aniso: 1 }); a.wrapT = b.wrapT = THREE.ClampToEdgeWrapping; return [a, b]; })();
// kayu berpernis: pantulan langit di lengkungnya dan kilau matahari yang diam walau gasing berputar
const KILAU = `{ vec3 V = normalize(vViewPosition), S = normalize((viewMatrix*vec4(uSurya,0.)).xyz), Hh = normalize(S+V), A = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), R = reflect(-V, normal);
  float nh = saturate(dot(normal,Hh)), nv = saturate(dot(normal,V)), e = dot(R,A), siang = 1.-.72*uMalam, lg = 1.-smoothstep(uPaksi-.004, uPaksi+.004, vMapUv.y), kena = smoothstep(-.05,.25,dot(normal,S));
  vec3 lt = mix(vec3(.20,.13,.07), mix(uBawah, uTengah*.95, smoothstep(.10,.65,e)), smoothstep(-.10,.20,e)); float fr = .035 + .40*pow(1.-nv, 4.6);
  outgoingLight = mix(outgoingLight*(1.-fr*.6) + lt*mix(vec3(1.), diffuseColor.rgb*2.2+.12, .45)*fr*.80*siang, lt*(.35+.85*diffuseColor.rgb), lg*.75);
  outgoingLight += vec3(1.,.88,.66)*(pow(nh,140.)*1.25 + pow(nh,22.)*.13)*kena*siang*(1.+lg); }`;
const bahanKayu = (j, rinci) => { const [a, b] = ambilPeta(j, rinci), u = { uRata: { value: b }, uKabur: { value: 0 }, uPaksi: { value: ambilProfil(GASING[j].bentuk, 44).vPaksi } }; const m = rias(new THREE.MeshLambertMaterial({ map: a }), { uniforms: u, rim: .30, fPars: 'uniform sampler2D uRata; uniform float uKabur, uPaksi; uniform vec3 uTengah, uBawah;', warna: 'diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uRata, vec2(.5, vMapUv.y)).rgb, uKabur);', akhir: KILAU }); m.uKabur = u.uKabur; return m; };

/* ================= tali ================= */
const PILIN = { rim: .25, vPars: 'attribute vec2 aTl; varying vec2 vTl;', vBody: 'vTl = aTl;', fPars: 'varying vec2 vTl;', warna: `{ float px = fwidth(vTl.y), s = fract(vTl.x*2. + vTl.y), g = abs(s-.5)*2., b = 1.-smoothstep(.35,1.1,px); diffuseColor.rgb *= mix(.80, mix(.42, 1.10, smoothstep(.0,.62,1.-g)), b)*(.86+.28*texture2D(uNoise, vTl*vec2(.6,.21)).r); }` };
export const BAHAN_TALI = rias(new THREE.MeshLambertMaterial({ color: '#d8c39a' }), PILIN);
/** Lilitan rapat dari leher turun ke bahu sampai pinggang. drawRange menentukan berapa lilit yang tampak. */
function geoLilit(b, R, rinci) {
  const pr = ambilProfil(b, 44), rr = R * (rinci ? .050 : .060), v0 = pr.vLeher, v1 = campur(pr.vPing, 0, .10), L = (v0 - v1) * pr.L * R, N = Math.floor(L / (rr * 1.82)), U = rinci ? 34 : 14, S = rinci ? 7 : 4, n = N * U, pos = [], nor = [], tl = [], idx = [];
  for (let i = 0; i <= n; i++) { const f = i / n, a = f * N * TAU, v = campur(v0, v1, f), [r, y] = pr.di(v), [r2, y2] = pr.di(v - .004), [r3, y3] = pr.di(v + .004); let tx = r2 - r3, ty = y2 - y3; const l = hypot(tx, ty) || 1; tx /= l; ty /= l; const nx = -ty, ny = tx, q = rr * (.86 + .06 * sin(a * .7)); // normal keluar
    for (let j = 0; j <= S; j++) { const w = j / S * TAU, ca = cos(w), sa = sin(w), ox = nx * ca + tx * sa, oy = ny * ca + ty * sa, cr = r * R + nx * q + ox * q, cy = y * R + ny * q + oy * q; pos.push(cos(a) * cr, cy, -sin(a) * cr); nor.push(cos(a) * ox, oy, -sin(a) * ox); tl.push(j / S, i / U * 9); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, d = a + S + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aTl', new THREE.Float32BufferAttribute(tl, 2)); g.setIndex(idx);
  g.userData = { N, per: S * 6, n, ujung: (f, o) => { const a = f * N * TAU, [r, y] = pr.di(campur(v0, v1, f)); return o.set(cos(a) * (r * R + rr), y * R + rr * .5, -sin(a) * (r * R + rr)); } }; return g;
}
const geoTersimpan = {}, _u = new V3(), _n = new V3(), _b = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _y = new V3(0, 1, 0), _t = new V3();

/** Tali lepas dari tangan ke gasing: rantai titik yang jatuh, menegang, dan berayun. */
export class Tali {
  constructor(scene, o = {}) {
    this.n = o.n || 18; this.r = o.r || .0068; this.S = 5; this.P = Array.from({ length: this.n }, () => ({ p: new V3(), l: new V3() })); this.L = .4; const S = this.S, n = this.n, g = this.g = new THREE.BufferGeometry(), idx = [], tl = [];
    for (let i = 0; i < n; i++) for (let j = 0; j <= S; j++) tl.push(j / S, i * 3.2); for (let i = 0; i < n - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, d = a + S + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * (S + 1) * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * (S + 1) * 3), 3)); g.setAttribute('aTl', new THREE.Float32BufferAttribute(tl, 2)); g.setIndex(idx);
    this.jala = new THREE.Mesh(g, BAHAN_TALI); this.jala.frustumCulled = false; this.jala.castShadow = o.bayang !== false; this.jala.visible = false; scene.add(this.jala); this.lantai = -99;
  }
  /** Luruskan semua titik dari a ke b. */
  bentang(a, b) { this.P.forEach((q, i) => { q.p.lerpVectors(a, b, i / (this.n - 1)); q.l.copy(q.p); }); this.jala.visible = true; }
  /** a: titik tangan. b: ujung lain, atau null bila sudah lepas dari gasing. */
  maju(dt, a, b) {
    const P = this.P, n = this.n, h = min(dt, .033), d = exp(-h * 2.2); for (const q of P) { _t.subVectors(q.p, q.l).multiplyScalar(d); q.l.copy(q.p); q.p.add(_t); q.p.y -= 9.8 * h * h; }
    const s = this.L / (n - 1); for (let k = 0; k < 14; k++) { P[0].p.copy(a); if (b) P[n - 1].p.copy(b); for (let i = 0; i < n - 1; i++) { const x = P[i].p, y = P[i + 1].p; _t.subVectors(y, x); const l = _t.length() || 1e-6; if (l <= s && k > 2) continue; const e = (l - s) / l * .5; x.addScaledVector(_t, e); y.addScaledVector(_t, -e); } } P[0].p.copy(a); if (b) P[n - 1].p.copy(b); for (const q of P) if (q.p.y < this.lantai + this.r) { q.p.y = this.lantai + this.r; q.l.lerp(q.p, .5); }
    this.susun();
  }
  susun() {
    const P = this.P, n = this.n, S = this.S, A = this.g.attributes.position.array, N = this.g.attributes.normal.array; _n.set(.3, 0, 1);
    for (let i = 0; i < n; i++) { _u.subVectors(P[min(n - 1, i + 1)].p, P[max(0, i - 1)].p).normalize(); _n.addScaledVector(_u, -_n.dot(_u)); if (_n.lengthSq() < 1e-5) _n.set(_u.y, -_u.x, .01); _n.normalize(); _b.crossVectors(_u, _n); for (let j = 0; j <= S; j++) { const w = j / S * TAU, c = cos(w), s = sin(w), k = (i * (S + 1) + j) * 3; N[k] = _n.x * c + _b.x * s; N[k + 1] = _n.y * c + _b.y * s; N[k + 2] = _n.z * c + _b.z * s; A[k] = P[i].p.x + N[k] * this.r; A[k + 1] = P[i].p.y + N[k + 1] * this.r; A[k + 2] = P[i].p.z + N[k + 2] * this.r; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

/* ================= gasing yang bisa berputar =================
   keadaan: 'pegang' (letaknya diatur dari luar), 'terbang', 'putar', 'roboh', 'diam'. s: tenaga putar 0..1 lebih. */
let bayangan; const geoBayang = () => bayangan ||= (() => { const k = kanvas(64, 64, g => { const z = g.createRadialGradient(32, 32, 1, 32, 32, 32); z.addColorStop(0, 'rgba(24,12,6,.92)'); z.addColorStop(.35, 'rgba(24,12,6,.58)'); z.addColorStop(1, 'rgba(24,12,6,0)'); g.fillStyle = z; g.fillRect(0, 0, 64, 64); }); return { g: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }) }; })();
export class Gasing {
  constructor(scene, jenis, o = {}) {
    const c = this.c = GASING[jenis], rinci = o.rinci ? 1 : 0; this.jenis = jenis; this.R = c.R; this.pr = ambilProfil(c.bentuk, 44); this.tinggi = this.pr.tinggi * c.R; this.yPing = this.pr.yPing * c.R; this.berat = c.berat; this.tahan = c.tahan;
    const kg = c.bentuk + c.R + rinci, gg = geoTersimpan[kg] ||= geoGasing(c.bentuk, c.R, rinci), gl = geoTersimpan['l' + kg] ||= geoLilit(c.bentuk, c.R, rinci);
    this.akar = new THREE.Group(); this.badan = new THREE.Mesh(gg, this.bahan = bahanKayu(jenis, rinci)); this.badan.castShadow = this.badan.receiveShadow = true; this.akar.add(this.badan); this.gl = gl.clone(); this.gl.userData = gl.userData; this.jl = new THREE.Mesh(this.gl, BAHAN_TALI); this.jl.castShadow = true; this.badan.add(this.jl); this.lilit(0);
    const b = geoBayang(); this.teduh = new THREE.Mesh(b.g, b.m); this.teduh.renderOrder = 1; scene.add(this.akar, this.teduh); this.scene = scene;
    this.p = new V3(); this.v = new V3(); this.keadaan = 'pegang'; this.s = 0; this.a = 0; this.w = 0; this.th = 0; this.ph = 0; this.goyah = 0; this.lantai = o.lantai || 0; this.pusat = o.pusat || new V3(); this.cekung = o.cekung ?? .55; this.lama = 0; this.liar = o.liar || 0; this.aus = 1;
  }
  lilit(k) { this.kLilit = k; const u = this.gl.userData; this.jl.visible = k > .002; this.gl.setDrawRange(0, Math.floor(u.n * jepit(k, 0, 1)) * u.per); }
  /** Titik di dunia tempat tali meninggalkan lilitan. */
  ujungTali(o) { this.gl.userData.ujung(max(.02, this.kLilit), o); this.badan.updateWorldMatrix(true, false); return o.applyMatrix4(this.badan.matrixWorld); }
  tampak(b) { this.akar.visible = b; this.teduh.visible = b && this.keadaan !== 'pegang'; }
  pegang(p, q) { this.keadaan = 'pegang'; this.akar.position.copy(p); if (q) this.akar.quaternion.copy(q); this.p.copy(p); this.v.set(0, 0, 0); this.teduh.visible = false; this.bahan.uKabur.value = 0; this.s = 0; }
  lempar(dari, ke, T, s, puncak = .45) { this.keadaan = 'terbang'; this.dari = dari.clone(); this.ke = ke.clone(); this.tT = T; this.t = 0; this.s0 = s; this.s = s; this.puncak = puncak; this.p.copy(dari); this.teduh.visible = this.akar.visible; this.ph = Math.atan2(ke.z - dari.z, ke.x - dari.x); this.th0 = 1.15; }
  taruh(x, z, s) { this.keadaan = 'putar'; this.p.set(x, this.lantai, z); this.v.set(0, 0, 0); this.s = s; this.th = 0; this.goyah = 0; this.lama = 0; this.teduh.visible = this.akar.visible; this.lilit(0); }
  mendarat() { const dx = this.ke.x - this.dari.x, dz = this.ke.z - this.dari.z, l = hypot(dx, dz) || 1; this.keadaan = 'putar'; this.p.copy(this.ke); this.p.y = this.lantai; this.v.set(dx / l * .55, 0, dz / l * .55); this.goyah = .34; this.lama = 0; this.lompat = .9; }
  /** Mengembalikan 'mendarat' atau 'roboh' pada bingkai saat itu terjadi. */
  maju(dt) {
    let kabar = null; const K = this.keadaan; if (K === 'pegang') return null;
    if (K === 'terbang') { this.t += dt; const f = min(1, this.t / this.tT); this.p.lerpVectors(this.dari, this.ke, f); this.p.y = campur(this.dari.y, this.lantai, f * f * .55 + f * .45) + sin(f * Math.PI) * this.puncak * (1 - f * .4); this.th = campur(this.th0, .22, halus(0, .9, f)); this.lilit(max(0, 1 - f * 1.5)); if (f >= 1) { this.lilit(0); this.mendarat(); kabar = 'mendarat'; } }
    else if (K === 'putar') {
      this.lama += dt; this.goyah *= exp(-dt * 1.55); const lemah = halus(.42, .07, this.s); this.th = .014 + this.goyah * .75 + lemah * lemah * .40; this.ph += dt * (2.2 + 1.5 / (this.s + .16)); this.s -= dt * .082 / this.tahan * this.aus * (1 + this.th * 1.4);
      // tanah agak cekung menarik gasing ke tengah; goyangannya membuat paksi berjalan melingkar
      const dx = this.p.x - this.pusat.x, dz = this.p.z - this.pusat.z; this.v.x += (-dx * this.cekung + cos(this.ph) * this.th * 1.1 + cos(this.lama * .9 + this.ph * .11) * this.liar) * dt; this.v.z += (-dz * this.cekung + sin(this.ph) * this.th * 1.1 + sin(this.lama * 1.23 + this.ph * .07) * this.liar) * dt; const g = exp(-dt * .62); this.v.x *= g; this.v.z *= g; this.p.addScaledVector(this.v, dt); this.p.y = this.lantai;
      if (this.lompat > 0) { this.lompat -= dt * 3.4; this.p.y += max(0, sin((1 - this.lompat / .9) * Math.PI * 2)) * .05 * max(0, this.lompat); }
      if (this.s < .07) { this.keadaan = 'roboh'; this.tR = 0; this.w = 9; kabar = 'roboh'; }
    } else if (K === 'roboh') { // rebah lalu menggelinding melingkar di tepi badannya
      this.tR += dt; const rebah = this.rebah ||= Math.atan2(this.yPing, this.R) + .02; this.vt = (this.vt || .6) + dt * 7.5; this.th += this.vt * dt; if (this.th > Math.PI / 2 - rebah + .30) { this.th = Math.PI / 2 - rebah + .30; this.vt *= -.24; } this.th = max(this.th, .3); this.w *= exp(-dt * 1.7); this.ph += dt * this.w * .55; const g = exp(-dt * 1.4); this.v.multiplyScalar(g); this.p.addScaledVector(this.v, dt); this.s = max(0, this.s - dt * .1); if (this.tR > 2.6) { this.keadaan = 'diam'; this.vt = 0; } }
    if (K === 'terbang' || K === 'putar') this.w = 10 + 58 * min(1.1, this.s); if (K === 'diam') this.w = 0;
    this.a -= this.w * dt; this.bahan.uKabur.value = halus(9, 34, this.w) * .97; this.pasang(); return kabar;
  }
  pasang() {
    _u.set(sin(this.ph), 0, -cos(this.ph)); _q.setFromAxisAngle(_u, this.th); this.akar.quaternion.copy(_q); const naik = max(0, this.R * sin(this.th) - this.yPing * cos(this.th)); this.akar.position.set(this.p.x, this.p.y + naik, this.p.z); this.badan.rotation.y = this.a;
    const h = max(0, this.p.y - this.lantai), k = this.R * (1.25 + h * 1.1), c = this.tinggi * .42 * sin(this.th); this.teduh.position.set(this.p.x + cos(this.ph) * c, this.lantai + .012, this.p.z + sin(this.ph) * c); this.teduh.scale.set(k, 1, k); this.teduh.visible = this.akar.visible && h < 1.2;
  }
  buang() { this.scene.remove(this.akar, this.teduh); this.gl.dispose(); this.bahan.dispose(); }
}
/** Dua gasing beradu. a yang datang, b yang ditahan. Mengembalikan {k, x, z} bila bersentuhan; k: kuat benturan. */
export function adu(a, b, kuat = 1) {
  if (a.keadaan !== 'putar' && a.keadaan !== 'terbang' || b.keadaan !== 'putar' && b.keadaan !== 'roboh') return null; const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = hypot(dx, dz) || 1e-4, R = (a.R + b.R) * .97; if (d > R || abs(a.p.y - b.p.y) > .12) return null;
  const nx = dx / d, nz = dz / d, ma = a.berat, mb = b.berat, M = ma + mb, vr = (a.v.x - b.v.x) * nx + (a.v.z - b.v.z) * nz, S = .5 * (a.s + b.s), j = (max(0, vr) * 1.72 + .42 * S + .10) * kuat, t = .34 * S * kuat; const e = (R - d) + .002; a.p.x -= nx * e * mb / M; a.p.z -= nz * e * mb / M; b.p.x += nx * e * ma / M; b.p.z += nz * e * ma / M;
  a.v.x -= (nx * j - nz * t) * mb / M; a.v.z -= (nz * j + nx * t) * mb / M; b.v.x += (nx * j - nz * t) * ma / M; b.v.z += (nz * j + nx * t) * ma / M; const k = jepit(j * .55, 0, 1.6); a.goyah = min(.5, a.goyah + k * .20 * mb / M * 2); b.goyah = min(.6, b.goyah + k * .26 * ma / M * 2); a.s -= .018 * k * mb / M * 2; b.s -= .026 * k * ma / M * 2;
  return { k, x: (a.p.x + b.p.x) / 2, z: (a.p.z + b.p.z) / 2, nx, nz };
}

/* ================= tanah gelanggang =================
   Tanah liat yang dipadatkan dan licin diinjak, garis kapur di tepi, goresan paksi, dan tepi yang melebur ke rumput. */
export function buatTanahGasing(R, o = {}) {
  const g = new THREE.CircleGeometry(R + 1.5, 72); g.rotateX(-Math.PI / 2); const uP = { value: new THREE.Vector4(o.x || 0, o.z || 0, R, 0) };
  const m = rias(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), {
    tanah: 1, uniforms: { uP }, fPars: 'uniform vec4 uP;',
    warna: `{ vec2 p = vW.xz - uP.xy; float r = length(p), a = atan(p.y,p.x); vec3 n1 = texture2D(uNoise, vW.xz*.11).rgb, n2 = texture2D(uNoise, vW.xz*.47).rgb; vec3 h1 = texture2D(uHelai, vW.xz*.41).rgb; vec4 bt = texture2D(uBatu, vW.xz*.16+.2);
      float tepi = r - uP.z + (n1.g-.5)*.70 + (n2.r-.5)*.36, padat = smoothstep(.30,-.55,r-uP.z);
      vec3 c = mix(vec3(.355,.215,.120), vec3(.560,.385,.230), smoothstep(.25,.78,n1.r*.6+n2.g*.4)); c = mix(c, c*vec3(1.13,1.10,1.02)+.012, padat*.8);
      vec3 tk = texture2D(uHelai, vW.xz*.41 + uSurya.xz*.006).rgb; c *= mix(.62+.78*h1.g, .86+.26*h1.g, padat); c *= 1. + (h1.g-tk.g)*mix(.75,.38,padat);
      float ret = 1.-bt.g; c *= 1.-.20*ret*smoothstep(.52,.74,n1.b)*padat; // retak tanah liat
      { float jd = distance(vW, cameraPosition), dk = 1.-smoothstep(5.,13.,jd), g1 = 0.; if (dk > .01) for (int i=0;i<3;i++) { float f = float(i); vec2 q = p + vec2(sin(f*2.4+1.),cos(f*1.7+.6))*(.5+f*.42); float rr = length(q)*(5.2+f*2.1), ck = texture2D(uNoise, vec2(floor(rr)*.137+f*.31, atan(q.y,q.x)*.318*(.7+f*.4))).r, w = fwidth(rr); g1 += smoothstep(.05+w,.02,abs(fract(rr + (n2.r-.5)*.5)-.5))*smoothstep(.60,.74,ck)*smoothstep(.25,.6,texture2D(uNoise, p*.19+f*.27).g); } c *= 1.-.15*min(g1,1.)*dk*padat*(.5+h1.g); }
      float kp = 1.-smoothstep(.030,.055, abs(r-uP.z + (n2.b-.5)*.030)), aus = smoothstep(.30,.52, n2.g*.6+h1.g*.45); c = mix(c, vec3(.93,.90,.82)*(.82+.25*h1.g), kp*aus*.90);
      c *= 1.-.20*exp(-pow((r-uP.z-.20)*5.,2.)); c *= mix(1., .93+.12*smoothstep(0.,uP.z,r), padat);
      diffuseColor.rgb = c; diffuseColor.a = 1.-smoothstep(.25,.85, tepi + (h1.r-.4)*.75); if (diffuseColor.a < .01) discard; }`
  });
  const j = new THREE.Mesh(g, m); j.position.set(o.x || 0, (o.y || 0) + .008, o.z || 0); j.receiveShadow = true; j.renderOrder = .8; return j;
}
