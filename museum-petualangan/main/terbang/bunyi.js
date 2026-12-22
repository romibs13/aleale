// Bunyi Terbang Palung: angin, sungai, petikan mirip sape, denting gamelan. Semua disintesis di peramban.
let ac, induk, musikG, derau, angin, sungai, tirai, jadwal = 0, ketuk = 0, vol = { musik: .5, efek: .8 };
export function atur(v) { vol = { ...vol, ...v }; if (induk) { induk.gain.value = vol.efek; musikG.gain.value = vol.musik * .5; } }
export function mulai() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); induk = ac.createGain(); musikG = ac.createGain(); const k = ac.createDynamicsCompressor(); induk.connect(k); musikG.connect(k); k.connect(ac.destination); atur({});
    derau = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = derau.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .04 * w) / 1.04; d[i] = w * .45 + l * 3.4; }
    const lap = (f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(induk); s.start(0, Math.random()); return { b, g }; }; angin = lap(320, .7); sungai = lap(680, .5); tirai = lap(1500, .4);
  } catch { ac = null; }
}
export const jeda = on => { if (ac) on ? ac.suspend() : ac.resume(); };
const petik = new Map(); function senar(f) { if (petik.has(f)) return petik.get(f); const n = Math.round(ac.sampleRate / f), L = ac.sampleRate * 1.9 | 0, b = ac.createBuffer(1, L, ac.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * .45 + (Math.random() * 2 - 1) * .55; d[i] = p; } for (let i = n; i < L; i++) d[i] = (d[i - n] * .5 + d[i - n + 1 < i ? i - n + 1 : i - n] * .5) * .9962; for (let i = 0; i < 90; i++) d[i] *= i / 90; petik.set(f, b); return b; }
function main(f, w, v, ke = musikG) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = senar(f); g.gain.value = v; s.connect(g).connect(ke); s.start(w); }
export function nada(f, t, L, v, tipe = 'sine', f2, naik = .004) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), w = ac.currentTime + t; o.type = tipe; o.frequency.setValueAtTime(f, w); if (f2) o.frequency.exponentialRampToValueAtTime(f2, w + L); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + naik); g.gain.exponentialRampToValueAtTime(.0004, w + L); o.connect(g).connect(induk); o.start(w); o.stop(w + L + .02); }
export function desau(t, L, v, f, f2, q = 1) { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), w = ac.currentTime + t; s.buffer = derau; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, w); b.frequency.exponentialRampToValueAtTime(f2, w + L); g.gain.setValueAtTime(.0001, w); g.gain.linearRampToValueAtTime(v, w + L * .18); g.gain.exponentialRampToValueAtTime(.0004, w + L); s.connect(b).connect(g).connect(induk); s.start(w, Math.random()); s.stop(w + L + .02); }
const N = [146.8, 164.8, 196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3], POLA = [0, 5, 7, 5, 8, 7, 5, 3, 1, 5, 6, 5, 8, 6, 5, 3, 2, 5, 7, 9, 10, 9, 7, 5, 0, 3, 5, 7, 6, 5, 3, 1];
/** Dipanggil tiap gambar. o: {laju 0..1, sungai 0..1, tirai 0..1, musik 0..1} */
export function maju(o) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime, h = (p, v) => p.setTargetAtTime(v, t, .12); h(angin.g.gain, .015 + o.laju * .30); h(angin.b.frequency, 230 + o.laju * 720); h(sungai.g.gain, o.sungai * .12); h(tirai.g.gain, o.tirai * .30);
  if (jadwal < t) jadwal = t + .08; const L = 60 / lagu.tempo / 2, POLA = lagu.pola; while (jadwal < t + .22) { const i = ketuk % 32, r = Math.floor(ketuk / 32) % 4; if (o.musik > 0) { if (i % 2 === 0 || r > 0 && Math.random() < .72) main(N[POLA[i]], jadwal, .34 * o.musik * (i % 4 ? .7 : 1)); if (i % 8 === 0) main(N[[0, 1, 2, 0][i / 8]] / 2, jadwal, .55 * o.musik); if (r > 1 && i % 8 === 6) main(N[POLA[i]] * 2, jadwal, .12 * o.musik); } ketuk++; jadwal += L; }
}
export const lagu = { pola: POLA, tempo: 104 };
export const G = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784, 880, 987.8, 1174.7];
export const denting = (f, t, v) => { for (const [k, a, l] of [[1, 1, 1.5], [2.76, .34, .8], [5.4, .13, .35], [.5, .3, 1.1]]) nada(f * k, t, l, v * a); };
export const bunyi = {
  cincin(n) { const i = n % G.length; denting(G[i], 0, .20); denting(G[(i + 2) % G.length], .07, .10); desau(0, .7, .20, 500, 2600, .8); },
  biji() { denting(1174.7, 0, .06); nada(1568, .04, .2, .04); }, lewat() { nada(196, 0, .35, .10, 'triangle', 147); },
  lompat() { desau(0, .6, .22, 300, 1500, .7); }, kembang() { desau(0, .28, .4, 180, 900, .7); desau(.10, .16, .3, 1200, 500, .8); nada(92, .05, .22, .22, 'sine', 60); }, putar() { desau(0, .5, .25, 700, 2400, 1.2); },
  tabrak() { nada(110, 0, .25, .3, 'sine', 55); desau(0, .3, .35, 900, 200, .6); }, daun() { desau(0, .22, .16, 2600, 4200, .8); },
  cebur() { desau(0, .28, .8, 1500, 300, .5); desau(.10, 1.3, .42, 900, 260, .5); nada(78, 0, .5, .4, 'sine', 38); for (let i = 0; i < 9; i++) nada(300 + Math.random() * 700, .35 + Math.random() * .9, .09, .05, 'sine', 900 + Math.random() * 600); },
  kibas() { for (let i = 0; i < 15; i++) desau(i * .092, .10, .24 * Math.sin((i + 1) / 16 * 3.14), 1700, 700, .8); }, kembangBulu() { nada(240, 0, .16, .12, 'triangle', 620); desau(0, .22, .12, 700, 2600, .8); },
  langkahAir() { desau(0, .22, .13, 800, 1900, .7); }, lari() { desau(0, .07, .16, 420, 180, .8); },
  uci(k = 1) { const f = 430 * k; nada(f, 0, .13, .10, 'triangle', f * 1.5, .02); nada(f * 1.15, .17, .2, .11, 'triangle', f * 1.8, .03); }, uciGirang() { for (let i = 0; i < 4; i++) nada(470 + i * 45, i * .13, .12, .10, 'triangle', 760 + i * 60, .02); },
  selesai() { [0, 2, 3, 5, 7].forEach((i, k) => denting(G[i], k * .13, .17)); denting(146.8, .1, .3); }, tekan() { nada(620, 0, .07, .05, 'triangle'); },
};
