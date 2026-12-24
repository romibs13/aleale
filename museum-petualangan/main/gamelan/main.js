// Begamal: memainkan lima alat di serambi rumah panjang. Penari dan warga bergerak dari pukulan pemain.
import * as THREE from 'three';
import { U as DU } from '../../js/dunia.js';
import * as B from './bunyi.js';
import { ALAT, Perangkat, Tangan, jepit, campur, halus } from './alat.js';
import { Panggung } from './panggung.js';
import { Warga } from './warga.js';

const $ = s => document.querySelector(s), V3 = THREE.Vector3, { sin, cos, max, min, abs, exp, PI } = Math;
const SENTUH = matchMedia('(pointer: coarse)').matches; let museum = {}; try { museum = JSON.parse(localStorage.getItem('cahaya-ketapang-v1')) || {}; } catch { /* tanpa simpanan museum */ }
const TENANG = museum.tenang || matchMedia('(prefers-reduced-motion: reduce)').matches, KUNCI = 'begamal-v2'; let simpan = {}; try { simpan = JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { /* simpanan rusak */ }
const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch { /* penyimpanan penuh */ } };
const tertanam = parent !== window, kirim = type => { if (tertanam) parent.postMessage({ type }, location.origin); }, pulang = () => tertanam ? kirim('gamelan:close') : location.href = '../index.html';
const NAMA_POLA = ['Sapaan', 'Langkah', 'Rampai'], POLA = [[0, 2, 4, 2, 1, 4], [4, 2, 3, 2, 1, 2, 4, 0], [2, 3, 4, 2, 1, 3, 2, 0]];
const TEMPO = [[.66, .60, .56], [.50, .45, .41]], JENDELA = [.055, .120], LUPUT = .17, TERBANG = 1.5, WARNA = ALAT.map(a => { const c = new THREE.Color(a.warna); return [c.r * 2.2, c.g * 2.2, c.b * 2.2]; });

/* ---------- dunia ---------- */
const kanvas = $('#c'); let r; const muat = p => new Promise(k => { $('#mb').style.width = p + '%'; setTimeout(k, 8); });
try { r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }); } catch { $('#muatT').textContent = 'Peramban ini tidak mendukung WebGL.'; throw new Error('WebGL tidak tersedia'); }
r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .05, 300); let mutu = 1, P, T, G, W, butir;
function pasangMutu(m) { mutu = m; if (G) { const s = G.surya.shadow, n = [768, 1280, 2048][m]; if (s.mapSize.x !== n) { s.mapSize.set(n, n); s.map?.dispose(); s.map = null; } } if (W) { W.ringan = m < 2; W.D.forEach((d, i) => { d.t.akar.visible = m > 0 || i < 5; }); } ukur(); }
function ukur() { const w = innerWidth, h = innerHeight, s = min(devicePixelRatio || 1, [.8, 1.25, 2][mutu], Math.sqrt([6e5, 1.0e6, 2.6e6][mutu] / (w * h))); r.setPixelRatio(s); r.setSize(w, h, false); cam.aspect = w / h; const t = w / h < .8 ? 'tegak' : 'lebar'; if (P && P.tata !== t) { P.atur(t); P.dahulu(); } geserBaris(); cam.updateProjectionMatrix(); const px = h * s / (2 * Math.tan(cam.fov * PI / 360)); if (G) { G.uP.uPx.value = px * .75; butir.u.uPx.value = px; uNada.uPx.value = px; } }
/** Barisan penari digeser supaya tidak tertutup tiang gong, dan supaya tulisan di layar awal punya ruang. */
const geserBaris = () => W?.geser(innerWidth / innerHeight < .8 ? .42 : mode === 'awal' ? -.85 : .34);
addEventListener('resize', ukur);

/* ---------- kamera ---------- */
const kam = { p: new V3(0, 1.5, 3), l: new V3(0, .8, -2), f: 46, goyang: 0, hentak: 0, tt: 0 }, _a = new V3(), _b = new V3(), _c = new V3(), _n = new V3();
/** Kedudukan kamera tiap adegan; layar tegak dan lebar punya bingkai sendiri. */
function sudut() {
  const A = innerWidth / innerHeight, tegak = A < .8, m = mode;
  if (m === 'awal') return tegak ? [[.30, 1.50, 1.75], [-.16, .52, -1.6], 60] : [[.62, 1.26, 2.30], [-.62, 1.00, -1.9], 47];
  if (m === 'hasil') return tegak ? [[.42, 1.50, -.3], [.42, .25, -4.2], 62] : [[-.35, 1.28, -.10], [1.05, 1.02, -4.2], 50];
  if (kam.puncak > 0) return tegak ? [[.12, .74, -1.22], [.10, 1.36, -4.6], 70] : [[-.02, .62, -.40], [-.08, 1.30, -4.4], 54];
  return tegak ? [[0, 1.86, 2.75], [0, .90, -.9], 60] : [[0, 1.60, 2.92], [0, .74, -1.7], A > 2 ? 43 : 46];
}
function majuKamera(dt, langsung) {
  const [p, l, f] = sudut(), k = langsung ? 1 : 1 - exp(-dt * (kam.puncak > 0 ? 3.4 : 2.1)); kam.p.lerp(_a.fromArray(p), k); kam.l.lerp(_a.fromArray(l), k); kam.f += (f - kam.f) * k; kam.tt += dt; const g = TENANG ? 0 : 1, t = kam.tt; cam.position.copy(kam.p); cam.position.x += sin(t * .31) * .030 * g; cam.position.y += sin(t * .43) * .012 * g; kam.goyang = max(0, kam.goyang - dt * 1.5); const q = kam.goyang ** 2 * g; cam.position.x += sin(t * 41) * .020 * q; cam.position.y += (sin(t * 53) * .030 - .02) * q; kam.hentak *= exp(-dt * 11); cam.position.y -= kam.hentak * .012 * g; cam.lookAt(kam.l); cam.rotation.z += sin(t * 37) * .006 * q; if (abs(cam.fov - kam.f) > .01) { cam.fov = kam.f; cam.updateProjectionMatrix(); }
}

/* ---------- nada terbang dan cincin sasaran ---------- */
const NN = 40, EKOR = 9, uNada = { uPx: { value: 700 } }; let titikNada, cincin = [], uC;
function buatNada() {
  const g = new THREE.BufferGeometry(), n = NN * EKOR; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(n), 1));
  titikNada = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uNada, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aC; attribute float aS; uniform float uPx; varying vec4 vC; void main(){ vec4 q = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*q; vC = aC; gl_PointSize = aS <= 0. ? 0. : uPx*aS/-q.z; }', fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord-.5)*2.; float inti = smoothstep(.34,.24,d), sisi = smoothstep(.46,.38,d)-inti, hal = pow(max(1.-d,0.),2.2)*.75; vec3 c = mix(vC.rgb*1.35, vec3(1.7,1.5,1.2), .75*smoothstep(.17,.03,d))*inti*step(1.5,vC.a) + vC.rgb*hal*.8; float a = clamp(vC.a,0.,1.); gl_FragColor = vec4(c*a + vec3(.05,.02,.01)*sisi*0., (inti*step(1.5,vC.a)*.9 + sisi*.55*step(1.5,vC.a))*a); }' })); titikNada.frustumCulled = false; titikNada.renderOrder = 12; scene.add(titikNada);
  const cg = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2); for (let i = 0; i < 10; i++) { const u = { uC: { value: new THREE.Color() }, uA: { value: 0 }, uR: { value: 1 }, uI: { value: 0 } }, m = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 uC; uniform float uA, uR, uI; void main(){ float d = length(v), w = fwidth(d)*1.4; float l = .0070/uR+.006; float a = smoothstep(l+w,l,abs(d-.90)); float g = smoothstep(l*2.4+w,l*1.4,abs(d-.90)); vec3 c = uC*a + uC*uI*smoothstep(.9,.0,d)*.5; float o = (g*.55+a*.45)*uA; if (o+uI < .003) discard; gl_FragColor = vec4(c*uA, o); }' })); m.renderOrder = 11; m.frustumCulled = false; m.visible = false; scene.add(m); cincin.push({ m, u, pakai: false }); }
}
/** Titik di lintasan nada: q 0 di tangan penari, 1 tepat di alat. */
const lintas = (n, q, o) => { P.titik(n.id, n.alt, _b, _n); const tegak = P.tata === 'tegak', s = _a.set(n.x0, tegak ? 1.95 : 1.75, -3.4), h = campur(.55, .30, abs(n.x0)) ; o.lerpVectors(s, _b, q); o.y += sin(PI * q) * h; if (n.id === 0) o.z += sin(PI * q) * .25; return o; };
const DENYUT = []; // gelang getar yang melebar dari alat yang baru dipukul
function gambarNada() {
  const g = titikNada.geometry.attributes; let k = 0, c = 0; g.aS.array.fill(0); for (const q of cincin) q.pakai = false;
  const letak = (n, u, kuat, isi = 0, besar = 1) => { const q = cincin[c++]; if (!q) return; q.pakai = true; P.bibir(n.id, n.alt, _b, _n); const R = P.jari(n.id, n.alt); q.m.position.copy(_b); q.m.quaternion.setFromUnitVectors(_c.set(0, 1, 0), _n); const s = R * u * besar; q.m.scale.setScalar(s / .9); q.u.uC.value.setRGB(...WARNA[n.id]); q.u.uA.value = kuat; q.u.uR.value = s; q.u.uI.value = isi; };
  if (irama) for (const n of irama.N) { if (n.nilai || n.t - jam > TERBANG || n.t < jam - LUPUT) continue; const q = jepit(1 - (n.t - jam) / TERBANG, 0, 1.0), pandu = !irama.ingat; if (pandu && k < NN) { for (let e = 0; e < EKOR; e++) { const qe = q - e * .020; if (qe < 0) break; lintas(n, qe, _c); const i = k * EKOR + e; g.position.setXYZ(i, _c.x, _c.y, _c.z); const a = (e ? .95 * (1 - e / EKOR) : 2) * halus(0, .12, q); g.aC.setXYZW(i, ...WARNA[n.id].map(v => v * .8), a); g.aS.array[i] = (e ? .21 * (1 - e / EKOR * .75) : .34) * (P.tata === 'tegak' ? .9 : 1); } k++; const d = (n.t - jam) / TERBANG; if (d < .62) letak(n, 1.04 + d * 1.0, halus(.62, .30, d)); } }
  if (tuntun && !irama) { const d = .5 + .5 * sin(kam.tt * 6); letak(tuntun, 1.05 + d * .12, tuntun.kuat ?? 1, .22 + .20 * (1 - d)); }
  for (let i = DENYUT.length - 1; i >= 0; i--) { const n = DENYUT[i], q = (kam.tt - n.t) / .42; if (q >= 1) { DENYUT.splice(i, 1); continue; } letak(n, .35 + 1.45 * (1 - (1 - q) ** 2.4), n.k * (1 - q) ** 1.6, 0); }
  for (const q of cincin) q.m.visible = q.pakai; for (const n of ['position', 'aC', 'aS']) g[n].needsUpdate = true;
}

/* ---------- keadaan permainan ---------- */
let mode = 'muat', jeda = false, jam = 0, saatBingkai = 0, sesi = 0, irama = null, tuntun = null, kencang = simpan.kencang ? 1 : 0, giliran = 0, antre = [], laju = 1, tunggal = null; const BATAL = {};
const m = { skor: 0, sem: 0, runtun: 0, terbaik: 0, pas: 0, bagus: 0, luput: 0, jumlah: 0, puncak: 0 };
const pada = (s, fn) => antre.push({ t: jam + s, fn }), tunggu = s => { const id = sesi; return new Promise((a, b) => antre.push({ t: jam + s, fn: () => id === sesi ? a() : b(BATAL), id })); };
const ganti = () => { sesi++; irama = null; tuntun = null; laju = 1; kam.puncak = 0; W.selesaiLedak(); for (const q of antre.splice(0)) if (q.id) q.fn(); const p = nanti; nanti = null; p?.b(BATAL); $('#ajak').textContent = ''; $('#besar').className = ''; };
let nanti = null; const pukulanBerikut = () => new Promise((a, b) => { nanti = { a, b }; });
const kali = () => m.sem >= 80 ? 3 : m.sem >= 40 ? 2 : 1;

/* ---------- tampilan ---------- */
const teks = (e, t) => { e = $(e); if (e.textContent !== t) e.textContent = t; };
function pita(P0, i = -1, tutup = false) { const E = $('#pita'); E.innerHTML = P0.map((id, k) => `<li style="--w:${tutup ? '#fff4da' : ALAT[id].warna}" class="${tutup ? 'gelap' : ''}">${tutup ? '?' : ALAT[id].huruf}</li>`).join(''); if (i >= 0) E.children[i]?.classList.add('kini'); }
const tandai = (i, k, id) => { const e = $('#pita').children[i]; if (!e) return; if (k === 'kini') { for (const q of $('#pita').children) q.classList.remove('kini'); } if (k === 'kena' || k === 'luput') { e.classList.remove('kini', 'gelap'); e.style.setProperty('--w', ALAT[id].warna); e.textContent = ALAT[id].huruf; } e.classList.add(k); };
const fase = (a, b) => { $('#fase').innerHTML = (a ? `<small>${a}</small>` : '') + b; };
const besar = (t, k = '', lama) => { const e = $('#besar'); e.innerHTML = t + (k ? `<small>${k}</small>` : ''); e.className = ''; void e.offsetWidth; e.className = lama === 'hitung' ? lama : lama ? 'lama' : 'ada'; };
const denyut = e => { e.classList.remove('lompat'); void e.offsetWidth; e.classList.add('lompat'); };
function papan() { teks('#skor', m.skor.toLocaleString('id-ID')); const k = kali(), e = $('#kali'), l = 'x' + k; if (e.textContent !== l) { e.textContent = l; e.classList.toggle('ramai', k === 3); denyut(e); } $('#sem i').style.transform = `scaleX(${m.sem / 100})`; teks('#penari', `${W.n} penari ikut`); }
const APUNG = Array.from({ length: 6 }, () => { const e = document.createElement('div'); e.className = 'apung'; $('#hud').append(e); return { e, u: 9 }; }); let iA = 0;
function apung(n, t, k) { P.titik(n.id, n.alt, _b); _b.project(cam); const o = APUNG[iA = (iA + 1) % 6]; o.x = (_b.x * .5 + .5) * innerWidth; o.y = (-_b.y * .5 + .5) * innerHeight - (n.id === 0 ? 0 : 34); o.u = 0; o.e.className = 'apung ' + k; o.e.textContent = t; }
const NAMA = ALAT.map((a, i) => { const e = document.createElement('div'); e.className = 'nama'; e.innerHTML = `<kbd style="background:${a.warna}">${a.huruf}</kbd>` + a.nama; $('#hud').append(e); return e; });
function letakTeks(dt) {
  for (const o of APUNG) if (o.u < .8) { o.u += dt; const q = o.u / .8, s = q < .15 ? campur(.6, 1.12, q / .15) : campur(1.12, 1, min(1, (q - .15) * 5)); o.e.style.opacity = o.u >= .8 ? 0 : 1 - halus(.6, 1, q); o.e.style.transform = `translate(${o.x}px,${o.y - 34 * (1 - (1 - q) ** 2)}px) translate(-50%,-50%) scale(${s})`; }
  const ada = mode === 'main' || mode === 'bebas'; NAMA.forEach((e, i) => { e.style.opacity = ada && !(kam.puncak > 0) ? 1 : 0; if (!ada) return; const R = P.jari(i, 0), g = P.A[i].g; if (i === 2) g.getWorldPosition(_b).add(_c.set(0, -.02, .23)); else { P.titik(i, 0, _b); i === 0 ? (_b.y -= R * 1.12, _b.x -= P.tata === 'tegak' ? -.02 : .17) : _b.add(_c.set(0, i === 4 ? -.20 : -.16, R * (i === 4 ? .95 : 1.05))); } _b.project(cam); e.style.transform = `translate(${jepit((_b.x * .5 + .5) * innerWidth, 40, innerWidth - 44)}px,${min((-_b.y * .5 + .5) * innerHeight, innerHeight - 16)}px) translate(-50%,-50%)`; });
}

/* ---------- memukul ---------- */
const kini = (e, sekarang = performance.now()) => jam + (e ? jepit((e.timeStamp - saatBingkai) / 1000, -.05, .12) : (sekarang - saatBingkai) / 1000);
/** Satu pukulan pada alat i: bunyi dulu, lalu semua gerak. */
function bunyikan(i, o = {}) {
  const k = o.v ?? 1; DENYUT.push({ id: i, alt: o.alt, t: kam.tt, k: .95 * k }); if (DENYUT.length > 5) DENYUT.shift(); B.pukul(i, { alt: o.alt, tepi: o.tepi, v: k }); P.pukul(i, o.alt, k); T.pukul(P, i, o.alt); P.titik(i, o.alt, _b, _n); butir.percik(_b, _n, i === 0 ? 20 : i === 4 ? 6 : 11, i === 4 ? [1.5, .95, .5] : WARNA[i], i === 0 ? 1.25 : .9); W.pukul(i, k); kam.hentak = i === 0 ? 1 : i === 4 ? .8 : .35;
  if (i === 0) { G.gelombang(-1.44, .16, .55); G.kilat = max(G.kilat, .35); kam.goyang = max(kam.goyang, .28); } if (i === 4) G.gelombang(1.1, .6, .22); if (navigator.vibrate && SENTUH && navigator.userActivation?.hasBeenActive) navigator.vibrate(i === 0 ? 26 : 12);
}
/** Dari masukan pemain. alt dan tepi hanya diketahui saat memakai penunjuk. */
function tekan(i, e, o = {}) {
  if (jeda || (mode !== 'main' && mode !== 'bebas')) return; const w = kini(e), alt = i === 2 ? o.alt ?? giliran++ % 2 === 1 : 0; bunyikan(i, { ...o, alt });
  if (mode === 'bebas') return bebas(i, alt, o.tepi, w); if (irama) return nilai(i, w, alt); if (nanti) { const p = nanti; nanti = null; p.a({ i, alt }); }
}
function nilai(i, w, alt) {
  let n = null; for (const q of irama.N) if (!q.nilai && abs(q.t - w) < LUPUT) { if (q.id === i) { if (!n || n.id !== i || abs(q.t - w) < abs(n.t - w)) n = q; } else if (!n) n = q; }
  if (!n) return; const d = w - n.t; if (n.id !== i) { if (d < -.13) return; n.alt = n.id === 2 && i === 2 ? alt : n.alt; return terima(n, 'luput', 'Keliru'); }
  if (n.id === 2) n.alt = alt; const a = abs(d); if (a > JENDELA[1]) return terima(n, 'bagus', d < 0 ? 'Terlalu cepat' : 'Terlambat', .3); terima(n, a <= JENDELA[0] ? 'pas' : 'bagus', a <= JENDELA[0] ? 'Pas!' : 'Bagus');
}
function terima(n, k, t, nilaiAkurat) {
  n.nilai = k; const g = irama.ingat ? 2 : 1; if (k === 'luput') { m.luput++; m.runtun = 0; m.sem = max(0, m.sem - 7); W.goyah(); } else { const pas = k === 'pas'; pas ? m.pas++ : m.bagus++; m.akurat += pas ? 1 : nilaiAkurat ?? .65; m.runtun++; m.terbaik = max(m.terbaik, m.runtun); m.skor += (pas ? 100 : nilaiAkurat ? 20 : 60) * kali() * g; if (!nilaiAkurat) m.sem = min(100, m.sem + (pas ? 4.2 : 2.2)); }
  m.jumlah++; apung(n, t, k); tandai(n.k % irama.L, k === 'luput' ? 'luput' : 'kena', n.id); ajakWarga(); papan();
}
function ajakWarga() { const sb = W.semangat(m.sem / 100); G.ramai = halus(.4, 1, m.sem / 100); if (sb) B.sorak(false, .5 + m.sem / 200); }

/* ---------- Malam Begamal ---------- */
const ketuk = s => B.waktuBunyi() ? s - B.jedaKeluar() : s;
/** Mainkan P0 berulang pada ketukan tetap. Selesai saat semua nada dinilai. */
async function main(P0, langkah, ulang, ingat, aba = 4) {
  const N = [], t0 = jam + aba * langkah + .35, L = P0.length; let alt = giliran; for (let u = 0; u < ulang; u++) for (let k = 0; k < L; k++) { const id = P0[k]; N.push({ id, k: u * L + k, t: t0 + (u * L + k) * langkah, alt: id === 2 ? alt++ % 2 : 0, x0: [-1.0, -.5, 0, .5, 1.0][id] }); }
  irama = { N, L, ingat, t0, langkah, aba, ketukan: -aba, tampil: -1 }; for (let k = 0; k < aba; k++) pada(.35 + k * langkah, () => besar(String(aba - k), '', 'hitung')); await tunggu(aba * langkah + .35 + (N.length - 1) * langkah + LUPUT + .12); irama = null;
}
/** Ketukan pengiring: kaki dan tepuk warga menandai tiap langkah, makin ramai makin tebal. */
function iringi() {
  const q = irama; if (!q) return; const s = m.sem / 100, akhir = q.N.length; while (q.ketukan < akhir && q.t0 + q.ketukan * q.langkah - jam < .16) { const k = q.ketukan++, w = q.t0 + k * q.langkah - (jam + (performance.now() - saatBingkai) / 1000), genap = (k & 1) === 0, t = max(0, ketuk(w)); if (k < 0 || genap) { B.kaki(t, k < 0 ? .75 : .42 + s * .35, -.1); if (s > .45) B.kaki(t + .012, s * .4, .3); } if (k < 0 || !genap) { B.tepuk(t, k < 0 ? .7 : .45 + s * .4, .15); if (s > .35) B.tepuk(t + .014, s * .5, -.3); if (s > .7) B.tepuk(t + .022, s * .5, .4); } pada(max(0, w), () => { W.tepuk(k < 0 ? 1 : .35 + s * .6); if (genap) G.gelombang(0, -4.6, .06 + s * .10); }); }
  for (const n of q.N) { if (n.nilai) continue; if (n.t < jam - LUPUT) terima(n, 'luput', 'Luput'); }
  const n = q.N.find(n => !n.nilai); if (n && n.k !== q.tampil) { q.tampil = n.k; if (n.k % q.L === 0) { pita(P0kini, 0, q.ingat); } tandai(n.k % q.L, 'kini'); if (!q.ingat) T.bidik(P, n.id, n.alt); }
}
let P0kini = POLA[0];
/** Pukulan penutup: seluruh serambi melompat. */
async function penutup(terakhir) {
  fase('Penutup', 'Pukul Ketawak!'); $('#pita').innerHTML = ''; tuntun = { id: 0, alt: 0 }; T.bidik(P, 0, 0); teks('#ajak', ''); for (let k = 0; k < 1e4; k++) { const h = await pukulanBerikut(); if (h.i === 0) break; } tuntun = null; const s = halus(.1, .9, m.sem / 100); m.skor += Math.round(500 * (1 + s) / 50) * 50; papan(); 
  kam.puncak = 1; G.kilat = 1.6; G.gelombang(-1.44, .16, 1.2); kam.goyang = .45; G.ramai = 1; butir.percik(P.titik(0, 0, _b, _n), _n, 26, [3, 1.7, .6], 1.9); B.sorak(false, .8, .05); pada(.17, () => { laju = TENANG ? .8 : .5; }); pada(.17 + .52, () => { laju = 1; });
  W.ledak(() => { const F = W.kaki(); for (const p of F) butir.debu(p.x, p.z, mutu ? 9 : 4, 1.5); G.gelombang(0, -4.2, 2.6); G.kilat = 1.5; kam.goyang = 1; for (let i = 0; i < 9; i++) { B.kaki(i * .009, .95 - i * .05, (i % 3 - 1) * .5); } B.dentum(); B.sorak(true, 1.3, .03); B.sorak(true, .7, .9); for (let i = 0; i < 26; i++) B.tepuk(.35 + i * .085 + Math.random() * .05, .8 * (1 - i / 34), Math.random() * 1.4 - .7); for (const l of G.LENTERA) for (let i = 0; i < 5; i++) butir.tambah({ x: l.x, y: l.y - .1, z: l.z, vx: (Math.random() - .5) * 1.1, vy: .1 + Math.random() * .9, vz: (Math.random() - .5) * 1.1, g: -.7, h: .7, L: 1 + Math.random() * 1.5, s: .035, s1: .006, c: [2.6, 1.3, .4] }); besar(terakhir ? 'Begamal!' : ['Serambi bergetar!', 'Semua menghentak!'][nomorBabak % 2], terakhir ? '' : 'Semua orang ikut melompat', true); });
  fase('', ''); await tunggu(4.3); kam.puncak = 0; W.selesaiLedak(); ajakWarga(); await tunggu(.7);
}
let nomorBabak = 0;
async function malam(daftar) {
  ganti(); const id = sesi; Object.assign(m, { skor: 0, sem: 12, runtun: 0, terbaik: 0, pas: 0, bagus: 0, luput: 0, jumlah: 0, akurat: 0 }); tunggal = daftar.length === 1 ? daftar[0] : null; mode = 'main'; tampilkan(); giliran = 0; W.mulai(2); G.ramai = 0; G.atur(tunggal === null ? 0 : .35); butir.kosong(); papan(); kursor(); 
  try {
    for (const [k, b] of daftar.entries()) {
      nomorBabak = k; const P0 = P0kini = POLA[b], jd = tunggal === null ? `Babak ${k + 1} dari 3` : 'Latihan', ln = TEMPO[kencang][b]; G.atur(tunggal === null ? [0, .5, 1][k] : .35); B.suasana(tunggal === null ? [.15, .6, 1][k] : .4);
      fase(jd, `Pola ${b + 1} · ${NAMA_POLA[b]}`); pita(P0); besar(`Pola ${NAMA_POLA[b]}`, 'Dengarkan dulu'); await tunggu(1.5);
      { let a = 0, lewat = false; fase(jd, 'Dengarkan'); teks('#ajak', SENTUH ? 'Ketuk alat mana saja untuk langsung mencoba' : 'Pukul alat mana saja untuk langsung mencoba'); const p = pukulanBerikut().then(() => { lewat = true; }, () => { }); for (let i = 0; i < P0.length && !lewat; i++) { const n = P0[i], alt = n === 2 ? a++ % 2 : 0; tandai(i, 'kini'); T.bidik(P, n, alt); bunyikan(n, { alt, v: .8 }); const l = P0[i + 1]; await tunggu(.18); if (l !== undefined) T.bidik(P, l, l === 2 ? a % 2 : 0); await tunggu(ln * 1.05 - .18); } nanti = null; void p; }
      await tunggu(.45); fase(jd, 'Tirukan pelan'); teks('#ajak', 'Ikuti alat yang bercahaya, tidak perlu terburu-buru'); pita(P0); giliran = 0; for (let i = 0, salah = 0; i < P0.length;) { const n = P0[i]; tandai(i, 'kini'); tuntun = { id: n, alt: n === 2 ? giliran % 2 : 0 }; T.bidik(P, n, tuntun.alt); const h = await pukulanBerikut(); if (h.i === n) { tandai(i, 'kena', n); apung({ id: n, alt: h.alt }, 'Ya!', 'pas'); m.skor += 20; m.sem = min(100, m.sem + 1.2); ajakWarga(); papan(); i++; salah = 0; } else { salah++; apung({ id: h.i, alt: h.alt }, `Cari ${ALAT[n].nama}`, 'luput'); W.goyah(); } } tuntun = null;
      await tunggu(.7); teks('#ajak', 'Pukul saat cahaya menyentuh alat'); fase(jd, 'Ikuti irama'); pita(P0); await main(P0, ln, 2, false);
      await tunggu(.5); teks('#ajak', 'Tanpa petunjuk, nilai dua kali lipat'); fase(jd, 'Dari ingatan'); pita(P0, -1, true); await main(P0, ln, 1, true); teks('#ajak', '');
      await tunggu(.35); await penutup(k === daftar.length - 1 && tunggal === null);
    }
    selesai();
  } catch (e) { if (e !== BATAL) throw e; }
  void id;
}
const MEDALI = [['Perunggu', '#c98247', '#8a4f24', .5], ['Perak', '#dfe4ea', '#8d98a6', .72], ['Emas', '#ffce55', '#b9791b', .88]], gambarMedali = (a, b) => `<path d="M20 4h20l-5 20H25z" fill="#b3261b"/><path d="M27 4h6l-1.500 20h-3z" fill="#f0b93a"/><circle cx="30" cy="38" r="19" fill="${b}"/><circle cx="30" cy="37" r="17.500" fill="${a}"/><circle cx="30" cy="37" r="11.500" fill="none" stroke="${b}" stroke-width="2"/><circle cx="30" cy="37" r="5.500" fill="${b}"/><circle cx="29" cy="35.500" r="3.200" fill="${a}"/>`;
function selesai() {
  const ak = m.jumlah ? m.akurat / m.jumlah : 0, dapat = MEDALI.filter(q => ak >= q[3]).length, kc = tunggal === null ? 'r' + kencang : 'p' + tunggal + kencang, lama = simpan[kc] || 0, baru = m.skor > lama; simpan[kc] = max(lama, m.skor); if (tunggal === null) { simpan.md = max(simpan.md || 0, dapat); kirim('gamelan:done'); } catat(); mode = 'hasil'; tuntun = null; tampilkan(); if (dapat) B.sorak(true, .6);
  teks('#hJ', dapat === 3 ? 'Serambi tak mau berhenti menari!' : dapat === 2 ? 'Malam yang meriah!' : dapat === 1 ? 'Irama mulai menyatu' : 'Penari menunggu lagumu'); $('#hM').innerHTML = MEDALI.map((q, i) => `<svg class="md ${i < dapat ? 'ya' : ''}" style="animation-delay:${.25 + i * .28}s" viewBox="0 0 60 60" role="img" aria-label="Medali ${q[0]}${i < dapat ? ' didapat' : ' belum'}">${gambarMedali(q[1], q[2])}</svg>`).join('');
  $('#hD').innerHTML = [['Nilai', m.skor.toLocaleString('id-ID') + (baru && lama ? ' · rekor!' : '')], ['Ketepatan', Math.round(ak * 100) + '%'], ['Runtun terpanjang', m.terbaik], ['Penari ikut', W.n]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''); const f = ALAT[(simpan.f = ((simpan.f ?? -1) + 1) % 5)]; catat(); $('#hK').textContent = f.ket; keterangan();
}

/* ---------- main bebas ---------- */
const jejak = { L: [], putar: false }; let bebasT = 0;
function bebas(i, alt, tepi, w) { if (jejak.L.length && w - jejak.L[jejak.L.length - 1].t > 3.2 && !jejak.putar) jejak.L.length = 0; if (!jejak.putar) { jejak.L.push({ i, alt, tepi, t: w }); if (jejak.L.length > 48) jejak.L.shift(); } $('#bUlangi').disabled = false; bebasT = w; m.sem = min(100, m.sem + 2.4); if (W.semangat(m.sem / 100)) B.sorak(false, .5); G.ramai = halus(.4, 1, m.sem / 100); const a = ALAT[i]; $('#bebas').innerHTML = `<b>${a.penuh}</b>${a.ket}`; T.bidik(P, i, alt); }
async function putarUlang() { if (jejak.putar) { jejak.putar = false; $('#bUlangi').textContent = 'Ulangi iramaku'; return; } if (jejak.L.length < 2) { besar('Pukul dulu beberapa alat', 'Nanti iramamu bisa diulang'); return; } jejak.putar = true; $('#bUlangi').textContent = 'Berhenti mengulang'; const L = jejak.L.slice(), t0 = L[0].t, dur = L[L.length - 1].t - t0, jd = L.slice(1).map((q, i) => q.t - L[i].t).sort((a, b) => a - b), sela = jepit(jd[jd.length >> 1] || .5, .25, 1.2); try { while (jejak.putar) { let lalu = 0; for (const q of L) { const d = q.t - t0; if (d > lalu) await tunggu(d - lalu); lalu = d; if (!jejak.putar) return; bunyikan(q.i, { alt: q.alt, tepi: q.tepi, v: .85 }); } m.sem = min(100, m.sem + 4); W.semangat(m.sem / 100); await tunggu(sela); } } catch (e) { if (e !== BATAL) throw e; } }
function mulaiBebas() { ganti(); mode = 'bebas'; m.sem = 10; jejak.L.length = 0; jejak.putar = false; $('#bUlangi').textContent = 'Ulangi iramaku'; $('#bebas').innerHTML = SENTUH ? 'Ketuk alat mana saja. Tepi gong berbunyi lain dari tengahnya.' : 'Klik alat atau tekan <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd>. Tepi gong berbunyi lain dari tengahnya.'; W.mulai(3); G.atur(.62); G.ramai = 0; B.suasana(.7); tampilkan(); kursor(); }

/* ---------- layar dan tombol ---------- */
function tampilkan() { geserBaris(); document.body.classList.toggle('main', mode === 'main' || mode === 'bebas'); $('#awal').hidden = mode !== 'awal'; $('#hasil').hidden = mode !== 'hasil'; $('#kiri').hidden = $('#tengah').hidden = mode !== 'main'; $('#tbB').hidden = $('#bebas').hidden = mode !== 'bebas'; $('#bJeda').hidden = $('#bBunyi').hidden = mode !== 'main' && mode !== 'bebas'; $('#bTutup').hidden = tertanam; $('#ajak').hidden = mode !== 'main'; if (mode === 'main' || mode === 'bebas') { document.activeElement?.blur?.(); kanvas.focus({ preventScroll: true }); } }
function keterangan() { for (const i of [0, 1]) { $('#t' + i).setAttribute('aria-pressed', String(kencang === i)); $('#rk' + i).textContent = simpan['r' + i] ? 'Rekor ' + simpan['r' + i].toLocaleString('id-ID') : ['Tempo pelan', 'Tempo cepat'][i]; } }
function keAwal() { ganti(); mode = 'awal'; jejak.putar = false; m.sem = 30; W.mulai(5); W.semangat(.30, 5); G.atur(0); G.ramai = .2; B.suasana(.15); keterangan(); tampilkan(); T.bidik(P, 0, 0); T.bidik(P, 3, 0); peragaT = 1.2; peragaI = 0; }
let peragaT = 0, peragaI = 0; const PERAGA = [0, 4, 2, 4, 3, 4]; // layar awal: penari terus bergerak pelan tanpa bunyi
function aturJeda(on) { if (on && mode !== 'main' && mode !== 'bebas') return; jeda = on; $('#jeda').hidden = !on; B.jeda(on); if (!on) { saatBingkai = performance.now(); kanvas.focus({ preventScroll: true }); } else $('#bLanjut').focus({ preventScroll: true }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) aturJeda(true); });
const mulai = d => { B.bangun(); B.ketuk(); malam(d); }; let akhirDaftar = [0, 1, 2];
$('#bMulai').onclick = () => mulai(akhirDaftar = [0, 1, 2]); $('#bLagi').onclick = () => mulai(akhirDaftar); for (const b of document.querySelectorAll('.latih button')) b.onclick = () => mulai(akhirDaftar = [+b.dataset.p]); $('#bBebas').onclick = $('#bBebas2').onclick = () => { B.bangun(); B.ketuk(); mulaiBebas(); }; $('#bKeAwal').onclick = $('#bMenu').onclick = () => { aturJeda(false); B.ketuk(); keAwal(); }; $('#bPulang').onclick = $('#bTutup').onclick = pulang; $('#bUlangi').onclick = () => { putarUlang(); kanvas.focus({ preventScroll: true }); };
$('#bJeda').onclick = () => aturJeda(true); $('#bLanjut').onclick = () => aturJeda(false); $('#bUlang').onclick = () => { const b = mode === 'bebas'; aturJeda(false); b ? mulaiBebas() : mulai(akhirDaftar); }; for (const i of [0, 1]) $('#t' + i).onclick = () => { kencang = simpan.kencang = i; catat(); B.bangun(); B.ketuk(); keterangan(); };
$('#daftar').innerHTML = ALAT.map(a => `<li><b>${a.penuh}</b>${a.ket}</li>`).join(''); $('#bTentang').onclick = () => { $('#tentang').hidden = false; $('#bPaham').focus(); }; $('#bPaham').onclick = () => { $('#tentang').hidden = true; $('#bTentang').focus({ preventScroll: true }); };
const bunyiMati = on => { simpan.bisu = on; catat(); B.volume(museum.efek ?? .9, on); $('#bBunyi').classList.toggle('mati', on); $('#bBunyi').setAttribute('aria-label', on ? 'Nyalakan bunyi' : 'Matikan bunyi'); }; $('#bBunyi').onclick = () => { bunyiMati(!simpan.bisu); kanvas.focus({ preventScroll: true }); };
const TOMBOL = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, KeyG: 4 };
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (!$('#tentang').hidden) $('#bPaham').click(); else if (mode === 'main' || mode === 'bebas') aturJeda(!jeda); return; } const i = TOMBOL[e.code]; if (i !== undefined && !jeda && (mode === 'main' || mode === 'bebas')) { e.preventDefault(); tekan(i, e); } });
/** Alat terdekat dari titik layar, diukur terhadap besar alat itu di layar. */
function cari(x, y) { let o = null; for (let i = 0; i < 5; i++) for (const alt of i === 2 ? [0, 1] : [0]) { P.titik(i, alt, _b, _n); const R = P.jari(i, alt); _c.copy(_b).project(cam); const px = (_c.x * .5 + .5) * innerWidth, py = (-_c.y * .5 + .5) * innerHeight; _a.set(1, 0, 0).applyQuaternion(cam.quaternion); _a.addScaledVector(_n, -_a.dot(_n)).normalize().multiplyScalar(R).add(_b).project(cam); const rx = Math.hypot((_a.x - _c.x) * .5 * innerWidth, (_a.y - _c.y) * .5 * innerHeight); _a.set(0, 1, 0).applyQuaternion(cam.quaternion); _a.addScaledVector(_n, -_a.dot(_n)).normalize().multiplyScalar(R).add(_b).project(cam); const ry = max(rx * .45, Math.hypot((_a.x - _c.x) * .5 * innerWidth, (_a.y - _c.y) * .5 * innerHeight)), d = Math.hypot((x - px) / rx, (y - py) / ry); if (!o || d < o.d) o = { i, alt, d }; } return o; }
let tunjuk = -1; const kursor = () => { kanvas.style.cursor = tunjuk >= 0 && (mode === 'main' || mode === 'bebas') ? 'pointer' : 'default'; };
kanvas.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); const q = cari(e.clientX, e.clientY), luas = e.pointerType === 'mouse' ? 1.35 : 1.75; if (q && q.d < luas) tekan(q.i, e, { alt: q.i === 2 ? q.alt === 1 : undefined, tepi: q.d > .62 && q.d <= 1.1 && q.i !== 2 && mode === 'bebas' }); });
kanvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const q = cari(e.clientX, e.clientY), i = q && q.d < 1.35 ? q.i : -1; if (i !== tunjuk) { tunjuk = i; kursor(); if (i >= 0 && mode === 'bebas') T.bidik(P, i, q.alt); } }); kanvas.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- putaran utama ---------- */
let akhir = 0, lewati = 2; const cat = [];
function maju(d) {
  jam += d; for (let i = 0; i < antre.length; i++) if (antre[i].t <= jam) { const q = antre.splice(i--, 1)[0]; q.fn(); } iringi(); const dt = min(d, .05) * laju;
  if (mode === 'awal' || mode === 'hasil') { peragaT -= d; if (peragaT < 0) { peragaT = .62; const i = PERAGA[peragaI++ % 6]; W.pukul(i, .8); if (i === 4) W.tepuk(.6); if (i === 0 && mode === 'awal') { P.pukul(0, 0, .55); T.pukul(P, 0, 0); G.gelombang(-1.44, .16, .3); } } }
  if (mode === 'bebas') { m.sem = max(8, m.sem - d * (jam - bebasT > 3 ? 5 : 1.4)); const n = Math.round(m.sem); if (n % 5 === 0) W.riang = m.sem / 100; }
  if (Math.random() < d * 7) butir.tambah({ x: Math.random() * 6 - 3, y: .3 + Math.random() * 2, z: .4 - Math.random() * 7, vx: -.05 - Math.random() * .08, vy: (Math.random() - .4) * .08, vz: Math.random() * .05, L: 4 + Math.random() * 3, s: .020, s1: .020, kd: 1, c: [1.1, .72, .34] });
  P.maju(dt, jam); W.maju(dt, jam, cam); G.maju(dt, jam); majuKamera(min(d, .05)); T.maju(min(d, .05), jam, P); gambarNada(); letakTeks(d); DU.uSurya.value.copy(G.arah); DU.uMalam.value = G.n * .72; DU.uFokus.value.copy(cam.position);
}
let nomorBingkai = 0; const gambar = () => { r.shadowMap.needsUpdate = mutu === 2 || nomorBingkai++ % 2 === 0; r.render(scene, cam); };
function putaran(ms) { const s = performance.now(), d = jepit((s - akhir) / 1000, 0, .25); akhir = s; if (jeda || mode === 'muat') { saatBingkai = s; return; } maju(d); saatBingkai = s; gambar(); if (!document.hidden && d > .003) { cat.push(d); if (cat.length >= 60) { const q = cat.sort((a, b) => a - b)[30]; cat.length = 0; if (lewati > 0) lewati--; else if (q > .023 && mutu > 0) { pasangMutu(mutu - 1); lewati = 1; } } } }

(async () => {
  await muat(6); G = new Panggung(scene, r); butir = G.butir; await muat(30); P = new Perangkat(scene); T = new Tangan(scene); buatNada(); await muat(44); W = new Warga(scene); await muat(64); await Promise.all([B.siapkan(p => { $('#mb').style.width = 64 + p * 22 + '%'; }), Promise.race([document.fonts.load('40px "Lilita One"').catch(() => { }), new Promise(k => setTimeout(k, 1500))])]);
  const g = r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), nm = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; pasangMutu(SENTUH || /Intel|Mali|Adreno|PowerVR|SwiftShader|Basic Render/i.test(nm) && !/Arc/i.test(nm) ? 1 : 2); bunyiMati(!!simpan.bisu); keAwal(); majuKamera(0, true); for (let i = 0; i < 3; i++) maju(.016); await muat(92); if (r.compileAsync) await r.compileAsync(scene, cam).catch(() => { }); gambar(); await muat(100); $('#muat').hidden = true; akhir = saatBingkai = performance.now(); r.setAnimationLoop(putaran);
})();
if (new URLSearchParams(location.search).has('uji')) window.__t = { m, kam, P: () => P, W: () => W, G: () => G, T: () => T, r, cam, scene, B, tekan, cari, maju, gambar, ganti, malam, penutup, mulaiBebas, keAwal, selesai, pasangMutu, terima, POLA, ALAT, titikLayar(i, alt = 0) { P.titik(i, alt, _b); _b.project(cam); return [(_b.x * .5 + .5) * innerWidth, (-_b.y * .5 + .5) * innerHeight]; }, get irama() { return irama; }, get tuntun() { return tuntun; }, get jam() { return jam; }, get mode() { return mode; }, get jeda() { return jeda; }, get mutu() { return mutu; }, henti() { r.setAnimationLoop(null); }, jalan() { akhir = saatBingkai = performance.now(); r.setAnimationLoop(putaran); } };
