// Bentuk sapi dan kucing. Tubuhnya dipahat: otot, tulang, dan sendi ditulis sebagai bentuk sederhana yang saling melebur,
// lalu kulitnya dijala menjadi satu permukaan menerus. Mata, telinga, tanduk, kuku, dan kumis ditambahkan dengan Raga dari tokoh.js.
// Tiap hewan punya jala dekat dan jala jauh; saat dekat ditambah selubung bulu tipis berlapis.
import * as THREE from 'three';
import { rias, jepit, halus, campur, derau } from './dunia.js';
import { Raga, hx, aduk, gelap } from './tokoh.js';

const { sin, cos, abs, max, min, exp, hypot, atan2, sqrt, pow, PI, round, ceil } = Math, TAU = PI * 2;
const nomor = L => { const o = {}; L.forEach((r, i) => { o[r[0]] = i; }); return o; };

/* ================= memahat =================
   Tiap bentuk: f(x, y, z) = jarak ke kulitnya, k = lebar leburan, g = kelompok tulang. x selalu >= 0; sisi kanan adalah cerminannya. */
const lebur = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
/** Batang dari a ke b, jari-jari r1 ke r2. sx > 1: pipih ke samping. */
const batang = (g, k, a, b, r1, r2 = r1, sx = 1) => {
  const ux = (b[0] - a[0]) * sx, uy = b[1] - a[1], uz = b[2] - a[2], L = ux * ux + uy * uy + uz * uz, R = max(r1, r2) + sqrt(L) / 2;
  return { g, k, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R, f: (x, y, z) => { const px = (x - a[0]) * sx, py = y - a[1], pz = z - a[2], t = jepit((px * ux + py * uy + pz * uz) / L, 0, 1); return (sqrt((px - ux * t) ** 2 + (py - uy * t) ** 2 + (pz - uz * t) ** 2) - (r1 + (r2 - r1) * t)) / (sx > 1 ? 1 + (sx - 1) * .35 : 1); } };
};
/** Benjol bulat lonjong, dimiringkan sebesar m pada bidang samping. */
const benjol = (g, k, c, r, m = 0) => { const s = sin(m), q = cos(m); return { g, k, c, R: max(...r), f: (x, y, z) => { const px = x - c[0], dy = y - c[1], dz = z - c[2], py = dy * q - dz * s, pz = dy * s + dz * q, a = px / r[0], b = py / r[1], e = pz / r[2], k0 = sqrt(a * a + b * b + e * e), k1 = sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (e / r[2]) ** 2); return k1 < 1e-6 ? -min(...r) : k0 * (k0 - 1) / k1; } }; };
/** Lubang: seperti benjol, tetapi mengurangi. */
const cekung = (k, c, r, m) => ({ ...benjol('', k, c, r, m), kurang: 1 });
/** Badan dari irisan [z, atas, bawah, setengah lebar]. n: kepenuhan irisan. asal, miring: kerangka acuan untuk kepala. */
const irisan = (g, k, B, n = 2.3, asal = [0, 0, 0], miring = 0) => {
  const N = 72, z0 = B[0][0], z1 = B.at(-1)[0], T = new Float32Array((N + 1) * 3); for (let i = 0, j = 0; i <= N; i++) { const z = campur(z0, z1, i / N); while (j < B.length - 2 && z > B[j + 1][0]) j++; const a = B[max(0, j - 1)], b = B[j], c = B[j + 1], d = B[min(B.length - 1, j + 2)], h = c[0] - b[0], t = (z - b[0]) / h, t2 = t * t, t3 = t2 * t; for (let q = 0; q < 3; q++) { const m0 = (c[q + 1] - a[q + 1]) / (c[0] - a[0] || 1) * h, m1 = (d[q + 1] - b[q + 1]) / (d[0] - b[0] || 1) * h; T[i * 3 + q] = (2 * t3 - 3 * t2 + 1) * b[q + 1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[q + 1] + (t3 - t2) * m1; } }
  const s = sin(miring), q = cos(miring), zc = (z0 + z1) / 2, yc = (max(...B.map(b => b[1])) + min(...B.map(b => b[2]))) / 2, R = hypot((z1 - z0) / 2, max(...B.map(b => max(b[3], abs(b[1] - yc), abs(b[2] - yc)))));
  return { g, k, c: [asal[0], asal[1] + yc * q - zc * s, asal[2] + yc * s + zc * q], R, f: (x, Y, Z) => {
    const dy = Y - asal[1], dz = Z - asal[2], y = dy * q + dz * s, z = -dy * s + dz * q, zj = jepit(z, z0, z1), u = (zj - z0) / (z1 - z0) * N, i = min(N - 1, u | 0), f = u - i, a = i * 3, at = T[a] + (T[a + 3] - T[a]) * f, bw = T[a + 1] + (T[a + 4] - T[a + 1]) * f, rx = T[a + 2] + (T[a + 5] - T[a + 2]) * f, ry = (at - bw) / 2, v = y - (at + bw) / 2, L = sqrt(x * x + v * v), e = pow(pow(x / rx, n) + pow(abs(v) / ry, n), 1 / n), d = e < .02 ? -min(rx, ry) : L * (1 - 1 / e) * .88, o = abs(z - zj);
    return o > 0 ? (d > 0 ? sqrt(d * d + o * o) : max(d, o)) : d;
  } };
};
/** Hanya bentuk yang dekat dengan kotak [x0,x1,y0,y1,z0,z1]. */
const sekitar = (D, [, x1, y0, y1, z0, z1], j) => D.filter(b => { const dx = max(0, b.c[0] - x1, -b.c[0]), dy = max(y0 - b.c[1], b.c[1] - y1, 0), dz = max(z0 - b.c[2], b.c[2] - z1, 0); return hypot(dx, dy, dz) < b.R + b.k + j; });
/** Medan jarak dari daftar bentuk. */
function medan(D) {
  const n = D.length; return (x, y, z) => { x = abs(x); let d = 9; for (let i = 0; i < n; i++) { const b = D[i], c = b.c, dx = x - c[0], dy = y - c[1], dz = z - c[2], j = sqrt(dx * dx + dy * dy + dz * dz) - b.R; if (b.kurang) { if (j < b.k - d) d = -lebur(-d, b.f(x, y, z), b.k); } else if (j < d + b.k) d = lebur(d, b.f(x, y, z), b.k); } return d; };
}
const _g = [0, 0, 0], lereng = (f, x, y, z, e) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); _g[0] = (a - b - c + d) / (4 * e); _g[1] = (-a - b + c + d) / (4 * e); _g[2] = (-a + b - c + d) / (4 * e); return _g; };

/** Jalakan kulit di dalam kotak [x0,x1,y0,y1,z0,z1] dan masukkan ke Raga r. x0 < 0: kotak simetris. Selain itu hasilnya dicerminkan.
    o: { s: jarak titik, teduh: jangkauan keteduhan, warna(p, n), bobot(kotak)(p), bagian(p), sifat(p, n) -> [arah rebah bulu, basah, panjang bulu] } */
function kuliti(r, D0, kotak6, o) {
  const [x0, x1, y0, y1, z0, z1] = kotak6, D1 = sekitar(D0, kotak6, o.teduh + .03), f = medan(D1), bobot = o.bobot(kotak6);
  const s = o.s, simetris = x0 < 0, nx = simetris ? ceil(x1 / s) * 2 + 1 : ceil((x1 - x0) / s) + 1, ny = ceil((y1 - y0) / s) + 1, nz = ceil((z1 - z0) / s) + 1, X = i => simetris ? (i - (nx - 1) / 2) * s : x0 + i * s, nxy = nx * ny, V = new Float32Array(nxy * nz).fill(9), T = simetris ? (nx - 1) / 2 : 0, K = 4, jauh = K * s * 1.75, bx = ceil(nx / K), by = ceil(ny / K), FB = []; // tiap blok 4x4x4 hanya menghitung bentuk yang ada di dekatnya
  for (let c = 0; c < nz; c += K) for (let b = 0; b < ny; b += K) for (let a = T; a < nx; a += K) {
    const m = (K - 1) / 2, mx = abs(X(a + m)), my = y0 + (b + m) * s, mz = z0 + (c + m) * s, d = f(mx, my, mz), penuh = abs(d) < jauh, F = penuh ? FB[(a - T) / K + b / K * bx + c / K * bx * by] = medan(D1.filter(e => hypot(mx - e.c[0], my - e.c[1], mz - e.c[2]) < e.R + e.k + s * 7)) : f;
    for (let k = c; k < min(nz, c + K); k++) for (let j = b; j < min(ny, b + K); j++) for (let i = a; i < min(nx, a + K); i++) { const v = penuh ? F(X(i), y0 + j * s, z0 + k * s) : d; V[i + j * nx + k * nxy] = v; if (simetris) V[nx - 1 - i + j * nx + k * nxy] = v; }
  }
  const D = r.d, id = new Int32Array(nxy * nz).fill(-1), ttk = [], n0 = D.p.length / 3; let n = 0; const H = [0, 1, nx, nx + 1, nxy, nxy + 1, nxy + nx, nxy + nx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * nx + k * nxy; let m = 0; for (let e = 0; e < 8; e++) if (V[q + H[e]] < 0) m |= 1 << e; if (!m || m === 255) continue; let x = 0, y = 0, z = 0, c = 0;
    if (simetris && i > (nx - 2) / 2) { const c = id[nx - 2 - i + j * nx + k * nxy]; if (c >= 0) { const t = ttk[c]; id[q] = n++; ttk.push([-t[0], t[1], t[2], -t[3], t[4], t[5], c]); continue; } } // separuh kanan mencerminkan separuh kiri
    for (const [a, b] of E) { const u = V[q + H[a]], v = V[q + H[b]]; if (u < 0 === v < 0) continue; const t = u / (u - v); x += campur(a & 1, b & 1, t); y += campur(a >> 1 & 1, b >> 1 & 1, t); z += campur(a >> 2, b >> 2, t); c++; }
    const F = FB[((simetris && i < T ? nx - 2 - i - T : i - T) / K | 0) + (j / K | 0) * bx + (k / K | 0) * bx * by] || f; let px = X(i) + x / c * s, py = y0 + (j + y / c) * s, pz = z0 + (k + z / c) * s; for (let e = 0; e < 2; e++) { const d = F(px, py, pz), g = lereng(F, px, py, pz, s * .22), L = max(.25, g[0] * g[0] + g[1] * g[1] + g[2] * g[2]), h = jepit(d / L, -s * .5, s * .5); px -= g[0] * h; py -= g[1] * h; pz -= g[2] * h; }
    const g = lereng(F, px, py, pz, s * .30), L = hypot(...g) || 1; id[q] = n++; ttk.push([px, py, pz, g[0] / L, g[1] / L, g[2] / L]);
  }
  const tukar = o.tukar, hitung = p => { // keteduhan, bobot tulang, dan bagian tubuh cukup dihitung sekali untuk kedua sisi
    let t = 0; for (let i = 1; i <= 4; i++) { const h = o.teduh * i / 4; t += max(0, h - f(p[0] + p[3] * h, p[1] + p[4] * h, p[2] + p[5] * h)) / h / i; } const P = [abs(p[0]), p[1], p[2]], S = bobot(P); S.sort((u, v) => v[1] - u[1]); S.length = min(4, S.length); const jml = S.reduce((u, v) => u + v[1], 0) || 1; return { ao: 1 - .62 * min(1, t / 1.55), S: S.map(([b, w]) => [b, w / jml]), g: o.bagian?.(P) };
  };
  const taruh = (p, m, H) => { const P = [p[0] * m, p[1], p[2]], N = [p[3] * m, p[4], p[5]], w = o.warna(P, N, H.g), [a, b, l] = o.sifat(P, N, H.g), ao = H.ao; D.p.push(...P); D.n.push(...N); D.c.push(w[0] * ao, w[1] * ao, w[2] * ao); D.u.push(b, l); D.j.push(10, a); for (let i = 0; i < 4; i++) { const S = H.S[i]; D.si.push(S ? P[0] < 0 ? tukar[S[0]] : S[0] : 0); D.sw.push(S ? S[1] : 0); } o.rekam?.(P, N, H.g, ao); };
  const segi = []; const kotak = (a, b, c, d, balik) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const A = ttk[a], B = ttk[b], C = ttk[c], G = ttk[d], p = (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2 + (A[2] - C[2]) ** 2, q = (B[0] - G[0]) ** 2 + (B[1] - G[1]) ** 2 + (B[2] - G[2]) ** 2, L = p <= q ? [a, b, c, a, c, d] : [a, b, d, b, c, d]; if (balik) L.reverse(); segi.push(...L); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * nx + k * nxy, a = V[q] < 0; if (j && k && a !== V[q + 1] < 0) kotak(id[q], id[q - nx], id[q - nx - nxy], id[q - nxy], !a); if (i && k && a !== V[q + nx] < 0) kotak(id[q], id[q - nxy], id[q - 1 - nxy], id[q - 1], !a); if (i && j && a !== V[q + nxy] < 0) kotak(id[q], id[q - 1], id[q - 1 - nx], id[q - nx], !a);
  }
  // arah segitiga diperiksa dengan normal supaya muka luar selalu di luar
  let arah = 0; for (let i = 0; i < min(300, segi.length); i += 3) { const A = ttk[segi[i]], B = ttk[segi[i + 1]], C = ttk[segi[i + 2]], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; arah += (uy * vz - uz * vy) * A[3] + (uz * vx - ux * vz) * A[4] + (ux * vy - uy * vx) * A[5]; } if (arah < 0) for (let i = 0; i < segi.length; i += 3) { const t = segi[i]; segi[i] = segi[i + 1]; segi[i + 1] = t; }
  const HT = []; for (const p of ttk) { const h = p.length > 6 ? HT[p[6]] : hitung(p); HT.push(h); taruh(p, 1, h); } for (const i of segi) D.i.push(n0 + i); if (!simetris) { ttk.forEach((p, i) => taruh(p, -1, HT[i])); for (let i = 0; i < segi.length; i += 3) D.i.push(n0 + n + segi[i + 1], n0 + n + segi[i], n0 + n + segi[i + 2]); }
}
/** Bobot tulang: tiap kelompok bentuk punya aturan sendiri, dibaurkan menurut kedekatan titik ke kelompok itu. */
function pembobot(D, aturan, s) {
  return kotak => { const D1 = sekitar(D, kotak, .06), G = Object.keys(aturan).map(g => [g, D1.filter(b => !b.kurang && b.g === g), aturan[g]]).filter(a => a[1].length).map(([g, L, a]) => [g, medan(L), a]); return P => { const J = G.map(([, f]) => f(...P)), m = min(...J), W = {}; G.forEach(([g, , at], i) => { const w = exp(-(J[i] - m) / (s[g] || s.umum)); if (w < .02) return; const B = at(P); for (let k = 0; k < B.length; k += 2) if (B[k + 1] > .002) W[B[k]] = (W[B[k]] || 0) + B[k + 1] * w; }); return Object.entries(W).map(([k, v]) => [+k, v]); }; };
}
/** Pasangan tulang kiri dan kanan. */
const cermin = L => { const S = nomor(L); return L.map(([n], i) => S[n.replace(/[LR]$/, c => c === 'L' ? 'R' : 'L')] ?? i); };
const bulat = o => ({ uv: [0, 0, o.basah || 0, o.panjang ?? 0] });

/* ================= mata =================
   Bola mata dengan iris dan pupil yang digambar bahan, dibingkai kelopak berbentuk buah badam. */
function mata(r, o) { // o: { p, hadap, naik, R, a, b, warna, bulu(p), tepi, jenis, tulang, kedip, miring }
  for (const s of [-1, 1]) r.di(s * o.p[0], o.p[1], o.p[2], -o.naik, s * o.hadap, s * (o.miring || 0), q => {
    const R = o.R, A = 1.25; q.kisi(18, 7, (u, v, p) => { const a = u * TAU, t = v * A; p[0] = sin(t) * cos(a) * R; p[1] = sin(t) * sin(a) * R; p[2] = cos(t) * R; }, { j: 'mata', l: o.jenis, uv: [1, 1], w: o.warna, b: o.tulang, minU: 9, minV: 4 });
    const kelopak = (u, v, p) => { const a = u * TAU, c = cos(a), n = sin(a), k = v < .22 ? campur(1, 1.10, v / .22) : campur(1.10, o.luar || 2.0, (v - .22) / .78), tx = o.a * c * k, ty = (n > 0 ? o.b : o.b * .86) * n * (1 - .30 * c * c * (1 - v)) * k, t = hypot(tx, ty), L = R * (v < .22 ? campur(1.01, 1.065, v / .22) : campur(1.065, o.tenggelam || .84, halus(.22, 1, v) ** 1.3)), z = sin(t) / (t || 1); p[0] = tx * z * L; p[1] = ty * z * L; p[2] = cos(t) * L; };
    q.kisi(20, 7, kelopak, { j: 'satwa', l: .2, ...bulat({ panjang: .02 }), w: (u, v, p) => aduk(hx(o.tepi), o.bulu(p), halus(.16, .42, v)), b: o.tulang, minU: 10, minV: 4 });
    q.kisi(14, 6, (u, v, p) => { const a = u * TAU, t = v * 1.35; p[0] = sin(t) * cos(a) * R * 1.075; p[1] = sin(t) * sin(a) * R * 1.075; p[2] = cos(t) * R * 1.075; }, { j: 'satwa', l: .5, ...bulat({ panjang: .1 }), w: (u, v, p) => gelap(o.bulu(p), .82), b: o.kedip, minU: 8, minV: 4 });
  });
}
/** Daun telinga: lembar cekung. f(v) = setengah lebar. Bagian dalam memakai warna sendiri. */
function telinga(q, s, o) { // tumbuh ke +y, lubangnya menghadap +z
  const buat = (tebal, w, sifat) => q.kisi(o.nu || 10, o.nv || 9, (u, v, p) => { const e = (u - .5) * 2, l = o.lebar(v), c = e * (o.gulung || 1.0); p[0] = sin(c) * l + (o.condong || 0) * v * v * s; p[1] = v * o.L; p[2] = -cos(c) * l * o.cekung + l * o.cekung * .5 - o.lengkung * v * v + tebal * (1 - v * .6); }, { j: 'satwa', l: 1, w, b: o.b, ...bulat(sifat), minU: 5, minV: 4 });
  buat(0, o.luar, { panjang: .5 }); buat(o.tebal, o.dalam, { panjang: .3 });
}

/* ================= sapi =================
   Bentuk sapi bali: merah bata, kaki bawah dan pantat putih, garis gelap di punggung. Yang krem berpunuk seperti sapi peranakan ongole. */
export const RB_S = [['badan', '', 0, .68, 0], ['dada', 'badan', 0, .70, .14], ['leher', 'dada', 0, .78, .40], ['leher2', 'leher', 0, .87, .57], ['kepala', 'leher2', 0, .955, .72], ['rahang', 'kepala', 0, .885, .775], ['kedip', 'kepala', 0, .935, .79], ['ekor1', 'badan', 0, .845, -.575], ['ekor2', 'ekor1', 0, .64, -.632], ['ekor3', 'ekor2', 0, .42, -.638]];
for (const [n, s] of [['L', 1], ['R', -1]]) RB_S.push(['telinga' + n, 'kepala', s * .070, .985, .715], ['depan1' + n, 'dada', s * .145, .575, .275], ['depan2' + n, 'depan1' + n, s * .145, .305, .322], ['depan3' + n, 'depan2' + n, s * .145, .082, .312], ['blk1' + n, 'badan', s * .145, .605, -.375], ['blk2' + n, 'blk1' + n, s * .142, .350, -.482], ['blk3' + n, 'blk2' + n, s * .142, .082, -.440]);
const WARNA_SAPI = {
  merah: { a: '#9a6540', b: '#74472b', t: '#c0926a', k: '#efe3cf', g: '#22100a', h: '#54443e', kl: 1, betina: 1 },
  hitam: { a: '#2b211e', b: '#1a1413', t: '#46332a', k: '#eee2ce', g: '#0d0909', h: '#40363a', jantan: 1 },
  krem: { a: '#d9cfbe', b: '#a99f92', t: '#ebe4d6', k: '#e2d9c9', g: '#837a70', h: '#4a3f3d', punuk: 1, kl: 1, betina: 1, lebar: 1 },
};
const KS = [0, .955, .72], KM = .66, kes = (y, z) => [KS[1] + y * cos(KM) - z * sin(KM), KS[2] + y * sin(KM) + z * cos(KM)], kep = (x, y, z) => { const [a, b] = kes(y, z); return [x, a, b]; }, darKep = p => { const y = p[1] - KS[1], z = p[2] - KS[2]; return [p[0], y * cos(KM) + z * sin(KM), -y * sin(KM) + z * cos(KM)]; };
function pahatSapi(w) {
  const J = w.jantan ? 1 : 0, P = w.punuk ? 1 : 0, D = [
    irisan('rangka', .05, [[-.600, .800, .690, .050], [-.555, .858, .590, .125], [-.47, .893, .510, .172], [-.36, .902, .452, .190], [-.22, .886, .400, .210], [-.05, .874, .372, .230], [.10, .884, .384, .218], [.22, .912, .425, .188], [.32, .918, .448, .152], [.41, .880, .480, .112], [.47, .82, .53, .07]], 2.25),
    // tulang pinggul, pangkal ekor, dan taju punggung
    benjol('rangka', .060, [.132, .858, -.330], [.050, .036, .056]), benjol('rangka', .04, [.062, .810, -.572], [.030, .034, .034]), batang('rangka', .05, [0, .876, -.50], [0, .852, -.585], .030, .024), batang('rangka', .06, [0, .888, .16], [0, .905, .33], .034, .040),
    benjol('rangka', .06, [0, .462, .375], [.082, .072, .105]),
    // leher, tengkuk, tenggorokan
    batang('rangka', .07, [0, .730, .30], [0, .895, .640], .172 + J * .018, .088 + J * .014, 1.42 - J * .10), batang('rangka', .05, [0, .880, .34], [0, .965, .665], .048 + J * .02, .040 + J * .01, 1.15),
    batang('rangka', .045, [0, .500, .435], [0, .735, .600], .046 + P * .020 + J * .012, .034, 2.7),
    // kepala
    irisan('kepala', .03, [[-.050, .036, -.030, .040], [-.018, .060, -.062, .063], [.035, .070, -.096, .078], [.085, .064, -.106, .077], [.140, .051, -.099, .064], [.200, .040, -.083, .053], [.255, .033, -.070, .053], [.305, .032, -.068, .061], [.338, .026, -.064, .061], [.360, .012, -.052, .050]], 2.7, KS, KM),
    benjol('kepala', .028, kep(.058, .030, .078), [.026, .024, .036], KM), benjol('kepala', .03, kep(.040, .052, -.012), [.030, .022, .026], KM), benjol('kepala', .035, kep(.046, -.062, .045), [.026, .046, .052], KM), benjol('kepala', .016, kep(.037, -.004, .334), [.022, .021, .024], KM), batang('kepala', .02, kep(0, -.074, .17), kep(0, -.071, .315), .028, .026, .72),
    cekung(.014, kep(.070, .025, .088), [.018, .015, .020], KM), cekung(.008, kep(.038, -.002, .362), [.0115, .0085, .017], KM - .3),
    // kaki depan: tulang belikat, lengan, lutut, tulang kering, buku
    benjol('depan', .055, [.122, .705, .262], [.076, .170, .086], .32), benjol('depan', .05, [.128, .560, .285], [.056, .092, .070], -.18), batang('depan', .035, [.145, .520, .285], [.145, .340, .318], .052, .034, .92), benjol('depan', .022, [.145, .305, .325], [.033, .042, .035]), batang('depan', .022, [.145, .285, .322], [.145, .125, .312], .0225, .0215), benjol('depan', .018, [.145, .098, .310], [.028, .028, .030]), batang('depan', .015, [.145, .086, .316], [.145, .072, .330], .025, .0265),
    // kaki belakang: paha, lutut, betis, tumit, tulang kering
    benjol('blk', .055, [.118, .690, -.425], [.092, .185, .122], .10), benjol('blk', .05, [.142, .560, -.335], [.052, .080, .066]), batang('blk', .045, [.142, .560, -.385], [.142, .395, -.468], .076, .034, 1.12), batang('blk', .02, [.142, .470, -.468], [.142, .372, -.512], .018, .0165), benjol('blk', .022, [.142, .345, -.482], [.029, .046, .036]), batang('blk', .022, [.142, .320, -.476], [.142, .130, -.442], .0240, .0225), benjol('blk', .018, [.142, .098, -.440], [.028, .029, .031]), batang('blk', .015, [.142, .086, -.432], [.142, .072, -.416], .025, .0265),
    // cekungan lapar di depan pinggul dan lekuk belakang bahu
    cekung(.06, [.232, .755, -.245], [.046, .085, .058]), cekung(.05, [.246, .640, .160], [.040, .130, .028]),
    // ekor
    batang('ekor', .02, [0, .850, -.585], [0, .770, -.625], .026, .019), batang('ekor', .015, [0, .770, -.625], [0, .580, -.636], .019, .014), batang('ekor', .012, [0, .580, -.636], [0, .370, -.640], .014, .012),
  ];
  if (P) D.push(benjol('rangka', .06, [0, .935, .285], [.060, .078, .098], -.25)); if (J) D.push(benjol('rangka', .09, [0, .905, .26], [.070, .062, .150]), benjol('rangka', .05, [0, .420, -.13], [.030, .030, .060]));
  if (w.betina) D.push(benjol('rangka', .045, [.030, .405, -.265], [.052, .050, .078])); return D;
}
function* geoSapi(w, dekat) {
  const D = pahatSapi(w), f = medan(D), S = nomor(RB_S), r = new Raga(dekat ? 1 : .5), k1 = dekat ? 1 : 2.1, a = hx(w.a), b = hx(w.b), t = hx(w.t), k = hx(w.k), g = hx(w.g), h = hx(w.h), pink = hx('#c98f7c');
  const bobot = pembobot(D, {
    rangka: p => { const z = p[2], a = halus(-.02, .24, z), b = halus(.35, .50, z), c = halus(.52, .64, z), d = halus(.665, .755, z); return [S.badan, 1 - a, S.dada, a * (1 - b), S.leher, b * (1 - c), S.leher2, c * (1 - d), S.kepala, d]; },
    kepala: p => { const [, y, z] = darKep(p), m = halus(-.040 - z * .035, -.058 - z * .035, y) * halus(.02, .11, z), c = halus(-.04, .03, z + y * .2); return [S.leher2, 1 - c, S.kepala, c * (1 - m), S.rahang, c * m]; },
    depan: p => { const n = p[0] > 0 ? 'L' : 'R', y = p[1], a = halus(.72, .53, y), b = halus(.355, .260, y), c = halus(.115, .070, y); return [S.dada, 1 - a, S['depan1' + n], a * (1 - b), S['depan2' + n], b * (1 - c), S['depan3' + n], c]; },
    blk: p => { const n = p[0] > 0 ? 'L' : 'R', y = p[1], a = halus(.78, .55, y), b = halus(.405, .305, y), c = halus(.115, .070, y); return [S.badan, 1 - a, S['blk1' + n], a * (1 - b), S['blk2' + n], b * (1 - c), S['blk3' + n], c]; },
    ekor: p => { const a = halus(.70, .58, p[1]), b = halus(.48, .37, p[1]), c = halus(.88, .82, p[1]); return [S.badan, 1 - c, S.ekor1, c * (1 - a), S.ekor2, a * (1 - b), S.ekor3, b]; },
  }, { umum: .020, kepala: .012, ekor: .006 });
  const warna = (p, n) => {
    const [x, y, z] = p, ax = abs(x), d1 = derau(z * 5 + 9, y * 5 + x * 3), d2 = derau(z * 17 + x * 9, y * 15 + 4), K = darKep(p), diK = halus(-.05, .02, K[2]) * halus(.60, .68, z), kaki = halus(.42, .36, y);
    let c = aduk(a, b, jepit(d1 * .55 + d2 * .20 - .12 + .35 * halus(.60, .90, y), 0, 1)); c = aduk(c, t, .75 * halus(.52, .40, y) * (1 - kaki) + .35 * halus(.2, .9, -n[1]) * (1 - diK)); c = aduk(c, t, .5 * halus(.10, .04, ax) * kaki);
    if (w.punuk) { c = aduk(c, b, .75 * halus(.18, .40, z) * halus(.52, .72, y) * (.6 + .6 * d1) * (1 - diK * .4)); c = aduk(c, g, .35 * halus(.36, .30, y) * halus(.16, .26, y)); }
    else {
      c = aduk(c, g, .90 * halus(.026, .010, ax + (d2 - .5) * .012) * halus(.82, .87, y) * halus(.55, .30, z)); // garis punggung
      const kaus = halus(.355, .335, y + (d2 - .5) * .030 + (z < 0 ? -.035 : 0)); c = aduk(c, k, kaus); c = aduk(c, g, .30 * halus(.36, .41, y) * halus(.46, .41, y) * halus(.1, .3, z)); // kaus kaki putih, sedikit gelap di atasnya
      const pt = hypot(ax / .105, (y - .690) / .125); c = aduk(c, k, halus(1.08, .88, pt + (d2 - .5) * .22) * halus(-.50, -.545, z) * halus(-.05, -.35, n[2])); // pantat putih
    }
    if (diK > .01) { // muka: dahi lebih gelap, lingkar moncong putih, kulit moncong hitam basah
      const [, Y, Z] = K; c = aduk(c, b, .55 * halus(-.01, .05, Y) * halus(.24, .02, Z) * diK * (w.punuk ? .5 : 1)); c = aduk(c, t, .5 * halus(-.03, -.08, Y) * diK); c = aduk(c, k, .92 * halus(.245, .290, Z + (d2 - .5) * .02 - Y * .18) * diK); c = aduk(c, w.punuk ? g : t, .55 * halus(.034, .020, hypot((Y - .024) * 1.3, Z - .088)) * diK);
      c = aduk(c, h, halus(.322, .334, Z + Y * .30 + (Y < -.040 ? -.028 : 0)) * diK); c = aduk(c, [.012, .007, .007], halus(.0050, .0018, abs(Y + .040 + Z * .035)) * halus(.19, .235, Z) * diK * .9); if (hypot(ax - .038, (Y + .002) * 1.2, (Z - .356) * .5) < .0115) c = [.006, .004, .004];
    }
    if (w.betina) { const u = hypot((ax - .02) / .085, (y - .40) / .06, (z + .265) / .10); c = aduk(c, pink, .85 * halus(1.15, .85, u) * halus(.2, .5, -n[1] + .25)); } return c;
  };
  const sifat = (p, n) => { const [, Y, Z] = darKep(p), diK = halus(-.05, .02, Z) * halus(.60, .68, p[2]), basah = halus(.318, .334, Z + Y * .30 + (Y < -.040 ? -.028 : 0)) * diK, bawah = max(halus(.52, .40, p[1]), diK * .85, .55 * halus(.62, .45, p[1])); return [bawah, basah, (1 - basah) * (diK > .5 ? .55 : 1) * (n[1] < -.7 && p[1] < .5 && p[1] > .33 ? .5 : 1)]; };
  const o = { warna, bobot, sifat, teduh: .16, tukar: cermin(RB_S) };
  { kuliti(r, D, [-.30, .30, .335, 1.06, -.70, .735], { ...o, s: .0215 * k1 }); yield; } if (!dekat) { kuliti(r, D, [-.034, .034, .345, .780, -.672, -.596], { ...o, s: .0165, teduh: .05 }); yield; } { kuliti(r, D, [.080, .215, .030, .400, .235, .400], { ...o, s: .0115 * k1, teduh: .08 }); yield; } { kuliti(r, D, [.080, .215, .030, .420, -.560, -.360], { ...o, s: .0115 * k1, teduh: .08 }); yield; } { kuliti(r, D, [-.135, .135, .64, 1.06, .690, 1.05], { ...o, s: .0080 * k1, teduh: .07 }); yield; }
  const nBulu = r.d.i.length, K = S.kepala, wb = p => warna(p, [0, 0, 1]);
  r.di(...KS, KM, 0, 0, q => {
    mata(q, { p: [.0555, .0265, .087], hadap: 1.18, naik: .10, R: .0242, a: .74, b: .54, luar: 1.9, warna: '#2a150b', bulu: () => aduk(hx(w.a), hx(w.b), w.punuk ? .45 : .6), tepi: '#0e0807', jenis: 0, tulang: K, kedip: S.kedip });
    for (const s of [-1, 1]) {
      if (dekat) for (let i = 0; i < 7; i++) { const e = (i / 6 - .5) * 1.25; q.di(s * .0555, .0265, .087, -.10, s * 1.18, 0, m => m.tabung([[sin(e) * .0150, .0125 - abs(e) * .003, .0215, .0008, .0008], [sin(e) * .0205, .0165, .0310, .0006, .0006], [sin(e) * .0245, .0235, .0350, .0002, .0002]], { j: 'polos', w: '#120a08', b: K, nu: 3, nv: 3 })); }
      const T = S['telinga' + (s > 0 ? 'L' : 'R')]; q.di(s * .060, .040, -.012, -.10, s * .30, -s * (1.62 + (w.lebar ? .28 : 0)), e => { telinga(e, s, { L: .150 + (w.lebar ? .045 : 0), lebar: v => .043 * pow(sin(PI * min(.985, .13 + v * .87)), .72) + .002, cekung: .85, gulung: 1.15, lengkung: .012, tebal: .0055, b: T, luar: (u, v) => aduk(a, b, .4 + .4 * v), dalam: (u, v) => aduk(aduk(hx('#96705c'), k, .50 * halus(.30, .60, abs(u - .5) * 2) * (.5 + .5 * sin(v * 70 + u * 9)) * halus(.95, .5, v)), b, halus(.66, .98, abs(u - .5) * 2) * .9) }); });
      const e = w.jantan ? 1.75 : w.punuk ? .75 : 1; q.tabung([[s * .044, .058, -.030, .0205, .0205], [s * (.044 + .032 * e), .070 + .030 * e, -.036, .0175, .0175], [s * (.044 + .052 * e), .070 + .072 * e, -.022, .0125, .0125], [s * (.044 + .046 * e), .070 + .112 * e, .002 * e, .0070, .0070], [s * (.044 + .030 * e), .070 + .138 * e, .018 * e, .0018, .0018]], { j: 'licin', w: (u, v) => gelap(aduk(aduk(hx('#5d4a3a'), hx('#b9a484'), halus(.02, .40, v)), hx('#1c1410'), halus(.55, .95, v)), .90 + .10 * sin(v * 60) * halus(.6, .1, v)), b: K, nu: 10, nv: 14 });
    }
    // jambul dahi
    for (let i = 0; i < (dekat ? 16 : 6); i++) { const e = (i / (dekat ? 15 : 5) - .5) * 2, m = i % 2; q.di(e * .038, .062 - m * .006, -.030 + m * .014, 1.35 + m * .20 + (i % 3) * .10, e * .55, 0, z => z.bulu(.062 - abs(e) * .014 + (i % 3) * .006, .0115, { j: 'satwa', l: 1, ...bulat({ panjang: 0 }), w: (u, v) => aduk(a, b, .30 + .5 * v + (i % 2) * .2), b: K, nv: 5, lengkung: -.22, tumpul: .8 })); }
  });
  // kuku belah dua dan taji
  for (const [N, s] of [['L', 1], ['R', -1]]) for (const [x, z, B] of [[.145, .332, S['depan3' + N]], [.142, -.414, S['blk3' + N]]]) {
    for (const e of [-1, 1]) r.di(s * x + e * .0165, 0, z, 0, e * .10, 0, q => q.kisi(dekat ? 10 : 7, dekat ? 6 : 3, (u, v, p) => { const a = u * TAU, t = v < .16 ? v / .16 : 1, y = v < .16 ? .064 : campur(.064, 0, (v - .16) / .84), c = 1 - y / .064, lx = campur(.0145, .0190, c) * t, lz = campur(.026, .040, c) * t; p[0] = sin(a) * lx; p[1] = y - .022 * max(0, -cos(a)) * (1 - c) * t; p[2] = cos(a) * lz * (cos(a) > 0 ? 1.05 : .78) + .012 * c; }, { j: 'licin', w: (u, v) => aduk(hx('#3a2c25'), hx('#15100e'), halus(.2, .9, v) + .25 * sin(v * 26)), b: B, tetapV: 1 }));
    if (dekat) for (const e of [-1, 1]) r.bola(s * x + e * .017, .076, z - .046, .0085, .012, .0085, { j: 'licin', w: '#241a16', b: B, nu: 6, nv: 5 });
  }
  if (w.betina && dekat) for (const s of [-1, 1]) for (const z of [-.225, -.300]) r.tabung([[s * .036, .368, z, .0125, .0125], [s * .038, .345, z, .0105, .0105], [s * .039, .325, z + .002, .0085, .0085]], { j: 'kulit', w: '#b97f6e', b: S.badan, nu: 7, nv: 4 });
  // rumbai ekor
  for (let i = 0; i < (dekat ? 18 : 7); i++) { const e = i * 2.399, m = .35 + .65 * ((i * 7 % 11) / 11), L = .20 + .05 * ((i * 5 % 7) / 7); r.tabung([[0, .405 - m * .035, -.640, .010, .007], [sin(e) * .024 * m, .35 - L * .2, -.640 + cos(e) * .024 * m, .0125, .007], [sin(e) * .020 * m, .37 - L, -.640 + cos(e) * .020 * m, .001, .001]], { j: 'satwa', l: 1, ...bulat({ panjang: 0 }), w: (u, v) => aduk(gelap(g, w.punuk ? .35 : 1.5), gelap(g, w.punuk ? .2 : .8), derau(i * 3.1, v * 4)), b: S.ekor3, nu: 5, nv: 6 }); }
  // tali leher mengikuti kulit, dengan genta kayu
  if (w.kl) {
    const C = [0, .795, .470], n = [0, .437, .899], sumbu = [0, .899, -.437], jari = e => { const ux = sin(e), uy = cos(e) * sumbu[1], uz = cos(e) * sumbu[2]; let t = .06; for (let i = 0; i < 40; i++) { const d = f(ux * t, C[1] + uy * t, C[2] + uz * t); if (abs(d - .004) < .0008) break; t += (d < .004 ? max(.002, -d + .004) : -(d - .004) * .6) * .9; t = jepit(t, .04, .30); } return [ux * t, C[1] + uy * t, C[2] + uz * t, ux, uy, uz]; };
    const N = dekat ? 36 : 16, L = Array.from({ length: N + 1 }, (_, i) => jari(i / N * TAU)); r.kisi(N, dekat ? 7 : 4, (u, v, p) => { const q = L[round(u * N)], e = v * TAU, c = cos(e) * .0085, d = sin(e) * .0110; for (let i = 0; i < 3; i++) p[i] = q[i] + q[3 + i] * c + n[i] * d; }, { j: 'benang', w: (u, v) => gelap(hx('#a3301d'), .72 + .28 * sin(u * 260 + v * TAU)), b: S.leher, minU: N, tetapV: 1 });
    const B = L[round(N / 2)], by = B[1] - .010, bz = B[2] + .010; r.di(0, by, bz, 0, 0, 0, q => { q.bubut([[0, .010, .008], [-.012, .030, .022], [-.034, .036, .028], [-.066, .040, .033], [-.070, .034, .028]], { j: 'polos', w: (u, v) => gelap(hx('#7a4d28'), .78 + .3 * derau(u * 30, v * 3)), b: S.leher, nu: 16, nv: 8 }); q.bola(0, -.076, 0, .010, .018, .010, { j: 'polos', w: '#3d2717', b: S.leher, nu: 7, nv: 5 }); });
  }
  return [r.jadi(), nBulu];
}

/* ================= kucing ================= */
export const RB_K = [['badan', '', 0, .235, -.12], ['dada', 'badan', 0, .240, .02], ['leher', 'dada', 0, .262, .125], ['kepala', 'leher', 0, .318, .178], ['kedip', 'kepala', 0, .338, .215], ['rahang', 'kepala', 0, .308, .215], ['ekor1', 'badan', 0, .252, -.210], ['ekor2', 'ekor1', 0, .252, -.290], ['ekor3', 'ekor2', 0, .252, -.370], ['ekor4', 'ekor3', 0, .252, -.440]];
for (const [n, s] of [['L', 1], ['R', -1]]) RB_K.push(['telinga' + n, 'kepala', s * .034, .378, .195], ['depan1' + n, 'dada', s * .036, .205, .100], ['depan2' + n, 'depan1' + n, s * .035, .118, .082], ['depan3' + n, 'depan2' + n, s * .034, .026, .100], ['blk1' + n, 'badan', s * .040, .205, -.140], ['blk2' + n, 'blk1' + n, s * .040, .092, -.188], ['blk3' + n, 'blk2' + n, s * .039, .024, -.148]);
const KK = [0, .340, .205]; // tengah kepala kucing
function pahatKucing() {
  const D = [
    irisan('rangka', .014, [[-.232, .250, .212, .014], [-.205, .268, .172, .037], [-.155, .277, .148, .049], [-.085, .270, .147, .050], [0, .263, .143, .050], [.065, .266, .140, .049], [.110, .270, .148, .044], [.145, .264, .172, .034], [.168, .25, .20, .018]], 2.15),
    benjol('rangka', .02, [0, .262, .095], [.022, .018, .035]), batang('rangka', .026, [0, .226, .112], [0, .308, .176], .046, .041), benjol('rangka', .022, [0, .195, .138], [.026, .036, .022]),
    // tengkorak, pipi, dahi, batang hidung, bantalan kumis, dagu
    benjol('kepala', .016, [0, .345, .196], [.0500, .0440, .0500]), benjol('kepala', .018, [.0270, .3260, .2060], [.0265, .0260, .0315]), benjol('kepala', .014, [.018, .366, .226], [.019, .012, .018]), batang('kepala', .013, [0, .352, .232], [0, .3355, .2580], .0145, .0088), benjol('kepala', .0060, [.0105, .3205, .2530], [.0135, .0110, .0130]), benjol('kepala', .008, [0, .3090, .2450], [.0110, .0080, .0120]),
    cekung(.010, [.0245, .3480, .2470], [.0085, .0075, .0080]),
    // kaki depan
    benjol('depan', .018, [.034, .212, .100], [.0200, .0500, .0340], .25), batang('depan', .014, [.037, .185, .096], [.035, .122, .083], .0230, .0155), batang('depan', .010, [.035, .122, .084], [.034, .045, .098], .0155, .0112), benjol('depan', .008, [.034, .0165, .110], [.0165, .0145, .0230]), ...[-.0105, -.0036, .0036, .0105].map((x, i) => benjol('depan', .0030, [.034 + x, .0120, .1255 + (i % 3 ? .0045 : 0)], [.0056, .0085, .0095])),
    // kaki belakang: paha, lutut, betis, tumit, telapak
    benjol('blk', .020, [.038, .200, -.150], [.0290, .0640, .0550], .15), benjol('blk', .016, [.043, .158, -.112], [.0200, .0300, .0260]), batang('blk', .015, [.043, .155, -.122], [.040, .094, -.183], .0235, .0120), benjol('blk', .008, [.040, .088, -.192], [.0095, .0150, .0100]), batang('blk', .009, [.040, .088, -.188], [.039, .030, -.152], .0112, .0108), benjol('blk', .008, [.039, .0155, -.138], [.0160, .0135, .0230]), ...[-.0100, -.0034, .0034, .0100].map((x, i) => benjol('blk', .0030, [.039 + x, .0115, -.1225 + (i % 3 ? .0045 : 0)], [.0054, .0082, .0092])),
    // ekor
    batang('ekor', .020, [0, .254, -.205], [0, .252, -.290], .0165, .0140), batang('ekor', .008, [0, .252, -.290], [0, .252, -.420], .0140, .0132), batang('ekor', .008, [0, .252, -.420], [0, .252, -.500], .0132, .0080),
  ]; return D;
}
// loreng: garis tegak di badan, gelang di kaki dan ekor, tanda M di dahi
const loreng = (x, y, z, c) => {
  const ax = abs(x), g = derau(z * 22 + 3, y * 22 + ax * 14), h = derau(z * 60, y * 60 + x * 40); if (c === 'ekor') return halus(-.15, .45, sin(z * 165 + g * 2)); if (c === 'kaki') return halus(.15, .65, sin(y * 165 + g * 3.5)) * .75 * halus(.030, .06, y);
  if (c === 'kepala') { const dahi = halus(.352, .372, y) * halus(.02, .2, z), m = halus(.30, .75, cos(ax * 330 + (y - .37) * 40)) * dahi, pipi = halus(.40, .80, sin((y + ax * .55 - z * .35) * 250 + g)) * halus(.030, .040, ax) * halus(.250, .225, z), tengkuk = halus(.25, .7, cos(ax * 260)) * halus(.20, .18, z) * halus(.30, .33, y); return max(m, pipi * .8, tengkuk); }
  const punggung = halus(.012, .006, ax + (h - .5) * .006) * halus(.24, .255, y); return max(punggung, halus(.05, .55, sin(z * 142 + (y - .2) * 26 + g * 5.2 + h)) * halus(.150, .175, y) * (.75 + .5 * g));
};
const _put = '#f1eadf', muka = (x, y, z) => max(halus(.0185, .0125, hypot(abs(x) * .62, (y - .318) * 1.0)) * halus(.232, .242, z), halus(.316, .308, y) * halus(.20, .22, z)), liner = (x, y, z) => halus(.0175, .0125, hypot(abs(x) - .0235, (y - .3485) * 1.15)) * halus(.22, .235, z);
const WARNA_KUCING = {
  oren: { mata: '#a07c2c', hidung: '#d98577', telinga: '#e2a797', f: (x, y, z, c) => { let k = aduk(hx('#d98a45'), hx('#e3a566'), .5 * derau(z * 30, y * 30) + .4 * halus(.22, .16, y)); k = aduk(k, hx('#a8511c'), loreng(x, y, z, c) * .88); k = aduk(k, hx('#f0cfa4'), .6 * liner(x, y, z)); return aduk(k, hx(_put), max(muka(x, y, z), c === 'badan' ? halus(.178, .158, y) : 0, c === 'badan' ? halus(.030, .018, abs(x)) * halus(.115, .14, z) * halus(.27, .23, y) : 0, c === 'kaki' ? halus(.050, .036, y + derau(x * 90, z * 50) * .012) : 0)); } },
  belangtiga: { mata: '#86803a', hidung: '#d98a80', telinga: '#e3ab9e', f: (x, y, z, c) => { const u = c === 'kaki' ? .055 : 0, a = derau(z * 13 + 4, y * 11 + x * 15 + 2), b = derau(z * 11 + 31, y * 12 - x * 14 + 8), n = (derau(z * 70, y * 70) - .5) * .05, atas = c === 'kaki' ? halus(.10, .15, y) : c === 'kepala' ? halus(.335, .350, y) : halus(.175, .205, y); let k = hx(_put); k = aduk(k, aduk(hx('#cf7a35'), hx('#a95a22'), .5 * loreng(x, y, z, c)), halus(.49, .52, a + n + u) * atas); k = aduk(k, hx('#1f1a1b'), halus(.55, .58, b + n) * atas); return aduk(k, hx(_put), max(muka(x, y, z), halus(.008, .004, abs(x + .003) - (y - .34) * .05) * halus(.21, .23, z) * (c === 'kepala'))); } },
  hitamputih: { mata: '#a5822c', hidung: '#3a2c2d', telinga: '#b98d86', f: (x, y, z, c) => aduk(aduk(hx('#1b181a'), hx('#2e2826'), derau(z * 24, y * 24) * .7), hx(_put), max(muka(x, y, z), halus(.007 + (.352 - y) * .30, .002 + (.352 - y) * .22, abs(x)) * halus(.225, .24, z) * (c === 'kepala') * halus(.372, .36, y), c === 'badan' ? halus(.172, .156, y + derau(z * 30, x * 30) * .012) : 0, c === 'badan' ? halus(.034, .022, abs(x)) * halus(.112, .135, z) * halus(.285, .245, y) : 0, c === 'kaki' ? halus(.072, .058, y + derau(x * 90, z * 50) * .014) : 0)) },
  abu: { mata: '#7f8246', hidung: '#b0655a', telinga: '#cfa195', f: (x, y, z, c) => { let k = aduk(hx('#8b8074'), hx('#a89b8a'), derau(z * 30, y * 30)); k = aduk(k, hx('#b9ab98'), .6 * halus(.20, .15, y) * (c === 'badan')); k = aduk(k, hx('#2b2623'), loreng(x, y, z, c) * .90); k = aduk(k, hx('#d8cdbd'), .7 * liner(x, y, z)); return aduk(k, hx('#e6ddcf'), max(muka(x, y, z) * .85, c === 'badan' ? .55 * halus(.165, .150, y) : 0)); } },
};
const BENTUK_K = {}; // keempat kucing berbentuk sama: kulitnya dipahat sekali, lalu diwarnai ulang
function* geoKucing(w, dekat) {
  const simpan = BENTUK_K[dekat], D = simpan ? [] : pahatKucing(), S = nomor(RB_K), r = new Raga(dekat ? 1 : .5), k1 = dekat ? 1 : 2, dekatG = g => medan(D.filter(b => b.g === g)), fk = dekatG('kepala'), fd = dekatG('depan'), fb = dekatG('blk'), fr = dekatG('rangka');
  const bobot = pembobot(D, {
    rangka: p => { const z = p[2], a = halus(-.09, .05, z), b = halus(.095, .145, z), c = halus(.150, .185, z); return [S.badan, 1 - a, S.dada, a * (1 - b), S.leher, b * (1 - c), S.kepala, c]; },
    kepala: p => { const m = halus(.3130, .3080, p[1]) * halus(.215, .235, p[2]); return [S.kepala, 1 - m, S.rahang, m]; },
    depan: p => { const n = p[0] > 0 ? 'L' : 'R', y = p[1], a = halus(.235, .185, y), b = halus(.140, .100, y), c = halus(.046, .024, y); return [S.dada, 1 - a, S['depan1' + n], a * (1 - b), S['depan2' + n], b * (1 - c), S['depan3' + n], c]; },
    blk: p => { const n = p[0] > 0 ? 'L' : 'R', y = p[1], a = halus(.245, .185, y), b = halus(.112, .078, y), c = halus(.044, .022, y); return [S.badan, 1 - a, S['blk1' + n], a * (1 - b), S['blk2' + n], b * (1 - c), S['blk3' + n], c]; },
    ekor: p => { const z = -p[2], d = halus(.195, .225, z), a = halus(.260, .320, z), b = halus(.340, .400, z), c = halus(.415, .465, z); return [S.badan, 1 - d, S.ekor1, d * (1 - a), S.ekor2, a * (1 - b), S.ekor3, b * (1 - c), S.ekor4, c]; },
  }, { umum: .0070, kepala: .005 });
  const bagian = ([x, y, z]) => { const ax = abs(x); if (z < -.232 && y > .2) return 'ekor'; const a = fk(ax, y, z), b = min(fd(ax, y, z), fb(ax, y, z)), c = fr(ax, y, z); return a < b && a < c + .004 ? 'kepala' : y < .135 || b < c - .012 && y < .185 ? 'kaki' : 'badan'; };
  const warna = (p, n, c) => { let k = w.f(p[0], p[1], p[2], c); if (c === 'kepala') { k = aduk(k, hx(w.hidung), halus(.0062, .0040, hypot(abs(p[0]) * .75, p[1] - .3345)) * halus(.2560, .2600, p[2])); k = gelap(k, 1 - .72 * halus(.0022, .0008, abs(p[1] - .3135 - abs(p[0]) * .12)) * halus(.246, .254, p[2])); } return k; };
  const catat = [], o = { warna, bobot, bagian, tukar: cermin(RB_K), rekam: (P, N, c, ao) => catat.push([P, N, c, ao]), teduh: .045, sifat: (p, n, c) => { const m = c === 'kepala'; return [c === 'kaki' ? 1 : m ? halus(.24, .20, p[2]) * .35 + .3 : c === 'badan' ? .25 * halus(.2, .15, p[1]) : 0, 0, c === 'kaki' ? campur(.35, .8, halus(.05, .16, p[1])) : m ? campur(.22, .85, halus(.245, .205, p[2])) : c === 'ekor' ? 1.15 : 1 + .4 * halus(.17, .15, p[1])]; } };
  if (simpan) { const d = r.d; for (const k in simpan.d) for (const v of simpan.d[k]) d[k].push(v); for (const [P, N, c, ao] of simpan.catat) { const w = warna(P, N, c); d.c.push(w[0] * ao, w[1] * ao, w[2] * ao); } }
  else { { kuliti(r, D, [-.085, .085, .118, .304, -.262, .226], { ...o, s: .0078 * k1 }); yield; } { kuliti(r, D, [-.032, .032, .218, .286, -.516, -.246], { ...o, s: .0072 * (dekat ? 1 : 1.5) }); yield; } for (const z of [[.058, .150], [-.215, -.098]]) { kuliti(r, D, [.0085, .066, -.004, .134, ...z], { ...o, s: .0046 * k1, teduh: .025 }); yield; } { kuliti(r, D, [-.066, .066, .270, .404, .138, .278], { ...o, s: .0042 * k1, teduh: .022 }); yield; } const d = r.d; BENTUK_K[dekat] = { catat, d: Object.fromEntries(Object.entries(d).filter(([k, v]) => Array.isArray(v) && k !== 'c').map(([k, v]) => [k, v.slice()])) }; }
  const nBulu = r.d.i.length, K = S.kepala;
  mata(r, { p: [.0226, .3478, .2312], hadap: .40, naik: .04, miring: .24, R: .0142, a: .80, b: .56, luar: 1.55, tenggelam: .90, warna: w.mata, bulu: p => w.f(p[0], p[1], p[2], 'kepala'), tepi: '#1a1110', jenis: 1, tulang: K, kedip: S.kedip });
  // cuping hidung segitiga
  r.kisi(12, 6, (u, v, p) => { const a = u * TAU, t = v * 1.45, sx = sin(a), y = cos(a); p[0] = sin(t) * sx * .0068 * (y > 0 ? 1 : .55 + .45 * (1 + y)); p[1] = .3345 + sin(t) * y * .0046 - (y < 0 ? .001 : 0); p[2] = .2640 + cos(t) * .0048 - abs(p[0]) * .25; }, { j: 'satwa', l: 0, ...bulat({ basah: .75 }), w: (u, v) => gelap(hx(w.hidung), 1 - .6 * halus(.35, .1, abs(v - .75)) * halus(.35, .2, abs(abs(u - .5) - .28))), b: K, minU: 8, minV: 4 });
  for (const s of [-1, 1]) {
    const T = S['telinga' + (s > 0 ? 'L' : 'R')]; r.di(s * .0315, .3685, .1980, -.10, s * .42, -s * .30, q => { telinga(q, s, { L: .0560, lebar: v => .0225 * pow(1 - v, .72) + .0012, cekung: .75, gulung: 1.20, lengkung: .004, tebal: .0028, b: T, nu: 10, nv: 9, luar: (u, v, p) => w.f(p[0], p[1], .16, 'kepala'), dalam: (u, v, p) => aduk(gelap(hx(w.telinga), .55 + .45 * v), w.f(p[0], p[1], .16, 'kepala'), halus(.62, .95, abs(u - .5) * 2)) }); if (dekat) for (let i = 0; i < 6; i++) q.di(s * -.012 + i * s * .0022, .004 + i * .0015, -.002, .25, 0, s * (-.45 + i * .10), m => m.bulu(.030 - i * .0015, .0032, { j: 'satwa', l: 1, ...bulat({ panjang: 0 }), w: '#efe6da', b: T, nv: 3, lengkung: -.15 })); });
    if (dekat) { for (const [y, a, L] of [[.3245, .20, .058], [.3215, .06, .064], [.3185, -.08, .062], [.3155, -.22, .052], [.3265, .34, .046]]) r.tabung([[s * .0150, y, .2585, .00055, .00055], [s * (.015 + L * .5), y + a * L * .35, .2590, .00045, .00045], [s * (.015 + L), y + a * L * .45 - .006, .2420, .00015, .00015]], { j: 'polos', w: '#f7f0e4', b: K, nu: 3, nv: 5 }); for (const e of [0, 1]) r.tabung([[s * (.020 + e * .004), .366, .236, .0004, .0004], [s * (.028 + e * .006), .386 - e * .004, .240, .0003, .0003], [s * (.038 + e * .006), .396 - e * .008, .232, .0001, .0001]], { j: 'polos', w: '#f7f0e4', b: K, nu: 3, nv: 3 }); }
  }
  return [r.jadi(), nBulu];
}

/* ================= bahan =================
   aJ.x = jenis: 10 kulit berbulu, 7 mata, 8 licin, 9 benang, 0 kulit, 1 polos. Untuk kulit berbulu: aJ.y = arah rebah bulu (0 ke belakang, 1 ke bawah), uv = (basah, panjang bulu). */
const bahanSatwa = (rapat, lapis) => {
  const m = rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: lapis ? THREE.FrontSide : THREE.DoubleSide }), {
    rim: .20, uniforms: { uRapat: { value: rapat }, uPanjang: { value: lapis || 0 } },
    vPars: `attribute vec2 aJ; ${lapis ? 'attribute float aLapis; varying float vL; uniform float uPanjang;' : ''} varying vec2 vJ, vT; varying vec3 vB, vN0;`,
    vBody: `vJ = aJ; vT = uv; vB = position; vN0 = normal; ${lapis ? 'vL = aLapis; { float pj = uPanjang*uv.y*aLapis; vec3 rb = mix(vec3(0.,-.35,-1.), vec3(0.,-1.,-.15), aJ.y); rb -= normal*dot(rb,normal); transformed += normal*pj + rb*pj*aLapis*.75; }' : ''}`,
    fPars: `varying vec2 vJ, vT; varying vec3 vB, vN0; ${lapis ? 'varying float vL;' : ''} uniform float uRapat; float serat = .5;
      float helaiSatwa(vec3 p, vec3 n, float bw, float F, float A) { vec3 w = n*n; w *= w; w /= w.x+w.y+w.z; vec2 g = (texture2D(uNoise, vec2(p.z+p.x*.7, p.y)*F*.045).rg-.5)*.05; float a = mix(texture2D(uNoise, vec2(p.y*F, p.z*F*A)+g*F*.02).r, texture2D(uNoise, vec2(p.z*F, p.y*F*A)+g*F*.02).r, step(.5, bw + (g.x*3.))); float c = a*w.x + texture2D(uNoise, vec2(p.x*F, p.z*F*A)+g.yx).r*w.y + texture2D(uNoise, vec2(p.x*F, p.y*F*A)+g).r*w.z; return clamp(c, 0., 1.); }`,
    warna: `{ float j = vJ.x; vec3 k = diffuseColor.rgb; vec3 n0 = normalize(vN0);
      ${lapis ? `{ vec3 a = abs(n0); vec2 q = a.x > a.y && a.x > a.z ? vB.zy : a.y > a.z ? vB.xz : vB.xy; q *= uRapat*7.5; vec2 ic = floor(q); vec3 hh = fract(vec3(ic.xyx)*vec3(.1031,.1030,.0973)); hh += dot(hh, hh.yxz+33.33); hh = fract((hh.xxy+hh.yzz)*hh.zyx); vec2 o = fract(q)-.5-(hh.xy-.5)*.5; if (vL > .55+.45*hh.z || length(o) > .52*(1.08-vL)) discard; k *= .82+.28*vL; k *= .92+.16*hh.y; serat = hh.y; }` : ''}
      if (j > 9.5) { float hl = ${lapis ? 'serat' : 'helaiSatwa(vB, n0, vJ.y, uRapat, .16)'}, bs = texture2D(uNoise, vec2(vB.z+vB.x, vB.y)*uRapat*.05).g; serat = hl; float kr = 1.-vT.x; k *= mix(1., mix(1., .78+.44*hl, smoothstep(9., 2.5, vViewPosition.z*uRapat*.05))*(.90+.20*bs), kr); if (vT.x > .02) { float br = texture2D(uNoise, (vB.xy+vB.zz*.6)*uRapat*.62).g; k *= mix(1., .55+.95*br, vT.x); } }
      else if (j > 8.5) k *= .75+.5*texture2D(uNoise, vB.xy*22.+vB.z*13.).r;
      else if (j > 6.5 && j < 7.5) { float a = vT.x*6.28318, r = vT.y; vec2 q = r*vec2(cos(a), sin(a)); vec3 ir = k*(.70+.75*texture2D(uNoise, vec2(vT.x*2., r*.10)).r); float lb = fwidth(r)*1.2+.015;
        if (vJ.y > .5) { ir *= mix(1.05, .45, smoothstep(.15,.62,r)); ir = mix(ir, ir*vec3(1.35,1.02,.55), smoothstep(.42,.20,r)*.6); float pp = length(q*vec2(3.1,1.80)); k = mix(ir, vec3(.006), 1.-smoothstep(1.-lb*4., 1.+lb*4., pp)); k *= 1.-.88*smoothstep(.62-lb,.70+lb,r); }
        else { float pp = length(q*vec2(2.3,3.7)); k = mix(ir, vec3(.006), 1.-smoothstep(.75, 1.15, pp)); k = mix(k, vec3(.008,.005,.004), smoothstep(.50,.60,r)); k = mix(k, vec3(.30,.24,.21), smoothstep(.80,.92,r)*.6); } }
      else k *= .90+.20*texture2D(uNoise, vB.xy*9.+vB.z*7.).r;
      diffuseColor.rgb = k; }`,
    akhir: `{ float j = vJ.x; vec3 k = diffuseColor.rgb, V = normalize(vViewPosition), S = normalize((viewMatrix*vec4(uSurya,0.)).xyz), H = normalize(S+V), A = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
      float nl = dot(normal,S), nv = saturate(dot(normal,V)), nh = saturate(dot(normal,H)), siang = 1.-.75*uMalam, langit = .5+.5*dot(normal,A);
      outgoingLight += k*.08*nv;
      if (j > 9.5) { float bl = 1.-vT.x; // bulu pendek berkilau memanjang; kulit basah berkilau tajam
        outgoingLight += (k*1.1+vec3(.045,.036,.026))*pow(nh, 7.)*(.25+1.1*serat)*.34*bl*smoothstep(-.15,.35,nl)*siang; outgoingLight += (k*.8+vec3(.06,.05,.04))*pow(1.-nv,3.)*(.20+.40*langit)*bl*siang*min(1., vT.y*3.+.08); outgoingLight += vec3(1.,.93,.82)*(pow(nh,46.)*.42+.055*smoothstep(.55,1.,langit)*pow(1.-nv,2.))*vT.x*siang; }
      else if (j > 7.5 && j < 8.5) outgoingLight += (k*.5+vec3(.10))*(pow(nh,30.)*.8+.10*langit)*siang;
      else if (j > 6.5 && j < 7.5) { vec3 R = reflect(-V, normal); float sk = smoothstep(.15,.75, dot(R,A)), kl = pow(saturate(dot(R,S)), 220.); outgoingLight = mix(outgoingLight, k*1.15, .55); outgoingLight += vec3(.55,.66,.78)*sk*(.035+.40*pow(1.-nv,3.))*siang; float jd = pow(saturate(dot(R, normalize(vec3(-.30,.52,.80)))), 240.); outgoingLight += vec3(1.,.97,.90)*(kl*1.3+jd*.95)*mix(1.,.5,uMalam); }
      else if (j < .5) outgoingLight += k*vec3(.30,.16,.11)*smoothstep(-.4,.2,nl)*.6*siang;
      outgoingLight *= mix(vec3(1.), mix(vec3(.80,.80,.88), vec3(1.06,1.03,.98), smoothstep(-.35,.45,nl)), siang); }`,
  });
  // bayangan yang diterima digeser ke arah matahari, sama seperti tokoh, supaya hewan tidak membayangi badannya dengan petak kasar
  const asal = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { asal(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uSurya;').replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace(/worldPosition \+ vec4\( shadowWorldNormal/g, 'worldPosition + vec4(uSurya*.60, 0.) + vec4( shadowWorldNormal')); };
  const kunci = m.customProgramCacheKey; m.customProgramCacheKey = () => kunci.call(m) + 'satwa' + (lapis ? 'L' : ''); return m;
};
export const BAHAN_SATWA = { sapi: bahanSatwa(34), kucing: bahanSatwa(120) };
const BAHAN_BULU = { sapi: bahanSatwa(50, .0042), kucing: bahanSatwa(118, .0078) }, LAPIS_BULU = { sapi: 4, kucing: 8 };

/* ================= pemakaian ================= */
const GEO = {};
const antre = [], habiskan = g => { let r; do r = g.next(); while (!r.done); return r.value; }; let jalan = 0;
/** Memahat jala dekat dicicil sedikit-sedikit sesudah permainan tampil, supaya waktu muat tidak bertambah lama. */
function cicil() { const E = antre[0]; if (!E) { jalan = 0; return; } E.lengkapi(1); if (E.dekat) antre.shift(); setTimeout(cicil, 40); }
/** Bentuk satu jenis dan warna: { jauh, dekat, bulu, lengkapi() }. dekat dan bulu kosong sampai selesai dipahat; lengkapi() menuntaskannya seketika. */
export function geoSatwa(jenis, rupa) {
  const kunci = jenis + rupa; if (GEO[kunci]) return GEO[kunci]; const buat = jenis === 'sapi' ? d => geoSapi(WARNA_SAPI[rupa], d) : d => geoKucing(WARNA_KUCING[rupa], d), N = LAPIS_BULU[jenis]; let g;
  const E = { jauh: habiskan(buat(false))[0], dekat: null, bulu: null, lengkapi(cicilan) {
    if (E.dekat) return; g ||= buat(true); let hasil; if (cicilan) { const r = g.next(); if (!r.done) return; hasil = r.value; } else hasil = habiskan(g); const [dekat, n] = hasil, bulu = new THREE.InstancedBufferGeometry();
    for (const a in dekat.attributes) bulu.setAttribute(a, dekat.attributes[a]); bulu.setIndex(new THREE.BufferAttribute(dekat.index.array.slice(0, n), 1)); bulu.setAttribute('aLapis', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N }, (_, i) => (i + 1) / N), 1)); bulu.instanceCount = N; E.bulu = bulu; E.dekat = dekat;
  } }; antre.push(E); if (!jalan) jalan = setTimeout(cicil, 200); return GEO[kunci] = E;
}
/** Selubung bulu yang menempel pada jala hewan dan ikut rangkanya. */
export function pasangBulu(jala, jenis, bulu) { const m = new THREE.SkinnedMesh(bulu, BAHAN_BULU[jenis]); m.bind(jala.skeleton, jala.bindMatrix); m.boundingSphere = jala.boundingSphere; m.castShadow = false; m.receiveShadow = true; m.visible = false; jala.parent.add(m); return m; }
