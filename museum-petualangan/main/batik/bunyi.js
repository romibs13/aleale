// Bunyi membatik. Mesin suaranya sama dengan Terbang Palung, dengan lagu yang lebih tenang.
import { atur, mulai, jeda, maju as majuMesin, nada, desau, denting, lagu, G } from '../terbang/bunyi.js';
export { atur, mulai, jeda };
lagu.pola = [0, 3, 5, 3, 7, 5, 3, 1, 2, 3, 5, 7, 8, 7, 5, 3, 1, 3, 5, 6, 8, 6, 5, 3, 0, 5, 3, 7, 5, 3, 1, 0]; lagu.tempo = 82;
export function maju(o) { majuMesin({ laju: .05 + (o.angin || 0) * .3, sungai: .10 + (o.didih || 0) * 1.5, tirai: (o.desis || 0) * .22, musik: o.musik }); }
const tangga = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const bunyi = {
  tekan() { nada(620, 0, .07, .05, 'triangle'); }, tempel() { desau(0, .16, .16, 3600, 1800, 1.2); nada(180, 0, .06, .05, 'sine', 120); },
  alir(k) { const f = G[tangga[Math.min(10, k * 10 | 0)]] / 2; nada(f, 0, .42, .055, 'triangle'); nada(f * 2, .01, .26, .018, 'sine'); },
  garis(n) { const i = Math.min(8, n % 9); denting(G[i], 0, .13); denting(G[Math.min(10, i + 2)], .07, .09); }, cecek() { nada(760, 0, .05, .10, 'sine', 420); nada(1240, .03, .08, .04, 'triangle'); },
  ciduk() { nada(300, .05, .16, .20, 'sine', 110); desau(.02, .28, .22, 900, 300, .7); for (let i = 0; i < 4; i++) nada(240 + Math.random() * 200, .14 + i * .07, .07, .06, 'sine', 480 + Math.random() * 200); }, siap() { nada(420, 0, .06, .05, 'triangle', 560); },
  tiup() { desau(0, .46, .30, 700, 1500, .6); }, tetes() { nada(520, 0, .12, .16, 'sine', 170); desau(0, .10, .10, 1400, 600, .8); }, salah() { nada(250, 0, .15, .08, 'triangle', 190); nada(200, .13, .22, .08, 'triangle', 140); },
  basah() { desau(0, .22, .12, 700, 1500, .6); }, sel(n) { denting(G[2 + n % 8], 0, .11); }, pilih(i) { nada(380 + i * 60, 0, .08, .10, 'sine', 300 + i * 60); }, bocor() { desau(0, .5, .14, 900, 380, .8); nada(240, 0, .2, .07, 'triangle', 170); },
  sapu() { for (let i = 0; i < 6; i++) desau(i * .24, .22, .12, 900 + i * 60, 600, .7); }, cebur() { desau(0, .30, .55, 1400, 300, .5); desau(.10, 1.0, .26, 900, 260, .5); nada(78, 0, .4, .3, 'sine', 40); }, naik() { desau(0, .9, .26, 500, 1700, .5); for (let i = 0; i < 12; i++) nada(600 + Math.random() * 900, .15 + Math.random() * 1.1, .07, .03, 'sine', 1100 + Math.random() * 600); },
  jelang() { nada(98, 0, 3.4, .16, 'sine', 147, 1.2); nada(196, .3, 3.0, .07, 'triangle', 294, 1.4); desau(0, 3.4, .20, 300, 2600, .5); [0, 1, 2, 3, 5, 6, 7, 8].forEach((i, k) => nada(G[i], .3 + k * .36, .5, .04 + k * .006, 'triangle')); }, muncul() { [0, 2, 3, 5, 7, 8, 10].forEach((i, k) => denting(G[i], k * .09, .16)); denting(146.8, 0, .34); denting(220, .05, .2); }, bintang(i) { denting(G[4 + i * 2], 0, .18); }, tahap() { [0, 3, 5, 7].forEach((i, k) => denting(G[i], k * .09, .12)); },
};
