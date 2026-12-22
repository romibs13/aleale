// Bunyi Sungai Pawan. Mesin suaranya sama dengan Terbang Palung, dengan lagu dan bunyi sungai sendiri.
import { atur, mulai, jeda, maju as majuMesin, nada, desau, denting, lagu, G } from '../terbang/bunyi.js';
export { atur, mulai, jeda };
lagu.pola = [0, 3, 5, 7, 6, 5, 3, 5, 2, 5, 7, 8, 7, 5, 3, 2, 1, 3, 5, 8, 7, 5, 6, 3, 0, 5, 3, 2, 1, 2, 3, 5]; lagu.tempo = 92;
let burung = 3, jangkrik = 0;
export function maju(dt, o) { majuMesin({ laju: o.laju * .25, sungai: .30 + o.laju * .35, tirai: 0, musik: o.musik });
  if ((burung -= dt) < 0) { burung = 2.6 + Math.random() * (7 - o.jernih * 4.5); if (o.senja) { if (++jangkrik % 2) for (let i = 0; i < 9; i++) nada(3900, i * .045, .03, .010, 'sine', 4200); } else { const f = 1500 + Math.random() * 1500, v = .010 + .018 * o.jernih, n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) nada(f * (1 + (i % 2) * .22), i * .14, .10, v, 'sine', f * (1.25 - (i % 2) * .3), .02); } } }
const tetes = (n, t0, v = .04) => { for (let i = 0; i < n; i++) nada(420 + Math.random() * 700, t0 + Math.random() * .45, .07, v, 'sine', 1000 + Math.random() * 700); };
export const bunyi = {
  kayuh(k = 1) { desau(0, .40, .30 * k, 420, 1300, .6); desau(.06, .30, .16 * k, 1500, 500, .7); }, angkat() { tetes(4, 0, .026); },
  ayun() { desau(0, .34, .16, 300, 900, .8); }, lempar() { desau(0, .62, .34, 520, 2600, .7); nada(300, 0, .3, .05, 'triangle', 520, .05); }, jatuh() { desau(0, .40, .50, 2300, 700, .4); desau(.05, .8, .24, 1200, 380, .5); tetes(9, .1); }, tarik() { for (let i = 0; i < 4; i++) desau(i * .17, .15, .18, 700, 1500, 1); tetes(5, .3, .03); },
  tangkap(n) { for (let i = 0; i < Math.min(7, n); i++) denting(G[Math.min(G.length - 1, i + (n > 4 ? 3 : n > 2 ? 2 : 0))], i * .075, .16); }, masuk(i) { nada(240 + (i % 7) * 38, 0, .11, .13, 'triangle', 150 + (i % 7) * 22); desau(0, .07, .14, 1900, 900, 1.2); }, kosong() { nada(210, 0, .22, .07, 'triangle', 160); },
  ikan() { for (let i = 0; i < 7; i++) desau(i * .085, .14, .24, 900, 2300, .8); nada(520, 0, .16, .09, 'triangle', 300); nada(390, .18, .24, .09, 'triangle', 230); }, cipak(k = 1) { desau(0, .20, .15 * k, 1000, 2200, .8); }, benturan() { nada(120, 0, .22, .28, 'sine', 62); desau(0, .2, .22, 700, 200, .7); },
  embun(k = 1) { nada(980 * k, 0, .10, .055, 'sine', 1500 * k, .015); nada(1100 * k, .13, .13, .06, 'sine', 1750 * k, .015); }, terjun() { desau(0, .26, .42, 1500, 400, .5); desau(.06, .7, .20, 900, 300, .5); tetes(8, .2); }, gelembung() { for (let i = 0; i < 5; i++) nada(260 + Math.random() * 260, i * .09, .09, .05, 'sine', 640 + Math.random() * 300); }, kibas() { for (let i = 0; i < 9; i++) desau(i * .085, .09, .13, 2100, 1000, .8); },
  mekar() { denting(1174.7 + Math.random() * 400, 0, .035); }, uci(k = 1) { const f = 430 * k; nada(f, 0, .13, .10, 'triangle', f * 1.5, .02); nada(f * 1.15, .17, .2, .11, 'triangle', f * 1.8, .03); }, uciGirang() { for (let i = 0; i < 4; i++) nada(470 + i * 45, i * .13, .12, .10, 'triangle', 760 + i * 60, .02); }, detik() { nada(880, 0, .07, .05, 'triangle'); },
  selesai() { [0, 2, 3, 5, 7, 8].forEach((i, k) => denting(G[i], k * .13, .17)); denting(146.8, .1, .3); }, tekan() { nada(620, 0, .07, .05, 'triangle'); },
};
