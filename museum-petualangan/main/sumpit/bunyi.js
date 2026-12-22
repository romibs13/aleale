// Bunyi Rimba Sumpit. Mesin suaranya sama dengan Terbang Palung, dengan lagu dan bunyi hutan sendiri.
import { atur, mulai, jeda, maju as majuMesin, nada, desau, denting, lagu, G } from '../terbang/bunyi.js';
export { atur, mulai, jeda };
lagu.pola = [0, 3, 0, 5, 3, 6, 5, 3, 1, 3, 5, 8, 6, 5, 3, 1, 2, 5, 3, 7, 5, 8, 7, 5, 0, 5, 3, 6, 5, 3, 2, 0]; lagu.tempo = 100;
let burung = 2, serangga = 0, dengung = 0;
export function maju(dt, o) {
  majuMesin({ laju: o.angin * .8, sungai: o.riam, tirai: o.riam * .22, musik: o.musik });
  if ((burung -= dt) < 0) { burung = 1.6 + Math.random() * 4; if (o.senja && ++serangga % 3) for (let i = 0; i < 12; i++) nada(4100, i * .042, .03, .009, 'sine', 4350); else { const f = 1300 + Math.random() * 1700, n = 2 + Math.random() * 5 | 0, a = Math.random() < .5; for (let i = 0; i < n; i++) nada(f * (a ? 1 - i * .07 : 1 + (i % 2) * .25), i * .15, .11, .018, 'sine', f * (a ? .8 : 1.3 - (i % 2) * .3), .02); } }
  if (o.lebah > .02 && (dengung -= dt) < 0) { dengung = .10; const f = 175 + Math.random() * 50; nada(f, 0, .20, .10 * o.lebah, 'sawtooth', f * (.9 + Math.random() * .25), .05); }
}
export const bunyi = {
  tarik() { desau(0, .85, .20, 380, 1500, 1.4); }, bulat() { nada(1320, 0, .10, .035, 'sine'); },
  tiup(k, bulat) { desau(0, .10, .75 * k, 2400, 700, .6); desau(.02, .22, .30 * k, 900, 260, .7); nada(210, 0, .12, .34 * k, 'sine', 88); if (bulat) nada(880, .02, .22, .05, 'triangle', 1760); }, lesat() { desau(.04, .32, .12, 3200, 1500, 2.2); },
  tangkai() { nada(720, 0, .06, .16, 'square', 240); desau(0, .16, .30, 2800, 900, .8); }, buah(k) { nada(260, 0, .13, .24, 'sine', 120); desau(0, .14, .32, 1300, 420, .7); }, kena(n) { denting(G[Math.min(G.length - 1, n)], .05, .15); }, ganda() { [4, 6, 8].forEach((i, k) => denting(G[i], .08 + k * .07, .15)); },
  kayu() { nada(330, 0, .07, .26, 'triangle', 170); desau(0, .06, .22, 1900, 700, 1); nada(150, .01, .10, .10, 'sine', 90); }, tanah() { desau(0, .10, .13, 700, 240, .8); }, keras() { nada(190, 0, .10, .22, 'square', 110); },
  tangkap(i) { nada(300 + (i % 6) * 30, 0, .10, .16, 'triangle', 190); desau(0, .10, .16, 1500, 600, 1); }, jatuh() { nada(110, 0, .16, .26, 'sine', 55); desau(0, .2, .20, 800, 260, .7); }, cipak() { desau(0, .28, .30, 1500, 500, .6); },
  lebah() { for (let i = 0; i < 6; i++) nada(170 + Math.random() * 60, i * .10, .28, .13, 'sawtooth', 210 + Math.random() * 60, .04); }, putus(n) { nada(520, 0, .10, .22, 'square', 130); desau(0, .30, .40, 2200, 500, .7); nada(82, .05, .6, .26, 'sine', 52); denting(G[4 + n], .10, .14); }, derit() { nada(95, 0, .7, .08, 'sawtooth', 70, .1); },
  raja() { nada(70, 0, 1.1, .55, 'sine', 28); desau(0, .7, .70, 700, 120, .5); desau(.08, 1.4, .30, 2400, 500, .5); [0, 3, 5, 7, 10].forEach((i, k) => denting(G[i], .35 + k * .09, .17)); }, langkah(k) { desau(0, .09, .10 * k, 520, 230, .8); }, titian() { nada(230 + Math.random() * 60, 0, .08, .07, 'triangle', 150); },
  uci(k = 1) { const f = 430 * k; nada(f, 0, .13, .10, 'triangle', f * 1.5, .02); nada(f * 1.15, .17, .2, .11, 'triangle', f * 1.8, .03); }, uciGirang() { for (let i = 0; i < 4; i++) nada(470 + i * 45, i * .13, .12, .10, 'triangle', 760 + i * 60, .02); }, kecewa() { nada(330, 0, .18, .07, 'triangle', 240); nada(250, .17, .28, .07, 'triangle', 170); },
  detik() { nada(880, 0, .07, .05, 'triangle'); }, tuntas() { [0, 3, 5, 7].forEach((i, k) => denting(G[i], k * .10, .15)); }, selesai() { [0, 2, 3, 5, 7, 8].forEach((i, k) => denting(G[i], k * .13, .17)); denting(146.8, .1, .3); }, tekan() { nada(620, 0, .07, .05, 'triangle'); },
};
