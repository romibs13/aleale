// Peta langkah pemandu: kisi setengah meter di tiap zona dan pencarian jalan (A*) di atasnya.
// Petak yang tertutup benda, orang, atau air tidak dilewati, begitu juga beda tinggi yang lebih curam dari anak tangga,
// jadi pemandu naik ke serambi lewat tangga dan memutari papan, bukan menembusnya.
import { pijakan, dorong } from './pabrik.js';

const { hypot, abs, max, min, ceil, round } = Math, PETAK = .5, BADAN = .36, TANJAK = .46, AIR = 1.2, AKAR2 = Math.SQRT2;
const ARAH = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], _p = { x: 0, z: 0 };

export class PetaLangkah {
  /** x, z, R: pusat dan setengah lebar kisi. y: tinggi dasar zona. rintang: [{x, z, r}], orang dan benda yang hanya dihindari pemandu. */
  constructor(x, z, R, y, rintang) {
    const n = this.n = ceil(R * 2 / PETAK) + 1; this.x0 = x - R; this.z0 = z - R; this.y = y; this.rintang = rintang; this.baris = 0;
    this.h = new Float32Array(n * n); this.tutup = new Uint8Array(n * n).fill(1); this.sempit = new Uint8Array(n * n);
    this.g = new Float32Array(n * n); this.dari = new Int32Array(n * n); this.cap = new Int32Array(n * n); this.nomor = 0;
  }
  /** Mengisi kisi selama kira-kira ms milidetik. Benar bila sudah lengkap. Dicicil supaya tidak ada bingkai yang tersendat. */
  siapkan(ms = 2) {
    const n = this.n, t0 = performance.now(); if (this.baris > n) return true; if (this.baris === n) return this.tandaiSempit();
    for (; this.baris < n && performance.now() - t0 < ms; this.baris++) for (let i = 0; i < n; i++) {
      const x = this.x0 + i * PETAK, z = this.z0 + this.baris * PETAK, k = this.baris * n + i, t = pijakan(x, z, this.y + 3.6, 0); this.h[k] = t.h; if (!t.lantai && t.h < AIR) continue;
      _p.x = x; _p.z = z; this.tutup[k] = dorong(_p, BADAN, t.h + .35, t.h + 1.45) || this.rintang.some(o => hypot(o.x - x, o.z - z) < o.r + BADAN) ? 1 : 0;
    }
    return false;
  }
  /** Petak di samping halangan diberi biaya lebih, jadi pemandu berjalan di tengah bila lapang. */
  tandaiSempit() {
    const n = this.n; this.baris++;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (ARAH.some(([a, b]) => { const u = i + a, v = j + b; return u < 0 || v < 0 || u >= n || v >= n || this.tutup[v * n + u]; })) this.sempit[j * n + i] = 1;
    return true;
  }
  petak(x, z) { const n = this.n, i = round((x - this.x0) / PETAK), j = round((z - this.z0) / PETAK); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i; }
  /** Petak terbuka terdekat dari sebuah titik, sampai 2 m, yang tingginya setara dengan y. */
  terdekat(x, z, y) {
    const n = this.n, i0 = round((x - this.x0) / PETAK), j0 = round((z - this.z0) / PETAK); let b = -1, bd = 2;
    for (let j = max(0, j0 - 4); j <= min(n - 1, j0 + 4); j++) for (let i = max(0, i0 - 4); i <= min(n - 1, i0 + 4); i++) { const k = j * n + i; if (this.tutup[k] || abs(this.h[k] - y) > .5) continue; const d = hypot(this.x0 + i * PETAK - x, this.z0 + j * PETAK - z); if (d < bd) { bd = d; b = k; } }
    return b;
  }
  /** Garis lurus antara dua titik bebas halangan dan tidak melompati undakan. */
  lurus(ax, az, bx, bz, pemain) {
    const L = hypot(bx - ax, bz - az), m = ceil(L / .2); let h = null;
    for (let i = 0; i <= m; i++) { const x = ax + (bx - ax) * i / m, z = az + (bz - az) * i / m, k = this.petak(x, z); if (k < 0 || this.tutup[k] || h !== null && abs(this.h[k] - h) > .36 || pemain && hypot(pemain.x - x, pemain.z - z) < .85) return false; h = this.h[k]; }
    return true;
  }
  /** Titik-titik jalan dari a ke b, atau null bila tidak ada jalannya. pemain: orang yang dilewati dari samping. */
  cari(a, b, pemain) {
    const n = this.n, S = this.terdekat(a.x, a.z, a.y), G = this.terdekat(b.x, b.z, b.y); if (S < 0 || G < 0) return null;
    const { g, dari, cap, h, tutup, sempit } = this, no = ++this.nomor, gi = G % n, gj = G / n | 0, H = [], F = [];
    const isi = (k, f) => { let i = H.length; H.push(k); F.push(f); while (i) { const p = i - 1 >> 1; if (F[p] <= f) break; H[i] = H[p]; F[i] = F[p]; i = p; } H[i] = k; F[i] = f; };
    const ambil = () => { const r = H[0], k = H.pop(), f = F.pop(), L = H.length; if (L) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= L) break; if (c + 1 < L && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[i] = H[c]; F[i] = F[c]; i = c; } H[i] = k; F[i] = f; } return r; };
    const taksir = (i, j) => { const u = abs(i - gi), v = abs(j - gj); return max(u, v) + (AKAR2 - 1) * min(u, v); }, selesai = new Uint8Array(n * n);
    g[S] = 0; cap[S] = no; dari[S] = -1; isi(S, taksir(S % n, S / n | 0));
    while (H.length) {
      const k = ambil(); if (selesai[k]) continue; selesai[k] = 1; if (k === G) break; const i = k % n, j = k / n | 0;
      for (const [a1, b1] of ARAH) {
        const u = i + a1, v = j + b1; if (u < 0 || v < 0 || u >= n || v >= n) continue; const q = v * n + u; if (tutup[q] || selesai[q]) continue; const serong = a1 && b1;
        if (abs(h[q] - h[k]) > TANJAK * (serong ? AKAR2 : 1) || serong && (tutup[j * n + u] || tutup[v * n + i])) continue;
        let w = (serong ? AKAR2 : 1) + sempit[q] * .7; if (pemain && hypot(this.x0 + u * PETAK - pemain.x, this.z0 + v * PETAK - pemain.z) < .95) w += 14; const c = g[k] + w; if (cap[q] === no && g[q] <= c) continue; g[q] = c; cap[q] = no; dari[q] = k; isi(q, c + taksir(u, v));
      }
    }
    if (!selesai[G]) return null; const R = []; for (let k = G; k >= 0; k = dari[k]) R.push({ x: this.x0 + k % n * PETAK, z: this.z0 + (k / n | 0) * PETAK }); R.reverse();
    // rapikan: buang titik yang bisa dilewati lurus
    const J = [R[0]]; for (let i = 0; i < R.length - 1;) { let q = R.length - 1; while (q > i + 1 && !this.lurus(R[i].x, R[i].z, R[q].x, R[q].z, pemain)) q--; J.push(R[q]); i = q; }
    if (hypot(b.x - J[J.length - 1].x, b.z - J[J.length - 1].z) < .45) J[J.length - 1] = { x: b.x, z: b.z }; if (J.length > 1) J.shift(); return J;
  }
}
/** Tempat berdiri yang lapang: tidak menyentuh benda, tidak di tangga, setinggi y, dan tidak menindih orang atau rintangan. */
export function lapang(x, z, y, orang, r = .42) {
  const h = pijakan(x, z, y + .5).h; if (abs(h - y) > .45 || h < AIR) return false; for (const [a, b] of ARAH) if (abs(pijakan(x + a * .3, z + b * .3, y + .5).h - h) > .16) return false;
  _p.x = x; _p.z = z; return !dorong(_p, r, h + .3, h + 1.45) && !orang.some(o => hypot(o.x - x, o.z - z) < o.r + r);
}
