// Suara: musik latar, narasi, dan efek yang disintesis langsung di peramban.
export const setelan = { musik: .5, narasi: 1, efek: .8 };
let ac, induk, derauBuf, sungaiG, anginG; const bgm = new Audio(); bgm.loop = true; bgm.preload = 'none'; let lagu = '', redup = 1, narasi = null;

export function mulaiSuara() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); induk = ac.createGain(); induk.gain.value = setelan.efek; induk.connect(ac.destination);
    derauBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = derauBuf.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .04 * w) / 1.04; d[i] = w * .4 + l * 4; }
    const alam = (f, q) => { const s = ac.createBufferSource(); s.buffer = derauBuf; s.loop = true; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(induk); s.start(); return g; };
    sungaiG = alam(720, .6); anginG = alam(260, .5);
  } catch { ac = null; }
}
export function putarLagu(nama) { if (lagu === nama) return; lagu = nama; bgm.src = `musik/${nama}.mp3`; bgm.volume = setelan.musik * .5 * redup; if (setelan.musik > 0) bgm.play().catch(() => {}); }
export function aturVolume() { if (induk) induk.gain.value = setelan.efek; bgm.volume = Math.min(1, setelan.musik * .5 * redup); if (setelan.musik > 0 && bgm.paused && lagu) bgm.play().catch(() => {}); if (!setelan.musik) bgm.pause(); if (narasi) narasi.volume = setelan.narasi; }
let bisuSementara = false, redamT = 0; export const redam = s => { redamT = s; }; // kecilkan musik sejenak supaya bunyi penting terdengar
export function jeda(on) { bisuSementara = on; if (on) { bgm.pause(); hentikanNarasi(); ac?.suspend(); } else { ac?.resume(); aturVolume(); } }
export function alam(sungai, angin, dt) { if (!ac || bisuSementara) return; sungaiG.gain.value += (sungai * .16 - sungaiG.gain.value) * dt * 2; anginG.gain.value += (angin * .1 - anginG.gain.value) * dt * 2; redamT -= dt; const t = narasi && !narasi.paused ? .22 : redamT > 0 ? .3 : 1; if (Math.abs(redup - t) > .01) { redup += (t - redup) * Math.min(1, dt * 3); bgm.volume = Math.min(1, setelan.musik * .5 * redup); } if (Math.random() < dt * .22) kicau(); }

export function narasikan(kunci, selesai) {
  hentikanNarasi(); if (!setelan.narasi) return null; const a = new Audio(`suara/${kunci}.mp3`); a.volume = setelan.narasi; narasi = a; a.onended = () => { if (narasi === a) { narasi = null; selesai?.(); } }; a.play().catch(() => { if (narasi === a) narasi = null; }); return a;
}
export function hentikanNarasi() { if (narasi) { narasi.onended = null; narasi.pause(); narasi = null; } }

function nada(f, t, L, v = .2, tipe = 'triangle', ke = 0, f2) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), w = ac.currentTime + t; o.type = tipe; o.frequency.setValueAtTime(f, w); if (f2) o.frequency.exponentialRampToValueAtTime(f2, w + L); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + .008 + ke); g.gain.exponentialRampToValueAtTime(.0004, w + L); o.connect(g).connect(induk); o.start(w); o.stop(w + L + .05); }
function desau(t, L, v, f, f2, q = 1, tipe = 'bandpass') { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), w = ac.currentTime + t; s.buffer = derauBuf; s.loop = true; b.type = tipe; b.Q.value = q; b.frequency.setValueAtTime(f, w); b.frequency.exponentialRampToValueAtTime(f2, w + L); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + L * .15); g.gain.exponentialRampToValueAtTime(.0004, w + L); s.connect(b).connect(g).connect(induk); s.start(w, Math.random()); s.stop(w + L + .05); }
function gong(f = 98, v = .4, t = 0) { [1, 1.52, 2.01, 2.74, 3.76].forEach((k, i) => nada(f * k, t, 4.2 / (1 + i * .5), v / (1 + i * 1.3), 'sine', .004)); desau(t, .16, v * .4, 500, 160); }
const kicau = () => { const f = 2100 + Math.random() * 1500, n = 2 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) nada(f * (1 + Math.random() * .2), i * .13, .09, .018, 'sine', 0, f * 1.35); };
const SKALA = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5]; let beruntun = 0, akhir = 0;
export const bunyi = {
  kerang() { const n = performance.now(); beruntun = n - akhir < 1500 ? Math.min(beruntun + 1, 7) : 0; akhir = n; const f = SKALA[beruntun]; nada(f, 0, .32, .15); nada(f * 2, .045, .38, .09, 'sine'); desau(0, .045, .16, 2600, 900, 2); nada(1500, 0, .05, .06, 'square', 0, 620); desau(.12, .6, .035, 1200, 5200, 1.4); },
  kerangMasuk() { const f = SKALA[beruntun] * 2; nada(f, 0, .22, .06, 'sine'); nada(f * 1.5, .06, .4, .06, 'sine'); },
  lompat() { nada(250, 0, .17, .10, 'sine', 0, 520); desau(0, .14, .05, 500, 1300); }, lompat2() { nada(420, 0, .2, .1, 'sine', 0, 920); desau(0, .2, .1, 900, 2600); },
  mendarat(k = 1) { desau(0, .13, .12 * k, 340, 110, .8); nada(105, 0, .12, .13 * k, 'sine', 0, 58); }, langkah(jenis) { jenis === 'kayu' ? (nada(170 + Math.random() * 40, 0, .06, .05, 'sine', 0, 90), desau(0, .05, .03, 900, 400)) : jenis === 'air' ? desau(0, .16, .06, 900, 2100, .7) : desau(0, .06, .035, 1500 + Math.random() * 600, 700, .8); },
  cebur() { desau(0, .5, .3, 1300, 260, .6); desau(.07, .7, .12, 2600, 700, .8); }, payung() { desau(0, .32, .14, 300, 1500, .7); nada(330, 0, .16, .05, 'sine', 0, 500); },
  tekan() { nada(660, 0, .07, .06, 'sine'); }, buka() { nada(392, 0, .16, .08); nada(587, .06, .22, .08); }, tutup() { nada(523, 0, .12, .06); nada(349, .06, .18, .06); },
  kisah() { [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => { nada(f, i * .085, .75, .15); nada(f * 2, i * .085, .5, .05, 'sine'); }); gong(130, .16, .1); desau(.1, 1.1, .09, 500, 4200, .7); },
  pulih() { gong(98, .4); [261.6, 329.6, 392, 523.3, 659.3, 784].forEach((f, i) => nada(f, .15 + i * .11, 1.9, .12, 'triangle', .02)); desau(.05, 2.4, .2, 260, 3400, .5); },
  benar(n = 0) { const k = [1, 1.122, 1.26][n] || 1; nada(659 * k, 0, .16, .14); nada(988 * k, .1, .4, .14); nada(1318 * k, .2, .5, .07, 'sine'); }, cap() { nada(120, 0, .22, .4, 'sine', 0, 46); desau(0, .1, .4, 700, 160, .7); desau(.02, .3, .08, 300, 120, .6); }, jelang() { desau(0, 1.15, .16, 180, 2600, .8); nada(98, 0, 1.2, .1, 'sine', .8, 196); }, salah() { nada(233, 0, .22, .12, 'triangle', 0, 180); }, gong(v = .5) { gong(86, v); },
  kabut() { desau(0, 3.2, .3, 900, 130, .5); nada(196, .2, 2.6, .09, 'sine', .3, 98); nada(147, .4, 3, .08, 'sine', .3, 73); }, zona() { nada(392, 0, .6, .1); nada(523, .12, .7, .1); nada(784, .24, .9, .09); }, uci() { nada(430, 0, .13, .08, 'triangle', .02, 645); nada(495, .17, .2, .09, 'triangle', .03, 890); }, uciGirang() { for (let i = 0; i < 4; i++) nada(470 + i * 45, i * .13, .12, .08, 'triangle', .02, 760 + i * 60); }, enggang() { nada(620, 0, .11, .07, 'sawtooth', 0, 430); nada(560, .15, .13, .07, 'sawtooth', 0, 380); },
  terbang() { desau(0, .9, .16, 420, 1900, .6); desau(.55, .9, .1, 1900, 380, .6); }, rem() { desau(0, .22, .1, 1500, 420, .9); },
  kembangApi() { desau(0, .5, .05, 700, 3200, 3); desau(.5, .8, .22, 1700, 180, .5); },
};
