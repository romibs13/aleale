// Bunyi Begamal: gong dan gendang dari jumlahan ragam getar, hentakan kaki, tepuk, dan malam. Semua disintesis; tidak ada rekaman.
const TAU = Math.PI * 2;
function acak(n) { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- resep ragam getar ----------
   ragam: [nisbah, kuat, luruh 60 dB (detik), pecah (Hz)]. "pecah" membuat dua ragam berdekatan sehingga bunyinya melayang (ombak). */
const R_GONG = [[1, 1, 7.4, 2.4], [2.012, .66, 5.0, 1.9], [2.74, .17, 2.9, 0], [3.03, .22, 2.6, 3.1], [3.47, .10, 1.9, 0], [4.07, .16, 1.9, 0], [4.71, .08, 1.4, 0], [5.38, .10, 1.2, 0], [6.24, .07, .9, 0], [7.41, .06, .7, 0], [9.13, .045, .45, 0], [11.7, .035, .30, 0]];
const R_KUALI = [[1, 1, 1, 1.7], [2.04, .30, .62, 0], [2.71, .26, .50, 2.2], [3.58, .15, .34, 0], [4.86, .12, .24, 0], [6.42, .08, .16, 0], [8.35, .05, .10, 0]];
const R_SELAPUT = [[1, 1, .46], [1.593, .62, .27], [2.135, .40, .19], [2.295, .28, .17], [2.653, .20, .13], [2.917, .17, .12], [3.5, .11, .09]];
export const NADA = [96, 196, 329.6, 493.9, 100], NADA_KEMBAR = 392; // nada dasar tiap alat; Nong-neng punya dua

/** Jumlahan ragam yang luruh. tepi: pukulan di bibir, nada dasar melemah dan parsial atas menguat. */
function logam(sr, f, ragam, lama, kaliT, tepi, benih, tabuh) {
  const N = sr * lama | 0, o = new Float32Array(N), r = acak(benih);
  ragam.forEach(([q, a, T, pecah], i) => {
    if (f * q > sr * .45) return; const T6 = T * kaliT * (tepi ? .55 : 1), k = tepi ? (i === 0 ? .30 : i === 1 ? .75 : 1.7) : 1, naik = Math.max(.0008, Math.min(.010, 1.1 / (f * q)));
    for (const [df, b] of pecah ? [[-pecah / 2, 1], [pecah / 2, .62]] : [[0, 1]]) {
      const w = TAU * (f * q + df) / sr, d = Math.pow(.001, 1 / (T6 * sr)), c = 2 * Math.cos(w) * d, d2 = d * d, p = r() * .5; let y1 = Math.sin(p) * a * k * b, y2 = Math.sin(p - w) / d * a * k * b; const nA = naik * sr;
      for (let n = 0; n < N; n++) { const y = n ? c * y1 - d2 * y2 : y1; if (n) { y2 = y1; y1 = y; } o[n] += n < nA ? y * n / nA : y; }
    }
  });
  // benturan kepala tabuh berbalut kain
  let l = 0, l2 = 0; const kl = Math.min(1, TAU * tabuh / sr), M = sr * .05 | 0; for (let n = 0; n < M; n++) { l += ((r() * 2 - 1) - l) * kl; l2 += (l - l2) * kl; o[n] += l2 * (tepi ? 1.5 : 1.1) * Math.exp(-n / (sr * .008)) * Math.min(1, n / (sr * .0006)); }
  return tutup(o, sr);
}
function gendang(sr, f, tepi, benih) {
  const N = sr * .7 | 0, o = new Float32Array(N), r = acak(benih);
  R_SELAPUT.forEach(([q, a, T], i) => { const T6 = T * (tepi ? .42 : 1), k = tepi ? (i === 0 ? .22 : 1.35) : 1; let ph = 0; for (let n = 0; n < N; n++) { const t = n / sr, g = 1 + (tepi ? .10 : .34) * Math.exp(-t / .020); ph += TAU * f * q * g * (tepi ? 1.75 : 1) / sr; o[n] += Math.sin(ph) * a * k * Math.pow(.001, t / T6) * Math.min(1, t / .0012); } });
  { let ph = 0; for (let n = 0; n < N; n++) { const t = n / sr; ph += TAU * 214 / sr; o[n] += Math.sin(ph) * .44 * Math.pow(.001, t / .15); } } // rongga kayu
  let a1 = 0, a2 = 0; const kh = TAU * (tepi ? 5200 : 2600) / sr, kr = TAU * 700 / sr; for (let n = 0; n < sr * .06; n++) { const x = r() * 2 - 1; a1 += (x - a1) * Math.min(1, kh); a2 += (a1 - a2) * kr; o[n] += (a1 - a2) * (tepi ? 1.25 : .62) * Math.exp(-n / (sr * (tepi ? .010 : .006))); }
  return tutup(o, sr);
}
/** Puncak dijadikan 1 dan ekor dipudarkan supaya tidak ada bunyi klik di akhir. */
function tutup(o, sr) { let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); const E = Math.min(o.length, sr * .12 | 0); for (let i = 0; i < o.length; i++) o[i] = o[i] / m * (i > o.length - E ? (o.length - i) / E : 1); return o; }
function bHentak(sr, benih) { const N = sr * .32 | 0, o = new Float32Array(N), r = acak(benih); for (const [f, a, T] of [[74, 1, .16], [131, .6, .12], [203, .34, .09], [317, .18, .06]]) { const w = TAU * f * (.94 + r() * .12) / sr; for (let n = 0; n < N; n++) o[n] += Math.sin(w * n) * a * Math.pow(.001, n / sr / (T * 1.6)); } let l = 0; for (let n = 0; n < sr * .03; n++) { l += ((r() * 2 - 1) - l) * .12; o[n] += l * 1.4 * Math.exp(-n / (sr * .006)); } return tutup(o, sr); }
function bTepuk(sr, benih) { const N = sr * .16 | 0, o = new Float32Array(N), r = acak(benih), A = [0, .006 + r() * .006, .013 + r() * .009, .022 + r() * .010]; let a = 0, b = 0; for (let n = 0; n < N; n++) { const t = n / sr; let e = 0; for (const s of A) if (t >= s) e += Math.exp(-(t - s) / .0065); const x = (r() * 2 - 1) * e; a += (x - a) * .34; b += (a - b) * .075; o[n] = a - b; } return tutup(o, sr); }
/** Sorak pendek banyak orang: dengung tenggorokan lewat tiga ruang mulut, sengaja lirih. */
function bSorak(sr, benih, lama = .9, f0 = 190) { const N = sr * lama | 0, o = new Float32Array(N), r = acak(benih), F = [[480, 9, 1], [860, 11, .55], [2500, 14, .12]], S = F.map(() => [0, 0]); const V = Array.from({ length: 9 }, () => ({ f: f0 * (.72 + r() * .95), p: r(), s: r() * .07, g: .5 + r() * .5 })); for (let n = 0; n < N; n++) { const t = n / sr; let x = 0; for (const v of V) { const u = t - v.s; if (u < 0) continue; const k = u / (lama - .1), h = v.f * (1 + .34 * Math.sin(Math.min(1, k * 1.15) * 2.7)); v.p += h / sr; v.p -= v.p | 0; x += (v.p * 2 - 1) * v.g * Math.min(1, u / .05) * Math.max(0, 1 - k) ** .8; } x = x * .10 + (r() * 2 - 1) * .05 * Math.max(0, 1 - t / lama); let y = 0; F.forEach(([f, q, a], i) => { const w = TAU * f / sr, al = Math.sin(w) / (2 * f / 95), z = S[i]; const v0 = (al * x + z[0]); const c = 2 * Math.cos(w), a0 = 1 + al; const out = v0 / a0; z[0] = z[1] + c * out; z[1] = -al * x - (1 - al) * out; y += out * a; }); o[n] = y; } return tutup(o, sr); }
function bMalam(sr) { // jangkrik dan katak jauh, berulang tanpa sambungan
  const L = 8, N = sr * L | 0, o = new Float32Array(N), r = acak(5), tambah = (t0, T, f, a, bentuk) => { const n0 = t0 * sr | 0, M = T * sr | 0, w = TAU * f / sr; for (let i = 0; i < M; i++) o[(n0 + i) % N] += Math.sin(w * i) * a * bentuk(i / M); };
  for (const [f, jeda, a] of [[4180, .62, .5], [3870, .81, .34], [4620, 1.13, .22]]) for (let t = r() * .3; t < L; t += L / Math.round(L / jeda)) for (let k = 0; k < 4; k++) tambah(t + k * .046, .034, f * (1 + .002 * k), a, u => Math.sin(u * Math.PI) ** 2);
  for (let i = 0; i < 9; i++) { const t = i * L / 9 + r() * .4, f = 240 + r() * 130; for (let k = 0; k < 2 + (r() * 2 | 0); k++) tambah(t + k * .19, .11, f, .55, u => Math.sin(u * Math.PI) * (.6 + .4 * Math.sin(u * 40))); }
  return tutup(o, sr);
}
/** Semua bunyi sebagai larik angka; dipakai gim dan alat ukur. */
export function resep(sr) {
  const k = f => (f < 250 ? 2.9 : f < 360 ? 2.1 : f < 450 ? 1.9 : 1.65), L = {}, kuali = (n, f, b) => { L[n] = () => logam(sr, f, R_KUALI, k(f) * 1.05, k(f), 0, b, 900 + f * 1.4); L[n + 'T'] = () => logam(sr, f, R_KUALI, k(f) * .6, k(f), 1, b + 1, 2400 + f * 2); };
  L.a0 = () => logam(sr, NADA[0], R_GONG, 7, 1, 0, 11, 420); L.a0T = () => logam(sr, NADA[0], R_GONG, 3.6, .9, 1, 12, 1500); kuali('a1', NADA[1], 21); kuali('a2', NADA[2], 31); kuali('a2b', NADA_KEMBAR, 41); kuali('a3', NADA[3], 51); L.a4 = () => gendang(sr, NADA[4], 0, 61); L.a4T = () => gendang(sr, NADA[4], 1, 62);
  L.kaki0 = () => bHentak(sr, 71); L.kaki1 = () => bHentak(sr, 72); L.kaki2 = () => bHentak(sr, 73); L.tepuk0 = () => bTepuk(sr, 81); L.tepuk1 = () => bTepuk(sr, 82); L.tepuk2 = () => bTepuk(sr, 83); L.sorak0 = () => bSorak(sr, 91); L.sorak1 = () => bSorak(sr, 92, 1.7, 215); L.malam = () => bMalam(sr); return L;
}
// Kuat tiap alat dalam campuran, dengan ruang untuk empat pukulan bersamaan.
export const KUAT = { a0: .72, a0T: .46, a1: .50, a1T: .36, a2: .46, a2T: .33, a2b: .44, a2bT: .32, a3: .40, a3T: .30, a4: .72, a4T: .44 };

/** Rangkaian campuran di atas konteks mana pun (langsung atau luring). */
export function campuran(ac, buf) {
  const induk = ac.createGain(), alat = ac.createGain(), warga = ac.createGain(), alam = ac.createGain(), gema = ac.createConvolver(), kG = ac.createGain(), penjaga = ac.createWaveShaper(), pra = ac.createGain();
  // penjaga puncak: lurus sampai 0,72 lalu melengkung, tidak pernah melewati 0,96; tanpa jeda dan tanpa pompa
  const C = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 4, a = Math.abs(x); C[i] = Math.sign(x) * (a < .72 ? a : .72 + .24 * Math.tanh((a - .72) / .24)); } penjaga.curve = C; pra.gain.value = .25;
  const sr = ac.sampleRate, n = sr * .95 | 0, ir = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), r = acak(100 + c); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += ((r() * 2 - 1) - l) * (.42 * Math.exp(-t * 2.2) + .05); d[i] = t < .006 ? 0 : l * Math.exp(-t * 6.6); } } gema.buffer = ir; kG.gain.value = .16;
  for (const g of [alat, warga, alam]) g.connect(induk); alat.connect(gema); warga.connect(gema); gema.connect(kG).connect(induk); induk.connect(pra).connect(penjaga).connect(ac.destination);
  const suara = new Map();
  const main = (n, w, v, ke = alat, pan = 0, laju = 1) => { const b = buf[n]; if (!b) return null; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = b; s.playbackRate.value = laju; g.gain.value = v; p.pan.value = pan; s.connect(g).connect(p).connect(ke); s.start(w); return { s, g }; };
  const PAN = { 0: -.45, 1: -.24, 2: -.05, 3: .24, 4: .42 };
  /** o: {alt, tepi, v}. Pukulan ulang pada alat yang sama meredam getar sebelumnya sebagian, seperti gong sungguhan. */
  const pukul = (id, w, o = {}) => { const d = 'a' + id + (id === 2 && o.alt ? 'b' : ''), n = d + (o.tepi ? 'T' : ''), L = suara.get(d); if (L) { L.g.gain.cancelScheduledValues(w); L.g.gain.setTargetAtTime(L.v * .30, w, .035); } const v = KUAT[n] * (o.v ?? 1), h = main(n, w, v, alat, id === 2 ? (o.alt ? .10 : -.08) : PAN[id], 1 + (Math.random() - .5) * .003); if (h) { h.v = v; suara.set(d, h); } return h; };
  return { induk, alat, warga, alam, main, pukul };
}

/* ---------- mesin langsung ---------- */
let ac = null, M = null, buf = {}, vol = 1, bisu = false, siapJanji = null;
export const adaBunyi = () => !!ac && ac.state === 'running';
export const waktuBunyi = () => ac ? ac.currentTime : 0, jedaKeluar = () => ac ? (ac.outputLatency || ac.baseLatency || 0) : 0, konteks = () => ac;
/** Siapkan semua bunyi sebelum pemain menekan apa pun, supaya pukulan pertama langsung berbunyi. */
export function siapkan(maju = () => { }) {
  return siapJanji ||= (async () => { try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch { return false; } const L = resep(ac.sampleRate), K = Object.keys(L); for (const [i, k] of K.entries()) { const d = L[k](), b = ac.createBuffer(1, d.length, ac.sampleRate); b.copyToChannel(d, 0); buf[k] = b; maju((i + 1) / K.length); if (i % 3 === 2) await new Promise(r => setTimeout(r)); } M = campuran(ac, buf); volume(vol); return true; })();
}
export function bangun() { if (ac && ac.state !== 'running' && !dijeda) ac.resume().catch(() => { }); }
let dijeda = false; export function jeda(on) { dijeda = on; if (ac) on ? ac.suspend() : ac.resume().catch(() => { }); }
export function volume(v, mati = bisu) { vol = v; bisu = mati; if (M) M.induk.gain.setTargetAtTime(mati ? 0 : v * v, ac.currentTime, .015); }
export const pukul = (id, o = {}, tunda = 0) => { if (!M) return; bangun(); M.pukul(id, ac.currentTime + Math.max(0, tunda), o); };
const w3 = n => n + (Math.random() * 3 | 0), W = t => ac.currentTime + Math.max(0, t);
export const kaki = (t, v, pan = 0) => M && M.main(w3('kaki'), W(t), v * .5, M.warga, pan, .92 + Math.random() * .16);
export const tepuk = (t, v, pan = 0) => M && M.main('tepuk' + (Math.random() * 3 | 0), W(t), v * .26, M.warga, pan, .9 + Math.random() * .2);
/** Dentum lantai saat semua orang mendarat bersama: hentakan dan gendang yang diperlambat. */
export const dentum = (t = 0) => { if (!M) return; M.main('kaki0', W(t), .95, M.warga, -.2, .52); M.main('kaki1', W(t + .006), .85, M.warga, .25, .62); M.main('a4', W(t), .55, M.warga, 0, .46); };
export const sorak = (besar, v = 1, t = 0) => M && M.main(besar ? 'sorak1' : 'sorak0', W(t), v * (besar ? .26 : .16), M.warga, 0, .96 + Math.random() * .08);
let sm = null; export function suasana(k) { if (!M) return; if (!sm) { const s = ac.createBufferSource(); s.buffer = buf.malam; s.loop = true; sm = ac.createGain(); sm.gain.value = 0; s.connect(sm).connect(M.alam); s.start(); } sm.gain.setTargetAtTime(k * .045, ac.currentTime, .8); }
export const ketuk = () => M && M.main('a4T', ac.currentTime, .10, M.warga, 0, 1.7); // ketukan antarmuka
