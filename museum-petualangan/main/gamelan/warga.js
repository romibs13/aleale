// Penari dan warga di serambi. Penari bergerak hanya saat alat dipukul; tiap alat memunculkan sikap yang berbeda.
import * as THREE from 'three';
import { buatTokoh, animasiTokoh, RUPA, BAHAN_TOKOH } from '../../js/tokoh.js';
import { U as DU } from '../../js/dunia.js';
import { jepit, campur, halus, acak } from './alat.js';

const PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, abs, exp } = Math;
// Busana Dayak dari museum, hanya warna rompi dan urutan rupa yang dibedakan supaya barisan tidak seragam.
Object.assign(RUPA, { gPutri1: { ...RUPA.dayakP }, gPutri2: { ...RUPA.dayakP2, baju: '#7a1420' }, gPutri3: { ...RUPA.dayakP, baju: '#201412', kulit: RUPA.dayakP2.kulit, rambut: 'panjang' }, gPutra1: { ...RUPA.dayakL }, gPutra2: { ...RUPA.dayakL, baju: '#6e1a16', warnaTopi: '#d99a22', tinggi: 1.05 } });
const PENARI = ['gPutri1', 'gPutra1', 'gPutri2', 'gPutra2', 'gPutri3', 'gPutra1', 'gPutri1', 'gPutri2'], WARGA = ['apai', 'gPutri2', 'penjual3', 'tabib', 'gPutri3', 'penjual3', 'gPutra2', 'gPutri1'];
// Tempat menari: dua baris berselang supaya semua wajah tampak dari tempat pemain.
const TEMPAT = [[-.62, -3.35], [.62, -3.35], [-1.80, -3.95], [1.80, -3.95], [0, -4.75], [-1.22, -5.35], [1.22, -5.35], [0, -6.25]];
const DUDUK = [[-2.75, -4.05, 1.15], [2.75, -1.95, -1.0], [-2.80, -5.55, 1.2], [2.90, -3.35, -1.2], [-2.45, -7.35, .9], [2.95, -4.75, -1.3], [.85, -8.0, -.1], [2.75, -6.35, -1.1]];

/* ---------- sikap ----------
   Tangan ditulis sebagai titik di ruang dada, kaki sebagai sudut. s: sisi -1..1, berganti tiap pukulan. */
const kosong = () => ({ hL: [0, 0, 0], hR: [0, 0, 0], tL: [0, 0], tR: [0, 0], pL: [0, 0, 0], pR: [0, 0, 0], lL: 0, lR: 0, kL: 0, kR: 0, pg: [0, 0, 0], pr: [0, 0, 0], dd: [0, 0, 0], kp: [0, 0, 0], x: 0 });
const cermin = (o, s, f) => { const a = f(s), b = f(-s); o.hL = [a.h[0], a.h[1], a.h[2]]; o.hR = [-b.h[0], b.h[1], b.h[2]]; o.tL = [a.t[0], a.t[1]]; o.tR = [b.t[0], -b.t[1]]; o.pL = [a.p[0], a.p[1], a.p[2]]; o.pR = [b.p[0], -b.p[1], -b.p[2]]; o.lL = a.l; o.lR = b.l; o.kL = a.k; o.kR = b.k; };
const SIKAP = [
  s => { const o = kosong(); cermin(o, s, q => ({ h: [.475, 1.13 + q * .07, .05], t: [-.35, .55], p: [-.42 - .10 * max(0, q), .20, .24], l: .72 + .16 * max(0, q), k: -.32 })); o.pg = [.04, -s * .10, 0]; o.dd = [-.06, s * .22, 0]; o.kp = [-.10, -s * .18, 0]; return o; }, // Ketawak: badan terbuka lebar
  s => { const o = kosong(); cermin(o, s, q => ({ h: [.40, .86 + q * .03, .17], t: [-.75, .55], p: [-.80 + q * .10, .26, .16], l: 1.32, k: -.55 })); o.pg = [.12, 0, 0]; o.pr = [.05, 0, 0]; o.dd = [.02, s * .34, 0]; o.kp = [-.12, s * .20, s * .10]; return o; }, // Gamelan: merendah
  s => { const o = kosong(), u = halus(-1, 1, s), v = 1 - u; const naik = [.335, 1.29, .09], turun = [.385, .90, .15], c = (a, b, k) => a.map((n, i) => campur(n, b[i], k)); const L = c(turun, naik, u), R = c(turun, naik, v); o.hL = L; o.hR = [-R[0], R[1], R[2]]; o.tL = [campur(-.6, -.15, u), .5]; o.tR = [campur(-.6, -.15, v), -.5]; o.pL = [-.12 - .34 * v, .18, .10 + .10 * v]; o.pR = [-.12 - .34 * u, -.18, -.10 - .10 * u]; o.lL = .20 + .62 * v; o.lR = .20 + .62 * u; o.kL = -.08 + .12 * v; o.kR = -.08 + .12 * u; o.pg = [0, 0, -s * .12]; o.pr = [0, 0, s * .14]; o.dd = [0, 0, s * .16]; o.kp = [0, 0, -s * .16]; o.x = s * .035; return o; }, // Nong-neng: mengayun
  s => { const o = kosong(); cermin(o, s, q => ({ h: [.215 + .02 * q, 1.345, .09], t: [-.55, .75], p: [-.06, .06, .03], l: .12, k: .42 })); o.pg = [-.02, s * .16, 0]; o.dd = [-.10, s * .20, 0]; o.kp = [-.16, -s * .10, 0]; return o; }, // Ngamondi: berjinjit, tangan di atas
  s => { const o = kosong(), u = max(0, s), v = max(0, -s); o.hL = [.30, 1.00 + .10 * u, .235]; o.hR = [-.30, 1.00 + .10 * v, .235]; o.tL = [-.4, .3]; o.tR = [-.4, -.3]; o.pL = [-.16 - 1.05 * u, .16, .10]; o.pR = [-.16 - 1.05 * v, -.16, -.10]; o.lL = .34 + 1.10 * u; o.lR = .34 + 1.10 * v; o.kL = -.16 + .28 * u; o.kR = -.16 + .28 * v; o.pg = [.02, 0, s * .06]; o.dd = [.06, -s * .28, 0]; o.kp = [-.04, s * .16, 0]; o.x = -s * .03; return o; } // Gonak'ng: menghentak
];
const LOMPAT = (() => { const o = kosong(); cermin(o, 0, () => ({ h: [.33, 1.32, .02], t: [-.2, .4], p: [-.62, .30, .26], l: 1.25, k: .45 })); o.dd = [-.14, 0, 0]; o.kp = [-.22, 0, 0]; return o; })(), TEKUK = (() => { const o = kosong(); cermin(o, 0, () => ({ h: [.34, .80, -.02], t: [-.4, .3], p: [-1.02, .22, .14], l: 1.72, k: -.70 })); o.pg = [.30, 0, 0]; o.dd = [.10, 0, 0]; o.kp = [-.20, 0, 0]; return o; })();
const SORAK = s => { const o = kosong(); cermin(o, s, q => ({ h: [.30 + q * .03, 1.335, .04], t: [-.1, .3], p: [-.26 - .20 * max(0, q), .14, .10], l: .46 + .30 * max(0, q), k: -.18 })); o.dd = [-.10, s * .12, 0]; o.kp = [-.12, 0, s * .12]; return o; };
const TEPUK = b => { const o = kosong(); o.hL = [campur(.022, .17, b), 1.04, .27 - .02 * b]; o.hR = [-o.hL[0], 1.04, o.hL[2]]; o.tL = [-.5, 0]; o.tR = [-.5, 0]; o.pL = [-.16, .16, .09]; o.pR = [-.16, -.16, -.09]; o.lL = o.lR = .28; o.kL = o.kR = -.12; o.kp = [.03 - .05 * b, 0, 0]; return o; };
/* Peredam dua tingkat untuk sikap: gerak mulai pelan, melaju, lalu berhenti pelan. Pinggul dan kaki memimpin; dada, tangan, pergelangan, dan kepala menyusul. */
const SUSUL = { pg: 1.05, pr: .95, dd: .82, kp: .60, hL: .80, hR: .74, tL: .50, tR: .50, pL: 1, pR: 1, lL: 1, lR: 1, kL: .95, kR: .95, x: .85 };
const saring = (d, tuju, dt, r) => { const A = d.s1 ||= salin(tuju), B = d.s2 ||= salin(tuju); for (const n in SUSUL) { const k = 1 - exp(-dt * r * SUSUL[n]), t = tuju[n]; if (typeof t === 'number') { A[n] += (t - A[n]) * k; B[n] += (A[n] - B[n]) * k; } else for (let i = 0; i < t.length; i++) { A[n][i] += (t[i] - A[n][i]) * k; B[n][i] += (A[n][i] - B[n][i]) * k; } } return B; };
const salin = o => { const q = {}; for (const n in SUSUL) q[n] = typeof o[n] === 'number' ? o[n] : o[n].slice(); return q; };
/** Alun halus yang tidak pernah berhenti: pinggul berayun, lutut mengenjut, pergelangan tangan menyusul. f: fase, k: kuat 0..1. */
const alun = (o, f, k) => { const s = sin(f), c = cos(f), e = .5 - .5 * cos(f * 2); o.x += s * .022 * k; o.pg[2] -= s * .055 * k; o.pr[2] += s * .050 * k; o.dd[2] += sin(f - .5) * .050 * k; o.dd[1] += sin(f - .7) * .060 * k; o.kp[2] -= sin(f - 1.0) * .060 * k; o.kp[1] += sin(f * .5) * .050 * k; o.hL[0] += c * .014 * k; o.hR[0] += c * .014 * k; o.hL[1] += sin(f - .8) * .036 * k; o.hR[1] -= sin(f - .8) * .036 * k; o.tL[0] += sin(f - 1.7) * .26 * k; o.tR[0] -= sin(f - 1.7) * .26 * k; o.tL[1] += cos(f - 1.7) * .12 * k; o.tR[1] += cos(f - 1.7) * .12 * k; for (const [l, p, t, q] of [['lL', 'pL', 'kL', 1], ['lR', 'pR', 'kR', -1]]) { const b = (e * .13 + max(0, -q * s) * .10) * k; o[l] += b; o[p][0] -= b * .5; o[t] -= b * .5; } return o; };
const aduk = (o, a, k) => { for (const n in o) { const v = o[n]; if (typeof v === 'number') o[n] = v + (a[n] - v) * k; else for (let i = 0; i < v.length; i++) v[i] += (a[n][i] - v[i]) * k; } return o; };

const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _w = new THREE.Vector3(), _x = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
/** Lengan dari titik telapak; siku dihitung sendiri. */
function raih(b, n, h, k) {
  const s = n === 'L' ? 1 : -1, a = .19, c = .21; _t.set(h[0] - s * .15, h[1] - 1, h[2]); const d = jepit(_t.length(), .08, .392); _t.normalize(); const atas = halus(1.08, 1.25, h[1]); _w.set(s * campur(.55, 1, atas), campur(-.7, -.15, atas), campur(-.55, -.25, atas)).addScaledVector(_t, 0); _w.addScaledVector(_t, -_w.dot(_t)).normalize();
  const ca = jepit((a * a + d * d - c * c) / (2 * a * d), -1, 1), e = PI - Math.acos(jepit((a * a + c * c - d * d) / (2 * a * c), -1, 1)); _u.copy(_t).multiplyScalar(ca).addScaledVector(_w, Math.sqrt(1 - ca * ca)); _x.copy(_t).addScaledVector(_u, -_t.dot(_u)).normalize(); _u.negate(); _w.crossVectors(_u, _x); _m.makeBasis(_w, _u, _x); _q.setFromRotationMatrix(_m); const q = b['siku' + n].rotation; b['lengan' + n].quaternion.slerp(_q, k); q.x = campur(q.x, -e, k);
}
const tuju = (r, a, k) => { r.x = campur(r.x, a[0], k); r.y = campur(r.y, a[1], k); r.z = campur(r.z, a[2], k); };
/** Pasang sikap pada rangka dengan bobot k, y: tinggi lompatan. */
function pasang(t, o, k, y) {
  const b = t.b; raih(b, 'L', o.hL, k); raih(b, 'R', o.hR, k); for (const [n, h] of [['L', o.tL], ['R', o.tR]]) { const r = b['tangan' + n].rotation; r.x = campur(r.x, h[0], k); r.z = campur(r.z, h[1], k); } tuju(b.pahaL.rotation, o.pL, k); tuju(b.pahaR.rotation, o.pR, k); for (const n of ['L', 'R']) { const l = b['lutut' + n].rotation, f = b['kaki' + n].rotation; l.x = campur(l.x, o['l' + n], k); f.x = campur(f.x, o['k' + n], k); } tuju(b.pinggul.rotation, o.pg, k); tuju(b.perut.rotation, o.pr, k); tuju(b.dada.rotation, o.dd, k); tuju(b.kepala.rotation, o.kp, k * .9);
  // pinggul mengikuti kaki terendah supaya telapak menapak
  const pg = b.pinggul.rotation; let rendah = 0; for (const [n, q] of [['L', 1], ['R', -1]]) { const h = b['paha' + n].rotation, a = pg.x + h.x, l = a + b['lutut' + n].rotation.x, e = l + b['kaki' + n].rotation.x, z = cos(h.z + pg.z), my = -.02 + q * .072 * sin(pg.z) - .27 * cos(a) * z - .28 * cos(l) * z - .07 * cos(e); rendah = min(rendah, my - .132 * sin(e), my + .06 * sin(e)); }
  b.pinggul.position.y = campur(b.pinggul.position.y, -rendah, k) + y; b.pinggul.position.x = campur(b.pinggul.position.x, o.x, k);
  const pd = min(b.pahaL.rotation.x, b.pahaR.rotation.x), pb = max(b.pahaL.rotation.x, b.pahaR.rotation.x); b.kainD.rotation.x = min(b.kainD.rotation.x, pd * .80 + .10 * sin(min(1, -pd) * PI)); b.kainB.rotation.x = max(b.kainB.rotation.x, pb * .85);
}
const teduh = t => { if (!t.teduh) return; t.teduh.position.y = .022; t.teduh.rotation.set(0, 0, 0); t.teduh.visible = true; t.lantaiY = 0; };

/** Bahan tokoh museum dengan tambahan di akhir: cahaya tepi untuk penari, redup untuk penonton. */
export const uTepi = { value: new THREE.Color(.40, .42, .80) };
const bahanPeran = (n, akhir, kabut) => { const m = BAHAN_TOKOH.clone(); m.fog = kabut; m.onBeforeCompile = (s, r) => { BAHAN_TOKOH.onBeforeCompile(s, r); s.uniforms.uTepi = uTepi; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTepi;').replace('#include <tonemapping_fragment>', akhir + '\n#include <tonemapping_fragment>'); }; m.customProgramCacheKey = () => 'tokoh' + n; return m; };
const BAHAN_PENARI = bahanPeran('penari', '{ float f = pow(1.-saturate(dot(normal, normalize(vViewPosition))), 2.4); float t = dot(gl_FragColor.rgb, vec3(.3,.59,.11)); gl_FragColor.rgb += uTepi*f*(1.-.8*smoothstep(.15,.75,t))*smoothstep(-.30,.75,dot(normal,(viewMatrix*vec4(-.62,.52,-.59,0.)).xyz)); }', false), BAHAN_WARGA = bahanPeran('warga', 'gl_FragColor.rgb *= vec3(.66,.60,.70);', true);
/* Lompatan penutup: lima gaya berbeda. */
const lompatGaya = (() => { const G = [
  [q => ({ h: [.42, 1.31, .00], t: [-.1, .5], p: [-.30, .56, .20], l: .30, k: .55 }), [-.10, 0, 0], [.12, 0, 0]],
  [q => q > 0 ? { h: [.29, 1.345, .03], t: [-.15, .4], p: [-1.10, .16, .10], l: 1.55, k: .30 } : { h: [.475, 1.12, .02], t: [-.3, .5], p: [.18, .16, .06], l: .75, k: .60 }, [-.10, .24, -.10], [-.16, -.20, 0]],
  [q => q < 0 ? { h: [.29, 1.345, .03], t: [-.15, .4], p: [-1.10, .16, .10], l: 1.55, k: .30 } : { h: [.475, 1.12, .02], t: [-.3, .5], p: [.18, .16, .06], l: .75, k: .60 }, [-.10, -.24, .10], [-.16, .20, 0]],
  [q => ({ h: [.33, 1.32, .02], t: [-.2, .4], p: [-1.15, .34, .22], l: 1.75, k: .35 }), [-.06, 0, 0], [-.20, 0, 0]],
  [q => ({ h: [.47, 1.20 + q * .10, -.02], t: [-.3, .6], p: [.05, .20, .10], l: 1.45, k: .55 }), [-.22, 0, .12], [-.24, 0, -.14]]];
  return G.map(([f, dd, kp]) => { const o = kosong(); cermin(o, 1, f); o.dd = dd; o.kp = kp; return o; }); })();
const GAYA_P = [0, 1, 4, 2, 3, 0, 1, 4], TINGGI_P = [.80, .50, .34, .58, .42, .30, .52, .36];

export class Warga {
  constructor(scene) {
    const r = acak(41); this.scene = scene; this.banyak = 8; this.ld = -1; this.riang = 0; DU.uPadat.value = 0;
    this.P = PENARI.map((n, i) => { const t = buatTokoh(n); scene.add(t.akar); return { t, i, W: [0, 0, 1, 0, 0], g: 2, f: 0, vf: 0, n: i % 2, w: 0, tunda: 0, antre: [], hop: 0, vh: 0, sp: 0, spT: 0, goyah: 0, aktif: false, u: 0, dari: new THREE.Vector3(), ke: new THREE.Vector3(TEMPAT[i][0], 0, TEMPAT[i][1]), beda: r(), tL: TINGGI_P[i], gy: GAYA_P[i], fs: r() * TAU, senyum: 0 }; });
    this.D = WARGA.map((n, i) => { const t = buatTokoh(n), [x, z, ry] = DUDUK[i]; t.akar.position.set(x, 0, z); t.akar.rotation.y = ry; scene.add(t.akar); return { t, i, ry, bd: 0, vb: 0, bdT: 0, c: 1, berdiri: 0, n: i % 2, beda: r(), fs: r() * TAU, tL: .20 + r() * .24, gy: [3, 1, 0, 2, 4, 1, 3, 2][i], ambang: [2, 1, 4, 3, 6, 5, 7, 8][i] }; });
    { const k = document.createElement('canvas'); k.width = k.height = 64; const c = k.getContext('2d'), gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.72)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); this.jatuh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), color: '#1c0a08', transparent: true, opacity: .62, depthWrite: false }), 16); this.jatuh.frustumCulled = false; this.jatuh.visible = false; this.jatuh.renderOrder = 2; scene.add(this.jatuh); } // bayangan jatuh tepat di bawah kaki saat melompat
    for (const o of [...this.P, ...this.D]) { const tari = this.P.includes(o); o.t.akar.traverse(q => { q.frustumCulled = false; if (q.material === BAHAN_TOKOH) q.material = tari ? BAHAN_PENARI : BAHAN_WARGA; if (q.isMesh && !q.material.transparent) q.renderOrder = tari ? -3 : -2; }); o.t.jala.receiveShadow = true; const t = o.t; t.jala.onBeforeRender = (_, s, c) => { t.jarak = min(24, c.position.distanceTo(t.akar.position) + (this.ringan ? 9 : 0)); }; }
    this.mulai(2);
  }
  /** Layar tegak: barisan digeser supaya tidak tertutup gong. */
  geser(x) { if (this.geserX === x) return; this.geserX = undefined; this.P.forEach((p, i) => { p.ke.x = TEMPAT[i][0] + x; if (p.aktif && p.u >= 1 && this.geserX === undefined) p.t.akar.position.x = p.ke.x; }); this.geserX = x; }
  /** Kembali ke awal dengan n penari di tikar. */
  mulai(n = 2) { this.n = n; this.riang = 0; this.ld = -1; this.P.forEach((p, i) => { p.aktif = i < n; p.u = p.aktif ? 1 : 0; p.w = p.aktif ? .6 : 0; const s = TEMPAT[i][0] === 0 ? (i % 2 ? 1 : -1) : Math.sign(TEMPAT[i][0]); p.dari.set(s * (2.35 + (i % 2) * .15), 0, -7.6 - (i >> 1) * .75); p.t.akar.position.copy(p.aktif ? p.ke : p.dari); p.ryT = p.aktif ? 0 : -s * .5; p.t.akar.rotation.y = p.ryH = p.ryA = p.ryT; p.antre.length = 0; p.f = p.n = i % 2; p.vf = p.vs = p.va = 0; p.sp = p.spT = 0; }); this.D.forEach(d => { d.bd = d.vb = d.bdT = 0; }); }
  /** Banyak penari yang ikut dan suasana warga, 0..1. Mengembalikan penari baru. */
  semangat(k, n = 2 + Math.floor(k * 6.001)) { this.riang = k; let baru = 0; this.P.forEach((p, i) => { if (i < min(n, this.banyak) && !p.aktif) { p.aktif = true; baru++; } }); this.n = this.P.filter(p => p.aktif).length; const m = Math.round(halus(.25, 1, k) * 8); this.D.forEach(d => { d.bdT = d.ambang <= m ? 1 : 0; }); return baru; }
  /** Satu pukulan: penari melangkah dengan sikap alat itu. */
  pukul(i, k = 1, putar = 0) { for (const p of this.P) if (p.aktif) p.antre.push({ t: p.beda * .035 + (p.i > 1 ? .02 : 0), i, k, putar }); if (i === 0 || i === 4) this.tepuk(.5); this.diam = 0; }
  goyah() { for (const p of this.P) if (p.aktif) p.goyah = 1; }
  tepuk(k = 1) { for (const d of this.D) if (d.beda < .35 + k * .65) d.c = 0; }
  /** Puncak: semua orang di serambi melompat bersama. */
  ledak(fn) { this.ld = 0; this.fn = fn; this.mendarat = false; this.semangat(1); for (const p of this.P) { p.antre.length = 0; p.lt = 0; } this.P[0].spT += TAU; }
  selesaiLedak() { this.ld = -1; }
  /** Lintasan lompat bersama: [tekuk, lompat, tinggi, sorak] pada detik u. */
  loncat(u, h) { const T = .60 * Math.sqrt(min(1, h / .62)), a = .75 - T, j = jepit((u - a) / T); if (u < a) return [halus(0, a, u), 0, 0, 0]; if (j < 1) { const q = 4 * j * (1 - j); return [0, halus(0, .25, j) * (1 - halus(.80, 1, j)), q * h, halus(.8, 1, j)]; } const v = u - a - T; return [max(0, 1 - v * 5.5) * .75, 0, 0, 1]; }
  maju(dt, T, cam) {
    this.diam = (this.diam || 0) + dt; if (this.ld >= 0) { this.ld += dt; if (!this.mendarat && this.ld > .75) { this.mendarat = true; this.fn?.(); } }
    for (const p of this.P) {
      const t = p.t, a = t.akar; let gerak = 'diam', jalan = false;
      if (p.aktif && p.u < 1) { const L = p.dari.distanceTo(p.ke), sisa = (1 - p.u) * L; p.va = (p.va || 0) + (min(2.5, sisa * 3.2 + .25) - (p.va || 0)) * (1 - exp(-dt * 7)); p.u = min(1, p.u + dt * p.va / L); if (p.u >= 1) p.va = 0; a.position.lerpVectors(p.dari, p.ke, p.u); const r = Math.atan2(p.ke.x - p.dari.x, p.ke.z - p.dari.z); p.ryT = sisa > .45 ? r : 0; gerak = 'jalan'; jalan = true; }
      for (let i = p.antre.length - 1; i >= 0; i--) { const q = p.antre[i]; q.t -= dt; if (q.t <= 0) { p.antre.splice(i, 1); p.g = q.i; p.n++; p.iv = campur(p.iv || .6, jepit(p.uk ?? .6, .32, 1.1), .5); p.uk = 0; p.hop = q.i === 0 ? .15 : q.i === 3 ? .07 : q.i === 1 ? .015 : .05; p.uh = 0; if (q.putar) p.spT += TAU * (p.i % 2 ? 1 : -1); if (Math.random() < .55) p.senyum = .55; } }
      // sesudah tiap pukulan sikap terus bergeser pelan ke arah sikap berikutnya, jadi penari tidak pernah membeku
      p.uk = (p.uk ?? 9) + dt; const iv = p.iv || .6, lanjut = .30 * halus(iv * .35, iv * 2.2, p.uk); p.vf += ((p.n + lanjut - p.f) * 240 - p.vf * 27) * dt; p.f += p.vf * dt; for (let i = 0; i < 5; i++) p.W[i] += ((i === p.g ? 1 : 0) - p.W[i]) * (1 - exp(-dt * 16)); { const kp = this.ld >= 0 ? 70 : 34; p.vs = (p.vs || 0) + ((p.spT - p.sp) * kp - (p.vs || 0) * 2 * Math.sqrt(kp)) * dt; p.sp += p.vs * dt; } p.uh = (p.uh ?? 9) + dt; const y0 = p.uh < .34 ? sin(PI * p.uh / .34) ** 2 * p.hop * 1.12 : 0, pantul = p.uh > .26 && p.uh < .62 ? sin(PI * (p.uh - .26) / .36) ** 2 * jepit(p.hop / .15) : 0; if (p.uh > .64) p.hop = 0; p.goyah *= exp(-dt * 4); p.senyum -= dt;
      const wT = jalan || !p.aktif ? 0 : this.diam > 4.5 && this.ld < 0 ? .0 : 1; p.w += (wT - p.w) * (1 - exp(-dt * (wT ? 9 : 2.2)));
      p.ryH = campur(p.ryH ?? p.ryT, p.ryT, 1 - exp(-dt * 9)); a.rotation.y = campur(p.ryA ?? p.ryH, p.ryH, 1 - exp(-dt * 11)) + p.sp; p.ryA = a.rotation.y - p.sp; 
      animasiTokoh(t, max(dt, .0001), T, { gerak, laju: jalan ? p.va : 0, tatapX: -.02 }); const s = cos(p.f * PI);
      let o = null; for (let i = 0; i < 5; i++) if (p.W[i] > .004) { const q = SIKAP[i](s); if (!o) { o = q; o.jml = p.W[i]; } else { o.jml += p.W[i]; const j = o.jml; delete o.jml; aduk(o, q, p.W[i] / j); o.jml = j; } } delete o.jml; let y = 0, k = halus(0, 1, p.w); p.fa = (p.fa ?? p.fs) + dt * campur(2.6, PI / iv, halus(3, .6, p.uk)); alun(o, p.fa, this.ld >= 0 ? .25 : campur(.55, 1, halus(2.5, .4, p.uk))); o.pr[0] += sin(T * 1.9 + p.fs) * .016; if (pantul) { const b = pantul * .34; o.lL += b; o.lR += b; o.pL[0] -= b * .5; o.pR[0] -= b * .5; o.kL -= b * .5; o.kR -= b * .5; o.pr[0] += b * .16; } if (p.goyah > .02) { o.pr[2] += sin(T * 26) * .10 * p.goyah; o.kp[0] += .20 * p.goyah; o.hL[1] -= .10 * p.goyah; o.hR[1] -= .10 * p.goyah; }
      if (this.ld >= 0) { const u = this.ld - p.beda * .012, [tk, lo, h, so] = this.loncat(max(0, u), p.tL); k = max(k, .98); if (so > 0) { const f = T * 6.2 + p.fs, sr = SORAK(sin(f)); aduk(o, sr, so * halus(5.2, 4.2, this.ld)); y = max(y, max(0, sin(f)) ** 2 * .10 * so * halus(4.6, 3.6, this.ld)); } if (tk) aduk(o, TEKUK, tk); if (lo) aduk(o, lompatGaya[p.gy], lo); y += h; p.tl = h; }
      o = saring(p, o, dt, this.ld >= 0 ? 42 : 34); p.yH = campur(p.yH || 0, y0, 1 - exp(-dt * 45)); y += p.yH; pasang(t, o, k, y); if (p.senyum > 0 || this.ld >= 0) { t.b.girang.scale.setScalar(this.ld >= 0 && this.ld < 2.6 && p.i % 4 < 2 ? .01 : 1); t.b.kedip.scale.setScalar(.01); if (this.ld >= 0 && this.ld < 4.2 && p.i % 3 !== 2) { t.b.mulut.scale.set(1.0, .75, 1); t.b.senyum.scale.setScalar(.01); } } teduh(t);
    }
    const ny = this.riang; this.bayangJatuh();
    for (const d of this.D) {
      const t = d.t; d.c = min(1, d.c + dt * 4.2); const td = this.ld >= 0 && this.ld > .02 ? 1 : d.bdT; d.vb += ((td - d.bd) * 90 - d.vb * 15) * dt; d.bd = d.bd + d.vb * dt; const B = jepit(d.bd); const gerak = B > .5 ? 'diam' : 'duduk', b = t.b;
      animasiTokoh(t, max(dt, .0001), T, { gerak, tatapY: B > .5 ? 0 : 0 }); const buka = d.c < .12 ? 0 : halus(.12, 1, d.c); let o = TEPUK(buka), y = 0, k = B; const irama = sin(PI * jepit(d.c / .6)) * (.4 + ny);
      if (B >= .5) { alun(o, T * 2.4 + d.fs, .35 + ny * .45); o.pg[2] += sin(T * 2 + d.fs) * .05; o.pr[2] -= sin(T * 2 + d.fs) * .05; } else { o.hL[1] = o.hR[1] = .96; o.hL[2] = o.hR[2] = .25; }
      if (B < .5) { o = saring(d, o, dt, 34); raih(b, 'L', [o.hL[0], .96, .25], 1); raih(b, 'R', [o.hR[0], .96, .25], 1); b.tanganL.rotation.x = b.tanganR.rotation.x = -.5; b.kepala.rotation.x += irama * .05; b.perut.rotation.z = sin(T * 1.6 + d.fs) * .05 * (.4 + ny); }
      else { y = irama * .05; if (this.ld >= 0) { const u = this.ld - d.beda * .03, [tk, lo, h, so] = this.loncat(max(0, u), d.tL); if (so > 0) { const f = T * 5.8 + d.fs; aduk(o, SORAK(sin(f)), so * halus(5.4, 4.2, this.ld)); y = max(0, sin(f)) ** 2 * .12 * so * halus(4.6, 3.6, this.ld); } if (tk) aduk(o, TEKUK, tk * .7); if (lo) aduk(o, lompatGaya[d.gy], lo); y += h; d.tl = h; } o = saring(d, o, dt, this.ld >= 0 ? 40 : 34); pasang(t, o, halus(.5, 1, B) * .98 + .02, y); raih(b, 'L', o.hL, 1); raih(b, 'R', o.hR, 1); }
      if (ny > .3 || this.ld >= 0) { t.b.girang.scale.setScalar(this.ld >= 0 || sin(T * .7 + d.fs) > -.2 ? 1 : .01); if (t.b.girang.scale.x > .5) t.b.kedip.scale.setScalar(.01); } if (this.ld >= 0 && this.ld < 4.2) { t.b.mulut.scale.set(1, .75, 1); t.b.senyum.scale.setScalar(.01); } teduh(t);
    }
  }
  bayangJatuh() { const A = [...this.P, ...this.D], on = this.ld >= 0 && this.ld < .9; this.jatuh.visible = on; if (!on) return; A.forEach((o, i) => { const q = o.t.akar.position, h = this.ld < .76 ? o.tl || 0 : 0, s = h > .01 ? .30 - h * .10 : .0001; _m.makeScale(s * 1.15, 1, s * .85).setPosition(q.x, .026, q.z); this.jatuh.setMatrixAt(i, _m); }); this.jatuh.instanceMatrix.needsUpdate = true; }
  /** Titik telapak penari yang sedang menari, untuk debu dan percik. */
  kaki() { return [...this.P.filter(p => p.aktif), ...this.D].map(o => o.t.akar.position); }
}
