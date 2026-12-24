// Kain mori: sketsa Pucuk Rebung, malam yang menebal, warna yang meresap di serat, dan rupa kain di bawah matahari sore.
import * as THREE from 'three';
import { U, UMUM, bahan, kanvas, tekstur, acak, jepit, campur, TAU } from './dasar.js';

export const LX = 8, LY = 5, KAKI = -1.72, TINGGI = 3.36, LEBAR = 1.06, PUSAT = [-2.5, 0, 2.5];
export const COLET = [['Merah Kesumba', '#b23a2e'], ['Kuning Kunyit', '#e0a12c'], ['Hijau Daun', '#3f7a4a'], ['Biru Nila', '#2f4f8a'], ['Sogan', '#8a5530']];
export const CELUP = [['Biru Nila', '#24386a'], ['Sogan Cokelat', '#6a3e22'], ['Merah Mengkudu', '#7c2420'], ['Hijau Tarum', '#1f4d3f']];
const C = new THREE.Color(); export const serap = hex => { C.set(hex); return new THREE.Vector3(...[C.r, C.g, C.b].map((v, i) => -Math.log(Math.max(.004, v) / [.90, .85, .74][i]))); };

/* ---------- Motif: garis luar, pelepah, pucuk kecil di dalam, dan titik cecek ---------- */
const sisi = t => LEBAR * ((1 - t) + .46 * t * (1 - t)) * (1 - .10 * Math.exp(-t * 16));
const kurva = (a, b, c, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], y: u * u * a[1] + 2 * u * t * b[1] + t * t * c[1] }; });
export function buatPucuk(cx, ragam, y0 = KAKI, T = TINGGI, L = 1, balik = 1) {
  const g = [], y = t => y0 + balik * T * t, w = t => sisi(t) * L, luar = [];
  for (let i = 0; i <= 44; i++) luar.push({ x: cx - w(i / 44), y: y(i / 44) }); for (let i = 43; i >= 0; i--) luar.push({ x: cx + w(i / 44), y: y(i / 44) }); g.push({ jenis: 'garis', nama: 'garis luar', P: luar });
  const pelepah = t => { const a = [cx - w(t), y(t)], b = [cx + w(t), y(t)], p = [cx, y(t + .20)], k = .46 * w(t); return [...kurva(a, [cx - k, y(t + .015)], p, 18), ...kurva(p, [cx + k, y(t + .015)], b, 18).slice(1)]; };
  for (const t of ragam.pelepah) g.push({ jenis: 'garis', nama: 'pelepah', P: pelepah(t), t });
  if (ragam.anak) { const s = ragam.anak, a = [cx - .46 * L, y0], p = [cx, y(s)], b = [cx + .46 * L, y0]; g.push({ jenis: 'garis', nama: 'tunas', anak: 1, P: [...kurva(a, [cx - .33 * L, y(s * .62)], p, 16), ...kurva(p, [cx + .33 * L, y(s * .62)], b, 16).slice(1)] }); }
  for (const [x, t] of ragam.cecek || []) g.push({ jenis: 'cecek', nama: 'cecek', P: [{ x: cx + x * L, y: y(t) }] });
  return g;
}
export const RAGAM = [
  { pelepah: [.20, .46], cecek: [[-.36, .075], [0, .10], [.36, .075]] },
  { pelepah: [.12, .34, .56], anak: .245, cecek: [[-.70, .06], [.70, .06]] },
  { pelepah: [.24, .50], anak: .34, cecek: [[-.66, .07], [.66, .07], [0, .55]] },
];
export function buatMotif() {
  const garis = [], pucuk = PUSAT.map((cx, i) => { const g = buatPucuk(cx, RAGAM[i]), o = { cx, garis: [], luar: g[0].P, selesai: false }; for (const s of g) { const P = [], q = s.P; if (q.length > 1) { for (let k = 0; k < q.length - 1; k++) { const d = Math.hypot(q[k + 1].x - q[k].x, q[k + 1].y - q[k].y), n = Math.max(1, Math.round(d / .045)); for (let j = 0; j < n; j++) P.push({ x: campur(q[k].x, q[k + 1].x, j / n), y: campur(q[k].y, q[k + 1].y, j / n) }); } P.push(q.at(-1)); } else P.push(q[0]); const b = { ...s, P, pucuk: i, id: garis.length, tanda: new Uint8Array(P.length), nilai: 0, rampung: false }; garis.push(b); o.garis.push(b); } return o; });
  // sel warna: di antara pelepah, dan di dalam tunas kecil
  const sampel = [], dalam = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i].y > y !== P[j].y > y && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) d = !d; return d; };
  pucuk.forEach((o, i) => { const L = o.garis.filter(g => g.jenis === 'garis'); o.sel = []; for (let y = KAKI + .08; y < KAKI + TINGGI; y += .1) for (let x = o.cx - 1.1; x < o.cx + 1.1; x += .1) { if (!dalam(o.luar, x, y)) continue; let dekat = 9; for (const g of L) for (const p of g.P) dekat = Math.min(dekat, (p.x - x) ** 2 + (p.y - y) ** 2); if (dekat < .0064) continue; let id = 0; for (const g of L) if (g.t !== undefined) { const q = g.P.reduce((a, p) => Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a); if (Math.abs(q.x - x) < .1 && y > q.y) id++; } const an = L.find(g => g.anak); if (an && dalam(an.P, x, y)) id = 9; const c = (o.sel[id] ||= { id, pucuk: i, n: 0, isi: 0, x: 0, y: 0, S: [] }); c.S.push({ x, y }); c.n++; c.x += x; c.y += y; sampel.push({ x, y, sel: c }); } o.sel = o.sel.filter(Boolean); for (const c of o.sel) { c.x /= c.n; c.y /= c.n; const q = c.S.reduce((a, p) => (p.x - c.x) ** 2 + (p.y - c.y) ** 2 < (a.x - c.x) ** 2 + (a.y - c.y) ** 2 ? p : a); c.x = q.x; c.y = q.y; } });
  return { garis, pucuk, sampel };
}
/** Garis tepi yang sudah dicantingkan sebelumnya. Keluaran: [{P, r}] */
export function buatTepi() {
  const o = [], g = (P, r = .021) => o.push({ P, r }), t = (x, y, r = .042) => o.push({ P: [{ x, y }], r }), l = (a, b, c, d, r) => g([{ x: a, y: b }, { x: c, y: d }], r), B = 3.80;
  l(-B, KAKI, B, KAKI, .024); l(-B, KAKI - .46, B, KAKI - .46, .024); l(-B, 2.28, B, 2.28, .024); l(-B, KAKI - .46, -B, 2.28, .024); l(B, KAKI - .46, B, 2.28, .024);
  for (let i = 0; i < 19; i++) { const x = -B + (i + .5) * 2 * B / 19; g([{ x: x - .2, y: KAKI - .42 }, { x, y: KAKI - .08 }, { x: x + .2, y: KAKI - .42 }], .017); t(x, KAKI - .33, .030); if (i < 18) t(x + .2, KAKI - .11, .026); }
  for (let i = 0; i < 38; i++) t(-B + .1 + i * .2, KAKI - .56, .022);
  for (const x of [-3.75, -1.25, 1.25, 3.75]) { const q = buatPucuk(x, { pelepah: [.24], cecek: [[0, .14]] }, 2.28, 1.72, .82, -1); q.forEach((s, i) => { const P = s.P.filter(p => Math.abs(p.x) <= B); if (P.length) s.P.length > 1 ? g(P, i ? .017 : .021) : t(P[0].x, P[0].y, .04); }); }
  for (const x of PUSAT) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const yy = KAKI + .52 + k * .50, xx = x + s * (sisi((yy - KAKI) / TINGGI) + .17); if (Math.abs(xx) < B - .1) t(xx, yy, .028); }
  for (const x of [-3.75, -1.25, 1.25, 3.75]) { const y = KAKI + .30, s = x < -3 ? 1 : x > 3 ? -1 : 0; if (!s) for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; t(x + Math.cos(a) * .15, y + .1 - Math.sin(a) * .15, .036); } if (!s) t(x, y + .1, .030); }
  return o;
}

/* ---------- Tekstur bantu ---------- */
const buatTenun = () => tekstur(kanvas(256, 256, (g, W) => { const d = g.createImageData(W, W), r = acak(4), lx = Array.from({ length: 64 }, () => r()), ly = Array.from({ length: 64 }, () => r()); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = x >> 2, j = y >> 2, u = (x & 3) / 3 - .5, v = (y & 3) / 3 - .5, atas = (i + j) & 1, k = atas ? 1 - u * u * 3.2 : 1 - v * v * 3.2, s = atas ? lx[i] : ly[j], o = (y * W + x) * 4; d.data[o] = 255 * jepit(k * .8 + (atas ? .1 : 0)); d.data[o + 1] = 255 * (.5 + (s - .5) * .9); d.data[o + 2] = 255 * r(); d.data[o + 3] = 255; } g.putImageData(d, 0, 0); }), false, true);
const buatRetak = () => tekstur(kanvas(512, 512, (g, W) => { const r = acak(12); g.fillStyle = '#000'; g.fillRect(0, 0, W, W); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { let x = r() * W, y = r() * W, a = r() * TAU; const n = 5 + r() * 9 | 0, L = [[x, y]]; for (let k = 0; k < n; k++) { a += (r() - .5) * 1.1; const l = 10 + r() * 22; x += Math.cos(a) * l; y += Math.sin(a) * l; L.push([x, y]); } for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) { g.strokeStyle = `rgba(255,255,255,${.35 + r() * .6})`; g.lineWidth = .7 + r() * 1.1; g.beginPath(); L.forEach((p, q) => q ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.stroke(); } } }), false, true);
const buatGobo = () => tekstur(kanvas(512, 512, (g, W) => { const r = acak(31); g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); const k = kanvas(256, 256, (h) => { h.fillStyle = '#fff'; h.fillRect(0, 0, 256, 256); h.strokeStyle = h.fillStyle = 'rgba(0,0,0,.62)'; h.lineCap = 'round'; for (const [bx, by, a0, n] of [[-10, 10, .25, 26], [262, -6, 2.4, 24], [120, -20, 1.5, 18]]) { let x = bx, y = by, a = a0; for (let i = 0; i < n; i++) { const nx = x + Math.cos(a) * 9, ny = y + Math.sin(a) * 9; h.lineWidth = 2; h.beginPath(); h.moveTo(x, y); h.lineTo(nx, ny); h.stroke(); for (const s of [-1, 1]) { const b = a + s * (.95 - i * .012), l = 46 * Math.sin((i + 3) / (n + 4) * Math.PI) + 6; h.lineWidth = 3.4; h.beginPath(); h.moveTo(nx, ny); h.quadraticCurveTo(nx + Math.cos(b) * l * .6, ny + Math.sin(b) * l * .6, nx + Math.cos(b) * l, ny + Math.sin(b) * l + l * .22); h.stroke(); } x = nx; y = ny; a += .022; } } }); const kc = kanvas(110, 110, h => { h.imageSmoothingQuality = 'high'; h.drawImage(k, 0, 0, 110, 110); }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(kc, 0, 0, W, W); }));

/* ---------- Bentuk kain yang tergantung ---------- */
export const BENTUK = /* glsl */`
uniform vec4 uLipat; uniform vec4 uTekan; uniform vec2 uKendur;
vec3 bentuk(vec2 p){ float b = clamp((2.5-p.y)/5., 0., 1.), x = p.x;
  float z = uLipat.x*(sin(x*1.55 + .5*sin(p.y*.6+.4) + uT*.7*uLipat.y)*.55 + sin(x*3.3+1.3+p.y*.35 - uT*.9*uLipat.y)*.24 + .5*sin(x*.62+2.1))*(.30+.70*b);
  z += uLipat.y*(sin(uT*1.1 + x*.45 + p.y*.35)*.30 + sin(uT*2.3 + x*1.3 + p.y*.8)*.07)*b;
  { float h = x + 3.8 + .16*sin(p.y*.8 + x*.9)*b + .05*sin(uT*.9+x)*uLipat.y*b, k = 1. - cos(h*6.6139), d = smoothstep(.0,.9,b); z += uLipat.z*(k*.34*(1.-.45*d) + (sin(h*3.31+1.1+p.y*.25)*.62 + sin(h*5.13-p.y*.5+2.)*.36 + sin(h*9.7+p.y*.3)*.10)*(.10+.90*d)); }
  vec2 q = p - uTekan.xy; z -= uTekan.z*exp(-dot(q,q)*.9);
  float y = p.y - uKendur.x*(1. - x*x/16.) - uKendur.y*(.5-.5*cos((x+3.8)*6.6139))*exp(-b*5.) + uLipat.z*.16*b*b*sin(x*1.9+.6);
  return vec3(x, y, z); }
`;
const KV = BENTUK + /* glsl */`varying float vZ; varying vec2 vP; varying vec3 vN, vW; void main(){ vP = position.xy; float e = .06; vec3 a = bentuk(vP), dx = bentuk(vP+vec2(e,0.))-a, dy = bentuk(vP+vec2(0.,e))-a; vN = mat3(modelMatrix)*normalize(cross(dx, dy)); vZ = a.z; vec4 w = modelMatrix*vec4(a, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
/** Warna permukaan kain di titik p: dipakai kain, pantulannya di air, dan gambar simpanan. */
export const RUPA = /* glsl */`
uniform sampler2D uMalam, uPanas, uWarna, uBaris, uTenun, uSketsa, uMasker, uRetakT; uniform vec3 uCelup; uniform float uNembok, uRetak, uSket, uLuruh;
struct Rupa { vec3 T; float malam, tinggi, panas, basah, retak, leleh; };
Rupa rupa(vec2 p, vec2 geser){ Rupa o; vec2 uv = p/vec2(8.,5.)+.5; vec4 rw = texture2D(uBaris, vec2(.5, uv.y)); float ac = rw.r > .001 || uRetak > .01 || rw.g > .001 ? fb(p*vec2(2.3,1.2)+3.) : .5;
  float sisa = 1.; if(rw.g > .001){ float amb = ns(p*vec2(1.7,.6)+5.)*.36 + ns(p*vec2(5.5,1.3))*.15 + ac*.08; sisa = 1. - smoothstep(amb, amb+.40, rw.g*1.02); } sisa = mix(sisa, 0., uLuruh); o.leleh = smoothstep(0., .5, sisa)*smoothstep(1., .5, sisa) + (rw.g > .01 ? sisa*.35 : 0.);
  vec2 um = uv + geser; if(o.leleh > .001) um.y += o.leleh*(.004+.052*pow(ns(vec2(p.x*4.6, uT*.12)),2.));
  vec4 m = texture2D(uMalam, um); vec4 d = texture2D(uWarna, uv); float mk = texture2D(uMasker, uv).r;
  float am = max(d.r, max(d.g, d.b)), bas = 1.; if(uNembok > .001 && mk > .003) bas = smoothstep(uNembok*1.5-.35, uNembok*1.5, uv.y*.7 + ns(p*1.7)*.3); float tem = mk*smoothstep(.16,.34, am)*(1.-bas);
  float tahan = max(smoothstep(.10,.34, m.r*m.g), tem), rt = 0.; if(uRetak > .01){ rt = texture2D(uRetakT, p*.31).r; rt = smoothstep(.25,.7, rt + ac*.25-.12)*uRetak; } o.retak = rt;
  float serat = mix(.5, texture2D(uTenun, p*vec2(2.1,2.1)).g, .62); vec3 A = d.rgb*2.45/pow(max(1., d.a/.50), .80); A = A/(1.+A*.08); A *= .86 + .28*serat;
  float kena = (1.-tahan) + tahan*o.retak*.85; A += uCelup*rw.r*kena*(.84+.32*serat)*(.93+.14*ac);
  A += vec3(.62,.60,.55)*texture2D(uSketsa, uv).r*uSket;
  float lum = m.r, tn1 = 0.; if(tem > .003){ lum = max(lum, tem*(.50+.40*ns(p*vec2(7.,2.))+.12*ns(p*vec2(31.,9.)))); tn1 = ns(p*vec2(11.,3.)); } o.tinggi = lum*sisa; o.malam = smoothstep(.03,.30, lum)*sisa*(1.-.10*tem*tn1); o.panas = texture2D(uPanas, uv).r; o.basah = max(rw.b, smoothstep(.30,.75, d.a)*.7); o.T = exp(-A); return o; }
`;
const KF = RUPA + /* glsl */`
varying float vZ; varying vec2 vP; varying vec3 vN, vW; uniform vec4 uLipat; uniform sampler2D uGobo; uniform vec4 uTangan; uniform vec4 uSinar; uniform vec2 uTexel; uniform float uDatar, uPudar, uPotong, uSapu, uHangat;
void main(){
  if(vW.y < uPotong) discard;
  vec2 p = vP; Rupa o = rupa(p, vec2(0.)); vec3 n = normalize(vN), V = normalize(cameraPosition-vW); float muka = dot(n, V) < 0. ? -1. : 1.; n *= muka;
  vec2 e = vec2(1.4)*uTexel; vec2 uv = p/vec2(8.,5.)+.5; float bes = 1. - uLuruh;
  vec2 g = vec2(0.), bt = vec2(0.); if(o.malam > .002){ g = vec2(textureLod(uMalam, uv+vec2(e.x,0.), 0.).r - textureLod(uMalam, uv-vec2(e.x,0.), 0.).r, textureLod(uMalam, uv+vec2(0.,e.y), 0.).r - textureLod(uMalam, uv-vec2(0.,e.y), 0.).r)*bes*o.malam; bt = vec2(ns(p*17.)-.5, ns(p*17.+5.)-.5); }
  vec3 tn = texture2D(uTenun, p*2.1).rgb; float jauh = smoothstep(16., 6., length(cameraPosition-vW)); float lem = 1.-.85*o.malam; n = normalize(n + vec3((tn.r-.5)*.10*jauh*lem*(tn.g-.4), (tn.r-.5)*.10*jauh*lem, 0.) - vec3(g*1.5, 0.) + vec3(bt, 0.)*.16*o.malam);
  vec3 dasar = vec3(.90,.85,.74)*(.90+.12*tn.g)*(.93+.07*tn.r*jauh + .03);
  // malam: madu cair saat panas, cokelat gading saat membeku
  float pn = smoothstep(.02,.8, o.panas); vec2 he = vec2(.0075,.012); float hl = 0.; if(uHangat > .5 && o.malam < .999) hl = (textureLod(uPanas, uv+vec2(he.x,0.), 0.).r + textureLod(uPanas, uv-vec2(he.x,0.), 0.).r + textureLod(uPanas, uv+vec2(0.,he.y), 0.).r + textureLod(uPanas, uv-vec2(0.,he.y), 0.).r + textureLod(uPanas, uv+he*.7, 0.).r + textureLod(uPanas, uv-he*.7, 0.).r)*.30; hl = min(1., hl)*(1.-o.malam); vec3 mT = mix(vec3(.50,.215,.040), vec3(.46,.125,.012), pn); float teb = clamp(o.tinggi*1.2, 0., 1.); vec3 lap = mix(vec3(1.), mT, o.malam*(.55+.45*teb));
  vec3 T = o.T; float ab = o.basah; T = mix(T, T*T*.55+T*.40, ab*.55*(1.-uDatar));
  vec3 ref = dasar*T; ref = mix(ref, mix(ref*mT, mix(vec3(.40,.205,.062), vec3(.27,.085,.012), pn), .55+.35*teb), o.malam*.92); ref = mix(ref, ref*vec3(.55,.45,.40), o.retak*o.malam*.7); ref = mix(ref, ref*vec3(.80,.52,.24), hl*.85);
  // sinar matahari menembus kain dari belakang, terhalang bayang daun, kayu, dan tangan kiri di balik kain
  vec2 gp = vW.xy*.085 + vec2(.52 + sin(uT*.31)*.012, .52 + sin(uT*.23+1.)*.010); float gb = mix(1., texture2D(uGobo, gp).r, uSinar.z);
  float sr = smoothstep(1.05,-1.0, vW.x*.20 - vW.y*.27 + (ns(vW.xy*.42+uT*.03+4.)-.5)*1.1 + (ns(vW.xy*1.3+9.)-.5)*.35); sr = mix(1., sr, uSinar.z); gb *= mix(.34, 1.16, sr);
  vec2 q = vW.xy - uTangan.xy; float tg = 0.; if(uTangan.z > .02 && q.x > -1.1 && q.x < 2.1 && q.y < 1.1 && q.y > -4.2){ vec2 a = q-vec2(.18,-.42); tg = max(tg, 1.-smoothstep(.28,.86, length(a*vec2(1.,.8)))); for(int i=0;i<4;i++){ float f = float(i); vec2 s = vec2(-.42+f*.25, .28+.16*sin(f*1.1+.5)), b = q-vec2(-.12+f*.17,-.18), c = s-vec2(-.12+f*.17,-.18); float t = clamp(dot(b,c)/dot(c,c),0.,1.); tg = max(tg, 1.-smoothstep(.07,.24, length(b-c*t))); } vec2 b = q-vec2(.25,-.7), c = vec2(.9,-2.6); float t = clamp(dot(b,c)/dot(c,c),0.,1.); tg = max(tg, 1.-smoothstep(.22,.72, length(b-c*t))); }
  gb *= 1. - tg*uTangan.z*.62; float pal = smoothstep(uSinar.w-.10, uSinar.w+.16, vW.y); 
  float ln = abs(dot(n, uS)); vec3 tembus = dasar*T*mix(vec3(1.), lap*lap*vec3(1.05,1.,.9), step(.001,o.malam))*uSW*(.14+.80*ln*mix(1., ln*1.35, min(1.,uLipat.z*2.5)))*(.70 + 1.15*pow(max(dot(-V, uS), 0.), 9.))*uSinar.x*gb*(1.-ab*.22);
  float ka = max(dot(n, uK), 0.); vec3 L = (mix(uBawah, uAtas, n.y*.5+.5)*.62 + uKW*ka*uSinar.y)*mix(vec3(.74,.75,.86), vec3(1.03,1.,.94), sr); L *= 1. - uLipat.z*1.25*smoothstep(.16,-.26, vZ); vec3 A = uApi - vW; L += uApiW*2.2/(1.6+dot(A,A))*max(dot(n,normalize(A))*.5+.5,0.);
  vec3 c = ref*L + tembus; c *= 1.-.55*smoothstep(0.,1.,uTangan.w)*exp(-dot(q-vec2(.55,-.35),q-vec2(.55,-.35))*1.6)*.55;
  // kilap malam dan kain basah
  float kil = o.malam*(.30+.70*pn) + ab*.10; if(kil > .003){ vec3 h1 = normalize(uK+V), h2 = normalize(normalize(vec3(uS.x,uS.y+.5,.35))+V); float ex = mix(26., 190., pn); c += (uKW*pow(max(dot(n,h1),0.), ex) *.9 + uSW*pow(max(dot(n,h2),0.), ex*.6)*.5)*kil; c += lingkung(reflect(-V,n))*kil*(.05+.05*pn); }
  c = mix(c, c*.80, ab*.5*(1.-uDatar)); c += vec3(.55,.20,.03)*hl*.22; c = mix(c, c*vec3(.95,.62,.40), pn*o.malam*.7) + vec3(1.9,.46,.05)*pow(pn,4.)*o.malam*.55; c += vec3(1.,.5,.14)*o.leleh*o.malam*.10;
  if(uDatar > .5){ c = dasar*T*1.02; }
  { float s = p.x*.92+p.y*.35-uSapu, w = exp(-s*s*1.6); c *= 1.+w*.75; c += vec3(1.,.74,.34)*w*smoothstep(.45,.75, min(o.T.r, min(o.T.g, o.T.b)))*.55; }
  c = mix(c, uKabut.rgb, uKabut.a*smoothstep(8., 60., length(cameraPosition-vW)));
  gl_FragColor = vec4(keluar(c*uPudar), 1.);
}`;

/* ---------- Lapisan yang dihitung di kartu grafis ---------- */
const DV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Kain {
  constructor(r, scene, besar = 2048) {
    this.r = r; const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }), hf = { type: THREE.HalfFloatType };
    this.W = besar; this.H = besar * 5 / 8; this.malam = RT(this.W, this.H); this.panas = RT(this.W / 2, this.H / 2); this.S = 1024; this.w = [RT(this.S, 640, hf), RT(this.S, 640, hf)]; this.baca = RT(160, 100); this.px = new Uint8Array(160 * 100 * 4);
    this.motif = buatMotif(); this.tepi = buatTepi(); this.antre = []; this.ekor = []; this.genang = 0; this.kotak = null; this.kuas = null;
    this.NB = 128; this.baris = new Uint16Array(this.NB * 4); this.celupY = new Float32Array(this.NB); this.rebusY = new Float32Array(this.NB); this.basahY = new Float32Array(this.NB); this.tb = new THREE.DataTexture(this.baris, 1, this.NB, THREE.RGBAFormat, THREE.HalfFloatType); this.tb.minFilter = this.tb.magFilter = THREE.LinearFilter; this.tb.needsUpdate = true;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.ts = new THREE.Scene(); this.kotakQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.kotakQ.frustumCulled = false; this.ts.add(this.kotakQ);
    // cap malam: ruas berujung bulat, digabung dengan nilai terbesar
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.MAX = 1600; this.iA = new THREE.InstancedBufferAttribute(new Float32Array(this.MAX * 4), 4); this.iR = new THREE.InstancedBufferAttribute(new Float32Array(this.MAX * 4), 4); g.setAttribute('iA', this.iA); g.setAttribute('iR', this.iR); this.gc = g;
    this.cap = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...U },
      vertexShader: 'attribute vec4 iA, iR; varying vec2 vP; varying vec4 a, b; void main(){ vec2 d = iA.zw-iA.xy; float l = length(d); d = l > 1e-4 ? d/l : vec2(1.,0.); vec2 n = vec2(-d.y,d.x); float R = max(iR.x, iR.y)*1.5; vP = mix(iA.xy, iA.zw, position.x*.5+.5) + d*position.x*R + n*position.y*R; a = iA; b = iR; gl_Position = vec4(vP/vec2(4.,2.5), 0., 1.); }',
      fragmentShader: UMUM + 'varying vec2 vP; varying vec4 a, b; void main(){ vec2 d = a.zw-a.xy; float t = clamp(dot(vP-a.xy,d)/max(dot(d,d),1e-7),0.,1.), r = mix(b.x,b.y,t); r *= .92 + .22*ns(vP*vec2(46.,15.)) + .14*ns(vP*vec2(13.,52.)+9.) - .10; float q = length(vP-a.xy-d*t)/r; if(q > 1.) discard; float h = pow(1.-q*q, .55)*b.z; gl_FragColor = vec4(h, b.w, 0., h); }' }));
    this.cap.frustumCulled = false; this.cs = new THREE.Scene(); this.cs.add(this.cap);
    const T = t => ({ value: t });
    this.mSerap = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, uA: T(null), uMalam: T(this.malam.texture), uTx: T(new THREE.Vector2(1 / this.S, 1 / 640)), uKuas: T(new THREE.Vector4()), uKuasB: T(new THREE.Vector4()), uZat: T(new THREE.Vector3()), uUap: T(.002), uRata: T(0), uMasker: T(null) }, vertexShader: DV, fragmentShader: UMUM + /* glsl */`
      varying vec2 vUv; uniform sampler2D uA, uMalam; uniform vec2 uTx; uniform vec4 uKuas, uKuasB; uniform vec3 uZat; uniform float uUap, uRata; uniform sampler2D uMasker;
      float lolos(vec2 u){ vec4 m = texture2D(uMalam, u); return 1.-smoothstep(.10,.30, m.r*m.g); }
      void main(){ vec4 s = texture2D(uA, vUv); vec2 p = (vUv-.5)*vec2(8.,5.); float w0 = (.30 + .16*ns(p*vec2(34.,9.)) + .10*ns(p*vec2(9.,38.)))*(1.-.72*min(1.,uRata)), k = lolos(vUv), mb = max(0., s.a-w0); vec4 o = s;
        for(int i=0;i<4;i++){ vec2 d = i==0 ? vec2(1,0) : i==1 ? vec2(-1,0) : i==2 ? vec2(0,1) : vec2(0,-1); vec2 u = vUv + d*uTx*2.2; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) continue; vec4 n = texture2D(uA, u); vec2 q = p + d*uTx*2.2*vec2(8.,5.); float wn = (.30 + .16*ns(q*vec2(34.,9.)) + .10*ns(q*vec2(9.,38.)))*(1.-.72*min(1.,uRata)); float f = .235*k*lolos(u)*(max(0., n.a-wn)-mb); o.a += f; o.rgb += f > 0. ? f*n.rgb/max(n.a,.05) : f*s.rgb/max(s.a,.05); float zs = max(s.r,max(s.g,s.b)), zn = max(n.r,max(n.g,n.b)); if(uRata > 1.5 && zs < .95 && zn > .26 && zn > zs*.9) o = mix(o, vec4(n.rgb*max(1., 1.25/zn), n.a), .42*k*lolos(u)*step(.5, texture2D(uMasker, vUv).r)); }
        if(uKuas.w > 0.){ vec2 a = uKuasB.xy, d = uKuas.xy-a; float t = clamp(dot(p-a,d)/max(dot(d,d),1e-6),0.,1.), q = length(p-a-d*t)/(uKuas.z*(.86+.3*ns(p*vec2(22.,7.)))); float e = smoothstep(1.,.45,q)*uKuas.w*k*smoothstep(.3,.8, texture2D(uMasker, vUv).r); if(e > .001){ vec2 c0 = a+d*t; for(int i=1;i<5;i++) e *= lolos(mix(p, c0, float(i)/5.)/vec2(8.,5.)+.5); } o.a = min(2.1, o.a + e*1.5); o.rgb += (uZat*o.a*.95 - o.rgb)*min(1., e*2.2); }
        o.a = max(0., o.a - uUap); gl_FragColor = max(o, 0.); }` });
    this.mSalin = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uA: T(null) }, vertexShader: DV, fragmentShader: 'varying vec2 vUv; uniform sampler2D uA; void main(){ vec4 s = texture2D(uA, vUv); float m = max(s.r, max(s.g, s.b)); gl_FragColor = vec4(m*1.6, s.a, s.r, 1.); }' });
    const sket = kanvas(1536, 960, (x, W, H) => { const r = acak(8), k = W / LX; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.lineCap = 'round'; for (const [al, o] of [[.62, 0], [.30, 1.3]]) for (const g of this.motif.garis) { x.strokeStyle = `rgba(255,255,255,${al})`; x.lineWidth = 1.7; x.beginPath(); if (g.P.length > 1) g.P.forEach((p, i) => { const X = (p.x + 4) * k + o + Math.sin(i * .21 + g.id) * .8, Y = (2.5 - p.y) * k + Math.cos(i * .17 + g.id) * .8; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); else x.arc((g.P[0].x + 4) * k + o, (2.5 - g.P[0].y) * k, 5.5, 0, TAU); x.stroke(); } });
    const masker = kanvas(1024, 640, (x, W, H) => { const k = W / LX; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; for (const p of this.motif.pucuk) { x.beginPath(); p.luar.forEach((q, i) => x[i ? 'lineTo' : 'moveTo']((q.x + 4) * k, (2.5 - q.y) * k)); x.closePath(); x.fill(); } });
    this.mSerap.uniforms.uMasker.value = tekstur(masker);
    this.u = { uMalam: T(this.malam.texture), uPanas: T(this.panas.texture), uWarna: T(null), uBaris: T(this.tb), uTenun: T(buatTenun()), uSketsa: T(tekstur(sket)), uMasker: T(tekstur(masker)), uRetakT: T(buatRetak()), uGobo: T(buatGobo()), uCelup: T(serap(CELUP[0][1])), uNembok: T(0), uRetak: T(0), uSket: T(1), uLuruh: T(0), uLipat: T(new THREE.Vector4(.08, .3, 0, 0)), uTekan: T(new THREE.Vector4()), uKendur: T(new THREE.Vector2()), uTangan: T(new THREE.Vector4(0, 0, 0, 0)), uSinar: T(new THREE.Vector4(.62, .50, .8, -99)), uTexel: T(new THREE.Vector2(1 / this.W, 1 / this.H)), uDatar: T(0), uPudar: T(1), uPotong: T(-99), uSapu: T(-99), uHangat: T(1) };
    this.mat = bahan(KV, KF, this.u, { side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(LX, LY, 150, 54), this.mat); this.mesh.frustumCulled = false; scene.add(this.mesh); this.buatPandu(); this.kosong();
  }
  /* garis pandu yang berjalan di atas sketsa; bagian yang sudah bermalam menghilang */
  buatPandu() {
    const P = [], A = [], I = []; for (const g of this.motif.garis) { let s = 0; g.awal = P.length / 3; const n = g.P.length; if (n === 1) { const o = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(g.P[0].x + x * .11, g.P[0].y + y * .11, 0); A.push(x, y, g.pucuk + 10, 0); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); continue; }
      for (let i = 0; i < n; i++) { const a = g.P[Math.max(0, i - 1)], b = g.P[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; if (i) s += Math.hypot(g.P[i].x - g.P[i - 1].x, g.P[i].y - g.P[i - 1].y); for (const q of [-1, 1]) { P.push(g.P[i].x + nx * q * .036, g.P[i].y + ny * q * .036, 0); A.push(s, q, g.pucuk, 0); } if (i) { const o = P.length / 3; I.push(o - 4, o - 3, o - 2, o - 3, o - 1, o - 2); } } g.panjang = s; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.aP = new THREE.Float32BufferAttribute(A, 4); G.setAttribute('aG', this.aP); G.setIndex(I);
    this.pandu = new THREE.Mesh(G, bahan(BENTUK + 'attribute vec4 aG; varying vec4 vG; varying vec2 vP; void main(){ vP = position.xy; vec3 q = bentuk(position.xy); q.z += .02; vG = aG; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(q,1.); }', 'uniform float uAktif, uKuat; varying vec4 vG; varying vec2 vP; void main(){ float pu = vG.z > 9. ? vG.z-10. : vG.z, ak = 1.-step(.5, abs(pu-uAktif)); if(ak < .5 || vG.w > .6) discard; float a; if(vG.z > 9.){ float d = length(vG.xy), k = .56+.10*sin(uT*4.); a = smoothstep(.14,.06, abs(d-k)) + smoothstep(.30,.20,d)*.8; } else { float s = fract(vG.x*4.2 - uT*1.15); a = smoothstep(.0,.10,s)*smoothstep(.62,.50,s)*smoothstep(1.,.45,abs(vG.y)); a = max(a*.92, .34*smoothstep(1.,.2,abs(vG.y))); } a *= .82 + .26*ns(vP*vec2(60.,60.)); gl_FragColor = vec4(keluar(vec3(.055,.085,.19)), a*uKuat*(1.-vG.w)); }', { uAktif: { value: 0 }, uKuat: { value: 0 }, uLipat: this.u.uLipat, uTekan: this.u.uTekan, uKendur: this.u.uKendur }, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.pandu.frustumCulled = false; this.pandu.renderOrder = 3; this.mesh.add(this.pandu);
  }
  tandaPandu(g, i) { if (g.P.length === 1) for (let k = 0; k < 4; k++) this.aP.setW(g.awal + k, 1); else { this.aP.setW(g.awal + i * 2, 1); this.aP.setW(g.awal + i * 2 + 1, 1); } this.aP.needsUpdate = true; }
  kosong() {
    const r = this.r, a = r.autoClear; r.autoClear = false; r.setClearColor(0, 0); for (const t of [this.malam, this.panas, ...this.w]) { r.setRenderTarget(t); r.clear(); } r.setRenderTarget(null); r.autoClear = a; this.antre.length = this.ekor.length = 0; this.genang = this.rata = 0; this.kuas = null; this.u.uWarna.value = this.w[0].texture; this.celupY.fill(0); this.rebusY.fill(0); this.basahY.fill(0); this.u.uNembok.value = this.u.uRetak.value = this.u.uLuruh.value = 0; this.u.uSket.value = 1; this.kirimBaris();
    for (const g of this.motif.garis) { g.tanda.fill(0); g.rampung = false; g.nilai = 0; } for (const p of this.motif.pucuk) { p.selesai = false; for (const s of p.sel) s.isi = 0; } for (let i = 0; i < this.aP.count; i++) this.aP.setW(i, 0); this.aP.needsUpdate = true;
    const q = acak(77); for (const t of this.tepi) for (let i = 0; i < Math.max(1, t.P.length - 1); i++) { const a = t.P[i], b = t.P[i + 1] || a, n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / .3)); for (let k = 0; k < n; k++) { const j = () => .85 + q() * .3; this.antre.push([campur(a.x, b.x, k / n), campur(a.y, b.y, k / n), campur(a.x, b.x, (k + 1) / n), campur(a.y, b.y, (k + 1) / n), t.r * j(), t.r * j(), .72, 1]); } } this.cetak();
  }
  /** Ruas malam dari a ke b. tebal 0..1, tembus 0..1 (malam dingin tidak tembus serat). */
  gores(ax, ay, bx, by, ra, rb, tebal = .8, tembus = 1) { this.antre.push([ax, ay, bx, by, ra, rb, tebal, tembus]); this.ekor.push([ax, ay, bx, by, ra, rb, U.uT.value, tebal]); if (this.ekor.length > 420) this.ekor.shift(); }
  isiCap(L, f) { const n = Math.min(L.length, this.MAX); for (let i = 0; i < n; i++) { const s = L[i], p = f(s); this.iA.setXYZW(i, s[0], s[1], s[2], s[3]); this.iR.setXYZW(i, s[4], s[5], p[0], p[1]); } this.iA.needsUpdate = this.iR.needsUpdate = true; this.gc.instanceCount = n; }
  cetak() { const r = this.r, a = r.autoClear; r.autoClear = false; while (this.antre.length) { this.isiCap(this.antre, s => [s[6], s[7]]); this.antre.splice(0, this.MAX); r.setRenderTarget(this.malam); r.render(this.cs, this.cam); } r.setRenderTarget(null); r.autoClear = a; }
  /** Sebelum ditutup malam, warna basah merata sampai ke tepi garis. */
  ratakan() { this.kotak = [-4, -2.5, 4, 2.5]; this.genang = 2; }
  /** Tetes kuas: warna mengalir di serat sampai tertahan malam. */
  colet(x, y, bx, by, r, laju, zat) { this.kuas = { x, y, bx, by, r, laju, zat }; this.genang = 4.5; const k = this.kotak ||= [x, y, x, y]; k[0] = Math.min(k[0], x); k[1] = Math.min(k[1], y); k[2] = Math.max(k[2], x); k[3] = Math.max(k[3], y); }
  maju(dt) {
    const r = this.r, a = r.autoClear; r.autoClear = false; if (this.antre.length) this.cetak();
    const t = U.uT.value; while (this.ekor.length && t - this.ekor[0][6] > 3.6) this.ekor.shift(); if (this.ekor.length || this.adaPanas) { r.setRenderTarget(this.panas); r.setClearColor(0, 0); r.clear(); this.adaPanas = this.ekor.length > 0; if (this.adaPanas) { this.isiCap(this.ekor, s => { const u = (t - s[6]) / 3.6, k = (1 - u) * (1 - u); return [k, k]; }); r.render(this.cs, this.cam); } }
    if (this.genang > 0) { this.genang -= dt; const m = this.mSerap, u = m.uniforms, k = this.kuas, b = this.kotak; this.sisaW = Math.min(.05, (this.sisaW || 0) + dt); this.kotakQ.material = m; let n = 0;
      const X0 = jepit(((b[0] - 1.5) / LX + .5) * this.S, 0, this.S) | 0, Y0 = jepit(((b[1] - 1.9) / LY + .5) * 640, 0, 640) | 0, X1 = jepit(((b[2] + 1.5) / LX + .5) * this.S, 0, this.S) | 0, Y1 = jepit(((b[3] + 1.9) / LY + .5) * 640, 0, 640) | 0;
      while (this.sisaW > 1 / 240 && n < 6) { this.sisaW -= 1 / 200; n++; if (k) { u.uKuas.value.set(k.x, k.y, k.r, k.laju); u.uKuasB.value.set(k.bx, k.by, 0, 0); u.uZat.value.copy(k.zat); k.bx = k.x; k.by = k.y; } else u.uKuas.value.w = 0; u.uUap.value = .0011; u.uRata.value = this.rata ? (this.genang > 1.2 ? 2 : 1) : 0; u.uA.value = this.w[0].texture; const T = this.w[1]; T.scissorTest = !!this.sudahPenuh; T.scissor.set(X0, Y0, X1 - X0, Y1 - Y0); r.setRenderTarget(T); r.render(this.ts, this.cam); this.sudahPenuh = (this.sudahPenuh || 0) + 1; this.w.reverse(); }
      this.kuas = null; this.u.uWarna.value = this.w[0].texture; if (this.genang <= 0) { this.kotak = null; this.sudahPenuh = 0; } }
    r.setRenderTarget(null); r.autoClear = a;
  }
  hitungWarna() { const r = this.r; this.kotakQ.material = this.mSalin; this.mSalin.uniforms.uA.value = this.w[0].texture; r.setRenderTarget(this.baca); r.render(this.ts, this.cam); r.readRenderTargetPixels(this.baca, 0, 0, 160, 100, this.px); r.setRenderTarget(null); const at = (x, y) => this.px[(jepit((y / LY + .5) * 100 | 0, 0, 99) * 160 + jepit((x / LX + .5) * 160 | 0, 0, 159)) * 4]; let n = 0; for (const p of this.motif.pucuk) for (const s of p.sel) s.isi = 0; for (const s of this.motif.sampel) if (at(s.x, s.y) > 62) { n++; s.sel.isi++; } let bocor = 0; for (let y = -1.5; y < 2.2; y += .16) for (let x = -3.7; x < 3.7; x += .16) { let d = true; for (const c of PUSAT) if (Math.abs(x - c) < sisi(jepit((y - KAKI) / TINGGI)) + .08) d = false; if (d && at(x, y) > 48) bocor++; } this.bocor = bocor; return n / this.motif.sampel.length; }
  kirimBaris() { const h = THREE.DataUtils.toHalfFloat; for (let i = 0; i < this.NB; i++) { this.baris[i * 4] = h(1 - Math.exp(-this.celupY[i])); this.baris[i * 4 + 1] = h(this.rebusY[i]); this.baris[i * 4 + 2] = h(this.basahY[i]); this.baris[i * 4 + 3] = h(1); } this.tb.needsUpdate = true; }
  /** Bagian kain di bawah garis air (y lokal) terkena celupan atau air mendidih. */
  rendam(yAir, dt, jenis) { for (let i = 0; i < this.NB; i++) { const y = (i + .5) / this.NB * LY - LY / 2, d = jepit((yAir - y) / .12 + .5); if (jenis === 'celup') this.celupY[i] = Math.min(2.6, this.celupY[i] + d * dt * .82); else this.rebusY[i] = Math.min(1.2, this.rebusY[i] + d * dt * jenis); this.basahY[i] = d > .5 ? 1 : Math.max(0, this.basahY[i] - dt * .11, i ? this.basahY[i - 1] * .955 - .004 : 0); } this.kirimBaris(); }
  kering(dt) { for (let i = 0; i < this.NB; i++) this.basahY[i] = Math.max(0, this.basahY[i] - dt); this.kirimBaris(); }
  get tua() { let s = 0; for (const v of this.celupY) s += 1 - Math.exp(-v); return s / this.NB; }
  get luruh() { let s = 0; for (const v of this.rebusY) s += Math.min(1, v); return s / this.NB; }
  /** Potret datar kain jadi, untuk disimpan atau digantung lagi di jemuran. */
  potret(w = 1600) {
    const h = w * 5 / 8, r = this.r, t = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), c = new THREE.OrthographicCamera(-4, 4, 2.5, -2.5, .1, 20), s = new THREE.Scene(), u = this.u, L = u.uLipat.value.clone(), K = u.uKendur.value.clone(), T = u.uTekan.value.z, lu = u.uLuruh.value, m = new THREE.Mesh(this.mesh.geometry, this.mat); c.position.z = 8; s.add(m); u.uDatar.value = 1; u.uLipat.value.set(0, 0, 0, 0); u.uKendur.value.set(0, 0); u.uTekan.value.z = 0; u.uLuruh.value = 1; const pd = u.uPudar.value, pt = u.uPotong.value; u.uPudar.value = 1; u.uPotong.value = -99; r.setRenderTarget(t); r.render(s, c); const p = new Uint8Array(w * h * 4); r.readRenderTargetPixels(t, 0, 0, w, h, p); r.setRenderTarget(null); t.dispose(); u.uDatar.value = 0; u.uLipat.value.copy(L); u.uKendur.value.copy(K); u.uTekan.value.z = T; u.uLuruh.value = lu; u.uPudar.value = pd; u.uPotong.value = pt;
    return kanvas(w, h, g => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) d.data.set(p.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); g.putImageData(d, 0, 0); });
  }
}
