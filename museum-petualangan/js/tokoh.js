// Tokoh: pembangun karakter bertulang, animasi prosedural, burung enggang, orangutan, dan kawanan burung.
// Tiap orang adalah satu jala bertulang dengan satu bahan, jadi satu orang = satu panggilan gambar (tambah satu untuk bayangan).
import * as THREE from 'three';
import { U as DU, kanvas, rias, campur, jepit, halus, acak, tinggi } from './dunia.js';
import { pijakan } from './pabrik.js';

const TAU = Math.PI * 2, PI = Math.PI, { sin, cos, abs, max, min, exp, hypot } = Math;

/* ================= pola kain =================
   Satu tekstur berlapis. Lapisan "benang" hanya menyimpan letak benang (putih); warna dasarnya dari warna titik. */
const LK = 512, LAPIS = { songket: 0, ukir: 1, rompi: 2, manik: 3, anyam: 4, kotak: 5, bunga: 6 };
const pilin = (g, x, y, s, a, arah, w, c, putar = 1.25) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t <= 1.001; t += .04) { const q = a + arah * t * TAU * putar, r = s * (1 - t * .86); const X = x + cos(q) * r, Y = y + sin(q) * r; t ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); };
const sulur = (g, x, y, s, cermin) => { // sepasang pakis yang bertemu di tangkai, cara gambar ragam hias yang sudah dipakai museum
  for (const [c, k] of [['#c9331f', 1.55], ['#e8d8b4', 1]]) for (const m of cermin ? [1, -1] : [1]) {
    pilin(g, x + m * s * .56, y - s * .30, s * .42, m > 0 ? PI : 0, m, s * .15 * k, c); pilin(g, x + m * s * .50, y + s * .52, s * .32, m > 0 ? PI : 0, -m, s * .13 * k, c, 1.1);
    g.beginPath(); g.moveTo(x, y + s * 1.05); g.quadraticCurveTo(x + m * s * .10, y + s * .2, x + m * s * .14, y - s * .30); g.stroke();
  }
};
const baris = (g, y, h, c) => { g.fillStyle = c; g.fillRect(0, y, LK, h); };
const manikB = (g, x, y, r, c) => { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(x, y + r * .2, r, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r * .9, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .26, 0, TAU); g.fill(); };
const GAMBAR = [
  g => { // songket: bunga tabur di atas, pucuk rebung di tepi bawah
    g.fillStyle = '#fff'; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = i * 102.4 + (j % 2) * 51.2 + 25, y = 34 + j * 58; for (let k = 0; k < 8; k++) { g.save(); g.translate(x % LK, y); g.rotate(k * PI / 4); g.beginPath(); g.ellipse(0, k % 2 ? -9 : -13, k % 2 ? 2.6 : 4.6, k % 2 ? 6 : 10, 0, 0, TAU); g.fill(); g.restore(); } }
    for (const [y, h] of [[318, 5], [330, 12], [349, 4], [494, 5], [504, 8]]) g.fillRect(0, y, LK, h);
    for (let i = 0; i < 8; i++) { const x = i * 64; g.beginPath(); g.moveTo(x + 3, 490); g.lineTo(x + 32, 362); g.lineTo(x + 61, 490); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.moveTo(x + 14, 484); g.lineTo(x + 32, 398); g.lineTo(x + 50, 484); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + 32, 458, 5, 17, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 32, 470, 11, 5, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x, 356); g.lineTo(x + 9, 372); g.lineTo(x, 388); g.lineTo(x - 9, 372); g.fill(); }
  },
  g => { // ukir: sulur pakis di atas dasar hitam
    g.fillStyle = '#2c1815'; g.fillRect(0, 0, LK, LK); baris(g, 0, 26, '#b3261b'); baris(g, 26, 7, '#f0bd45'); for (let i = 0; i < 4; i++) sulur(g, 64 + i * 128, 170, 74, true);
    baris(g, 300, 6, '#f0bd45'); for (let i = 0; i < 8; i++) { const x = i * 64; g.fillStyle = '#c9331f'; g.beginPath(); g.moveTo(x, 452); g.lineTo(x + 32, 326); g.lineTo(x + 64, 452); g.fill(); g.fillStyle = '#f6e7c4'; g.beginPath(); g.moveTo(x + 13, 452); g.lineTo(x + 32, 372); g.lineTo(x + 51, 452); g.fill(); g.fillStyle = '#2c1815'; g.beginPath(); g.moveTo(x + 23, 452); g.lineTo(x + 32, 410); g.lineTo(x + 41, 452); g.fill(); }
    baris(g, 452, 9, '#f0bd45'); baris(g, 461, 51, '#b3261b'); for (let i = 0; i < 16; i++) manikB(g, i * 32 + 16, 486, 10, i % 2 ? '#fff6e2' : '#f0bd45');
  },
  g => { // rompi: satu putaran badan, bukaan di tepi kiri dan kanan, punggung di tengah
    g.fillStyle = '#341c17'; g.fillRect(0, 0, LK, LK); sulur(g, 256, 262, 118, true); g.fillStyle = '#f0bd45'; g.beginPath(); g.moveTo(256, 60); g.lineTo(276, 96); g.lineTo(256, 132); g.lineTo(236, 96); g.fill(); g.fillStyle = '#c9331f'; g.beginPath(); g.moveTo(256, 76); g.lineTo(266, 96); g.lineTo(256, 116); g.lineTo(246, 96); g.fill();
    for (const x of [92, 420]) sulur(g, x, 250, 58, false); for (const x of [0, 478]) { g.fillStyle = '#c9331f'; g.fillRect(x, 0, 34, LK); } for (const x of [34, 471]) { g.fillStyle = '#f0bd45'; g.fillRect(x, 0, 7, LK); } for (let i = 0; i < 16; i++) for (const x of [16, 496]) manikB(g, x, i * 32 + 16, 9, i % 2 ? '#fff6e2' : '#f0bd45');
    baris(g, 0, 20, '#c9331f'); baris(g, 420, 8, '#f0bd45'); baris(g, 428, 84, '#c9331f'); for (let i = 0; i < 16; i++) { g.fillStyle = '#fff6e2'; g.beginPath(); g.moveTo(i * 32, 498); g.lineTo(i * 32 + 16, 444); g.lineTo(i * 32 + 32, 498); g.fill(); g.fillStyle = '#341c17'; g.beginPath(); g.moveTo(i * 32 + 8, 498); g.lineTo(i * 32 + 16, 468); g.lineTo(i * 32 + 24, 498); g.fill(); }
  },
  g => { // manik: butir kecil tersusun menjadi belah ketupat
    g.fillStyle = '#2a0f0c'; g.fillRect(0, 0, LK, LK); const n = 16, s = LK / n, W = ['#fff6e2', '#f2b632', '#1c1512', '#d5311f', '#d5311f', '#1f9c86']; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = abs((i % 8) - 3.5) + .5, b = abs((j % 8) - 3.5) + .5; manikB(g, i * s + s / 2, j * s + s / 2, s * .5, W[min(5, (a + b - 1) | 0)]); }
  },
  g => { const n = 16, s = LK / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (i + j) % 2, b = 212 + ((i * 7 + j * 13) % 5) * 9; g.fillStyle = a ? `rgb(${b},${b},${b})` : `rgb(${b - 52},${b - 56},${b - 62})`; g.fillRect(i * s, j * s, s, s); g.fillStyle = 'rgba(40,20,0,.32)'; a ? g.fillRect(i * s, j * s, 4, s) : g.fillRect(i * s, j * s, s, 4); g.fillStyle = 'rgba(255,255,255,.16)'; a ? g.fillRect(i * s, j * s + s * .4, s, 3) : g.fillRect(i * s + s * .4, j * s, 3, s); } },
  g => { for (let i = 0; i < 4; i++) { const x = i * 128; g.fillStyle = 'rgba(255,255,255,.42)'; g.fillRect(x + 10, 0, 40, LK); g.fillRect(0, x + 10, LK, 40); g.fillStyle = 'rgba(255,255,255,.9)'; for (const k of [70, 82]) { g.fillRect(x + k, 0, 4, LK); g.fillRect(0, x + k, LK, 4); } } },
  g => { g.fillStyle = '#fff'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2) * 64 + 32, y = j * 128 + 64; for (let k = 0; k < 5; k++) { g.save(); g.translate(x % LK, y); g.rotate(k * TAU / 5 + j); g.beginPath(); g.ellipse(0, -15, 8, 13, 0, 0, TAU); g.fill(); g.restore(); } g.beginPath(); g.ellipse((x + 40) % LK, y + 34, 5, 12, .8, 0, TAU); g.fill(); } },
];
const texKain = (() => {
  const n = GAMBAR.length, d = new Uint8Array(LK * LK * 4 * n); GAMBAR.forEach((f, i) => { const c = kanvas(LK, LK, g => { g.fillStyle = '#000'; g.fillRect(0, 0, LK, LK); f(g); }); d.set(c.getContext('2d').getImageData(0, 0, LK, LK).data, i * LK * LK * 4); });
  const t = new THREE.DataArrayTexture(d, LK, LK, n); t.format = THREE.RGBAFormat; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();

/* ================= bahan =================
   aJ.x = jenis permukaan, aJ.y = lapisan pola. Kulit, kain, emas, rambut, dan bulu memantulkan cahaya dengan cara berbeda. */
const J = { kulit: 0, polos: 1, songket: 2, gambar: 3, emas: 4, rambut: 5, bulu: 6, mata: 7, licin: 8, benang: 9, satwa: 10 };
const bahanTokoh = utama => {
  const m = rias(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
    uniforms: { uKain: { value: texKain }, uUtama: { value: utama } }, rim: .42,
    vPars: 'attribute vec2 aJ; varying vec2 vJ, vT; varying vec3 vB;', vBody: 'vJ = aJ; vT = uv; vB = position;',
    fPars: 'uniform float uUtama; uniform highp sampler2DArray uKain; varying vec2 vJ, vT; varying vec3 vB; float logam = 0.; float helai = 0.;',
    warna: `{ float j = vJ.x; vec3 k = diffuseColor.rgb, t = texture(uKain, vec3(vT, floor(vJ.y+.5))).rgb;
      float d0 = texture2D(uNoise, vB.xy*2.1+vB.z*1.7).r, d1 = texture2D(uNoise, vB.zy*6.3+vB.x*4.1).g, dekat = 1.-smoothstep(.2, 1.1, fwidth(vB.y)*620.+fwidth(vB.x)*300.);
      if (j < .5) { k *= .96+.08*d0; k = mix(k, k*vec3(1.06,.95,.90), smoothstep(.45,.75,d1)*.35); }
      else if (j < 3.5 || j > 8.5) {
        if (j > 8.5) k = mix(k, k*.25+vec3(.80,.74,.60)*.75, t.r*.8); else if (j > 2.5) { float rg = smoothstep(3.5, 11., fwidth(vT.y)*512.); k *= mix(t, textureLod(uKain, vec3(vT, floor(vJ.y+.5)), 6.).rgb*.90, rg*.30); } else if (j > 1.5) { logam = t.r; k = mix(k, vec3(.84,.50,.12), t.r); }
        k = mix(vec3(dot(k,vec3(.3,.59,.11))), k, .90)*(.80+.30*d0); k *= 1.+dekat*.11*sin(vB.x*980.+vB.z*860.)*sin(vB.y*1150.); }
      else if (j < 4.5) logam = 1.;
      else if (j < 5.5) { helai = texture2D(uNoise, vec2(vT.x*.9, vT.y*.07)).r; k *= .62+.80*helai; if (vJ.y > .5) { vec2 q = vec2(vT.x*3., vT.y*13.); q.x += mod(floor(q.y), 2.)*.5; vec2 f = vec2(fract(q.x)-.5, 1.-fract(q.y)); float dk = 1.-smoothstep(.12, .45, fwidth(q.y)), d = length(vec2(f.x*1.15, f.y*.95)), tb = smoothstep(.60,.74,d)*(1.-smoothstep(.74,.92,d)); k *= 1.-dk*.42*smoothstep(.70,.98,d); k += dk*tb*(k*.35+vec3(.018,.026,.040)); } }
      else if (j < 6.5) { float s = abs(vT.x-.5)*2.; helai = sin((vT.y*46.-s*9.))*.5+.5; k *= .90+.16*helai*smoothstep(.1,.4,s); k = mix(k, k*.55+vec3(.30,.24,.16)*.4, smoothstep(.10,.02,s)*.6); }
      diffuseColor.rgb = k; }`,
    akhir: `{ float j = vJ.x; vec3 k = diffuseColor.rgb, V = normalize(vViewPosition), S = normalize((viewMatrix*vec4(uSurya,0.)).xyz), H = normalize(S+V), A = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
      float nl = dot(normal,S), nv = saturate(dot(normal,V)), nh = saturate(dot(normal,H)), siang = 1.-.75*uMalam;
      outgoingLight += k*.10*nv; vec3 tepiS = (k*1.15+vec3(.105,.070,.034))*vec3(1.,.80,.52)*pow(1.-nv,2.3)*smoothstep(-.30,.45,nl)*siang*1.7;
      if (j < .5) { outgoingLight += k*vec3(.235,.205,.195)*nv+k*vec3(.26,.10,.05)*smoothstep(-.45,.05,nl)*smoothstep(.60,.05,nl)*siang; outgoingLight += vec3(1.,.86,.70)*(pow(nh,14.)*.075+pow(1.-nv,3.)*.05)*siang; }
      else if (j < 3.5 || j > 8.5) { outgoingLight += k*pow(1.-nv,2.2)*.22; float lm = dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight *= 1.-.30*smoothstep(.62,1.15,lm); }
      else if (j < 5.5 && j > 4.5) { float g = dot(normal,H)-.50-(helai-.5)*.34; outgoingLight += (min(k*2.2,vec3(.16)+k*.5)+mix(vec3(.10,.065,.045), vec3(.035,.085,.12), step(.5,vJ.y)))*exp(-g*g*26.)*(.35+.65*smoothstep(-.3,.3,nl))*siang*(1.-.45*step(.5,vJ.y)); tepiS *= 1.+.25*step(.5,vJ.y); }
      else if (j < 6.5 && j > 5.5) { outgoingLight += k*.30*smoothstep(.2,-.6,nl)*siang; outgoingLight += (k+.018)*pow(nh,10.)*.32*siang; tepiS *= .85; }
      else if (j < 7.5 && j > 6.5) { outgoingLight = mix(outgoingLight, k*mix(1.0,.42,uMalam), .55); }
      else if (j < 8.5 && j > 7.5) { outgoingLight += (k*.32+.13)*pow(nh,34.)*siang; }
      if (logam > .02) { vec3 R = reflect(-V, normal); float e = dot(R,A)*.5+.5; vec3 em = k*mix(vec3(.42,.30,.22), vec3(1.55,1.40,1.05), smoothstep(.22,.80,e)); em += vec3(1.,.82,.45)*(pow(nh,40.)*1.5+smoothstep(.86,.97,e)*.35); outgoingLight = mix(outgoingLight, em*mix(1.,.40,uMalam), logam*.62); }
      if (j < 6.5 || j > 7.5) { outgoingLight *= mix(vec3(1.), mix(vec3(.80,.78,.85), vec3(1.08,1.05,1.), smoothstep(-.35,.45,nl)), siang); outgoingLight += tepiS*(1.+.7*uUtama); }
      outgoingLight += uUtama*(k*.10+(k*.9+vec3(.09,.065,.04))*pow(1.-nv,2.6)*(.30+.55*saturate(dot(normal,A)*.6+.4))*mix(1.,.55,uMalam));
      if (j < 3.5 || (j > 5.5 && j < 6.5) || j > 8.5) { float lt = dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight *= mix(1., .66/max(lt,.66), .80); } }`,
  });
  // Bayangan yang diterima digeser ke arah matahari supaya tokoh tidak membayangi mukanya sendiri dengan petak kasar; pohon dan bangunan tetap menaunginya.
  const asal = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { asal(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uSurya;').replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace(/worldPosition \+ vec4\( shadowWorldNormal/g, 'worldPosition + vec4(uSurya*.62, 0.) + vec4( shadowWorldNormal')); };
  const kunci = m.customProgramCacheKey; m.customProgramCacheKey = () => kunci.call(m) + 'tokoh'; return m;
};
// Pemain memakai bahan yang sama dengan cahaya tepi sedikit lebih kuat supaya selalu terpisah dari jalan dan rumput.
export const BAHAN_TOKOH = bahanTokoh(0), BAHAN_UTAMA = bahanTokoh(1);

/* ================= pembangun jala ================= */
const HX = {}, hx = c => typeof c === 'string' ? HX[c] ||= new THREE.Color(c).toArray() : c, aduk = (a, b, t) => [campur(a[0], b[0], t), campur(a[1], b[1], t), campur(a[2], b[2], t)], gelap = (a, k) => { a = hx(a); return [a[0] * k, a[1] * k, a[2] * k]; };
const _v = new THREE.Vector3(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = [0, 0, 0];
const lerpK = (P, t) => { // titik pada garis lengkung melalui P (tiap titik boleh berisi banyak nilai)
  const n = P.length - 1, x = jepit(t, 0, 1) * n, i = min(x | 0, n - 1), f = x - i, a = P[max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[min(i + 2, n)], o = [];
  for (let k = 0; k < b.length; k++) { const m0 = (c[k] - a[k]) / 2, m1 = (d[k] - b[k]) / 2, f2 = f * f, f3 = f2 * f; o.push((2 * f3 - 3 * f2 + 1) * b[k] + (f3 - 2 * f2 + f) * m0 + (3 * f2 - 2 * f3) * c[k] + (f3 - f2) * m1); } return o;
};
class Raga {
  /** teliti: 1 = dekat, kurang dari 1 = jauh. */
  constructor(teliti = 1) { this.t = teliti; this.rinci = teliti > .8; this.d = { p: [], n: [], c: [], u: [], j: [], si: [], sw: [], i: [] }; this.M = [new THREE.Matrix4()]; this.asal = {}; }
  di(x, y, z, rx, ry, rz, fn, s = 1) { this.M.push(this.M.at(-1).clone().multiply(new THREE.Matrix4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.setScalar(s)))); fn(this); this.M.pop(); return this; }
  /** Bidang parametrik f(u,v,p). o: { w warna, j jenis, l lapisan, uv:[ku,kv], b tulang, ao } */
  kisi(nu, nv, f, o) {
    const D = this.d, q = this.t, U = max(o.minU || 3, Math.round(nu * q)), V = o.tetapV ? nv : max(o.minV || 1, Math.round(nv * q)), m = this.M.at(-1), n0 = D.p.length / 3, W = U + 1, n = W * (V + 1), N = new Float32Array(n * 3), P = new Float32Array(n * 3), [ku, kv] = o.uv || [1, 1], j = J[o.j || 'polos'], l = typeof o.l === 'number' ? o.l : LAPIS[o.l] || 0;
    for (let b = 0; b <= V; b++) for (let a = 0; a <= U; a++) {
      const u = a / U, v = b / V, i = (b * W + a) * 3; f(u, v, _p); _v.set(_p[0], _p[1], _p[2]).applyMatrix4(m); const p = [_v.x, _v.y, _v.z]; P.set(p, i); D.p.push(...p);
      let w = typeof o.w === 'function' ? o.w(u, v, p) : hx(o.w); const ao = typeof o.ao === 'function' ? o.ao(u, v, p) : 1; D.c.push(w[0] * ao, w[1] * ao * (.98 + .02 * ao), w[2] * ao * (.95 + .05 * ao)); D.u.push(u * ku + (o.uv?.[2] || 0), v * kv + (o.uv?.[3] || 0)); D.j.push(j, l);
      let B = typeof o.b === 'function' ? o.b(p, u, v) : [o.b ?? 0, 1]; const S = []; for (let k = 0; k < B.length; k += 2) if (B[k + 1] > .004) S.push([B[k], B[k + 1]]); S.sort((x, y) => y[1] - x[1]); S.length = min(S.length, 4); const jml = S.reduce((x, y) => x + y[1], 0) || 1; for (let k = 0; k < 4; k++) { D.si.push(S[k] ? S[k][0] : 0); D.sw.push(S[k] ? S[k][1] / jml : 0); }
    }
    const A = [0, 0, 0], C = [0, 0, 0], tambah = (a, b, c) => { for (let k = 0; k < 3; k++) { A[k] = P[b * 3 + k] - P[a * 3 + k]; C[k] = P[c * 3 + k] - P[a * 3 + k]; } const x = A[1] * C[2] - A[2] * C[1], y = A[2] * C[0] - A[0] * C[2], z = A[0] * C[1] - A[1] * C[0]; if (x * x + y * y + z * z < 1e-18) return; D.i.push(n0 + a, n0 + b, n0 + c); for (const i of [a, b, c]) { N[i * 3] += x; N[i * 3 + 1] += y; N[i * 3 + 2] += z; } };
    for (let b = 0; b < V; b++) for (let a = 0; a < U; a++) { const i = b * W + a; tambah(i, i + 1, i + W); tambah(i + 1, i + W + 1, i + W); }
    const dekat = (a, b) => abs(P[a * 3] - P[b * 3]) + abs(P[a * 3 + 1] - P[b * 3 + 1]) + abs(P[a * 3 + 2] - P[b * 3 + 2]) < 1e-5, satu = L => { let x = 0, y = 0, z = 0; for (const i of L) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; } for (const i of L) { N[i * 3] = x; N[i * 3 + 1] = y; N[i * 3 + 2] = z; } };
    for (let b = 0; b <= V; b++) if (dekat(b * W, b * W + U)) satu([b * W, b * W + U]); for (const b of [0, V]) if (dekat(b * W, b * W + (U >> 1)) && dekat(b * W, b * W + (U >> 2))) satu(Array.from({ length: W }, (_, a) => b * W + a));
    for (let i = 0; i < n; i++) { const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], L = hypot(x, y, z) || 1; D.n.push(x / L, y / L, z / L); } return this;
  }
  bola(x, y, z, rx, ry, rz, o) { return this.kisi(o.nu || 12, o.nv || 8, (u, v, p) => { const a = u * TAU, b = v * (o.tutup || PI); p[0] = x + sin(a) * sin(b) * rx; p[1] = y + cos(b) * ry; p[2] = z + cos(a) * sin(b) * rz; }, { minU: 5, minV: 4, ...o }); }
  /** Selubung badan: baris [y, rx, rz, cz]. a dari [awal, akhir] sudut, 0 = depan. */
  bubut(R, o) {
    const [a0, a1] = o.busur || [-PI, PI], L = o.lipat || 0, h = o.hem;
    return this.kisi(o.nu || 24, o.nv || (R.length - 1) * 3, (u, v, p) => { const r = lerpK(R, v), a = campur(a0, a1, u), k = 1 + (L ? L * (o.pola ? o.pola(a, v) : cos(a * (o.n || 9) + sin(a * 2) * .8) * halus(0, .9, v)) : 0); p[0] = sin(a) * r[1] * k; p[1] = r[0] + (h ? h(a) * v * v : 0); p[2] = cos(a) * r[2] * k + (r[3] || 0); }, o);
  }
  /** Tabung melalui titik [x, y, z, r1, r2]. r1 ke samping, r2 ke arah 'depan'. Ujungnya membulat. */
  tabung(P, o) {
    const nv = max(2, Math.round((o.nv || P.length * 2) * this.t)), F = o.depan || [0, 0, 1], B = []; let s = o.ujung === 'buka' ? 0 : this.rinci ? 3 : 2;
    const T = t => { const a = lerpK(P, t - .02), b = lerpK(P, t + .02), x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], L = hypot(x, y, z) || 1; return [x / L, y / L, z / L]; };
    const buat = (t, geser, k) => { const c = lerpK(P, t), d = T(t), r2 = c[4] ?? c[3]; let X = [d[1] * F[2] - d[2] * F[1], d[2] * F[0] - d[0] * F[2], d[0] * F[1] - d[1] * F[0]], l = hypot(...X) || 1; X = X.map(q => q / l); const Z = [X[1] * d[2] - X[2] * d[1], X[2] * d[0] - X[0] * d[2], X[0] * d[1] - X[1] * d[0]], g = geser * min(c[3], r2); B.push([c[0] + d[0] * g, c[1] + d[1] * g, c[2] + d[2] * g, X, Z, c[3] * k, r2 * k, t]); };
    for (let i = 0; i < s; i++) { const a = i / s * PI / 2; buat(0, -cos(a), sin(a)); } for (let i = 0; i <= nv; i++) buat(i / nv, 0, 1); for (let i = s - 1; i >= 0; i--) { const a = i / s * PI / 2; buat(1, cos(a), sin(a)); }
    return this.kisi(o.nu || 10, B.length - 1, (u, v, p) => { const b = B[Math.round(v * (B.length - 1))], a = u * TAU, c = sin(a) * b[5], d = cos(a) * b[6], k = o.lipat ? 1 + o.lipat(u, b[7]) : 1; for (let i = 0; i < 3; i++) p[i] = b[i] + (b[3][i] * c + b[4][i] * d) * k; }, { ...o, tetapV: 1, minU: 5 });
  }
  /** Cincin mengelilingi sumbu y. */
  cincin(x, y, z, rx, rz, t, o) { return this.kisi(o.nu || 20, o.nv || 6, (u, v, p) => { const a = u * TAU, b = v * TAU, c = 1 + cos(b) * t / max(rx, .001); p[0] = x + sin(a) * rx * c; p[1] = y + sin(b) * (o.tebal || t); p[2] = z + cos(a) * rz * c; }, { minU: 8, minV: 4, ...o }); }
  /** Bilah bulu atau daun, tumbuh ke +y dari titik asal. o.w menerima v = panjang. */
  bulu(L, w, o) { const lk = o.lengkung ?? .12, ck = o.cekung ?? .25, tb = o.tumpul ?? .6; return this.kisi(o.nu || 4, o.nv || 9, (u, v, p) => { const s = (u - .5) * 2, r = w * Math.pow(sin(PI * min(.985, .06 + v * .94) ** tb), .75); p[0] = s * r; p[1] = L * v - abs(s) * r * .35; p[2] = -lk * L * v * v + abs(s) * r * ck; }, { j: 'bulu', minU: 2, minV: 4, ...o }); }
  jadi() {
    const D = this.d, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(D.u, 2)); g.setAttribute('aJ', new THREE.Float32BufferAttribute(D.j, 2)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(D.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(D.sw, 4)); g.setIndex(D.i); return g;
  }
}
/** Bangun rangka dari daftar [nama, induk, x, y, z] (letak sendi pada pose awal). */
function rangka(daftar) {
  const B = {}, L = []; for (const [n, induk, x, y, z] of daftar) { const b = new THREE.Bone(); b.name = n; b.asal = new THREE.Vector3(x, y, z); if (induk) { b.position.copy(b.asal).sub(B[induk].asal); B[induk].add(b); } else b.position.copy(b.asal); b.diam = b.position.clone(); B[n] = b; L.push(b); }
  return { B, sk: new THREE.Skeleton(L, L.map(b => new THREE.Matrix4().makeTranslation(-b.asal.x, -b.asal.y, -b.asal.z))) };
}
const _bola = (y, r) => new THREE.Sphere(new THREE.Vector3(0, y, 0), r);
function pasangJala(geo, R, induk, y, r) { const m = new THREE.SkinnedMesh(geo, BAHAN_TOKOH); induk.add(m, R.sk.bones[0]); m.bind(R.sk, new THREE.Matrix4()); m.boundingSphere = _bola(y, r); m.castShadow = m.receiveShadow = true; return m; }

/* ================= rangka orang ================= */
// L = kiri tokoh (+x), R = kanan. Tokoh menghadap +z, telapak di y = 0, puncak kepala sekitar 1,53 m.
const RK = [['pinggul', '', 0, .64, 0], ['perut', 'pinggul', 0, .74, 0], ['dada', 'perut', 0, .88, 0], ['kepala', 'dada', 0, 1.085, -.005]];
for (const [n, s] of [['L', 1], ['R', -1]]) RK.push(['lengan' + n, 'dada', s * .15, 1.0, 0], ['siku' + n, 'lengan' + n, s * .15, .81, 0], ['tangan' + n, 'siku' + n, s * .15, .645, 0], ['jari' + n, 'tangan' + n, s * .147, .566, 0], ['ruas' + n, 'jari' + n, s * .147, .538, 0], ['paha' + n, 'pinggul', s * .072, .62, 0], ['lutut' + n, 'paha' + n, s * .072, .35, 0], ['kaki' + n, 'lutut' + n, s * .072, .07, 0]);
RK.push(['rambut1', 'kepala', 0, 1.19, -.17], ['rambut2', 'rambut1', 0, 1.03, -.19], ['hias1', 'kepala', 0, 1.43, -.12], ['hias2', 'hias1', 0, 1.60, -.17], ['kainD', 'pinggul', 0, .73, .10], ['kainB', 'pinggul', 0, .73, -.10],
  ['kedip', 'kepala', 0, 1.33, .02], ['girang', 'kepala', 0, 1.25, .02], ['iris', 'kepala', 0, 1.29, 0], ['alis', 'kepala', 0, 1.36, 0], ['mulut', 'kepala', 0, 1.20, .10], ['senyum', 'kepala', 0, 1.20, .10]);
const B = {}; RK.forEach((r, i) => { B[r[0]] = i; });

/* ---------- bobot tulang ---------- */
const bBadan = p => { const y = p[1]; if (y > 1.045) { const k = halus(1.045, 1.12, y) * .85; return [B.dada, 1 - k, B.kepala, k]; } if (y > .80) { const k = halus(.80, .92, y); return [B.perut, 1 - k, B.dada, k]; } const k = halus(.66, .80, y); return [B.pinggul, 1 - k, B.perut, k]; };
const bLengan = n => p => { const y = p[1]; if (y > .72) { const k = halus(.85, .77, y); return [B['lengan' + n], 1 - k, B['siku' + n], k]; } const k = halus(.668, .622, y); return [B['siku' + n], 1 - k, B['tangan' + n], k]; };
const bKaki = n => p => { const y = p[1]; if (y > .46) { const k = halus(.665, .57, y); return [B.pinggul, 1 - k, B['paha' + n], k]; } if (y > .2) { const k = halus(.40, .30, y); return [B['paha' + n], 1 - k, B['lutut' + n], k]; } const k = halus(.115, .055, y); return [B['lutut' + n], 1 - k, B['kaki' + n], k]; };
// kain bawah ikut paha dan betis di sisinya, jadi melar saat melangkah
const bKain = p => { const [x, y] = p, t = halus(.70, .50, y) * .94, s = halus(-.09, .09, x), b = halus(.40, .18, y) * .62; return [B.pinggul, 1 - t, B.pahaL, t * s * (1 - b), B.pahaR, t * (1 - s) * (1 - b), s > .5 ? B.lututL : B.lututR, t * b * max(s, 1 - s)]; };
const bRambut = p => { const y = p[1], a = halus(1.22, 1.08, y), b = halus(1.08, .90, y); return [B.kepala, 1 - a, B.rambut1, a * (1 - b), B.rambut2, a * b]; };
const bHias = p => { const y = p[1], a = halus(1.42, 1.50, y), b = halus(1.52, 1.72, y); return [B.kepala, 1 - a, B.hias1, a * (1 - b), B.hias2, a * b]; };

/* ---------- bentuk kepala ---------- */
const PK = 1.30; // tinggi pusat kepala
/** Titik di permukaan kepala. ax: bujur (0 = depan, + = kiri tokoh), ay: lintang, off: jarak dari kulit. */
function kep(ax, ay, off, p, polos) {
  const cy = cos(ay), sx = sin(ax) * cy, sy = sin(ay), sz = cos(ax) * cy, b = max(0, -sy), dp = max(0, sz), g = (a, e, s1, s2) => exp(-(((ax - a) / s1) ** 2) - ((ay - e) / s2) ** 2);
  let x = sx * .208 * (1 - .25 * b ** 1.5), y = sy * .224, z = sz * .204 * (1 - .13 * b * (sz < 0 ? 1.6 : 1)) + .018 * b * dp;
  if (!polos && dp > .2) { const pipi = g(.60, -.48, .34, .30) + g(-.60, -.48, .34, .30), mata = g(.40, .02, .24, .20) + g(-.40, .02, .24, .20); off += pipi * .021 - mata * .012 + g(0, -.25, .095, .105) * .036 + g(.085, -.30, .06, .06) * .008 + g(-.085, -.30, .06, .06) * .008 + g(0, -.03, .08, .20) * .009 + g(0, -.60, .20, .055) * .006 + g(0, -.76, .16, .055) * .008 - g(0, -.67, .24, .030) * .004 + g(0, -1.02, .24, .16) * .012; }
  let nx = x / .0433, ny = y / .0502, nz = z / .0416; const L = hypot(nx, ny, nz) || 1; p[0] = x + nx / L * off; p[1] = PK + y + ny / L * off; p[2] = z + nz / L * off; return p;
}
const _k = [0, 0, 0], arahK = (ax, ay) => { const c = cos(ay); return [sin(ax) * c, sin(ay), cos(ax) * c]; };
/** Tambalan di permukaan kepala: pusat (ax, ay), jari-jari ra x rb. */
const tambal = (r, ax, ay, ra, rb, off, o) => r.kisi(o.nu || 18, o.nv || 3, (u, v, p) => { const a = u * TAU, x = sin(a), y = cos(a), k = o.bentuk ? o.bentuk(x, y) : 1; kep(ax + x * ra * v * k, ay + y * rb * v * k, off * (o.kubah ? 1 + o.kubah * (1 - v * v) : 1), p); }, { minU: 8, b: B.kepala, ...o });
/** Garis meruncing di permukaan kepala melalui titik (ax, ay). */
const goresan = (r, P, w, off, o) => r.kisi(2, o.nv || 10, (u, v, p) => { const c = lerpK(P, v), d = lerpK(P, min(1, v + .05)), e = lerpK(P, max(0, v - .05)), dx = d[0] - e[0], dy = d[1] - e[1], L = hypot(dx, dy) || 1, t = (o.rata || 0) + (1 - (o.rata || 0)) * Math.pow(sin(PI * jepit(v * (o.pangkal ?? 1) + (1 - (o.pangkal ?? 1)) * .5, .02, .98)), .7), s = (u - .5) * w * t; kep(c[0] - dy / L * s, c[1] + dx / L * s, off, p); }, { minU: 2, minV: 5, b: B.kepala, ...o });

function wajah(r, c) {
  const kul = hx(c.kulit), rona = aduk(kul, [.78, .16, .10], .42), alis = hx(c.alis || c.warnaRambut || RB), P = c.lentik ? 1 : 0, gm = (ax, ay, a, e, s1, s2) => exp(-(((ax - a) / s1) ** 2) - ((ay - e) / s2) ** 2);
  // kepala: bagian muka diberi titik lebih rapat supaya hidung dan pipi halus
  const bujur = u => { const s = u * 2 - 1; return PI * s * (.42 + .58 * s * s); }, lintang = v => { const s = 1 - v * 2; return PI / 2 * s * (.72 + .28 * s * s); };
  r.kisi(44, 32, (u, v, p) => kep(bujur(u), lintang(v), 0, p), { j: 'kulit', b: B.kepala, minU: 18, minV: 13, w: (u, v) => { const a = bujur(u), e = lintang(v), k = min(1, gm(a, e, .64, -.36, .24, .20) + gm(a, e, -.64, -.36, .24, .20) + gm(a, e, 0, -.25, .10, .10) * .55), bb = min(1, gm(a, e, 0, -.60, .20, .045) * .7 + gm(a, e, 0, -.745, .15, .055)), d = aduk(aduk(kul, rona, k * .85), [.52, .17, .13], bb * .42), g = 1 - .30 * halus(-.60, -1.25, e) - .24 * halus(.10, .40, e) - .13 * halus(.85, 1.30, abs(a)) - .10 * gm(a, e, 0, -.375, .10, .045) - .10 * (gm(a, e, .40, .12, .20, .10) + gm(a, e, -.40, .12, .20, .10)); return [d[0] * g, d[1] * g * g, d[2] * g * g]; } });
  if (c.topi !== 'tudung') for (const s of [-1, 1]) { r.di(s * .205, PK - .035, -.012, 0, s * .30, s * -.12, q => { q.bola(0, .004, 0, .018, .048, .034, { j: 'kulit', w: aduk(kul, rona, .18), b: B.kepala, nu: 14, nv: 9 }); q.bola(s * .002, -.036, .008, .014, .020, .018, { j: 'kulit', w: aduk(kul, rona, .22), b: B.kepala, nu: 10, nv: 7 }); if (r.rinci) q.tabung([[s * .016, .026, .016, .003, .006], [s * .019, .030, -.004, .003, .007], [s * .019, .008, -.013, .003, .007], [s * .018, -.014, -.002, .002, .005]], { j: 'kulit', w: gelap(kul, .50), b: B.kepala, nu: 5, nv: 9 }); }); if (P) r.bola(s * .212, PK - .094, -.004, .010, .013, .010, { j: 'emas', w: '#f2b632', b: B.kepala, nu: 6, nv: 5 }); }
  const ex = .405, ey = -.045, ra = c.mataK || .150, rb = (c.mataK || .150) * (P ? 1.30 : 1.24), telur = (x, y) => y < 0 ? 1 - .06 * abs(x) : 1;
  if (r.rinci) for (const s of [-1, 1]) {
    const X = s * ex;
    tambal(r, X, ey, ra * 1.0, rb, .0035, { j: 'mata', bentuk: telur, w: (u, v) => { const y = cos(u * TAU) * v; return aduk([.93, .90, .84], [.50, .44, .46], halus(.15, .95, y) * .75); } });
    const mt = hx(c.mata || '#4a2412'), io = { bentuk: telur, b: B.iris }; tambal(r, X - s * .012, ey - .012, ra * .70, rb * .80, .0062, { ...io, j: 'mata', w: (u, v) => { const y = cos(u * TAU) * v; return v > .86 ? gelap(mt, .30) : aduk(aduk(mt, [.62, .30, .10], .55), gelap(mt, .42), halus(-.8, .5, y)); }, nv: 5 });
    tambal(r, X - s * .012, ey - .006, ra * .38, rb * .48, .0082, { ...io, j: 'mata', w: '#120807', nv: 1 });
    tambal(r, X + .046, ey + rb * .42, ra * .23, rb * .20, .0105, { ...io, j: 'mata', w: [1.25, 1.22, 1.15], nv: 1, nu: 10 }); tambal(r, X - .040, ey - rb * .42, ra * .11, rb * .10, .0100, { ...io, j: 'mata', w: [1.05, 1, .92], nv: 1, nu: 8 });
    // bulu mata atas, garis kelopak, dan garis bawah yang tipis
    const L = []; for (let i = 0; i <= 8; i++) { const a = campur(-1.32, 1.32, i / 8); L.push([X + s * sin(a) * ra * 1.02, ey + cos(a) * rb * 1.0]); } if (P) L.push([X + s * ra * 1.30, ey + rb * .52]); goresan(r, L, P ? .062 : .050, .0095, { j: 'mata', w: '#1a0b08', nv: 14, rata: .25, pangkal: P ? .82 : .95 });
    goresan(r, [[X - s * ra * 1.05, ey + rb * .62], [X - s * ra * .45, ey + rb * 1.12], [X + s * ra * .35, ey + rb * 1.16], [X + s * ra * 1.12, ey + rb * .60]], .040, .0125, { j: 'kulit', w: aduk(kul, rona, .35), nv: 10, rata: .3 }); goresan(r, [[X - s * ra * .7, ey + rb * 1.10], [X, ey + rb * 1.36], [X + s * ra * .9, ey + rb * 1.05]], .018, .0040, { j: 'kulit', w: gelap(rona, .55), nv: 8 }); goresan(r, [[X - s * ra * .5, ey - rb * .93], [X + s * ra * .3, ey - rb * 1.02], [X + s * ra * .85, ey - rb * .70]], .014, .0045, { j: 'kulit', w: gelap(rona, .5), nv: 6 });
    // dua kelopak pengganti: berkedip dan menyipit girang. Keduanya disembunyikan ke dalam kepala oleh tulangnya.
    for (const [bn, arah] of [['kedip', -1], ['girang', 1]]) { tambal(r, X, ey, ra * 1.16, rb * 1.13, .0125, { j: 'kulit', w: aduk(kul, rona, .25), b: B[bn], nv: 2 }); const Q = []; for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; Q.push([X + s * x * ra * .95, ey + (arah < 0 ? -rb * .30 : rb * .02) + arah * (1 - x * x) * rb * .42]); } goresan(r, Q, .055, .0165, { j: 'mata', w: '#1a0b08', nv: 10, rata: .35, b: B[bn] }); }
  } else for (const s of [-1, 1]) { const X = s * ex, garis = (Q, w, off, b) => goresan(r, Q, w, off, { j: 'mata', w: '#1a0b08', nv: 9, rata: .35, b }); tambal(r, X, ey, ra * .96, rb * .96, .005, { j: 'mata', w: '#d9d0c4', nv: 1, nu: 16 }); tambal(r, X - s * .012, ey - .006, ra * .78, rb * .88, .009, { j: 'mata', w: '#2c140b', nv: 1, nu: 16, b: B.iris }); tambal(r, X + .046, ey + rb * .40, ra * .26, rb * .22, .014, { j: 'mata', w: [1.2, 1.17, 1.1], nv: 1, nu: 16, b: B.iris }); garis([[X - s * ra, ey + rb * .30], [X - s * ra * .5, ey + rb * .92], [X + s * ra * .5, ey + rb * .92], [X + s * ra * (P ? 1.35 : 1.08), ey + rb * .34]], .062, .012, B.kepala);
    for (const [bn, a] of [['kedip', -1], ['girang', 1]]) { tambal(r, X, ey, ra * 1.12, rb * 1.1, .016, { j: 'kulit', w: aduk(kul, rona, .25), b: B[bn], nv: 1, nu: 16 }); garis([[X - s * ra * .9, ey], [X, ey + a * rb * .42], [X + s * ra * .9, ey]], .070, .021, B[bn]); } }
  for (const s of [-1, 1]) { const w = c.lentik ? .044 : .066; goresan(r, [[s * .235, .235], [s * .40, .300], [s * .60, .225]], w, .0075, { j: 'rambut', w: alis, b: B.alis, nv: 8, rata: .3, uv: [.2, 1] }); }
  // mulut: garis senyum untuk diam, mulut terbuka untuk bicara dan bersorak
  goresan(r, [[-.215, -.545], [-.11, -.640], [0, -.668], [.11, -.640], [.215, -.545]], .036, .0060, { j: 'mata', w: gelap(rona, .22), b: B.senyum, nv: 12, rata: .25 }); if (r.rinci) goresan(r, [[-.075, -.745], [0, -.765], [.075, -.745]], .026, .0045, { j: 'kulit', w: gelap(rona, .62), b: B.senyum, nv: 6 });
  const D = (x, y) => y > 0 ? .30 : 1; tambal(r, 0, -.585, .165, .215, .0075, { j: 'mata', w: '#5a1214', b: B.mulut, bentuk: (x, y) => 1, nv: 2, nu: 20, mulut: 1 }); if (r.rinci) { tambal(r, 0, -.705, .098, .080, .0105, { j: 'mata', w: '#d9615a', b: B.mulut, nv: 1, nu: 12 }); tambal(r, 0, -.462, .118, .045, .0110, { j: 'mata', w: '#fff6ea', b: B.mulut, nv: 1, nu: 12 }); } void D;
  if (c.kumis) for (const s of [-1, 1]) r.tabung([[s * .004, 1.205, .222, .010, .012], [s * .036, 1.202, .222, .015, .013], [s * .070, 1.186, .206, .010, .010], [s * .092, 1.176, .188, .002, .002]], { j: 'rambut', w: c.kumis, b: B.kepala, nu: 7, nv: 6, uv: [.5, 1] });
  if (c.janggut) { for (let i = -3; i <= 3; i++) { const x = i * .030, L = .16 - abs(i) * .028; r.tabung([[x * 1.1, 1.128 + abs(i) * .012, .180 - abs(i) * .012, .020, .016], [x, 1.09, .196 - abs(i) * .010, .024, .020], [x * .7, 1.10 - L * .7, .190 - abs(i) * .006, .017, .015], [x * .35, 1.10 - L, .172, .002, .002]], { j: 'rambut', w: c.janggut, b: B.kepala, nu: 7, nv: 7, uv: [.5, 1, i * .3] }); } }
  if (c.keriput && r.rinci) for (const s of [-1, 1]) { goresan(r, [[s * .23, -.36], [s * .33, -.48], [s * .34, -.60]], .016, .0030, { j: 'kulit', w: gelap(rona, .52), nv: 6 }); goresan(r, [[s * .63, -.02], [s * .74, .03]], .013, .0025, { j: 'kulit', w: gelap(rona, .55), nv: 3 }); goresan(r, [[s * .28, -.29], [s * .42, -.33], [s * .55, -.26]], .012, .0025, { j: 'kulit', w: gelap(rona, .6), nv: 5 }); }
}

/* ---------- rambut ---------- */
const garisRambut = ax => { const a = abs(ax); let b = campur(.66, .04, halus(.70, 1.16, a)); b = campur(b, -.02, halus(1.2, 1.4, a)); return campur(b, -.86, halus(1.62, 2.15, a)); };
/** Helai tebal di permukaan kepala dari (ax0, ay0) ke (ax1, ay1). */
const jambul = (r, w, ax0, ay0, ax1, ay1, lebar, angkat = 0, o = {}) => { const P = []; for (let i = 0; i <= 5; i++) { const t = i / 5, k = [.62, 1, 1.05, .92, .62, .06][i]; kep(campur(ax0, ax1, t), campur(ay0, ay1, t), (o.tipis ? .009 : .018) + .012 * sin(t * PI) + angkat * t * t, _k, 1); P.push([_k[0], _k[1], _k[2], lebar * k, lebar * k * (o.tipis ? .30 : .42)]); } r.tabung(P, { j: 'rambut', w, b: B.kepala, nu: 7, nv: 8, depan: arahK((ax0 + ax1) / 2, (ay0 + ay1) / 2), uv: [.6, 1, ax0 * 1.7 + ay1], ...o }); };
function rambut(r, c) {
  const w = hx(c.warnaRambut || RB), jenis = c.rambut; if (!jenis) return;
  r.kisi(40, 12, (u, v, p) => { const ax = (u - .5) * TAU, b = garisRambut(ax), ay = campur(PI / 2, b, v), d = halus(1.4, 2.2, abs(ax)); kep(ax, ay, campur(.024, campur(.007, .013, d), halus(.62, 1, v)) + .008 * d * sin(v * PI) + .0032 * sin(ax * 21 + sin(v * 7) * 1.4) * halus(.1, .5, v), p, 1); if (c.topi === 'peci' || c.topi === 'rimba') p[1] = min(p[1], 1.525); }, { j: 'rambut', w: (u, v) => gelap(w, .80 + .30 * (1 - v)), b: B.kepala, uv: [7, 1], minU: 18, minV: 6 });
  const berikat = ['enggang', 'manik', 'tanjak', 'peci', 'ikat', 'songkokCina', 'sunting', 'daun', 'caping', 'rimba'].includes(c.topi), J1 = (...a) => jambul(r, w, ...a);
  // poni dan cambang. Tokoh berikat kepala: hanya ujung poni yang menyembul di bawah ikatan.
  if (berikat) { const s = c.lentik ? 1 : -1; const q = c.topi === 'peci' ? .10 : 0; for (const [a, b, l, h] of r.rinci ? [[.20, -.30, .040, .14], [.36, .04, .044, .10], [.55, .34, .042, .13], [.78, .66, .036, .10], [-.30, -.62, .034, .17]] : [[.2, -.3, .06, .14], [.4, .3, .06, .12]]) J1(s * a, .56, s * b, h + q, l, 0, { tipis: 1 }); }
  else for (const [a, e, b, f, l, k] of [[.5, 1.25, -.62, .36, .058, .012], [.6, 1.2, -.20, .30, .060, .018], [.8, 1.15, .22, .33, .058, .016], [1.0, 1.05, .62, .30, .052, .010], [.2, 1.3, -.95, .16, .050, .006], [1.2, .95, 1.0, .10, .046, .004]]) J1(a, e, b, f, l, k);
  for (const s of [-1, 1]) { J1(s * 1.12, .42, s * 1.10, -.22, .030, 0); if (c.lentik) J1(s * 1.16, .40, s * 1.02, -.62, .024, .004); }
  if (jenis === 'ekor') { // helai panjang disisir dari ikat kepala menuju ikatan di tengkuk
    const n = r.rinci ? 6 : 3; for (let i = -n; i <= n; i++) { const q = i / n, a = PI + q * 1.50; J1(a, .60 - .22 * q * q, PI + q * .16, -.66 + .05 * abs(q), r.rinci ? .062 : .10, .004 + .006 * (1 - abs(q)), { nv: 11, uv: [.8, 1.4, i * .61] }); }
    for (const s of [-1, 1]) J1(PI + s * 1.42, -.05, PI + s * .20, -.74, .040, .004, { nv: 10 });
  }
  if (jenis === 'pendek') { // tengkuk berlapis, mengalir ke satu sisi dari ubun-ubun
    for (let i = -4; i <= 4; i++) { const a = PI + i * .27; J1(a, .30, a - i * .05 + .06, -.76 - (i % 2 ? .10 : 0) + .05 * max(0, abs(i) - 2), .050, .004, { nv: 10, tipis: abs(i) > 2 }); } if (r.rinci) for (let i = -2; i <= 2; i++) { const a = PI + i * .56 - .10; J1(a, .66, a + (i > 1 ? .06 : .24), -.52 - (i % 2 ? .10 : 0), .066, .005, { nv: 11, tipis: abs(i) > 1 }); }
  }
  if (jenis === 'ekor') { // rambut panjang diikat rendah di tengkuk
    r.tabung([[0, 1.215, -.200, .050, .040], [0, 1.17, -.225, .034, .030], [0, 1.09, -.232, .046, .034], [.004, .98, -.222, .042, .028], [-.004, .88, -.205, .026, .018], [0, .82, -.195, .003, .003]], { j: 'rambut', w, b: bRambut, nu: 9, nv: 14, uv: [1.6, 1] }); r.cincin(0, 1.17, -.225, .036, .032, .012, { j: 'polos', w: c.warnaTopi || '#c9331f', b: bRambut, nu: 12, tebal: .018 }); if (r.rinci) r.cincin(0, .905, -.209, .031, .023, .007, { j: 'emas', w: '#f2b632', b: bRambut, nu: 10, tebal: .010 });
  }
  if (jenis === 'panjang') { // tirai rambut sampai belikat, ujungnya bergerigi
    r.kisi(26, 12, (u, v, p) => { const a = PI + (u - .5) * 2 * 1.62, g = v, lok = .5 + .5 * cos(u * TAU * 5.5); if (g < .34) { kep(a, campur(.30, -.50, g / .34), .026, p, 1); } else { const t = (g - .34) / .66; kep(a, -.50, .026, p, 1); const y0 = p[1], x0 = p[0], z0 = p[2]; p[1] = y0 - t * (.275 + .045 * lok); p[0] = x0 * (1 + .10 * t - .35 * t * t); p[2] = campur(z0, -.155 - .05 * cos((u - .5) * PI), halus(0, .7, t)) - .012 * sin(t * PI); } p[2] -= .006 * lok * g; }, { j: 'rambut', w: (u, v) => gelap(w, 1.05 - .28 * v), b: bRambut, uv: [5, 1], minU: 12, minV: 7 });
    if (r.rinci) for (const [x, l] of [[-.13, .02], [-.06, .05], [.02, .03], [.09, .055], [.15, .01]]) r.tabung([[x * .9, 1.20, -.205 + abs(x) * .45, .036, .014], [x, 1.07, -.224 + abs(x) * .45, .040, .017], [x * .92, .96, -.212 + abs(x) * .4, .030, .014], [x * .85, .90 - l, -.196 + abs(x) * .4, .003, .003]], { j: 'rambut', w: gelap(w, 1.12), b: bRambut, nu: 6, nv: 9, uv: [.5, 1, x * 5] });
  }
  if (jenis === 'kepang') { // satu kepang tebal
    const n = r.rinci ? 9 : 5; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 1.205 - t * .335, z = -.205 - sin(t * PI) * .030 + t * .015, k = campur(1, .62, t); for (const s of [-1, 1]) r.di(s * .019 * k, y + (s > 0 ? .018 : 0), z + (i % 2 ? s : -s) * .004, 0, 0, s * .62, q => q.bola(0, 0, 0, .031 * k, (r.rinci ? .046 : .060) * k, .031 * k, { j: 'rambut', w: gelap(w, 1.1), b: bRambut, nu: 9, nv: 7, uv: [.5, .6, i * .37] })); }
    r.tabung([[0, .865, -.193, .018, .016], [0, .835, -.189, .026, .018], [0, .775, -.183, .003, .003]], { j: 'rambut', w, b: bRambut, nu: 7, nv: 5 }); r.cincin(0, .862, -.193, .021, .019, .010, { j: 'gambar', l: 'manik', w: '#fff', b: bRambut, nu: 12, tebal: .015, uv: [2, .3] });
  }
  if (jenis === 'sanggul') { r.bola(0, 1.375, -.228, .096, .090, .094, { j: 'rambut', w, b: B.kepala, nu: 16, nv: 11, uv: [4, 1.4] }); if (r.rinci) for (let i = 0; i < 3; i++) r.tabung(Array.from({ length: 7 }, (_, k) => { const a = k / 6 * 4.4 + i * 2.1; return [sin(a) * .070, 1.375 + cos(a) * .066, -.268 - .042 * sin(k / 6 * PI), .024 * (k % 6 ? 1 : .4), .017 * (k % 6 ? 1 : .4)]; }), { j: 'rambut', w: gelap(w, 1.18), b: B.kepala, nu: 6, nv: 11, uv: [.6, 1, i] }); }
  if (jenis === 'kuncir') { r.cincin(0, 1.40, -.205, .032, .030, .013, { j: 'polos', w: '#f2b632', b: B.kepala, nu: 12 }); r.tabung([[0, 1.40, -.19, .030, .028], [0, 1.43, -.27, .050, .040], [0, 1.33, -.33, .058, .044], [.01, 1.19, -.31, .044, .034], [0, 1.09, -.27, .003, .003]], { j: 'rambut', w, b: bRambut, nu: 9, nv: 13, uv: [1.6, 1] }); }
}

/* ---------- busana ---------- */
// kain: 'songket:#warna' (benang emas), 'kotak:#warna' dan 'bunga:#warna' (benang krem), 'ukir', atau warna polos
const kainO = (k, uv, o = {}) => { const [a, b] = String(k).split(':'); return a === 'songket' ? { j: 'songket', l: 'songket', w: b, uv, ...o } : a === 'kotak' || a === 'bunga' ? { j: 'benang', l: a, w: b, uv, ...o } : a === 'ukir' ? { j: 'gambar', l: 'ukir', w: '#fff', uv, ...o } : { j: 'polos', w: a, uv, ...o }; };
const TORSO = [[.575, .100, .086, 0], [.64, .121, .101, 0], [.72, .112, .094, .002], [.79, .107, .088, .004], [.87, .120, .094, .004], [.95, .138, .098, .002], [1.005, .134, .088, -.004], [1.040, .092, .068, -.006], [1.068, .052, .050, -.006], [1.10, .047, .046, -.004]];
const badanBaris = (c, tebal, y0, y1) => TORSO.filter(b => b[0] >= y0 && b[0] <= y1).map(([y, a, b, z]) => { const g = (c.gemuk || 0) * exp(-(((y - .74) / .15) ** 2)), pr = c.lentik ? -.05 * exp(-(((y - .79) / .07) ** 2)) : 0; return [y, (a + tebal) * (1 + g * .9 + pr), (b + tebal) * (1 + g * 1.5 + pr), z + g * .035]; });
const aoKain = (y0, y1) => (u, v, p) => campur(.72, 1.03, halus(y0, y1, p[1]));

function busana(r, c) {
  const R = r.rinci, kulit = c.kulit, tepi = c.tepi;
  // leher dan badan kulit
  r.bubut([[1.02, .062, .058, -.006], [1.06, .048, .047, -.006], [1.11, .046, .045, -.004], [1.15, .050, .050, .002]], { j: 'kulit', w: (u, v) => gelap(kulit, campur(.95, .66, v)), b: bBadan, nu: 14, nv: 4 });
  if (c.rompi) {
    r.bubut(badanBaris(c, 0, 0, 1.2), { j: 'kulit', w: kulit, b: bBadan, nu: 20, nv: 14, ao: (u, v, p) => campur(.72, 1.03, halus(.5, .8, p[1])) * (cos(u * TAU) > .99 ? 1 : .64) * campur(1, .74, halus(.965, 1.04, p[1])) });
    if (c.lentik) { r.bubut(badanBaris(c, .010, .63, 1.02), { ...kainO(c.baju, [2, 1]), b: bBadan, nu: 24, nv: 12, ao: aoKain(.6, .85) }); }
    else r.bubut([[1.034, .100, .078, -.004], ...badanBaris(c, .015, .70, 1.03).reverse(), [.655, .140 + (c.gemuk || 0) * .05, .121 + (c.gemuk || 0) * .06, 0]], { j: 'gambar', l: 'rompi', w: '#fff', b: bBadan, busur: [.24, TAU - .24], nu: 30, nv: 15, lipat: .012, n: 6, uv: [1, 1], ao: (u, v, p) => campur(.82, 1.05, halus(.62, .8, p[1])) });
    for (const s of [-1, 1]) r.di(s * .139, .985, -.002, 0, 0, s * -1.42, q => q.cincin(0, 0, 0, .066, .060, .011, { j: 'polos', w: c.lentik ? tepi : '#c9331f', b: B.dada, nu: 18, tebal: .012 }));
  } else {
    const pjg = c.rok || c.samping ? .62 : c.kaos ? .60 : .545, kaos = c.kaos, selip = kaos && c.rok, D = badanBaris(c, c.kaos ? .012 : .014, selip ? .78 : .64, 1.045).reverse(); r.bubut([[1.062, .066, .061, -.006], ...D, ...selip ? [[.760, .108, .094, .003], [.745, .090, .080, .003]] : [[campur(.62, pjg, .5), (c.rok || c.samping ? .130 : .150) + (c.gemuk || 0) * .06, (c.rok || c.samping ? .114 : .134) + (c.gemuk || 0) * .07, 0], [pjg, (c.rok || c.samping ? .132 : .174) + (c.gemuk || 0) * .05, (c.rok || c.samping ? .116 : .160) + (c.gemuk || 0) * .06, 0]]], { ...kainO(c.kainBaju ? c.kainBaju + ':' + c.baju : c.baju, [3, 2.2]), b: p => p[1] < .64 ? bKain(p) : bBadan(p), nu: 28, nv: 18, lipat: .028, n: 7, ao: aoKain(.42, .82) });
    if (kaos) { if (!c.samping && !c.rok) r.bubut([[pjg + .012, .1755 + (c.gemuk || 0) * .05, .1615 + (c.gemuk || 0) * .06], [pjg - .002, .178 + (c.gemuk || 0) * .05, .164 + (c.gemuk || 0) * .06], [pjg - .004, .160, .146]], { j: 'polos', w: gelap(c.baju, .72), b: bKain, nu: 28, nv: 2, lipat: .028, n: 7 }); r.bubut([[1.046, .077, .069, -.004], [1.060, .067, .062, -.005], [1.064, .058, .056, -.005], [1.056, .053, .052, -.005]], { j: 'polos', w: tepi, b: bBadan, nu: 20, nv: 4 }); if (R && kaos !== 2) r.bubut([[.955, .1515 + (c.gemuk || 0) * .02, .1115 + (c.gemuk || 0) * .03, .002], [.915, .1475 + (c.gemuk || 0) * .04, .1100 + (c.gemuk || 0) * .06, .003]], { j: 'polos', w: tepi, b: bBadan, nu: 28, nv: 3, lipat: .028, n: 7 }); }
    else if (!c.samping && !c.rok) r.bubut([[pjg + .014, .175 + (c.gemuk || 0) * .05, .161 + (c.gemuk || 0) * .06], [pjg - .001, .178 + (c.gemuk || 0) * .05, .164 + (c.gemuk || 0) * .06], [pjg - .004, .160, .146]], { j: 'emas', w: tepi, b: bKain, nu: 28, nv: 2, lipat: .028, n: 7, pola: a => cos(a * 7 + sin(a * 2) * .8) });
    // kerah berdiri dan belahan dada berkancing
    if (!kaos) { r.bubut([[1.040, .078, .070, -.004], [1.064, .063, .059, -.004], [1.082, .056, .054, -.003], [1.078, .049, .047, -.003]], { j: 'songket', l: 'songket', w: tepi, b: bBadan, nu: 18, nv: 5, uv: [3, .3] });
    const dep = y => { const b = lerpK(badanBaris(c, .017, .86, 1.045), jepit((y - .87) / .17, 0, 1)); return b[2] + (b[3] || 0); }; r.kisi(3, 7, (u, v, p) => { const y = campur(1.040, .885, v); p[0] = (u - .5) * .036; p[1] = y; p[2] = dep(y) + .004 - abs(u - .5) * .006; }, { j: 'songket', l: 'songket', w: tepi, b: bBadan, minU: 2, uv: [.3, 1] });
    if (c.kancing) for (let i = 0; i < 4; i++) { const y = 1.0 - i * .075; r.di(0, y, dep(y) + .008, 0, 0, PI / 2, q => q.tabung([[0, -.055, -.012, .007, .006], [0, 0, 0, .008, .008], [0, .055, -.012, .007, .006]], { j: 'emas', w: tepi, b: bBadan, nu: 6, nv: 5 })); }
    else if (R) for (let i = 0; i < 3; i++) { const y = 1.012 - i * .046; r.bola(0, y, dep(y) + .010, .0085, .0085, .007, { j: 'emas', w: '#ffd873', b: bBadan, nu: 8, nv: 6 }); } }
  }
  // kaki: celana longgar atau betis telanjang
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const x = s * .072, b = bKaki(n), cel = c.bawah && !c.rok, pdk = c.lenganBuka || c.kaos && !c.panjang;
    if (!cel || pdk) r.tabung([[x, .60, 0, .070, .078], [x, .48, .004, .067, .073], [x, .36, .004, .056, .060], [x, .25, -.004, .056, .063], [x, .13, -.004, .041, .046], [x, .065, -.004, .038, .043]], { j: 'kulit', w: kulit, b, nu: 12, nv: 14, ujung: 'buka' });
    if (cel) { const P = pdk ? [[x, .63, 0, .080, .090], [x, .52, .002, .080, .086], [x, .43, .003, .074, .078], [x, .385, .003, .072, .076]] : [[x, .63, 0, .080, .092], [x, .50, .002, .080, .089], [x, .36, .004, .072, .079], [x, .22, -.002, .072, .081], [x, .115, -.002, .071, .081], [x, .085, -.002, .066, .076]]; r.tabung(P, { ...kainO(c.bawah, [2, 2]), b, nu: 14, nv: pdk ? 7 : 15, ujung: 'buka', lipat: (u, t) => .030 * sin(u * TAU * 3 + t * 5) + .022 * sin(t * 26 + u * 9) * halus(.45, 1, t), ao: (u, v) => campur(.78, 1, halus(0, .5, v)) }); const y = pdk ? .388 : .094; r.cincin(x, y, pdk ? .003 : -.002, pdk ? .072 : .068, pdk ? .076 : .078, .005, { j: c.kaos ? 'polos' : 'emas', w: c.kaos ? gelap(c.bawah.includes(':') ? c.bawah.split(':')[1] : c.bawah, .7) : pdk ? '#c9331f' : tepi, b, nu: 14, tebal: .011 }); }
    if (c.lenganBuka) { r.cincin(x, .115, -.004, .046, .051, .007, { j: 'gambar', l: 'manik', w: '#fff', b, nu: 14, tebal: .013, uv: [3, .4] }); }
    // telapak: datar di tanah, tumit membulat, jari pada kaki telanjang
    const tl = pdk || c.telanjang, sp = c.sepatu || '#241a18', kk = tl ? { j: 'kulit', w: kulit } : { j: 'licin', w: sp }, bk = B['kaki' + n]; r.kisi(16, 9, (u, v, p) => { const a = u * TAU, t = v * PI, w = sin(t), z = -cos(t); const lz = z * .096 + .036, lb = (tl ? .040 : .043) * (1 + (tl ? .26 : .20) * z) * Math.pow(w, tl ? .62 : .85), th = campur(.066, .034, halus(-.5, .75, z)) * w; p[0] = x + s * .004 * (1 + z) + sin(a) * lb; const y = .032 + cos(a) * th; p[1] = max(tl ? .002 : .004, y * (cos(a) < 0 ? 1.0 : 1)); p[2] = lz; }, { ...kk, b: bk, minU: 7, minV: 5, ao: (u, v, p) => campur(.70, 1, halus(0, .035, p[1])) });
    if (tl) { if (R) for (let i = 0; i < 5; i++) r.bola(x + s * (-.026 + i * .0150 + (i ? .0035 : 0)), .0145, .122 - i * i * .0024, i ? .0105 : .0152, i ? .0125 : .0148, i ? .018 : .022, { j: 'kulit', w: kulit, b: bk, nu: 7, nv: 5 }); } else r.kisi(18, 1, (u, v, p) => { const a = u * TAU; p[0] = x + s * .004 + sin(a) * (.046 + .005 * cos(a)); p[1] = v * .015 + .001; p[2] = .036 + cos(a) * .101; }, { j: 'licin', w: gelap(sp, 2.2), b: bk, minU: 8 });
  }
  // kain di pinggang
  const gm = (c.gemuk || 0) * .05;
  if (c.samping) {
    const uk = c.samping === 'ukir', y1 = uk ? .435 : .455; r.bubut([[.772, .122 + gm, .102 + gm * 1.3, .003], [.73, .132 + gm, .115 + gm * 1.3, .002], [.64, .150 + gm, .133 + gm, 0], [.54, .164 + gm, .148 + gm, 0], [y1, .172 + gm, .156 + gm, 0]], { ...kainO(c.samping, [uk ? 2 : 3, 1]), b: bKain, nu: 36, nv: 12, lipat: .040, n: 8, hem: a => uk ? .020 * cos(a * 2) : -.045 * exp(-(((a - .5) / .45) ** 2)) + .02, ao: (u, v) => campur(1.02, .84, v) });
    if (!uk) r.kisi(6, 10, (u, v, p) => { const a = .22 + u * .42, y = campur(.765, y1 - .055, v), k = campur(.106, .163, halus(0, 1, v)) + gm; p[0] = sin(a) * (k + .016) * 1.08; p[1] = y - u * .028 * v; p[2] = cos(a) * (k + .012); }, { ...kainO(c.samping, [.55, 1, .1]), b: bKain, minU: 3, ao: (u, v) => campur(.80, 1.05, u) });
    r.bubut([[.792, .114 + gm, .095 + gm * 1.4, .004], [.785, .127 + gm, .108 + gm * 1.4, .004], [.758, .131 + gm, .112 + gm * 1.4, .003], [.742, .128 + gm, .109 + gm * 1.4, .003]], uk ? { j: 'gambar', l: 'manik', w: '#fff', uv: [5, .5], b: bBadan, nu: 24, nv: 4 } : { j: 'songket', l: 'songket', w: gelap(c.warnaTopi || '#8c1733', .9), uv: [5, .3, 0, .1], b: bBadan, nu: 24, nv: 4 });
    r.di(0, .766, .114 + gm * 1.4, 0, 0, 0, q => { q.bola(0, 0, 0, .034, .024, .009, { j: 'emas', w: '#f2b632', b: B.pinggul, nu: 14, nv: 8 }); if (R) q.bola(0, 0, .007, .013, .013, .008, { j: 'licin', w: '#c9331f', b: B.pinggul, nu: 9, nv: 6 }); });
    if (uk) for (const [bn, z, L] of [['kainD', 1, .36], ['kainB', -1, .34]]) r.kisi(6, 9, (u, v, p) => { const x = (u - .5) * campur(.110, .150, v); p[0] = x; p[1] = .752 - v * L + abs(u - .5) * .05 * v; p[2] = z * (.114 + gm + .058 * halus(0, .5, v) - abs(u - .5) * .03) + z * sin(u * TAU * 1.5) * .006 * v; }, { j: 'gambar', l: 'rompi', w: '#fff', uv: [.46, .74, .27, .26], b: p => { const k = halus(.75, .69, p[1]); return [B.pinggul, 1 - k, B[bn], k]; }, minU: 3 });
  }
  if (c.rok) {
    r.bubut([[.782, .118 + gm, .099 + gm * 1.3, .003], [.73, .130 + gm, .113 + gm * 1.3, .002], [.62, .150 + gm, .134 + gm, 0], [.48, .160 + gm, .146 + gm, 0], [.32, .160, .150, 0], [.185, .166, .158, 0], [.172, .160, .152, 0]], { ...kainO(c.rok, [3, 1]), b: bKain, nu: 36, nv: 18, lipat: .046, n: 7, ao: (u, v) => campur(1.02, .80, v) });
    if (c.kaos) r.bubut([[.796, -.004], [.803, .009], [.792, .019], [.768, .023], [.745, .019], [.728, .004]].map(([y, e]) => { const g = (c.gemuk || 0) * exp(-(((y - .74) / .15) ** 2)), f = (y - .72) / .07; return [y, (campur(.112, .107, f) + .012) * (1 + g * .9) + e, (campur(.094, .088, f) + .012) * (1 + g * 1.5) + e, .003 + g * .035]; }), { ...kainO(c.rok, [3, .22]), b: bBadan, nu: 36, nv: 7, lipat: .014, n: 9, ao: (u, v) => campur(1.05, .74, v) }); // gulungan pinggang menutup ujung bajunya
    if (c.rompi) r.bubut([[.792, .112, .093, .004], [.785, .126, .107, .004], [.752, .131, .112, .003], [.738, .126, .107, .003]], { j: 'gambar', l: 'manik', w: '#fff', uv: [5, .5], b: bBadan, nu: 24, nv: 4 });
  }
  // lengan dan tangan
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const x = s * .15, b = bLengan(n), bt = B['tangan' + n], g = 1 + (c.gemuk || 0) * .25;
    r.tabung([...(c.lenganBuka || c.kaos ? [[x, 1.000, 0, .050 * g, .054 * g], [x + s * .002, .93, 0, .050 * g, .052 * g]] : []), [x, .81, -.002, .042, .044], [x, .745, .001, .042, .045], [x, .655, .001, .031, .035], [x, .632, .002, .029, .034]], { j: 'kulit', w: kulit, b, nu: 12, nv: 14 });
    if (c.lenganBuka) { r.cincin(x, .905, 0, .052 * g, .054 * g, .008, { j: 'gambar', l: 'manik', w: '#fff', b, nu: 16, tebal: .017, uv: [3, .4] }); if (R) { r.cincin(x, .932, 0, .053 * g, .055 * g, .004, { j: 'emas', w: '#f2b632', b, nu: 14, nv: 4 }); r.cincin(x, .878, 0, .050 * g, .052 * g, .004, { j: 'emas', w: '#f2b632', b, nu: 14, nv: 4 }); } for (const [y, w] of R ? [[.690, '#c9331f'], [.674, '#f2b632'], [.658, '#fff6e2']] : [[.674, '#c9331f']]) r.cincin(x, y, .001, .037, .041, .007, { j: 'licin', w, b, nu: 12, nv: 5, tebal: .007 }); }
    else if (c.kaos) { const kO = { ...kainO(c.kainBaju ? c.kainBaju + ':' + c.baju : c.baju, [1.4, .6]), b: p => p[1] > .97 && s * p[0] < .125 ? [B.dada, .5, B['lengan' + n], .5] : b(p), nu: 14, ujung: 'buka' }; if (c.kaos === 2) r.cincin(x - s * .018, .985, -.004, .050 * g, .056 * g, .010, { j: 'polos', w: gelap(c.baju, .9), b: B.dada, nu: 16, tebal: .034 }); else { r.tabung([[x - s * .052, 1.044, -.004, .012, .024], [x - s * .034, 1.036, -.004, .036 * g, .048 * g], [x - s * .010, 1.005, -.002, .055 * g, .062 * g], [x, .955, 0, .061 * g, .066 * g], [x + s * .003, .905, 0, .066 * g, .071 * g], [x + s * .004, .872, 0, .068 * g, .073 * g]], { ...kO, nv: 9, lipat: (u, t) => .030 * sin(t * 12 + u * 8) * halus(.15, .5, t), ao: (u, v) => campur(1, .86, v) }); r.cincin(x + s * .004, .874, 0, .066 * g, .071 * g, .005, { j: 'polos', w: tepi, b, nu: 14, tebal: .010 }); } }
    else { r.tabung([[x - s * .052, 1.044, -.004, .012, .024], [x - s * .034, 1.036, -.004, .036 * g, .048 * g], [x - s * .010, 1.005, -.002, .053 * g, .060 * g], [x, .945, 0, .057 * g, .062 * g], [x + s * .002, .87, -.002, .057 * g, .061 * g], [x, .80, -.004, .057, .062], [x, .72, 0, .060, .066], [x, .672, .001, .063, .069]], { ...kainO(c.kainBaju ? c.kainBaju + ':' + c.baju : c.baju, [1.4, 1]), b: p => p[1] > .97 && s * p[0] < .125 ? [B.dada, .5, B['lengan' + n], .5] : b(p), nu: 14, nv: 15, ujung: 'buka', lipat: (u, t) => .030 * sin(t * 24 + u * 8) * halus(.15, .5, t) + .02 * sin(u * TAU * 3), ao: (u, v) => campur(1, .88, v) }); r.cincin(x, .676, .001, .060, .066, .006, { j: 'emas', w: tepi, b, nu: 14, tebal: .013 }); }
    r.di(-x * .24, -.645 * .24, 0, 0, 0, 0, () => {
    r.bola(x - s * .001, .602, .001, .0185, .039, .0325, { j: 'kulit', w: kulit, b: bt, nu: 12, nv: 9 });
    if (R) { const jr = B['jari' + n], ru = B['ruas' + n], bj = (p, u, v) => { const k = halus(.05, .30, v), q = halus(.34, .66, v); return [bt, 1 - k, jr, k * (1 - q), ru, k * q]; }; for (let i = 0; i < 4; i++) { const z = .0250 - i * .0168, L = [.043, .050, .047, .037][i], zz = z * 1.32; r.tabung([[x, .584, z * .94, .0080, .0080], [x - s * .002, .584 - L * .50, (z + zz) / 2, .0079, .0076], [x - s * .007, .584 - L * .92, zz, .0076, .0073], [x - s * .010, .584 - L * 1.12, zz * 1.03, .0056, .0054]], { j: 'kulit', w: (u, v) => gelap(kulit, campur(.90, 1.03, halus(0, .4, v))), b: bj, nu: 7, nv: 7 }); } r.tabung([[x - s * .004, .620, .018, .0110, .0115], [x - s * .011, .598, .043, .0098, .0100], [x - s * .020, .574, .054, .0076, .0078]], { j: 'kulit', w: kulit, b: bt, nu: 7, nv: 4 }); }
    else r.bola(x - s * .006, .558, .002, .015, .034, .026, { j: 'kulit', w: kulit, b: B['jari' + n], nu: 8, nv: 6 }); }, 1.24);
  }
  // hiasan badan
  if (c.kalung) {
    if (R) for (const [a, y, z, q, n, w] of [[.088, 1.022, .062, .115, 20, ['#c9331f', '#fff6e2', '#c9331f', '#f2b632']], [.100, .985, .080, .125, 22, ['#f2b632', '#1f9c86', '#fff6e2', '#1c1512']], [.106, .945, .092, .135, 22, ['#c9331f', '#c9331f', '#f2b632', '#fff6e2']]]) for (let i = 0; i < n; i++) { const e = (i / (n - 1) - .5) * 2.7, X = sin(e) * a, d = cos(e); r.bola(X, y + (1 - d) * .070, z * d + .020 + (1 - d) * -.02, .0082, .0082, .0082, { j: 'licin', w: w[i % w.length], b: B.dada, nu: 6, nv: 4 }); }
    else r.kisi(12, 2, (u, v, p) => { const e = (u - .5) * 2.7, d = cos(e), y = campur(1.03, .935, v); p[0] = sin(e) * campur(.085, .108, v); p[1] = y + (1 - d) * .07; p[2] = campur(.086, .116, v) * d + (1 - d) * .01; }, { j: 'gambar', l: 'manik', w: '#fff', uv: [3, .6], b: B.dada });
    if (c.lentik) r.bubut([[1.046, .080, .068, -.004], [1.026, .112, .088, -.003], [.985, .150, .108, .000], [.978, .148, .106, 0]], { j: 'gambar', l: 'manik', w: '#fff', uv: [6, .75], b: B.dada, nu: 28, nv: 5 });
  }
  if (c.selendang) { // selempang dari bahu kiri ke pinggang kanan, ujungnya jatuh di belakang
    r.kisi(5, 26, (u, v, p) => { const a = -PI + v * TAU, k = (cos(a - .95) * .5 + .5), y = campur(.765, 1.035, k) + (u - .5) * .062, q = lerpK(badanBaris(c, .024, .64, 1.045), jepit((y - .64) / .40, 0, 1)); p[0] = sin(a) * q[1] * 1.03; p[1] = y; p[2] = cos(a) * (q[2] + .003) + (q[3] || 0); }, { ...kainO('songket:' + c.selendang, [.24, 4]), b: bBadan, minU: 2, minV: 14 });
    for (const [bn, z] of [['kainB', -1], ['kainD', 1]]) r.kisi(4, 10, (u, v, p) => { p[0] = -.105 - (u - .5) * campur(.05, .085, v); p[1] = .775 - v * .37 - u * .02; p[2] = z * (.098 + .062 * halus(0, .5, v)) + sin(u * 7 + v * 3) * .005; }, { ...kainO('songket:' + c.selendang, [.3, 1]), b: p => { const k = halus(.77, .70, p[1]); return [B.pinggul, 1 - k, B[bn], k]; }, minU: 2 });
  }
  if (c.slempang) r.kisi(4, 26, (u, v, p) => { const a = -PI + v * TAU, k = (cos(a + .95) * .5 + .5), y = campur(.70, 1.035, k) + (u - .5) * .036, q = lerpK(badanBaris(c, .022, .64, 1.045), jepit((y - .64) / .40, 0, 1)); p[0] = sin(a) * q[1] * 1.03; p[1] = y; p[2] = cos(a) * (q[2] + .003) + (q[3] || 0); }, { j: 'polos', w: '#c4261f', b: bBadan, minU: 2, minV: 14 });
  if (c.sarung) { r.kisi(5, 14, (u, v, p) => { const e = (v - .5) * 2.2; p[0] = sin(e) * .165; p[1] = 1.035 - (1 - cos(e)) * .10 + (u - .5) * .03; p[2] = cos(e) * -.085 - .012 + sin(u * PI) * -.022; }, { ...kainO('kotak:' + c.sarung, [.6, 2]), b: B.dada, minU: 3 }); }
  if (c.tas) { r.bubut([[.98, .085, .040, -.155], [.985, .108, .056, -.155], [.86, .118, .066, -.158], [.75, .112, .062, -.156], [.725, .070, .040, -.150]], { j: 'gambar', l: 'anyam', w: '#d9a860', uv: [5, 1.6], b: B.dada, nu: 20, nv: 9 }); r.kisi(10, 5, (u, v, p) => { const a = (u - .5) * PI; p[0] = sin(a) * .113; p[1] = 1.0 - v * .10 + cos(a) * .012; p[2] = -.150 - cos(a) * (.030 + .045 * halus(0, .5, v)); }, { j: 'licin', w: c.tas, b: B.dada }); r.di(0, 1.022, -.150, 0, 0, PI / 2, q => q.tabung([[0, -.125, 0, .034, .034], [0, .125, 0, .034, .034]], { j: 'polos', w: '#6f8a4c', b: B.dada, nu: 12, nv: 5, lipat: (u, t) => .06 * sin(t * 40) })); for (const s of [-1, 1]) r.tabung([[s * .080, .985, -.110, .014, .006], [s * .088, 1.052, -.020, .015, .006], [s * .092, .985, .085, .014, .006], [s * .100, .86, .100, .013, .006], [s * .118, .76, .020, .012, .006], [s * .095, .76, -.11, .012, .006]], { j: 'licin', w: gelap(c.tas, .8), b: bBadan, nu: 6, nv: 16, depan: [s * .3, 0, 1] }); }
}

/* ---------- penutup kepala ---------- */
const pita = (r, y0, y1, off, o) => r.kisi(o.nu || 32, o.nv || 5, (u, v, p) => { const ax = (u - .5) * TAU, m = o.miring ? o.miring * cos(ax) : 0; kep(ax, campur(y1, y0, v) + m, campur(.020, off, Math.pow(sin(PI * campur(.08, .92, v)), .5)), p, 1); }, { b: B.kepala, minU: 14, minV: 3, ...o });
const ekorEnggang = v => v > .60 && v < .84 ? [.030, .024, .022] : aduk([.40, .31, .22], [.90, .86, .76], halus(0, .42, v)); // putih berpita hitam seperti bulu ekor rangkong badak
function topi(r, c) {
  const R = r.rinci, t = c.topi, w = c.warnaTopi, K = B.kepala; if (!t) return;
  const bulu = (x, y, z, rx, rz, L, lb, o) => r.di(x, y, z, rx, 0, rz, q => q.di(0, 0, 0, 0, o.puntir ?? (x > .01 ? .50 : x < -.01 ? -.50 : 0), 0, q2 => q2.bulu(L, lb, { b: bHias, ...o })));
  if (t === 'tanjak') { // lilitan songket dengan pucuk yang menjulang
    pita(r, .36, .74, .046, { j: 'songket', l: 'songket', w, uv: [5, .42, 0, .56], miring: .05 }); r.kisi(28, 5, (u, v, p) => kep((u - .5) * TAU, campur(PI / 2, .66 + .05 * cos((u - .5) * TAU), v), campur(.050, .036, v) + .006 * sin(u * TAU * 5 + v * 4) * v, p, 1), { j: 'songket', l: 'songket', w, uv: [4, .6], b: K, minU: 14 });
    const daun = (a0, a1, T, puncak, lean, dl, o) => r.kisi(16, 9, (u, v, p) => { const ax = campur(a0, a1, u), h = T * Math.pow(max(0, 1 - Math.pow(abs(u - puncak) / (u < puncak ? puncak : 1 - puncak), 1.35)), .9) + .012; kep(ax, .60 + .04 * cos(ax), .050 + dl, p, 1); const m = v * h; p[1] += m; p[0] += (lean[0] * m + sin(u * 9) * .006 * v) * 1; p[2] += lean[1] * m - .30 * m * m; }, { j: 'songket', l: 'songket', w, uv: [2.4, -.98, 0, .985], b: K, minU: 8, minV: 5, ao: (u, v) => campur(.70, 1.06, v), ...o });
    daun(-2.75, .85, .30, .42, [.20, .12], .002, {}); daun(-.95, 2.1, .155, .45, [-.10, -.30], .012, { w: gelap(w, 1.12) }); if (R) { r.di(.012, 1.425, .238, -.25, 0, 0, q => { for (let i = 0; i < 6; i++) q.di(0, 0, 0, 0, 0, i * TAU / 6, z => z.bola(0, .017, 0, .010, .016, .006, { j: 'emas', w: '#ffd873', b: K, nu: 7, nv: 5 })); q.bola(0, 0, .006, .011, .011, .008, { j: 'licin', w: '#c9331f', b: K, nu: 8, nv: 6 }); }); }
    for (const s of [-1, 1]) r.kisi(4, 6, (u, v, p) => { p[0] = s * (.012 + v * .045) + (u - .5) * .040; p[1] = 1.372 - v * .115; p[2] = -.268 - .012 * sin(v * 3); }, { j: 'songket', l: 'songket', w, uv: [.3, .5, 0, .5], b: bRambut, minU: 2 });
  }
  if (t === 'enggang') { // ikat kepala bermanik dengan bulu ekor enggang di belakang
    pita(r, .37, .62, .040, { j: 'gambar', l: 'manik', w: '#fff', uv: [7, .5], miring: .06 }); for (const [y, m] of [[.635, .06], [.355, .06]]) pita(r, y - .035, y + .035, .046, { j: 'polos', w, miring: m, nv: 3 });
    const F = R ? [[0, .47, 0], [.056, .44, -.22], [-.056, .44, .22], [.106, .38, -.46], [-.106, .38, .46]] : [[0, .43, 0], [.07, .38, -.28], [-.07, .38, .28]]; for (const [x, L, rz] of F) bulu(x, 1.405, -.198 + abs(x) * .55, -.20, rz, L, .047, { w: (u, v) => ekorEnggang(v), nv: 14, tumpul: .5, lengkung: .16 });
    for (const [x, L, rz, wr] of [[.075, .20, -.30, w], [-.075, .20, .30, w], [.135, .17, -.62, '#f2b632'], [-.135, .17, .62, '#f2b632'], [0, .20, 0, '#f2b632']]) bulu(x, 1.40, -.218 + abs(x) * .62, -.12, rz, L, .032, { w: (u, v) => gelap(wr, .75 + .4 * v), nv: 6 });
    r.di(0, 1.418, .232, -.30, 0, 0, q => { q.bola(0, 0, 0, .030, .034, .010, { j: 'emas', w: '#f2b632', b: K, nu: 14, nv: 7 }); if (R) q.bola(0, 0, .008, .013, .015, .008, { j: 'licin', w: '#c9331f', b: K, nu: 9, nv: 6 }); });
    if (R) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) r.bola(s * (.226 - i * .001), 1.345 - i * .020, .048 - i * .002, .0085, .0095, .0085, { j: 'licin', w: ['#c9331f', '#fff6e2', '#f2b632', '#1f9c86'][i % 4], b: K, nu: 6, nv: 4 });
  }
  if (t === 'manik') { // ikat kepala manik perempuan: pita lebar, rumbai, dan kipas bulu kecil
    pita(r, .40, .72, .042, { j: 'gambar', l: 'manik', w: '#fff', uv: [7, .7], miring: .05 }); pita(r, .34, .42, .047, { j: 'emas', w: '#f2b632', miring: .05, nv: 3 }); pita(r, .70, .77, .044, { j: 'emas', w: '#f2b632', miring: .05, nv: 3 });
    const n = R ? 7 : 3; for (let i = 0; i < n; i++) { const e = (i / (n - 1) - .5) * 2; bulu(e * .125, 1.418, -.195 + abs(e) * .085, -.16, -e * .72, .33 - abs(e) * .07, .036, { w: i % 2 ? (u, v) => gelap('#c9331f', .7 + .5 * v) : (u, v) => ekorEnggang(v), nv: 10 }); }
    if (R) { for (let i = 0; i < 11; i++) { const a = (i - 5) * .155; for (let k = 0; k < 3; k++) { kep(a, .345 - k * .055, .046 - k * .008, _k, 1); r.bola(_k[0], _k[1], _k[2], .0072, .0085, .0072, { j: 'licin', w: ['#fff6e2', '#c9331f', '#f2b632'][k], b: K, nu: 6, nv: 4 }); } } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) r.bola(s * (.224 - i * .0015), 1.35 - i * .021, .030, .0088, .0098, .0088, { j: 'licin', w: ['#c9331f', '#f2b632', '#fff6e2'][i % 3], b: i > 4 ? bRambut : K, nu: 6, nv: 4 }); }
  }
  if (t === 'sunting') { // hiasan emas di dahi dan bunga di sanggul
    const gigi = u => Math.pow(abs(sin(u * PI * 9)), .8); r.kisi(54, 5, (u, v, p) => { const ax = (u - .5) * 2.5, h = .022 + (.030 + .075 * exp(-(((u - .5) / .17) ** 2))) * gigi(u) + .012; kep(ax, .60, .036 + .010 * gigi(u) * sin(v * PI), p, 1); p[1] += v * h; p[2] -= v * v * h * .30; p[0] *= 1 - v * h * .3; }, { j: 'emas', w: (u, v) => gelap('#f2b632', campur(.42, 1.08, gigi(u)) * campur(.80, 1.10, v)), b: K, minU: 36 }); if (R) for (let i = 1; i < 8; i++) { const u = (i + .5) / 9; kep((u - .5) * 2.5, .60, .046, _k, 1); r.bola(_k[0], _k[1] + .022 + .030 * exp(-(((u - .5) / .17) ** 2)), _k[2], .0085, .0115, .0075, { j: 'licin', w: i % 2 ? '#1f9c86' : '#d5311f', b: K, nu: 8, nv: 6 }); } pita(r, .52, .64, .040, { j: 'songket', l: 'songket', w: c.tepi, uv: [6, .3, 0, .1], nv: 3 });
    const n = R ? 7 : 3; for (let i = 0; i < n; i++) { const e = (i / (n - 1) - .5) * 2, x = e * .150, y = 1.555 - abs(e) * .055, z = .118 - abs(e) * .05; r.tabung([[x * .8, y - .06, z, .004, .004], [x, y, z, .003, .003]], { j: 'emas', w: '#f2b632', b: bHias, nu: 5, nv: 2 }); for (let k = 0; k < (R ? 5 : 0); k++) r.di(x, y + .012, z + .004, 0, 0, k * TAU / 5, q => q.bola(0, .013, 0, .009, .012, .005, { j: 'emas', w: i % 2 ? '#ffd873' : '#f2b632', b: bHias, nu: 6, nv: 4 })); r.bola(x, y + .012, z + .008, .009, .009, .008, { j: 'licin', w: i % 2 ? '#fff6e2' : '#c9331f', b: bHias, nu: 7, nv: 5 }); }
    if (R) { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; r.bola(sin(a) * .100, 1.375 + cos(a) * .096, -.212 - .010 * cos(a), .0135, .0135, .012, { j: 'polos', w: '#fffaf0', b: K, nu: 7, nv: 5 }); } for (const [x, y, wr] of [[.062, 1.432, '#d5311f'], [-.066, 1.420, '#f2b632'], [0, 1.462, '#d5311f']]) for (let k = 0; k < 6; k++) r.di(x, y, -.262, 0, 0, k * TAU / 6, q => q.di(0, 0, 0, -.45, 0, 0, z => z.bola(0, .021, 0, .013, .020, .006, { j: 'polos', w: wr, b: K, nu: 7, nv: 5 }))); }
  }
  if (t === 'tudung') { // kerudung: lekat di kepala, lalu jatuh berlipat di bahu
    const bk = p => { const k = halus(1.14, 1.03, p[1]); return [K, 1 - k, B.dada, k]; }, buka = f => .92 + .12 * max(0, -sin(f)) - .10 * max(0, sin(f)), kn = kainO('bunga:' + w, [3, 2]);
    r.kisi(36, 14, (u, v, p) => { const f = u * TAU, th = campur(buka(f), PI, v), dx = sin(th) * cos(f), dy = sin(th) * sin(f) * 1.0, dz = cos(th); kep(Math.atan2(dx, dz), Math.asin(jepit(dy, -1, 1)), .020 + .022 * halus(0, .25, v) + .006 * sin(f * 5 + v * 5) * halus(.1, .5, v) * max(0, -dy + .3), p, 1); }, { j: 'polos', w, b: K, minU: 18, minV: 7, ao: (u, v) => campur(.86, 1, halus(0, .3, v)) });
    r.kisi(30, 5, (u, v, p) => { const f = u * TAU, th = buka(f) + .015, a = v * TAU; kep(Math.atan2(sin(th) * cos(f), cos(th)), Math.asin(sin(th) * sin(f)), .024, p, 1); p[0] *= 1 + cos(a) * .035; p[1] += (p[1] - PK) * cos(a) * .035; p[2] += sin(a) * .012; }, { j: 'polos', w: gelap(w, .93), b: K, minU: 14, minV: 4 });
    r.bubut([[1.175, .120, .110, .012], [1.135, .118, .116, .014], [1.085, .136, .128, .010], [1.030, .176, .140, .004], [.965, .200, .152, .004], [.890, .206, .160, .006], [.868, .203, .158, .006]], { ...kn, b: bk, nu: 38, nv: 16, lipat: .055, n: 9, pola: (a, v) => cos(a * 9 + sin(a * 3) * 1.1 + v * 1.5) * halus(.1, .75, v), hem: a => -.075 * max(0, cos(a)) ** 3 - .05 * max(0, -cos(a)) ** 2, ao: (u, v) => campur(.76, 1.02, halus(0, .5, v)) });
    if (R) { r.di(.055, 1.090, .142, 0, 0, 0, q => { for (let k = 0; k < 5; k++) q.di(0, 0, 0, 0, 0, k * TAU / 5, z => z.bola(0, .011, 0, .007, .011, .005, { j: 'emas', w: '#ffd873', b: bk, nu: 6, nv: 4 })); q.bola(0, 0, .005, .007, .007, .006, { j: 'licin', w: '#c9331f', b: bk, nu: 7, nv: 5 }); }); }
  }
  if (t === 'peci') { r.di(0, 0, 0, -.06, 0, 0, q => q.bubut([[1.378, .208, .212, .070], [1.384, .219, .223, .070], [1.44, .213, .218, .070], [1.535, .200, .206, .068], [1.553, .186, .192, .068], [1.549, .090, .095, .068], [1.546, .001, .001, .068]], { j: 'polos', w, b: K, nu: 28, nv: 12 })); if (c.tepiTopi) r.di(0, 0, 0, -.06, 0, 0, q => q.bubut([[1.384, .2215, .2255, .070], [1.412, .2200, .2240, .070]], { j: 'songket', l: 'songket', w: c.tepiTopi, uv: [8, .3, 0, .1], b: K, nu: 28, nv: 1 })); }
  if (t === 'songkokCina') { r.kisi(28, 9, (u, v, p) => { const ax = (u - .5) * TAU; kep(ax, campur(PI / 2, .40, v), .036 + .004 * abs(cos(ax * 3)) * v, p, 1); }, { j: 'polos', w, b: K, minU: 14 }); pita(r, .36, .47, .044, { j: 'songket', l: 'songket', w: '#c9331f', uv: [7, .3, 0, .1], nv: 3 }); r.bola(0, 1.572, 0, .020, .018, .020, { j: 'licin', w: '#d5311f', b: K, nu: 10, nv: 7 }); }
  if (t === 'caping') { r.di(0, 0, 0, -.08, 0, 0, q => { q.bubut([[1.640, .001, .001, .10], [1.625, .040, .040, .10], [1.560, .130, .130, .10], [1.470, .255, .255, .10], [1.405, .345, .345, .10], [1.392, .352, .352, .10], [1.400, .335, .335, .10], [1.500, .170, .170, .10]], { j: 'gambar', l: 'anyam', w, uv: [9, 4], b: K, nu: 30, nv: 14 }); q.cincin(0, 1.398, .10, .349, .349, .007, { j: 'licin', w: gelap(w, .55), b: K, nu: 30, nv: 5 }); }); for (const s of [-1, 1]) r.tabung([[s * .200, 1.41, .02, .005, .004], [s * .206, 1.26, .052, .005, .004], [s * .115, 1.10, .125, .005, .004], [0, 1.068, .150, .005, .004]], { j: 'polos', w: '#c9331f', b: K, nu: 5, nv: 9 }); }
  if (t === 'rimba') { r.di(0, 0, 0, -.05, 0, 0, q => { q.bubut([[1.570, .001, .001, .065], [1.572, .100, .104, .065], [1.548, .158, .164, .065], [1.45, .196, .202, .066], [1.420, .206, .212, .066], [1.412, .240, .246, .066], [1.402, .320, .330, .066], [1.394, .322, .332, .066], [1.400, .230, .236, .066]], { j: 'polos', w, b: K, nu: 30, nv: 18, hem: () => 0, lipat: .016, n: 2, ao: (u, v, p) => campur(.9, 1.04, halus(1.42, 1.56, p[1])) }); q.bubut([[1.462, .198, .204, .066], [1.425, .209, .215, .066]], { j: 'licin', w: '#4a2f1c', b: K, nu: 26, nv: 2 }); }); for (const [x, rz, wr] of [[.205, -.35, '#7fae3e'], [.212, -.62, '#4f8f3a']]) r.di(x, 1.44, .02, 0, 1.2, rz, q => q.bulu(.13, .024, { w: (u, v) => gelap(wr, .8 + .3 * v), b: K, nv: 5 })); }
  if (t === 'daun') { pita(r, .42, .60, .040, { j: 'licin', w: '#5b3d22', uv: [6, 1], miring: .04, nv: 3 }); const n = R ? 20 : 10; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = i % 2; kep(a, .52, .042, _k, 1); r.di(_k[0], _k[1], _k[2], a, 0, 0, q => q.di(0, 0, 0, .50 + k * .35, 0, (i % 3 - 1) * .22, z => z.bulu(.135 + (i % 3) * .030, .036, { w: (u, v) => aduk(hx(k ? '#3f8a34' : '#86bf45'), [.70, .74, .25], v * .35), b: K, nv: 6, lengkung: -.35, cekung: .35 }))); } if (R) for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; kep(a, .50, .062, _k, 1); r.bola(_k[0], _k[1], _k[2], .013, .013, .013, { j: 'licin', w: i % 2 ? '#d5311f' : '#f2b632', b: K, nu: 8, nv: 6 }); } }
  if (t === 'ikat') { pita(r, .38, .62, .042, { j: c.lenganBuka ? 'gambar' : 'polos', l: 'manik', w: c.lenganBuka ? '#fff' : w, uv: [7, .5], miring: .06 }); pita(r, .60, .70, .044, { j: 'polos', w, miring: .06, nv: 3 }); r.bola(0, 1.372, -.246, .028, .024, .018, { j: 'polos', w, b: K, nu: 10, nv: 7 }); for (const [s, L] of [[1, .20], [-1, .16]]) r.kisi(4, 8, (u, v, p) => { p[0] = s * (.006 + v * .055) + (u - .5) * campur(.022, .052, v); p[1] = 1.368 - v * L + abs(u - .5) * .02 * v; p[2] = -.255 - .018 * sin(v * 3.2); }, { j: 'polos', w: gelap(w, .92), b: bRambut, minU: 2 }); }
}

/* ---------- barang bawaan ---------- */
function bawaan(r, c) {
  if (c.tombak) { r.tabung([[-.155, .02, .030, .011, .011], [-.155, 1.0, .030, .010, .010], [-.155, 1.86, .030, .009, .009]], { j: 'licin', w: '#6b4125', b: B.tanganR, nu: 8, nv: 5 }); r.di(-.155, 1.84, .030, 0, 0, 0, q => { q.bulu(.23, .036, { j: 'emas', w: '#dfe6ea', b: B.tanganR, lengkung: 0, cekung: 0, nv: 7 }); q.cincin(0, .005, 0, .016, .016, .007, { j: 'emas', w: '#f2b632', b: B.tanganR, nu: 10 }); for (let i = 0; i < 7; i++) q.di(0, -.01, 0, i * .9, 0, 0, z => z.di(0, 0, 0, 2.75, 0, 0, y => y.bulu(.11, .016, { w: '#c9331f', b: B.tanganR, nv: 4 }))); }); }
  if (c.gulungan) { r.kisi(4, 10, (u, v, p) => { p[0] = -.150 + (u - .5) * .20; p[1] = .560 + (v - .5) * .34; p[2] = .050 + .018 * cos((v - .5) * 5); }, { j: 'polos', w: (u, v) => abs(v - .5) < .42 && abs(u - .5) < .38 && (v * 40 | 0) % 4 === 0 ? [.42, .24, .12] : [.92, .82, .60], b: B.tanganR, nv: 26 }); for (const s of [-1, 1]) r.di(-.150, .560 + s * .172, .060, 0, 0, PI / 2, q => q.tabung([[0, -.120, 0, .012, .012], [0, .120, 0, .012, .012]], { j: 'licin', w: '#8a4f28', b: B.tanganR, nu: 9, nv: 3 })); }
  if (c.rebana) r.di(.135, .530, .035, 0, 0, PI / 2, q => { q.bubut([[.030, .001, .001], [.031, .120, .120], [.024, .126, .126], [-.030, .112, .112], [-.036, .100, .100]], { j: 'licin', w: (u, v) => v < .38 ? [.88, .76, .56] : [.32, .13, .06], b: B.tanganL, nu: 24, nv: 9 }); q.cincin(0, .018, 0, .1255, .1255, .004, { j: 'emas', w: '#f2b632', b: B.tanganL, nu: 24, nv: 4 }); });
}

/* ================= lemari busana ================= */
const K1 = '#c58a63', K2 = '#b0764f', K3 = '#d6a47e', RB = '#2a1710', PUTIH = '#e6e1d6';
export const RUPA = {
  melayuL: { nama: 'Awang', kulit: K1, baju: '#12806c', tepi: '#f2b632', bawah: '#0d6455', samping: 'songket:#9c1735', topi: 'tanjak', warnaTopi: '#9c1735', rambut: 'pendek' },
  melayuP: { nama: 'Dayang', kulit: K3, baju: '#eda91c', kainBaju: 'bunga', tepi: '#b4232f', rok: 'songket:#a01c32', topi: 'sunting', rambut: 'sanggul', lentik: 1, selendang: '#b4232f' },
  dayakL: { nama: 'Lanting', kulit: K2, baju: '#1c1310', rompi: 1, tepi: '#d9372b', bawah: '#3a1a14', samping: 'ukir', topi: 'enggang', warnaTopi: '#c9331f', rambut: 'ekor', kalung: 1, lenganBuka: 1 },
  dayakP: { nama: 'Bibinge', kulit: K1, baju: '#8a1722', rompi: 1, tepi: '#f2b632', rok: 'ukir', topi: 'manik', rambut: 'kepang', kalung: 1, lentik: 1, lenganBuka: 1, telanjang: 1 },
  dayakP2: { kulit: K3, baju: '#201412', rompi: 1, tepi: '#f2b632', rok: 'ukir', topi: 'manik', rambut: 'panjang', kalung: 1, lentik: 1, lenganBuka: 1, telanjang: 1, tinggi: 1.05 },
  makLong: { kulit: K1, baju: '#cf4377', kainBaju: 'bunga', tepi: '#f6d58a', rok: 'songket:#5b2a86', topi: 'tudung', warnaTopi: '#f6c6d3', lentik: 1, keriput: 1, gemuk: .34, tinggi: 1.04 },
  datok: { kulit: K1, baju: '#e5a92a', tepi: '#0f6a45', bawah: '#cf951c', samping: 'songket:#0f5f48', topi: 'tanjak', warnaTopi: '#d59a22', rambut: 'pendek', alis: PUTIH, warnaRambut: PUTIH, kumis: PUTIH, janggut: PUTIH, keriput: 1, gemuk: .22, tinggi: 1.10 },
  encik: { kulit: K3, baju: '#2a9079', kainBaju: 'bunga', tepi: '#f2b632', rok: 'songket:#9c1735', topi: 'tudung', warnaTopi: '#fbeac2', lentik: 1, tinggi: 1.08 },
  rimba: { kulit: K2, baju: '#5b7a34', tepi: '#d9c27a', bawah: '#5a4a34', topi: 'rimba', warnaTopi: '#8a7340', rambut: 'pendek', tas: '#8a5a33', tinggi: 1.10, sepatu: '#4a2f1c' },
  apai: { kulit: K2, baju: '#1c1310', rompi: 1, tepi: '#f2b632', bawah: '#2a1410', samping: 'ukir', topi: 'enggang', warnaTopi: '#d99a22', rambut: 'panjang', warnaRambut: '#8d8780', alis: '#8d8780', kumis: '#8d8780', kalung: 1, keriput: 1, lenganBuka: 1, tinggi: 1.12, gemuk: .12 },
  aliong: { kulit: '#deb08a', baju: '#bf2a22', kainBaju: 'bunga', tepi: '#f2b632', bawah: '#26222e', topi: 'songkokCina', warnaTopi: '#26222e', rambut: 'pendek', kancing: 1, tinggi: 1.08, gemuk: .18 },
  hasan: { kulit: K1, baju: '#e6dfcb', tepi: '#c4261f', bawah: '#6d6148', topi: 'peci', warnaTopi: '#1f1d24', rambut: 'pendek', warnaRambut: PUTIH, alis: PUTIH, kumis: PUTIH, keriput: 1, slempang: 1, tinggi: 1.08 },
  mina: { kulit: K1, baju: '#e8713a', kainBaju: 'bunga', tepi: '#fff0d0', rok: 'kotak:#1d4f91', topi: 'caping', warnaTopi: '#e2bd72', rambut: 'panjang', lentik: 1, tinggi: 1.05, gemuk: .12 },
  jagaPohon: { kulit: K2, baju: '#3f7d46', tepi: '#e9d27a', bawah: '#3b2c20', samping: 'songket:#b9821c', topi: 'daun', warnaTopi: '#7cc043', rambut: 'panjang', warnaRambut: '#e6e0d0', alis: '#e6e0d0', kumis: '#e6e0d0', janggut: '#e6e0d0', keriput: 1, tinggi: 1.10 },
  penjaga: { kulit: K1, baju: '#e5a92a', tepi: '#14693f', bawah: '#14693f', samping: 'songket:#0f5f48', topi: 'tanjak', warnaTopi: '#14693f', rambut: 'pendek', kumis: RB, tombak: 1, tinggi: 1.14 },
  syair: { kulit: K1, baju: '#1d5fa8', tepi: '#f2b632', bawah: '#174a84', samping: 'songket:#b9821c', topi: 'tanjak', warnaTopi: '#1d4f91', rambut: 'pendek', gulungan: 1, tinggi: 1.08 },
  rebana: { kulit: K3, baju: '#b4232f', tepi: '#f2b632', bawah: '#8c1733', samping: 'songket:#b9821c', topi: 'peci', warnaTopi: '#1f1d24', tepiTopi: '#8c1733', rambut: 'pendek', rebana: 1, tinggi: 1.05 },
  tabib: { kulit: K2, baju: '#6b4428', rompi: 1, tepi: '#f2b632', bawah: '#2a1410', samping: 'ukir', topi: 'ikat', warnaTopi: '#e3d9c0', rambut: 'panjang', warnaRambut: '#cfc8ba', alis: '#cfc8ba', janggut: '#cfc8ba', kalung: 1, keriput: 1, lenganBuka: 1, tinggi: 1.06 },
  warga1: { kulit: K3, baju: '#4679b8', tepi: '#f4ead2', bawah: '#4a4038', topi: 'peci', warnaTopi: '#1f1d24', rambut: 'pendek', sarung: '#7a2430', tinggi: 1.09 },
  warga2: { kulit: K1, baju: '#9359b8', kainBaju: 'bunga', tepi: '#f6d58a', rok: 'songket:#5b2a86', topi: 'tudung', warnaTopi: '#dcc3ee', lentik: 1, tinggi: 1.03, gemuk: .14 },
  warga3: { kulit: K2, baju: '#d96a3a', tepi: '#f4ead2', bawah: '#3f4a5a', topi: 'caping', warnaTopi: '#e2bd72', rambut: 'pendek', tinggi: 1.06 },
  warga4: { kulit: '#deb08a', baju: '#3a9c7a', kainBaju: 'bunga', tepi: '#f4ead2', bawah: '#39445a', rambut: 'kuncir', lentik: 1, tinggi: .94 },
  penjual1: { kulit: K1, baju: '#e8b62e', tepi: '#c9472f', bawah: '#4a4038', topi: 'peci', warnaTopi: '#3a2a22', rambut: 'pendek', sarung: '#24507a', gemuk: .30, tinggi: 1.07 },
  penjual2: { kulit: K3, baju: '#2f8a60', kainBaju: 'bunga', tepi: '#f4ead2', rok: 'songket:#0f5f48', topi: 'tudung', warnaTopi: '#fbeecb', lentik: 1, gemuk: .20, tinggi: 1.04 },
  penjual3: { kulit: K2, baju: '#c8242c', tepi: '#f2b632', rompi: 1, bawah: '#2a1410', samping: 'ukir', topi: 'ikat', warnaTopi: '#c9331f', rambut: 'pendek', lenganBuka: 1, kalung: 1, tinggi: 1.09 },
  gasA1: { kulit: K2, baju: '#e9e2cf', tepi: '#c8362c', bawah: '#2f4a6b', kaos: 2, telanjang: 1, rambut: 'pendek', tinggi: .76, kepala: 1.26 },
  gasA2: { kulit: K1, baju: '#e0a62c', tepi: '#fff3d4', bawah: '#5a3a28', kaos: 1, telanjang: 1, rambut: 'pendek', tinggi: .84, kepala: 1.21 },
  gasA3: { kulit: K3, baju: '#d95f7c', kainBaju: 'bunga', tepi: '#fff0d8', bawah: '#3d6d68', kaos: 1, telanjang: 1, rambut: 'kuncir', lentik: 1, tinggi: .78, kepala: 1.25 },
  gasA4: { kulit: K2, baju: '#3a8f86', tepi: '#f2dfb0', bawah: '#6b5a3a', kaos: 1, telanjang: 1, rambut: 'pendek', topi: 'peci', warnaTopi: '#231f26', tinggi: .72, kepala: 1.28 },
  gasP1: { kulit: K2, baju: '#c4432e', tepi: '#f4e3bd', bawah: '#39424f', panjang: 1, kaos: 1, telanjang: 1, rambut: 'pendek', topi: 'ikat', warnaTopi: '#e8dcc0', tinggi: 1.04, kepala: 1.08 },
  gasP2: { kulit: K1, baju: '#2f5f9a', tepi: '#f0e0b8', bawah: '#4b3f33', panjang: 1, kaos: 1, telanjang: 1, rambut: 'pendek', tinggi: 1.02, kepala: 1.09 },
  gasB1: { kulit: K1, baju: '#efe9da', tepi: '#d8cfba', rok: 'kotak:#7a2f3a', kaos: 2, telanjang: 1, rambut: 'pendek', topi: 'peci', warnaTopi: '#1f1d24', kumis: RB, gemuk: .26, tinggi: 1.09 },
  gasK1: { kulit: K2, baju: '#6f8f7a', tepi: '#efe2bd', bawah: '#57493a', samping: 'songket:#5b3a24', rambut: 'pendek', topi: 'tanjak', warnaTopi: '#7a2430', warnaRambut: PUTIH, alis: PUTIH, kumis: PUTIH, janggut: PUTIH, keriput: 1, tinggi: 1.05 },
  gasI1: { kulit: K3, baju: '#7f9f4a', kainBaju: 'bunga', tepi: '#f6e6b8', rok: 'songket:#6b3a1e', topi: 'tudung', warnaTopi: '#f1d9a0', lentik: 1, gemuk: .12, tinggi: 1.03 },
};
export const PEMANDU = { aleale: 'makLong', keraton: 'datok', melayu: 'encik', hutan: 'rimba', dayak: 'apai', negeribaru: 'aliong', pahlawan: 'hasan', pasar: 'mina', pohon: 'jagaPohon' };

const gudang = {}; // geometri dipakai bersama oleh tokoh dengan rupa yang sama
const geoTokoh = (n, dekat) => gudang[n + dekat] ||= (() => { const c = RUPA[n], r = new Raga(dekat ? 1 : .46); wajah(r, c); rambut(r, c); busana(r, c); topi(r, c); bawaan(r, c); return r.jadi(); })();
let nomor = 0;
export function buatTokoh(nama) {
  if (!RUPA[nama]) nama = 'warga1'; const c = RUPA[nama], akar = new THREE.Group(), tubuh = new THREE.Group(), R = rangka(RK), b = R.B; akar.add(tubuh); b.kepala.scale.setScalar(c.kepala || (c.tinggi ? 1.06 : 1.12)); for (const k in b) if (/^(lengan|paha)/.test(k)) b[k].rotation.order = 'XZY';
  const jala = pasangJala(geoTokoh(nama, 0), R, tubuh, .85, 1.35); tubuh.scale.setScalar(c.tinggi || 1); const payung = new THREE.Group(); payung.visible = false; payung.position.set(-.225, .239, .295); b.dada.add(payung);
  const t = { akar, tubuh, badan: b.dada, kepala: b.kepala, b, jala, payung, fase: Math.random() * TAU, id: nomor++, kedip: 1 + Math.random() * 3, gerak: 'diam', jongkok: 0, laju: 0, nama, rupa: c, jarak: 99, dekat: 0, S: {}, pegas: {}, lalu: new THREE.Vector3(), yaw: 0, vy: 0, maju: 0, samping: 0, diamT: Math.random() * 6, tatap: 0, sapa: 0, sapaLagi: 0, salto: 0, tunda: 0, lirik: [0, 0, 1], beban: 1, bebanT: 2 };
  jala.onBeforeRender = (r, s, cam) => { t.jarak = cam.position.distanceTo(akar.position); }; return t;
}

/** Payung kuning untuk melayang. Titik asalnya di genggaman. Dibuat saat pertama kali dipakai. */
let geoPayung = null;
function buatPayung(g) {
  geoPayung ||= (() => {
    const r = new Raga(1), n = 12, Y = 1.17; r.tabung([[0, -.20, 0, .013, .013], [0, .4, 0, .012, .012], [0, Y + .02, 0, .011, .011]], { j: 'licin', w: '#7a4a28', nu: 8, nv: 5 }); r.tabung([[0, -.16, 0, .013, .013], [0, -.225, .006, .013, .013], [0, -.262, .040, .013, .013], [0, -.235, .074, .012, .012]], { j: 'licin', w: '#5a3118', nu: 8, nv: 9 });
    const tajuk = (u, v, p, k = 0) => { const a = u * TAU, q = abs(cos(a * n / 2)), R = .92 * v; p[0] = sin(a) * R * (1 - .06 * (1 - q) * v); p[2] = cos(a) * R * (1 - .06 * (1 - q) * v); p[1] = Y - .40 * Math.pow(v, 1.9) - .035 * (1 - q) * v * v - k; };
    r.kisi(72, 12, (u, v, p) => tajuk(u, v, p), { j: 'songket', l: 'songket', uv: [6, 1], w: (u, v) => gelap(aduk(hx('#b8700a'), hx('#cd8d17'), (u * n | 0) % 2), .92 + .12 * v), minU: 48 }); r.kisi(72, 3, (u, v, p) => { tajuk(u, 1, p); p[1] -= v * (.085 + .030 * abs(sin(u * PI * n * 2))); p[0] *= 1 + v * .015; p[2] *= 1 + v * .015; }, { j: 'songket', l: 'songket', uv: [10, .4, 0, .6], w: '#b4232f', minU: 48 });
    for (let i = 0; i < n; i++) { const a = i / n * TAU, P = []; for (let k = 0; k <= 5; k++) { const v = k / 5; P.push([sin(a) * .92 * v, Y - .40 * Math.pow(v, 1.9) - .010, cos(a) * .92 * v, .006, .006]); } r.tabung(P, { j: 'licin', w: '#8a5a2e', nu: 5, nv: 7 }); r.tabung([[sin(a) * .925, Y - .41, cos(a) * .925, .004, .004], [sin(a) * .93, Y - .55, cos(a) * .93, .004, .004]], { j: 'emas', w: '#f2b632', nu: 5, nv: 2 }); r.bola(sin(a) * .93, Y - .555, cos(a) * .93, .020, .028, .020, { j: 'emas', w: '#f2b632', nu: 8, nv: 6 }); }
    r.bola(0, Y + .045, 0, .030, .052, .030, { j: 'emas', w: '#f2b632', nu: 10, nv: 8 }); r.bola(0, Y + .115, 0, .015, .030, .015, { j: 'emas', w: '#f2b632', nu: 8, nv: 6 }); return r.jadi();
  })();
  const m = new THREE.Mesh(geoPayung, BAHAN_UTAMA); m.castShadow = true; g.add(m);
}

/** Seikat rumput untuk disuapkan. Titik asalnya di genggaman, helainya tumbuh ke +y sepanjang kira-kira 0,25 m. */
let geoIkat = null;
export function buatIkatRumput() {
  geoIkat ||= (() => { const r = new Raga(1), w = ['#5f9a35', '#7fb845', '#94c653', '#4d8630', '#b4cf62']; for (let i = 0; i < 20; i++) { const a = i * 2.4, q = Math.sqrt(i / 20), m = .10 + .34 * q, L = .235 - .07 * q + (i % 3) * .018; r.di(sin(a) * .012 * q, -.055, cos(a) * .012 * q, m * cos(a), 0, -m * sin(a), z => z.di(0, 0, 0, 0, a, 0, h => h.bulu(L + .05, .0095, { j: 'polos', w: (u, v) => gelap(hx(w[i % 5]), .62 + .5 * v), nv: 6, nu: 2, lengkung: .5, cekung: .3 }))); } return r.jadi(); })();
  const m = new THREE.Mesh(geoIkat, BAHAN_UTAMA); m.castShadow = true; m.visible = false; return m;
}

/* ================= gerak ================= */
const kejar = (a, b, k) => a + (b - a) * k, putarD = a => Math.atan2(sin(a), cos(a));
const SENDI = ['pinggul', 'perut', 'dada', 'kepala', 'lenganL', 'sikuL', 'tanganL', 'lenganR', 'sikuR', 'tanganR', 'pahaL', 'lututL', 'kakiL', 'pahaR', 'lututR', 'kakiR', 'jariL', 'jariR'], P = {}; for (const n of SENDI) P[n] = [0, 0, 0];
const KAKI = new Set(SENDI.slice(10, 16));
const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _w = new THREE.Vector3(), _x = new THREE.Vector3(), _mm = new THREE.Matrix4(), _ee = new THREE.Euler(0, 0, 0, 'XZY');
/** Letakkan telapak tangan di titik (x, y, z) pada ruang dada pose awal; siku dihitung sendiri. */
function raih(n, x, y, z, tx, ty = -.7, tz = -.55, b = .21) {
  const s = n === 'L' ? 1 : -1, a = .19; _t.set(x - s * .15, y - 1, z); const d = jepit(_t.length(), .08, a + b - .008); _t.normalize(); _w.set(tx ?? s * .55, ty, tz).addScaledVector(_t, -_w.dot(_t)).normalize();
  const ca = jepit((a * a + d * d - b * b) / (2 * a * d), -1, 1), e = PI - Math.acos(jepit((a * a + b * b - d * d) / (2 * a * b), -1, 1)); _u.copy(_t).multiplyScalar(ca).addScaledVector(_w, Math.sqrt(1 - ca * ca));
  _x.copy(_t).addScaledVector(_u, -_t.dot(_u)).normalize(); _u.negate(); _w.crossVectors(_u, _x); _mm.makeBasis(_w, _u, _x); _ee.setFromRotationMatrix(_mm, 'XZY'); P['lengan' + n][0] = _ee.x; P['lengan' + n][1] = _ee.y; P['lengan' + n][2] = _ee.z; P['siku' + n][0] = -e;
}
const _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _s3 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), SUMBU_Y = new THREE.Vector3(0, 1, 0);
/** Tempelkan telapak tangan n ke titik dunia. Dipanggil sesudah animasiTokoh dan sesudah hewannya bergerak, jadi sentuhannya tepat.
    keluar: arah keluar kulit yang disentuh, jariKe: arah ujung jari, w: bobot 0..1, siku: arah siku di ruang dada. Mengembalikan jarak yang tidak terjangkau. */
export function tanganKe(t, n, titik, keluar, jariKe, w, siku = [.8, -.5, -.3]) {
  if (w < .002) return 0; const b = t.b, s = n === 'L' ? 1 : -1, L = b['lengan' + n], K = b['siku' + n], H = b['tangan' + n];
  // telapak menghadap ke kulit, ujung jari rebah mengikuti permukaannya
  _s2.copy(jariKe).addScaledVector(keluar, -jariKe.dot(keluar)).normalize(); _s1.copy(titik).addScaledVector(_s2, -.045); b.dada.updateWorldMatrix(true, false); b.dada.worldToLocal(_s1);
  raih(n, _s1.x, _s1.y + .88, _s1.z, s * siku[0], siku[1], siku[2], .165); const d = hypot(_s1.x - s * .15, _s1.y - .12, _s1.z);
  L.quaternion.slerp(_q1.setFromEuler(_ee.set(P['lengan' + n][0], P['lengan' + n][1], P['lengan' + n][2])), w); K.quaternion.slerp(_q1.setFromAxisAngle(_s1.set(1, 0, 0), P['siku' + n][0]), w); K.updateWorldMatrix(true, false);
  _s1.copy(keluar).multiplyScalar(s); _s2.negate(); _s3.crossVectors(_s1, _s2); _mm.makeBasis(_s1, _s2, _s3); _q1.setFromRotationMatrix(_mm); K.getWorldQuaternion(_q2).invert(); _q1.premultiply(_q2);
  // putaran telapak dibagi dua dengan lengan bawah supaya pergelangan tidak terpelintir
  const pl = jepit(putarD(2 * Math.atan2(_q1.y, _q1.w)), -2.2, 2.2) * .55; _q3.setFromAxisAngle(SUMBU_Y, pl); _q1.premultiply(_q2.copy(_q3).invert()); K.quaternion.multiply(_q2.identity().slerp(_q3, w)); H.quaternion.slerp(_q1, w); return max(0, d - .347);
}
const pegas = (t, n, tuju, k, c, dt) => { const p = t.pegas[n] ||= [0, 0]; p[1] += ((tuju - p[0]) * k - p[1] * c) * dt; p[0] += p[1] * dt; if (!(abs(p[0]) < 4)) p[0] = p[1] = 0; return p[0]; };

/* Peredam dua tingkat: pose tujuan disaring dua kali, sehingga sendi mulai pelan, melaju, lalu berhenti pelan (tanpa sentakan), berapa pun laju bingkainya.
   SUSUL: kecepatan tiap sendi. Pinggul memimpin; dada, siku, tangan, dan kepala menyusul, seperti gerak badan sungguhan. */
const SUSUL = { pinggul: 1, perut: .92, dada: .84, kepala: .62, lengan: .90, siku: .74, tangan: .60, jari: .60, paha: 1, lutut: 1, kaki: .95 }, SARING = SENDI.map(n => [n, SUSUL[n.replace(/[LR]$/, '')], KAKI.has(n), /^(lengan|paha)/.test(n) ? 'XZY' : 'XYZ']), _qe = new THREE.Euler(), _qt = new THREE.Quaternion();
/** Dekatkan pose tokoh ke P. rb: laju badan, rk: laju kaki (per detik, tiap tingkat). */
function saring(t, dt, rb, rk) {
  const H = t.halus ||= [], awal = !H.length;
  for (let i = 0; i < SARING.length; i++) {
    const [n, m, kaki, urut] = SARING[i], p = P[n]; _qt.setFromEuler(_qe.set(p[0], p[1], p[2], urut)); const x = _qt.x, y = _qt.y, z = _qt.z, w = _qt.w, h = H[i] ||= [x, y, z, w, x, y, z, w], a = awal ? 1 : 1 - exp(-dt * m * (kaki ? rk : rb));
    for (let o = 0; o < 8; o += 4) { const tx = o ? h[0] : x, ty = o ? h[1] : y, tz = o ? h[2] : z, tw = o ? h[3] : w, d = h[o] * tx + h[o + 1] * ty + h[o + 2] * tz + h[o + 3] * tw < 0 ? -1 : 1; const X = h[o] + (tx * d - h[o]) * a, Y = h[o + 1] + (ty * d - h[o + 1]) * a, Z = h[o + 2] + (tz * d - h[o + 2]) * a, W = h[o + 3] + (tw * d - h[o + 3]) * a, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z + W * W) || 1); h[o] = X * l; h[o + 1] = Y * l; h[o + 2] = Z * l; h[o + 3] = W * l; }
    t.b[n].quaternion.set(h[4], h[5], h[6], h[7]);
  }
}
/** Nilai terkecil dengan peralihan membulat selebar h, supaya tumpuan berpindah kaki tanpa patah. */
const rendahH = (a, b, h) => { const q = max(h - abs(a - b), 0); return min(a, b) - (h > 0 ? q * q / (4 * h) : 0); };

/** Lengkung jari: 0 terbuka, 1.7 menggenggam. */
const jari = (l, r = l) => { P.jariL[2] = -l; P.jariR[2] = r; };

/** Langkah jalan sampai lari. f: fase, w: 0 jalan .. 1 lari, c: 1 lari cepat, rok: langkah dipendekkan kain panjang, u: 0 baru beranjak .. 1 langkah penuh */
function langkah(f, w, c, rok, u = 1) {
  jari(campur(.45, 1.35, w)); const A = (campur(.42, .94, w) * (rok ? .80 : 1) + c * .14) * u;
  for (const [n, s, q] of [['L', 1, 0], ['R', -1, PI]]) {
    const a = f + q, cs = cos(a), sn = sin(a), ay = max(0, -sn), tp = max(0, sn), paha = -cs * A - campur(.04, .20, w) - ay * .44 * w * (1 - .5 * cs * cs), lutut = campur(.10, .22, w) + ay ** 1.4 * campur(.72, 1.86, w) * (rok ? .82 : 1) * u + tp * tp * campur(.12, .58, w) * u, telapak = -.32 * u * max(0, cs) ** 3 + u * campur(.55, 1.0, w) * exp(-(((putarD(a - 3.25)) / .62) ** 2)) + ay * .25;
    P['paha' + n][0] = paha; P['paha' + n][2] = s * .03; P['lutut' + n][0] = lutut; P['kaki' + n][0] = jepit(telapak - paha - lutut - P.pinggul[0], -.75, 1.0);
    const ayun = cs * campur(.50, 1.28, w) * u; P['lengan' + n][0] = ayun + campur(.02, .10, w); P['lengan' + n][2] = s * campur(.10, .20, w); P['lengan' + n][1] = -s * campur(.10, .42, w) * (1 - .4 * cs); P['siku' + n][0] = -campur(.24, 1.32, w) + cs * campur(.17, .30, w) * u; P['tangan' + n][0] = -.1 + cs * campur(.20, .16, w) * u;
  }
  P.pinggul[1] = -cos(f) * campur(.11, .19, w) * u; P.pinggul[2] = sin(f) * campur(.060, .080, w) * u; P.perut[2] = -sin(f) * campur(.035, .040, w) * u; P.dada[1] = cos(f) * campur(.18, .38, w) * u; P.dada[2] = -sin(f) * campur(.035, .055, w) * u; P.kepala[1] = -(P.pinggul[1] + P.dada[1]) * .9; P.kepala[2] = -(P.pinggul[2] + P.perut[2] + P.dada[2]) * .6;
}

/* Bayangan kontak: gelap lembut tepat di bawah telapak, menguat saat kaki menyentuh tanah. */
const _wt = new THREE.Vector3(), geoTeduh = new THREE.PlaneGeometry(1.9, 1.9).rotateX(-PI / 2);
const BAHAN_TEDUH = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { uL: { value: new THREE.Vector4() }, uR: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'varying vec3 vW; uniform vec4 uL, uR, uB; float g(vec4 k){ float d = length(vW.xz-k.xy)/k.z; return k.w*exp(-d*d*2.6); } void main(){ float a = 1.-(1.-g(uL))*(1.-g(uR))*(1.-g(uB)); gl_FragColor = vec4(.055,.035,.045, a); }' });
/** Pasang bayangan kontak pada sebuah akar. isi(uL, uR, uB) mengisi letak x, z, jari-jari, dan kekuatan. */
export function pasangTeduh(akar, isi) { const m = new THREE.Mesh(geoTeduh, BAHAN_TEDUH), u = BAHAN_TEDUH.uniforms; m.renderOrder = 1; m.onBeforeRender = () => { isi(u.uL.value, u.uR.value, u.uB.value); BAHAN_TEDUH.uniformsNeedUpdate = true; }; akar.add(m); return m; }
/** Letakkan bidang bayangan di lantai di bawah pos, mengikuti kemiringan tanah. Mengembalikan tinggi lantai. */
export function letakTeduh(m, pos, ry, skala = 1) { const p = pijakan(pos.x, pos.z, pos.y + .15), h = p.h; let nx = 0, nz = 0; if (!p.lantai) { nx = tinggi(pos.x - .4, pos.z) - tinggi(pos.x + .4, pos.z); nz = tinggi(pos.x, pos.z - .4) - tinggi(pos.x, pos.z + .4); } m.position.y = (h - pos.y + .025) / skala; const s = sin(-ry), c = cos(-ry); m.rotation.set(jepit((nz * c - nx * s) / .8, -.7, .7), 0, -jepit((nx * c + nz * s) / .8, -.7, .7)); return h; }
function teduhTokoh(t, o, pos, sr, cr) {
  if (!t.teduh) { t.teduh = pasangTeduh(t.akar, (L, R, D) => { const b = t.b, isi = (k, u) => { _wt.setFromMatrixPosition(b[k].matrixWorld); const h = max(0, _wt.y - t.lantaiY - .075 * (t.rupa.tinggi || 1)); u.set(_wt.x + t.arahX * .045, _wt.z + t.arahZ * .045, .142 + h * .30, .80 * exp(-h * 5.0)); }; isi('kakiL', L); isi('kakiR', R); _wt.setFromMatrixPosition(b.pinggul.matrixWorld); const h = max(0, _wt.y - t.lantaiY - .5); D.set(_wt.x, _wt.z, .42 + h * .10, .42 * exp(-h * .75)); }); }
  const m = t.teduh; t.arahX = sr; t.arahZ = cr; const gerak = !t.lantaiX || abs(pos.x - t.lantaiX) + abs(pos.z - t.lantaiZ) + abs(pos.y - t.lantaiP) > .02;
  if (gerak) { t.lantaiX = pos.x; t.lantaiZ = pos.z; t.lantaiP = pos.y; t.lantaiY = letakTeduh(m, pos, t.akar.rotation.y, t.akar.scale.y); } m.visible = !o.renang && t.lantaiY > -.45 && pos.y - t.lantaiY < 5;
}

const DIAM = ['diam', 'peraga', 'jaga'], RAMAH = { diam: 1, ngobrol: 1, jual: 1, sambut: 1, jaga: 1 };
let jatah = 0;
/** Jalankan satu bingkai animasi. o: {gerak, laju, vy, darat, renang, melayang, miring, tatapX, tatapY} */
export function animasiTokoh(t, dt, T, o = {}) {
  const b = t.b, c = t.rupa, pos = t.akar.position; let g = o.gerak || t.gerak; const utama = t.gerak === 'main';
  // tokoh jauh digerakkan lebih jarang dan memakai jala ringan
  if (!utama && t.jarak > 30) { t.tunda += dt; if ((t.hit = (t.hit ?? t.id) + 1) % 3) return; dt = t.tunda; t.tunda = 0; } dt = min(max(dt, .0001), .1);
  const dekat = utama || t.jarak < (t.dekat ? 13 : 11) ? 1 : 0; if (dekat !== t.dekat && (utama || gudang[t.nama + dekat] || T > jatah)) { if (!gudang[t.nama + dekat]) jatah = T + .12; t.dekat = dekat; t.jala.geometry = geoTokoh(t.nama, dekat); }
  // kecepatan nyata, dipakai ayunan rambut, kain, dan bulu
  _t.subVectors(pos, t.lalu).divideScalar(dt); t.lalu.copy(pos); if (_t.lengthSq() > 900) _t.set(0, 0, 0); const ry = t.akar.rotation.y, sr = sin(ry), cr = cos(ry), kv = 1 - exp(-dt * 14), dy = putarD(ry - t.yaw) / dt; t.yaw = ry; const dyH = t.dyH = kejar(t.dyH || 0, jepit(dy, -12, 12), 1 - exp(-dt * 9)); const maju0 = t.maju; t.maju = kejar(t.maju, _t.x * sr + _t.z * cr, kv); t.samping = kejar(t.samping, _t.x * cr - _t.z * sr, kv); t.vy = kejar(t.vy, _t.y, kv); const laju = o.laju ?? abs(t.maju), cepatan = (t.maju - maju0) / dt;
  if (utama && t.jala.material !== BAHAN_UTAMA) t.jala.material = BAHAN_UTAMA;
  const s = T + t.fase, k = 1 - exp(-dt * 13); let rb = 15, rk = 15, kunci = g, y = 0, napak = 1, girang = 0, mulut = 0, alis = 0, dasar = .64;
  for (const n of SENDI) P[n][0] = P[n][1] = P[n][2] = 0; jari(.34, .30);
  const nafas = sin(s * 1.9), F = DU.uFokus.value, fx = F.x - pos.x, fz = F.z - pos.z, fd = hypot(fx, fz), arah = putarD(Math.atan2(fx, fz) - ry);
  // berdiri santai: berat badan berpindah dari satu kaki ke kaki lain
  const santai = (kuat = 1) => { t.bebanT -= dt; if (t.bebanT < 0) { t.bebanT = 3.5 + Math.random() * 4; t.beban *= -1; } const w = t.bebanK = kejar(t.bebanK ?? t.beban, t.beban, 1 - exp(-dt * 3.2)) * kuat; P.pinggul[2] = -.095 * w; P.perut[2] = .08 * w; P.dada[2] = .055 * w; P.kepala[2] = -.03 * w; t.geser = w * .022; for (const [n, q] of [['L', 1], ['R', -1]]) { const l = max(0, -q * w); P['paha' + n][0] = -.10 - .16 * l; P['paha' + n][2] = q * (.075 + .05 * l) + .075 * w; P['paha' + n][1] = q * (.16 + .14 * l); P['lutut' + n][0] = .14 + .30 * l; P['kaki' + n][0] = -.04 - .14 * l; } const ay1 = sin(s * .83), ay2 = sin(s * .61 + 1.3); P.pinggul[1] = ay2 * .035; P.perut[1] = ay2 * .025; P.dada[1] += -ay2 * .030; P.perut[0] = .02 + nafas * .014; P.dada[0] = -.03 - nafas * .032; P.kepala[0] = .02 + nafas * .016 + ay1 * .018; P.lenganL[2] = .17 + nafas * .022 - .04 * w; P.lenganR[2] = -.17 - nafas * .022 - .04 * w; P.lenganL[0] = .06 + ay1 * .035; P.lenganR[0] = .02 - ay1 * .035; P.sikuL[0] = -.26 - .10 * w; P.sikuR[0] = -.26 + .10 * w; P.lenganL[1] = -.42; P.lenganR[1] = .42; P.tanganL[0] = P.tanganR[0] = -.12; };
  const gayaDiam = q => { if (q === 1) { raih('L', .118, .70, -.125, .8, -.3, -.4); raih('R', -.050, .69, -.145, -.8, -.3, -.4); } else if (q === 2) { raih('L', .160, .765, .030, 1, .1, -.5); P.tanganL[0] = -.6; P.tanganL[2] = .35; P.jariL[2] = -.68; P.dada[2] += .03; P.kepala[2] += .05; } else if (q === 3) { raih('L', .030, .80, .140, .8, -.5, -.1); raih('R', -.025, .79, .150, -.8, -.5, -.1); } };
  t.geser = 0;
  if (g === 'main') {
    if (o.renang) {
      kunci = 'renang'; rb = rk = 22; napak = 0; const L = halus(.6, 3, laju); t.fase += dt * campur(2.6, 5.6, L); const f = t.fase; P.pinggul[0] = L * 1.22; dasar = jepit((campur(-.26 + sin(T * 2.2) * .025, -.075 + sin(f * 2) * .018, L) - pos.y) / (c.tinggi || 1), .2, 1.1); P.kepala[0] = -L * .82; P.kepala[1] = -sin(f) * .10 * L;
      if (L > .45) { for (const [n, q, h] of [['L', 1, 0], ['R', -1, PI]]) { const a = f + h, u = putarD(a), r = max(0, sin(a)); P['lengan' + n][0] = u; P['lengan' + n][2] = q * (.10 + .22 * r); P['siku' + n][0] = -.18 - r * .95 - max(0, -sin(a)) * .35; P['paha' + n][0] = sin(f * 3 + h) * .30 - .05; P['lutut' + n][0] = .16 + max(0, sin(f * 3 + h - .9)) * .5; P['kaki' + n][0] = .75; } P.dada[1] = -sin(f) * .30; P.dada[2] = 0; rb = rk = 46; }
      else { for (const [n, q, h] of [['L', 1, 0], ['R', -1, PI]]) { const a = f * 1.3 + h * .5; raih(n, q * (.33 + sin(a) * .07), .90 + cos(a) * .03, .15 + cos(a) * .08, q * .3, -1, -.6); P['tangan' + n][0] = -.5; P['paha' + n][0] = -.55 + sin(f * 1.3 + h) * .42; P['paha' + n][2] = q * .22; P['lutut' + n][0] = .95 + cos(f * 1.3 + h) * .45; P['kaki' + n][0] = .4; } P.perut[0] = .08; }
    } else if (o.melayang) {
      kunci = 'melayang'; rb = 19; rk = 13; napak = 0; t.gantung = t.buka > .5 && !t.payung.visible; const L = jepit(laju / 9.6, 0, 1), a = sin(T * 2.3) * .10; P.pinggul[0] = .10 + L * .42 + a * .5; P.pinggul[2] = sin(T * 1.7) * .05; P.perut[0] = -.06; P.dada[0] = -.10 - L * .16; P.kepala[0] = -.12 - L * .18; dasar = .63 + sin(T * 2.3 + .6) * .02;
      raih('R', -.210, 1.150, .220, -.5, -1, -.4); P.tanganR[0] = 1.244; P.tanganR[1] = -.424; P.tanganR[2] = .306; jari(.12, 1.42); raih('L', .40, 1.02 + sin(T * 3.1) * .05, .06 - L * .10, .2, -.6, -1); P.tanganL[0] = -.3; P.pahaL[0] = -.16 + sin(T * 2.3 + 1) * .16; P.lututL[0] = .58 + sin(T * 2.3 + .4) * .16; P.pahaR[0] = .20 + sin(T * 2.3 + 2.1) * .16; P.lututR[0] = .72 + sin(T * 2.3 + 1.5) * .18; P.kakiL[0] = P.kakiR[0] = .55; mulut = .55; if (t.gantung) { raih('L', .085, 1.39, .02, .8, -.3, -.4); raih('R', -.085, 1.39, .02, -.8, -.3, -.4); P.tanganR[0] = P.tanganR[1] = P.tanganR[2] = 0; jari(1.35); dasar += .11; P.pinggul[0] *= .5; girang = 1; }
    } else if (!o.darat) {
      kunci = 'udara'; rb = 24; rk = 26; napak = 0; const vy = o.vy ?? t.vy, up = halus(-1.5, 4.5, vy), jt = halus(-6, -14, vy), L = jepit(laju / 7, 0, 1), kb = sin(T * 17) * jt; if (t.udara && vy - (t.vyL ?? vy) > 4) t.salto = 1; t.udara = 1; t.vyL = vy;
      P.pinggul[0] = .06 + L * .14 * up - .10 * (1 - up); P.perut[0] = .06 * up; P.dada[0] = -.14 * up + .06 * (1 - up); P.kepala[0] = -.18 * up + .16 * (1 - up);
      P.pahaL[0] = campur(-.62, -1.25, up); P.lututL[0] = campur(.62, 1.45, up); P.kakiL[0] = campur(-.05, .45, up); P.pahaR[0] = campur(-.10, .34, up); P.lututR[0] = campur(.55, .62, up); P.kakiR[0] = campur(.15, .75, up); P.pahaL[2] = .10; P.pahaR[2] = -.10;
      raih('L', campur(.41, .27, up), campur(1.16, .86, up) + kb * .10, campur(.02, .26, up), .2, -.9, -.6); raih('R', campur(-.41, -.26, up), campur(1.20, 1.32, up) - kb * .10, campur(.02, .10, up), -.4, -.7, -.5); P.tanganL[0] = P.tanganR[0] = -.3 * (1 - up); alis = up; mulut = campur(.35 + jt * .5, 0, up * .6); if (jt > .1) rb = 40;
      if (t.salto > 0) { P.pahaL[0] = P.pahaR[0] = -1.75; P.lututL[0] = P.lututR[0] = 2.0; raih('L', .14, .72, .24); raih('R', -.14, .72, .24); P.perut[0] = .3; P.dada[0] = .25; rb = rk = 34; }
    } else if (laju > .3) {
      kunci = 'langkah'; const u = halus(-.4, 2.2, laju);
      const w = halus(1.6, 5.6, laju), cp = halus(8.2, 11, laju); t.fase = (t.fase + dt * laju / (campur(1.05, 2.95, w) + cp * .75) * TAU) % (TAU * 64); const f = t.fase; P.pinggul[0] = campur(.02, .25, w) + cp * .09; langkah(f, w, cp, c.rok, u); P.perut[0] = .05 * w + sin(f * 2 - .9) * campur(.012, .030, w) * u; P.dada[0] = campur(.01, .08, w) + sin(f * 2 - 1.5) * campur(.012, .034, w) * u; P.kepala[0] = -campur(.02, .24, w) - cp * .07 + sin(f * 2 - .4) * .055 * w; y = campur(.012, .118, w) * u * (.5 + .5 * cos(f * 2 - .5)); t.geser = sin(f) * campur(.020, .012, w) * u; rk = campur(46, 74, w); rb = campur(30, 46, w); alis = cp * .4; mulut = cp * .35; girang = 0;
      // memiringkan badan ke arah belokan dan memandang ke dalam belokan
      P.pinggul[2] -= jepit(dyH * .018, -.09, .09) * w; P.dada[2] -= jepit(dyH * .035, -.16, .16) * w; P.dada[1] += jepit(dyH * .035, -.16, .16); P.kepala[1] += jepit(dyH * .085, -.42, .42);
    } else {
      kunci = 'diam'; santai(); t.diamT += dt; const d = t.diamT % 17; // jeda panjang: menengok, meregang, membetulkan ikat kepala
      if (d > 5 && d < 8) { const q = halus(5, 5.5, d) * halus(8, 7.5, d); if (q > .5) { raih('R', -.085, 1.365, .235, -1, -.4, .2); P.tanganR[2] = .35; } P.kepala[1] = sin((d - 5) * 2.1) * .55 * q; P.dada[1] = P.kepala[1] * .35; P.perut[0] += .05 * q; }
      else if (d > 11 && d < 13.6) { const q = halus(11, 11.7, d) * halus(13.6, 12.9, d); if (q > .3) { raih('L', .06, 1.39, -.02, 1, .2, .1); raih('R', -.06, 1.39, -.02, -1, .2, .1); } P.perut[0] = -.10 * q; P.dada[0] = -.20 * q; P.kepala[0] = -.18 * q; girang = q > .6 ? 1 : 0; mulut = q * .5; y = .012 * q; }
      else { P.kepala[1] = sin(s * .55) * .24; if (d > 1.1 && d < 5) gayaDiam(2); else if (d > 14) gayaDiam(1); }
    }
    if (o.darat || o.renang || o.melayang) { t.udara = 0; t.vyL = null; t.salto = 0; } if (laju > .3 || !o.darat) t.diamT = 0;
  } else if (g === 'sentuh') {
    // merendah sejauh c (0 berdiri, 1 jongkok) supaya tangan sampai ke hewan; telapaknya ditempelkan oleh tanganKe
    kunci = 'sentuh'; const c1 = o.rendah || 0, ck = sin(PI * c1), sp = c.rok ? .06 : .20, tp = -1.74 * c1 - .10 * (1 - c1), bt = .54 * c1 + .04 * (1 - c1), pp = .06 + .20 * c1 + .16 * ck; P.pinggul[0] = pp; P.perut[0] = .05 + .17 * c1 + .10 * ck + nafas * .010 + (o.condong || 0) * .5; P.dada[0] = .03 + .17 * c1 + .10 * ck - nafas * .020 + (o.condong || 0) * .5;
    for (const [n, q] of [['L', 1], ['R', -1]]) { P['paha' + n][0] = tp - pp; P['paha' + n][2] = q * campur(.07, sp, c1); P['paha' + n][1] = q * campur(.12, sp * .9, c1); P['lutut' + n][0] = bt - tp; P['kaki' + n][0] = -bt; }
    const cond = P.pinggul[0] + P.perut[0] + P.dada[0]; P.dada[1] = jepit((o.samping || 0) * .55, -.42, .42); P.perut[1] = P.dada[1] * .25; P.kepala[0] = jepit((o.tunduk || 0) - cond, -.60, .45); P.kepala[1] = jepit((o.samping || 0) - P.dada[1] - P.perut[1], -.7, .7); P.kepala[2] = (o.miringK || 0);
    P.lenganL[2] = .20; P.lenganR[2] = -.20; P.lenganL[0] = P.lenganR[0] = -.12 - .30 * c1; P.sikuL[0] = P.sikuR[0] = -.45 - .35 * c1; const gg = o.genggam ?? .22; jari(o.tangan === 'L' ? gg : .42, o.tangan === 'L' ? .42 : gg); girang = o.girang ? 1 : 0; mulut = o.girang ? .35 : 0; alis = .5; rb = 15; rk = 13;
  } else if (g === 'nonton' || g === 'lilit' || g === 'lempar') {
    // permainan gasing. nonton: jongkok atau berdiri (rendah 0..1) sambil bertepuk (tepuk 0..1); lilit: tangan kanan memutari gasing di tangan kiri (sudut); lempar: ayun 0..1 dari ancang-ancang sampai menarik tali
    kunci = g; const c1 = o.rendah || 0, ck = sin(PI * c1), sp = c.rok ? .10 : .26, tp = -1.74 * c1 - .10 * (1 - c1), bt = .54 * c1 + .04 * (1 - c1), pp = .06 + .16 * c1 + .16 * ck; P.pinggul[0] = pp; P.perut[0] = .03 + .13 * c1 + nafas * .012; P.dada[0] = .02 + .13 * c1 - nafas * .022;
    for (const [n, q] of [['L', 1], ['R', -1]]) { P['paha' + n][0] = tp - pp; P['paha' + n][2] = q * campur(.08, sp, c1); P['paha' + n][1] = q * campur(.14, sp * .9, c1); P['lutut' + n][0] = bt - tp; P['kaki' + n][0] = -bt; }
    let cond = P.pinggul[0] + P.perut[0] + P.dada[0]; rb = 15; rk = 13; girang = o.girang ? 1 : 0; mulut = o.mulut ?? (o.girang ? .35 : 0); alis = o.girang ? .8 : .25;
    if (g === 'nonton') {
      const tk = o.tepuk || 0; P.dada[1] = jepit((o.samping || 0) * .5, -.4, .4) + sin(s * .7) * .03; P.perut[2] = sin(s * .83) * .025; P.kepala[2] = sin(s * .9 + 1) * .05;
      if (tk > .02) { const e = .5 + .5 * sin(T * 13 + t.id * 1.7), x = campur(.020, .155, e), y0 = campur(.98, .93, c1), z0 = campur(.245, .27, c1); raih('L', x, y0, z0, .8, -.7, -.3); raih('R', -x, y0, z0, -.8, -.7, -.3); P.tanganL[0] = P.tanganR[0] = -.5; P.kepala[0] -= .05 * tk; rb = 34; }
      else if (c1 > .4) { const beda = t.id % 3; if (beda === 0) { raih('L', .135, .76, .285, .9, -.5, -.3); raih('R', -.135, .76, .285, -.9, -.5, -.3); } else if (beda === 1) { raih('L', .055, .80, .27, .9, -.6, -.2); raih('R', -.045, .805, .265, -.9, -.6, -.2); } else { raih('L', .135, .76, .285, .9, -.5, -.3); raih('R', -.050, 1.085, .175, -.7, -.7, .1); P.tanganR[0] = -.9; } jari(.5, beda === 2 ? 1.1 : .5); }
      else { t.geser = 0; const beda = t.id % 3; if (beda === 0) { raih('L', .118, .70, -.125, .8, -.3, -.4); raih('R', -.050, .69, -.145, -.8, -.3, -.4); } else if (beda === 1) { raih('L', .160, .765, .030, 1, .1, -.5); raih('R', -.160, .765, .030, -1, .1, -.5); P.tanganL[0] = P.tanganR[0] = -.6; P.tanganL[2] = .35; P.tanganR[2] = -.35; } else { raih('L', -.075, .885, .150, .8, -.6, 0); raih('R', .070, .875, .165, -.8, -.6, 0); } P.perut[0] += .05; }
    } else if (g === 'lilit') {
      const a = o.sudut || 0; raih('L', .035, .815, .235, .9, -.6, -.2); P.tanganL[0] = -1.05; P.tanganL[1] = .5; raih('R', -.020 + sin(a) * .085, .905 + cos(a * 2) * .010, .250 + cos(a) * .070, -.9, -.4, -.2); P.tanganR[0] = -.5 + sin(a) * .22; P.tanganR[2] = cos(a) * .25; jari(1.15, 1.25); P.dada[1] = sin(a) * .025; P.kepala[2] = sin(a) * .02; o = { tunduk: .52, ...o }; rb = 26;
    } else {
      const u = o.ayun || 0, an = halus(0, .42, u) * (1 - halus(.46, .60, u)), le = halus(.46, .60, u) * (1 - halus(.74, 1, u)), ta = halus(.64, .80, u) * (1 - halus(.86, 1, u)); // ancang, lepas, tarik tali
      P.pinggul[1] = -.30 * an + .30 * le; P.perut[1] = -.22 * an + .20 * le; P.dada[1] = -.38 * an + .34 * le; P.pinggul[0] += -.04 * an + .20 * le; P.perut[0] += -.06 * an + .20 * le; P.dada[0] += -.10 * an + .22 * le;
      P.pahaL[0] = -.16 - .26 * an - .52 * le; P.lututL[0] = .16 + .16 * an + .56 * le; P.kakiL[0] = -.02 + .08 * an - .22 * le; P.pahaR[0] = .02 + .20 * an + .10 * le; P.lututR[0] = .20 + .10 * an + .34 * le; P.kakiR[0] = -.18 + .30 * le; P.pahaL[2] = .12; P.pahaR[2] = -.12;
      const X = campur(campur(campur(-.13, -.300, an), -.085, le), -.27, ta), Y = campur(campur(campur(.82, 1.255, an), .745, le), .93, ta), Z = campur(campur(campur(.235, -.120, an), .330, le), .10, ta); raih('R', X, Y, Z, -1, campur(-.6, .1, an), -.3); P.tanganR[0] = -.5 + .7 * an - .3 * le; raih('L', campur(.10, .270, an) + .06 * le, campur(.80, .98, an) - .12 * le, campur(.22, .235, an) - .18 * le, .9, -.6, -.3); P.tanganL[0] = -.4; jari(.6, u > .56 && u < .64 ? .3 : 1.2); cond = P.pinggul[0] + P.perut[0] + P.dada[0]; alis = .9; mulut = max(mulut, le * .5); rb = 40; rk = 26; }
    P.kepala[0] = jepit((o.tunduk ?? .30) - cond, -.62, .50); P.kepala[1] += jepit((o.samping || 0) - P.dada[1] - P.perut[1] - P.pinggul[1], -.85, .85);
  } else if (g === 'sorak') {
    const p = (T * 1.75) % 1, up = sin(PI * jepit((p - .22) / .66, 0, 1)); y = up * .30; napak = 1; const jk = p < .22 || p > .88 ? 1 : 0; P.pahaL[0] = -.45 * jk - .75 * up; P.pahaR[0] = -.45 * jk - .35 * up; P.lututL[0] = .85 * jk + 1.35 * up; P.lututR[0] = .85 * jk + .95 * up; P.kakiL[0] = P.kakiR[0] = jk ? -.4 : .5; P.pinggul[0] = .14 * jk; P.dada[0] = -.16 * up; P.kepala[0] = -.12 - .14 * up; P.kepala[2] = sin(T * 5.5) * .12; raih('L', .325 + sin(T * 14) * .035, 1.325, .03, 1, -.1, -.2); raih('R', -.325 + sin(T * 14 + 1) * .035, 1.325, .03, -1, -.1, -.2); girang = 1; mulut = .9; alis = 1; rb = rk = 30;
  } else if (g === 'jalan') {
    const v = max(abs(t.maju), 1.2), w = halus(1.6, 5.6, v); t.fase = (t.fase + dt * v / campur(1.05, 2.7, w) * TAU) % (TAU * 64); P.pinggul[0] = .05; langkah(t.fase, w, 0, c.rok); P.dada[0] = .05; P.kepala[0] = -.06; y = campur(.012, .06, w) * (.5 + .5 * cos(t.fase * 2 - .5)); t.geser = sin(t.fase) * .018; rk = 46; rb = 30;
  } else if (g === 'bicara') {
    santai(.7); const e = sin(T * 2.3), h = sin(T * 1.35 + 1), kanan = sin(T * .55) > -.35, pk = max(0, sin(T * 3.1)) ** 2; raih('R', kanan ? -.235 + e * .05 : -.15, kanan ? .945 + h * .075 + pk * .05 : .80, kanan ? .235 + e * .035 : .15, -.7, -.8, -.3); raih('L', kanan ? .115 : .235 - e * .05, kanan ? .80 : .94 + h * .07, kanan ? .165 : .235, .7, -.8, -.3); P.tanganR[0] = -.45 + e * .3; P.tanganL[0] = -.35 - h * .25; P.dada[1] = h * .10; P.kepala[0] = .02 + sin(T * 4.6) * .055; P.kepala[1] = sin(T * 1.1) * .12; P.kepala[2] = sin(T * 1.7) * .09; mulut = jepit(abs(sin(T * 10.5) * sin(T * 6.7 + 1)) * 1.15 + .08, 0, .85); alis = max(0, sin(T * 1.9)) * .9;
  } else if (g === 'duduk' || g === 'tabuh' || g === 'rebana') { // bersila
    napak = 0; dasar = .125; for (const [n, q] of [['L', 1], ['R', -1]]) { P['paha' + n] = [-1.40, q * 1.45, q * (.80 + (n === 'L' ? .05 : 0))]; P['lutut' + n][0] = 2.18; P['kaki' + n] = [.95, 0, q * .35]; } P.perut[0] = .06; P.dada[0] = .04 + nafas * .02; P.kepala[0] = -.03;
    if (g === 'tabuh') { const a = T * 5.6, h1 = max(0, sin(a)), h2 = max(0, -sin(a)); raih('L', .13, .73 + h1 * .24, .30, .9, -.4, -.4); raih('R', -.13, .73 + h2 * .24, .30, -.9, -.4, -.4); P.dada[1] = sin(a) * .08; P.dada[2] = sin(a) * .04; P.kepala[0] = .06 + abs(cos(a)) * .08; P.kepala[2] = sin(a * .5) * .08; girang = sin(T * .5) > .6 ? 1 : 0; rb = 38; }
    else if (g === 'rebana') { const a = T * 6.2 + t.id * .02, h = max(0, sin(a)) ** 2; raih('L', .150, .80, .225, .9, -.8, -.2); raih('R', -.085 - h * .16, .80 + h * .04, .245, -.9, -.6, -.3); P.dada[2] = sin(T * 3.1) * .07; P.kepala[2] = sin(T * 3.1) * .11; P.kepala[1] = sin(T * 1.55) * .15; mulut = jepit(sin(T * 3.1) * .5 + .3, 0, .6); rb = 38; }
    else { raih('L', .215, .640, .235, .9, -.5, -.6); raih('R', -.215 + (sin(s * .7) > .55 ? .09 : 0), sin(s * .7) > .55 ? .90 : .640, .245, -.9, -.5, -.6); P.kepala[1] = sin(s * .45) * .22; }
  } else if (g === 'syair') { santai(.6); raih('R', -.060, .865, .235, -.9, -.7, -.3); raih('L', .115 + sin(T * 1.3) * .08, .93 + sin(T * 1.7) * .08, .23, .9, -.8, -.2); P.tanganR[0] = .25; P.kepala[0] = .14 + sin(T * 1.6) * .07; P.kepala[2] = sin(T * 1.2) * .08; P.dada[2] = sin(T * 1.2) * .04; mulut = jepit(abs(sin(T * 3.7) * sin(T * 2.1)) * .9 + .12, 0, .8); alis = .5 + .5 * sin(T * 1.2);
  } else if (g === 'bedansai') { const f = T * 3.1 + t.id * .001; langkah(f, .15, 0, c.rok); y = .03 * abs(sin(f)); raih('L', .335, 1.04 + sin(f) * .10, .10 + cos(f) * .05, .3, -.9, -.4); raih('R', -.335, 1.04 - sin(f) * .10, .10 - cos(f) * .05, -.3, -.9, -.4); P.tanganL[2] = .5; P.tanganR[2] = -.5; P.tanganL[0] = P.tanganR[0] = -.5; P.dada[2] = sin(f) * .10; P.kepala[2] = -sin(f) * .10; P.pinggul[1] = sin(f * .5) * .14; mulut = .1; girang = sin(T * .8 + t.id) > .7 ? 1 : 0; rb = 24; rk = 30;
  } else if (g === 'sambut') { santai(.4); const e = max(0, sin(s * .9)) ** 6; raih('L', .020, .925 + e * .05, .175, .9, -.6, 0); raih('R', -.020, .925 + e * .05, .175, -.9, -.6, 0); P.tanganL[0] = P.tanganR[0] = -.55; P.pinggul[0] = e * .16; P.perut[0] = e * .16; P.dada[0] = e * .12; P.kepala[0] = e * .28; girang = e > .3 ? 1 : 0;
  } else if (g === 'jaga') { santai(.25); P.lenganR[0] = -.10; P.lenganR[2] = -.34; P.lenganR[1] = .25; P.sikuR[0] = -.95; jari(.3, 1.4); P.tanganR[0] = 1.05; P.tanganR[2] = .34; P.dada[0] = -.06; P.kepala[1] = sin(s * .4) * .35; gayaDiam(2); P.sikuR[0] = -.95;
  } else if (g === 'jual') { santai(.7); const m = sin(s * .7) > .35; if (m) { raih('R', -.285 + sin(T * 8.5) * .055, 1.275, .11, -1, -.5, -.3); P.tanganR[2] = sin(T * 8.5) * .4; mulut = jepit(abs(sin(T * 7) * sin(T * 4.1)) + .15, 0, .9); alis = .8; } else raih('R', -.17, .80, .245, -.8, -.6, -.4); raih('L', .17, .80, .245, .8, -.6, -.4); P.kepala[1] = sin(s * .5) * .25; P.perut[0] = .06;
  } else if (g === 'ngobrol') { santai(); const giliran = sin(T * .42 + (t.id % 2) * PI) > 0; if (giliran) { const e = sin(T * 2.5 + t.id); raih('R', -.215 + e * .05, .925 + sin(T * 1.7) * .07, .225, -.8, -.8, -.3); P.tanganR[0] = -.4; mulut = jepit(abs(sin(T * 9.7 + t.id) * sin(T * 6.1)) * 1.1 + .06, 0, .8); alis = max(0, sin(T * 1.7)); P.kepala[2] = sin(T * 1.9) * .08; } else { gayaDiam(t.id % 2 ? 3 : 2); P.kepala[0] = .03 + max(0, sin(T * 2.6)) ** 4 * .16; girang = sin(T * .9 + t.id) > .86 ? 1 : 0; } P.kepala[1] = sin(s * .8) * .10;
  } else if (g === 'peraga') { santai(.6); P.lenganL[2] = .28; P.lenganR[2] = -.28; P.sikuL[0] = P.sikuR[0] = -.42; P.tanganL[2] = .2; P.tanganR[2] = -.2; P.kepala[1] = sin(s * .35) * .18; }
  else { santai(); if (!t.o || g === 'diam') gayaDiam(t.o || t.zona ? 1 + t.id % 3 : 0); P.kepala[1] = sin(s * .5) * .26; }

  // warga menoleh ke pengunjung yang mendekat, lalu menyapa sekali
  if (!utama && fd < 7 && fd > .3 && abs(arah) < 2.0 && (t.o || t.zona) && g !== 'peraga') { const q = halus(7, 5, fd), a = jepit(arah, -1.1, 1.1) * q; P.kepala[1] = P.kepala[1] * (1 - q) + a * .68; P.dada[1] += a * .22; t.tatap = q; t.sapaLagi -= dt; if (fd < 5 && RAMAH[g] && t.sapaLagi <= 0 && abs(arah) < 1.3) { t.sapa = 1.9; t.sapaLagi = 26 + Math.random() * 14; } } else t.tatap *= .9;
  if (t.sapa > 0) { t.sapa -= dt; if (g !== 'jaga') { raih('R', -.290 + sin(T * 10) * .055, 1.265, .10, -1, -.5, -.3); P.tanganR[0] = -.1; P.tanganR[2] = sin(T * 10 - .6) * .45; } girang = t.sapa > .5 && t.sapa < 1.6 ? 1 : 0; mulut = max(mulut, .45); alis = 1; }
  P.kepala[0] += o.tatapX || 0; P.kepala[1] += o.tatapY || 0; if (c.keriput && c.rambut && DIAM.includes(g)) { P.perut[0] += .05; P.dada[0] += .05; P.kepala[0] -= .07; }

  // badan condong saat beranjak dan mengerem, lalu mengayun kembali
  if (utama) { const cd = pegas(t, 'cd', o.darat ? jepit(cepatan * .0085, -.26, .26) : 0, 95, 11.5, dt); P.perut[0] += cd * .45; P.dada[0] += cd * .75; P.kepala[0] -= cd * .55; }
  // pergantian gerak: saringan melunak sebentar, lalu kembali ke laju gerak itu
  if (t.kunci !== kunci) { t.kunci = kunci; t.alih = 0; } const cepat = kunci === 'langkah' || kunci === 'udara'; t.alih = min(1, (t.alih ?? 1) + dt / (cepat ? .20 : .32)); const al = halus(0, 1, t.alih); saring(t, dt, campur(min(rb, cepat ? 22 : 17), rb, al), campur(min(rk, cepat ? 30 : 18), rk, al));
  b.ruasL.rotation.z = b.jariL.rotation.z * 1.05; b.ruasR.rotation.z = b.jariR.rotation.z * 1.05;
  const pg = b.pinggul.rotation; let putar = 0; if (t.salto > 0) { t.salto = max(0, t.salto - dt / .46); const q = 1 - t.salto; putar = q * q * (3 - 2 * q) * TAU; }
  // tinggi pinggul dihitung dari kaki yang paling rendah supaya telapak selalu menyentuh tanah
  let rendah = 0; for (const [n, q] of [['L', 1], ['R', -1]]) { const h = b['paha' + n].rotation, a = pg.x + h.x, l = a + b['lutut' + n].rotation.x, e = l + b['kaki' + n].rotation.x, z = cos(h.z + pg.z), my = -.02 + q * .072 * sin(pg.z) - .27 * cos(a) * z - .28 * cos(l) * z - .07 * cos(e); const r = min(my - .132 * sin(e), my + .06 * sin(e)); rendah = q > 0 ? r : rendahH(rendah, r, .045 * halus(.3, 2, laju) * napak); }
  t.napak = kejar(t.napak ?? 1, napak, 1 - exp(-dt * 14)); t.dasar = kejar(t.dasar ?? .64, dasar, k); t.yB = kejar(t.yB || 0, y, 1 - exp(-dt * 42)); b.pinggul.position.y = campur(t.dasar, -rendah, t.napak) + t.yB; t.gsr = kejar(t.gsr || 0, t.geser, 1 - exp(-dt * 16)); b.pinggul.position.x = kejar(b.pinggul.position.x, t.gsr, 1 - exp(-dt * 16));
  // saat jongkok, pinggul mundur supaya telapak kaki tetap di tempatnya
  t.tanam = kejar(t.tanam || 0, g === 'sentuh' || g === 'nonton' ? 1 : 0, 1 - exp(-dt * 12)); let kz0 = 0; if (t.tanam > .002) for (const n of ['L', 'R']) { const a = pg.x + b['paha' + n].rotation.x, l = a + b['lutut' + n].rotation.x; kz0 += .5 * (.27 * sin(a) + .28 * sin(l)); } b.pinggul.position.z = kz0 * t.tanam;
  // gaya pegas saat lompat dan mendarat: lutut menekuk, badan sedikit memampat
  t.jongkok = kejar(t.jongkok, 0, 1 - exp(-dt * 7.5)); const j = 1.45 * (t.lentur = kejar(t.lentur || 0, t.jongkok, 1 - exp(-dt * 26))), sk = c.tinggi || 1, e = 1 - j * .42; t.tubuh.scale.set(sk * (1 + j * .24), sk * e, sk * (1 + j * .24)); if (j > .002 && napak) { b.pinggul.position.y -= j * .085; for (const n of ['L', 'R']) { b['paha' + n].rotation.x -= j * .9; b['lutut' + n].rotation.x += j * 1.7; b['kaki' + n].rotation.x -= j * .8; } }
  t.miringH = kejar(t.miringH || 0, o.miring || 0, k); t.tubuh.rotation.z = kejar(t.tubuh.rotation.z, t.miringH, k);

  if (utama || t.jarak < 26) teduhTokoh(t, o, pos, sr, cr); else if (t.teduh) t.teduh.visible = false;

  // rambut, bulu, dan kain memakai pegas
  const angin = sin(T * 1.7 + pos.x * .4) * .5 + sin(T * 3.9 + pos.z * .3) * .25, vm = jepit(t.maju, -12, 12), vs = jepit(t.samping, -8, 8), vv = jepit(t.vy, -14, 10), tegak = b.kepala.rotation.x + pg.x, loncat = laju > .5 && napak ? sin(t.fase * 2) * .10 * halus(1, 6, laju) : 0;
  const rx = pegas(t, 'rx', jepit(vm * .075 - vv * .045 - tegak * .55 + angin * .05 + loncat, -.5, 1.5), 85, 8.5, dt), rz = pegas(t, 'rz', jepit(vs * .05 - dy * .045 + angin * .05, -.7, .7), 85, 8, dt); b.rambut1.rotation.set(rx * .55, 0, rz * .6); b.rambut2.rotation.set(rx * .75, 0, rz * .8);
  const hxp = pegas(t, 'hx', jepit(-vm * .040 + vv * .025 + angin * .05 - loncat * .8, -.7, .5), 150, 8, dt), hzp = pegas(t, 'hz', jepit(-vs * .03 + dy * .035 + angin * .04, -.5, .5), 150, 8, dt); b.hias1.rotation.set(hxp * .5, 0, hzp * .5); b.hias2.rotation.set(hxp * .8, 0, hzp * .8);
  const pd = min(b.pahaL.rotation.x, b.pahaR.rotation.x), pb = max(b.pahaL.rotation.x, b.pahaR.rotation.x), kx = pegas(t, 'kx', jepit(vm * .05 - vv * .05 + angin * .04 + loncat, -.4, 1.2), 95, 8, dt), kz = pegas(t, 'kz', jepit(vs * .04 - dy * .03, -.4, .4), 95, 8, dt); b.kainD.rotation.set(min(kx * .3, pd * .80 + .10 * sin(min(1, -pd) * PI)), 0, kz * .5); b.kainB.rotation.set(max(kx, pb * .85), 0, kz);
  // payung mengembang dari genggaman saat mulai melayang
  if (o.melayang && !t.payung.children.length) buatPayung(t.payung); if (t.gantung && !o.melayang) { t.gantung = false; t.buka = 0; t.payung.visible = false; } if (o.melayang || t.payung.visible) { t.buka = kejar(t.buka || 0, o.melayang ? 1 : 0, 1 - exp(-dt * (o.melayang ? 13 : 20))); const u = t.buka; t.payung.visible = u > .04; const w = u * (1 + .22 * sin(u * PI) * (o.melayang ? 1 : 0)); t.payung.scale.set(max(.04, w), .55 + .45 * u, max(.04, w)); t.payung.rotation.set(-.10 - pg.x * .72 - b.dada.rotation.x + sin(T * 2.3) * .04, 0, -.20 - pg.z + rz * .15); }

  if (putar) pg.x += putar;

  // muka
  if (t.jarak < 34 || utama) {
    t.kedip -= dt; if (t.kedip < 0) t.kedip = Math.random() < .18 ? .26 : 1.8 + Math.random() * 3.6; const kd = t.kedip < .13 ? sin(PI * jepit(t.kedip / .13, 0, 1)) : 0; t.senyumM = kejar(t.senyumM || 0, girang, 1 - exp(-dt * 24)); const gr = t.senyumM > .5 ? 1 : 0, kp = !gr && kd > .25 ? kd : 0; kp ? b.kedip.scale.set(1, max(.3, kp), 1) : b.kedip.scale.setScalar(.01); gr ? b.girang.scale.set(1, jepit(t.senyumM * 1.1, .3, 1), 1) : b.girang.scale.setScalar(.01);
    t.mulut = kejar(t.mulut || 0, mulut, 1 - exp(-dt * 26)); const m = t.mulut; if (m > .10) { b.mulut.scale.set(.80 + .25 * m, .16 + .84 * m, 1); b.senyum.scale.setScalar(.01); } else { b.mulut.scale.setScalar(.01); b.senyum.scale.setScalar(1); }
    b.alis.position.y = b.alis.diam.y + (t.alis = kejar(t.alis || 0, alis, 1 - exp(-dt * 12))) * .013 - kd * .003; const lr = t.lirik; lr[2] -= dt; if (lr[2] < 0) { lr[0] = (Math.random() - .5) * 1.2; lr[1] = (Math.random() - .5) * .5; lr[2] = Math.random() < .5 ? .5 + Math.random() : 1.5 + Math.random() * 2.5; }
    const ix = t.tatap > .4 ? jepit(arah - P.kepala[1] - P.dada[1], -1, 1) * .8 : lr[0], ir = b.iris.rotation; ir.y = kejar(ir.y, jepit(ix, -1, 1) * .065, 1 - exp(-dt * 26)); ir.x = kejar(ir.x, -lr[1] * .05, 1 - exp(-dt * 26));
  }
}

/* ================= enggang (rangkong badak) ================= */
// Hitam mengilap, perut dan ekor putih, ekor berpita hitam lebar, paruh gading berpangkal jingga, cula merah-jingga melengkung ke atas.
const RB_E = [['badan', '', 0, 0, 0], ['leher1', 'badan', 0, .05, .15], ['leher2', 'leher1', 0, .13, .235], ['kepala', 'leher2', 0, .20, .31], ['rahang', 'kepala', 0, .205, .385], ['ekor', 'badan', 0, .03, -.26], ['ekor2', 'ekor', 0, .03, -.50], ['kedip', 'kepala', 0, .285, .355]];
for (const [n, s] of [['L', 1], ['R', -1]]) RB_E.push(['sayap1' + n, 'badan', s * .085, .075, .05], ['sayap2' + n, 'sayap1' + n, s * .30, .085, .075], ['sayap3' + n, 'sayap2' + n, s * .52, .085, .040], ['lipat' + n, 'badan', s * .10, .07, .08], ['paha' + n, 'badan', s * .060, -.075, -.03], ['cakar' + n, 'paha' + n, s * .060, -.165, -.015]);
const E = {}; RB_E.forEach((r, i) => { E[r[0]] = i; });
const geoEnggang = {};
function buatGeoEnggang(teliti) {
  const r = new Raga(teliti), R = r.rinci, HT = '#232b39', PT = [.78, .75, .68], HTB = [.036, .043, .060], TB = { j: 'rambut', l: 1 };
  // badan sampai leher dalam satu tabung, perut belakang putih
  r.tabung([[0, .025, -.33, .040, .034], [0, .015, -.24, .100, .084], [0, -.005, -.10, .142, .128], [0, .005, .04, .130, .124], [0, .040, .140, .086, .090], [0, .108, .212, .052, .056], [0, .172, .272, .045, .049], [0, .222, .330, .053, .056]], { ...TB, depan: [0, 1, 0], nu: 20, nv: 30, uv: [7, 2.2], w: (u, v, p) => aduk(hx(HT), PT, halus(-.015, -.055, p[1] + max(0, p[2] + .03) * .9) * halus(.03, -.05, p[2])), b: (p, u, v) => { const a = halus(.52, .68, v), c = halus(.70, .84, v), d = halus(.86, .96, v), e = halus(.16, .04, v) * .6; return [E.badan, (1 - a) * (1 - e), E.ekor, e, E.leher1, a * (1 - c), E.leher2, a * c * (1 - d), E.kepala, a * c * d]; } });
  r.bola(0, .238, .345, .064, .066, .082, { ...TB, w: HT, b: E.kepala, nu: 18, nv: 12, uv: [4, .6] });
  if (R) for (const [x, y, z, L, rx, rz] of [[0, .295, .285, .085, -1.0, 0], [.022, .288, .275, .075, -1.15, -.3], [-.022, .288, .275, .075, -1.15, .3], [0, .262, .255, .080, -1.5, 0]]) r.di(x, y, z, rx, 0, rz, q => q.bulu(L, .016, { w: HTB, b: E.kepala, nv: 5 })); // jambul tengkuk
  // paruh atas, paruh bawah, dan cula
  const api = [hx('#c4260f'), hx('#ea6a12'), hx('#f6b32c'), hx('#f6e3b4')], tangga = v => { const q = jepit(v, 0, .999) * 3, i = q | 0; return aduk(api[i], api[i + 1], q - i); };
  r.tabung([[0, .232, .395, .042, .046], [0, .238, .470, .036, .041], [0, .222, .560, .026, .031], [0, .180, .640, .014, .018], [0, .128, .688, .003, .004]], { j: 'licin', depan: [0, 1, 0], nu: 14, nv: 16, w: (u, v) => tangga(.18 + v * 1.0), b: E.kepala });
  r.tabung([[0, .190, .390, .033, .022], [0, .190, .470, .029, .021], [0, .172, .560, .021, .016], [0, .132, .640, .011, .009], [0, .104, .672, .003, .003]], { j: 'licin', depan: [0, 1, 0], nu: 12, nv: 12, w: (u, v) => tangga(.42 + v * .7), b: E.rahang });
  if (R) r.tabung([[0, .207, .400, .038, .006], [0, .208, .500, .029, .005], [0, .178, .600, .015, .003]], { j: 'licin', depan: [0, 1, 0], nu: 8, nv: 8, w: '#2a0d08', b: E.kepala });
  r.tabung([[0, .292, .335, .026, .016], [0, .304, .400, .038, .031], [0, .314, .470, .038, .035], [0, .334, .535, .034, .033], [0, .366, .585, .029, .029], [0, .404, .612, .023, .023], [0, .440, .616, .015, .015], [0, .464, .606, .006, .006], [0, .468, .602, .002, .002]], { j: 'licin', depan: [0, 1, 0], nu: 14, nv: 22, w: (u, v, p) => { const h = halus(.285, .33, p[1] - (p[2] - .4) * .25); return aduk(gelap('#c4260f', .8), tangga(campur(.04, .60, halus(.02, .98, v))), h); }, b: E.kepala });
  if (R) r.tabung([[0, .276, .390, .040, .006], [0, .284, .470, .036, .006], [0, .290, .530, .028, .005]], { j: 'licin', depan: [0, 1, 0], nu: 8, nv: 8, w: '#1a0a08', b: E.kepala });
  // mata merah berkulit pucat dengan bulu mata, ciri rangkong
  for (const s of [-1, 1]) r.di(s * .0555, .248, .372, 0, s * 1.22, 0, q => { q.bola(0, 0, 0, .026, .024, .010, { j: 'kulit', w: '#e8c9a8', b: E.kepala, nu: 14, nv: 6 }); q.bola(0, 0, .0045, .0195, .0195, .011, { j: 'mata', w: '#c9331f', b: E.kepala, nu: 14, nv: 7 }); q.bola(0, 0, .0095, .0125, .0125, .0095, { j: 'mata', w: '#0d0605', b: E.kepala, nu: 12, nv: 6 }); q.bola(.006, .007, .0185, .0045, .0045, .003, { j: 'mata', w: [1.3, 1.3, 1.25], b: E.kepala, nu: 7, nv: 5 }); q.bola(0, 0, .0065, .0265, .0245, .0165, { j: 'kulit', w: '#d9b08a', b: E.kedip, nu: 12, nv: 7 }); if (R) for (let i = -2; i <= 2; i++) q.tabung([[i * .0085, .019, .008, .0022, .0022], [i * .0115, .030, .015, .0018, .0018], [i * .015, .035, .024, .0006, .0006]], { j: 'licin', w: '#120807', b: E.kepala, nu: 4, nv: 4 }); });
  // ekor putih berpita hitam
  const n = R ? 7 : 5; for (let i = 0; i < n; i++) { const e = (i / (n - 1) - .5) * 2; r.di(e * .040, .030 - abs(e) * .008, -.265, -PI / 2, e * -.30, 0, q => q.bulu(.54 - abs(e) * .06, .046, { w: (u, v) => v > .60 && v < .83 ? HTB : v < .06 ? HTB : gelap(PT, .90 + .10 * v), b: (p) => { const k = halus(-.38, -.58, p[2]); return [E.ekor, 1 - k, E.ekor2, k]; }, nv: 16, tumpul: .36, lengkung: .05, cekung: .18 })); }
  for (const e of [-1, 0, 1]) r.di(e * .035, .052, -.215, -PI / 2, e * -.22, 0, q => q.bulu(.19, .050, { w: HTB, b: E.ekor, nv: 6, lengkung: .1 }));
  for (const [N, s] of [['L', 1], ['R', -1]]) {
    // sayap terbuka: lengan berbulu, bulu sekunder, dan bulu primer yang ujungnya merenggang
    const s1 = E['sayap1' + N], s2 = E['sayap2' + N], s3 = E['sayap3' + N], bs = p => { const x = abs(p[0]), a = halus(.24, .36, x), c = halus(.46, .56, x); return [s1, 1 - a, s2, a * (1 - c), s3, a * c]; }, warnaS = q => (u, v) => gelap(HTB, q * (.85 + .5 * v));
    r.kisi(12, 14, (u, v, p) => { const x = campur(.045, .60, v), a = u * TAU, ch = campur(.120, .062, v ** 1.4), dep = campur(.055, .070, sin(v * PI)) - .055 * halus(.7, 1, v); p[0] = s * x; p[2] = dep + .025 - ch + cos(a) * ch; p[1] = .080 + .008 * sin(v * PI) + sin(a) * campur(.034, .010, v) * (.6 + .4 * cos(a)) + .010; }, { ...TB, w: HT, b: bs, uv: [3, 2.5] });
    const ns = R ? 8 : 5; for (let i = 0; i < ns; i++) { const q = i / (ns - 1), x = campur(.105, .50, q); r.di(s * x, .076 - .003 * (i % 2), -.010 + .02 * sin(q * PI), -PI / 2, -s * campur(-.05, .30, q), 0, z => z.bulu(campur(.30, .37, q), .080, { w: warnaS(1.1 + .25 * (i % 2)), b: x < .30 ? s1 : s2, nv: 10, tumpul: 1.55, lengkung: .10 })); }
    const np = R ? 8 : 5; for (let i = 0; i < np; i++) { const q = i / (np - 1), x = campur(.50, .585, q); r.di(s * x, .080 + .003 * i, campur(.005, .050, q), -PI / 2, -s * campur(.30, 1.36, q), 0, z => z.bulu(campur(.36, .43, sin(q * 2.2)), campur(.076, .056, q), { w: warnaS(1.2 + .3 * (i % 2)), b: s3, nv: 11, tumpul: 1.30, lengkung: .16 })); }
    if (R) for (const [n, L, w, z0, y0, c] of [[10, .205, .050, .020, .090, [.040, .049, .068]], [11, .120, .040, .055, .102, [.058, .072, .100]]]) for (let i = 0; i < n; i++) { const q = i / (n - 1), x = campur(.08, .575, q); r.di(s * x, y0 - q * .012, z0 + .012 * sin(q * PI), -PI / 2 + .05, -s * campur(-.04, .62, q), 0, z => z.bulu(L, w, { w: (u, v) => gelap(c, .8 + .5 * v), b: x < .30 ? s1 : x < .50 ? s2 : s3, nv: 7, tumpul: 1.4, lengkung: .16 })); }
    // sayap terlipat untuk bertengger
    const lp = E['lipat' + N]; r.tabung([[s * .105, .070, .085, .022, .040], [s * .142, .035, -.02, .030, .088], [s * .128, .015, -.16, .026, .082], [s * .085, .012, -.30, .014, .044], [s * .055, .015, -.40, .003, .008]], { ...TB, w: HT, depan: [0, 1, 0], b: lp, nu: 12, nv: 14, uv: [3, 2.5] }); if (R) for (let i = 0; i < 7; i++) { const q = i / 6; r.di(s * campur(.165, .105, q), campur(.060, .010, q), campur(.03, -.20, q), -PI / 2 - .10, -s * campur(-.10, -.16, q), s * -1.15, z => z.bulu(campur(.17, .26, q), .036, { w: warnaS(1.3 + .4 * (i % 2)), b: lp, nv: 6, lengkung: .08 })); }
    // paha putih berbulu dan cakar
    const pb = E['paha' + N], cb = E['cakar' + N]; r.bola(s * .060, -.095, -.030, .044, .066, .054, { j: 'rambut', w: PT, b: pb, nu: 12, nv: 9, uv: [3, .8] }); r.tabung([[s * .060, -.140, -.020, .015, .016], [s * .060, -.185, -.010, .011, .012]], { j: 'licin', w: '#6f7358', b: cb, nu: 7, nv: 4 }); for (const [a, L] of [[-.5, .060], [0, .070], [.5, .060], [PI, .050]]) r.tabung([[s * .060, -.186, -.010, .011, .010], [s * .060 + sin(a) * L * .6, -.186, -.010 + cos(a) * L * .6, .010, .009], [s * .060 + sin(a) * L, -.200, -.010 + cos(a) * L, .003, .004]], { j: 'licin', w: '#7d8062', b: cb, nu: 6, nv: 5, depan: [0, 1, 0] });
  }
  return r.jadi();
}
export function buatEnggang(s = 1) {
  const akar = new THREE.Group(), tubuh = new THREE.Group(), R = rangka(RB_E), b = R.B; akar.add(tubuh); tubuh.scale.setScalar(1.14); for (const n of ['sayap1L', 'sayap1R', 'sayap2L', 'sayap2R', 'sayap3L', 'sayap3R']) b[n].rotation.order = 'ZYX';
  const jala = pasangJala(geoEnggang[1] ||= buatGeoEnggang(1), R, tubuh, .05, 1.15); akar.scale.setScalar(s); const e = { akar, tubuh, b, jala, kep: b.kepala, sL: b.sayap1L, sR: b.sayap1R, f: Math.random() * 6, T: Math.random() * 9, buka: 1, kuat: 1, lalu: new THREE.Vector3(), v: 0, siklus: 0, yaw: 0, belok: 0, kedip: 2, jarak: 9 };
  b.lipatL.scale.setScalar(.01); b.lipatR.scale.setScalar(.01); jala.onBeforeRender = (r, sc, cam) => { e.jarak = cam.position.distanceTo(akar.position); }; return e;
}
/** kepak: true saat terbang, false saat bertengger. */
export function animasiEnggang(e, dt, kepak) {
  const b = e.b, k = 1 - exp(-dt * 9), T = e.T += dt, p = e.akar.position; dt = max(dt, .0001); _t.subVectors(p, e.lalu).divideScalar(dt); e.lalu.copy(p); const lj = _t.length() > 40 ? 0 : hypot(_t.x, _t.z); e.v = kejar(e.v, lj, k * .6); const naik = jepit(_t.y, -4, 4), yw = e.akar.rotation.y; e.belok = kejar(e.belok, jepit(putarD(yw - e.yaw) / dt, -3, 3), k * .5); e.yaw = yw; const maju = halus(.8, 4.5, e.v);
  // kepak beberapa kali, lalu meluncur sebentar seperti rangkong sungguhan
  e.siklus += dt; const melayang = kepak && maju > .6 && naik < 1.2 && e.siklus % 4.2 > 2.7; e.kuat = kejar(e.kuat, melayang ? .10 : 1, k * .8); e.buka = kejar(e.buka, kepak ? 1 : 0, 1 - exp(-dt * 10)); const buka = e.buka; e.f += dt * campur(12.5, 10, maju) * (melayang ? .35 : 1);
  const f = e.f, a = e.kuat, turun = cos(f), naikS = max(0, turun) * a; // turun > 0 berarti sayap sedang naik
  for (const [N, s] of [['L', 1], ['R', -1]]) { const s1 = b['sayap1' + N], s2 = b['sayap2' + N], s3 = b['sayap3' + N], t = campur(0, 1.5, 1 - buka); s1.rotation.set(-.10 * turun * a, s * (.16 * naikS + t), s * (.10 + (sin(f) * .60 + .17) * a) * buka); s2.rotation.set(0, s * -.34 * naikS, s * (-.05 + sin(f - .85) * .30 * a + .05)); s3.rotation.set(0, s * (.52 * naikS), s * (.04 + sin(f - 1.55) * .34 * a + .07 * (1 - a))); const q = max(.01, buka); s1.scale.setScalar(q > .15 ? q : .01); b['lipat' + N].scale.setScalar(max(.01, buka < .6 ? 1 - buka * 1.6 : .01)); b['paha' + N].rotation.x = kejar(b['paha' + N].rotation.x, kepak ? campur(1.05, 1.30, maju) : .92, k); b['cakar' + N].rotation.x = kejar(b['cakar' + N].rotation.x, kepak ? .9 : 0, k); }
  const tegak = kepak ? campur(-.40, -.06, maju) - naik * .05 : -.92; b.badan.rotation.x = kejar(b.badan.rotation.x, tegak, k * .7); b.badan.position.y = kepak ? -sin(f - .4) * .045 * a : .02; const bd = b.badan.rotation.x, tol = sin(T * .9) * .5 + sin(T * 2.3) * .2;
  b.leher1.rotation.x = kejar(b.leher1.rotation.x, kepak ? campur(-.05, .22, maju) - bd * .25 : .30, k); b.leher2.rotation.x = kejar(b.leher2.rotation.x, kepak ? campur(.10, .12, maju) - bd * .30 : .30, k); b.kepala.rotation.x = kejar(b.kepala.rotation.x, (kepak ? campur(.18, .02, maju) - bd * .42 : .32) + sin(f - .9) * .05 * a * buka, k * 1.4); b.kepala.rotation.y = kejar(b.kepala.rotation.y, kepak ? tol * .25 * (1 - maju) + e.belok * .12 : tol * .8, k); b.kepala.rotation.z = kejar(b.kepala.rotation.z, sin(T * .6) > .55 ? .30 : 0, k * .7);
  b.rahang.rotation.x = kejar(b.rahang.rotation.x, max(0, sin(T * 11) * sin(T * 1.7)) * (maju > .5 ? .03 : .15) + .01, .5); b.ekor.rotation.x = kejar(b.ekor.rotation.x, (kepak ? campur(.10, .02, maju) + naik * .04 : -.10) - sin(f - 1.2) * .10 * a * buka, k); b.ekor2.rotation.x = kejar(b.ekor2.rotation.x, -sin(f - 1.9) * .14 * a * buka - .03, k); b.ekor.rotation.y = kejar(b.ekor.rotation.y, -e.belok * .10, k); b.ekor.scale.x = kejar(b.ekor.scale.x, melayang || maju < .3 && kepak ? 1.45 : 1, k);
  e.kedip -= dt; if (e.kedip < 0) e.kedip = 1.5 + Math.random() * 3; b.kedip.scale.setScalar(e.kedip < .12 ? 1 : .01);
}

/* ================= orangutan ================= */
const RB_O = [['badan', '', 0, .55, 0], ['kepala', 'badan', 0, 1.12, .06], ['lenganL', 'badan', .33, .98, .03], ['sikuL', 'lenganL', .60, .60, .16], ['lenganR', 'badan', -.33, .98, .03], ['sikuR', 'lenganR', -.60, .60, .16], ['kedip', 'kepala', 0, 1.42, .20]];
const O = {}; RB_O.forEach((r, i) => { O[r[0]] = i; });
const geoOrang = {};
function buatGeoOrangutan(duduk) {
  const r = new Raga(1), M1 = hx('#7d3d1d'), M2 = hx('#a0592c'), G = hx('#5a2a13'), H = '#4d3529', bl = (w, b, o) => ({ j: 'rambut', w, b, ...o });
  const helai = (x, y, z, dx, dy, dz, L, w, wr, b) => r.tabung([[x, y, z, w, w * .5], [x + dx * L * .5, y + dy * L * .5, z + dz * L * .5, w * .9, w * .45], [x + dx * L, y + dy * L, z + dz * L, .004, .004]], bl(wr, b, { nu: 6, nv: 5, uv: [.6, 1, x * 7 + y] }));
  // badan buncit dengan rambut panjang yang menjuntai di punggung dan pinggang
  r.bubut([[1.14, .10, .10, .03], [1.06, .27, .21, .02], [.90, .36, .30, .01], [.62, .42, .37, .03], [.36, .41, .37, .05], [.18, .30, .28, .06], [.14, .02, .02, .06]], bl((u, v, p) => aduk(M1, M2, halus(.05, .32, p[2]) * .7 + .2 * halus(.3, .9, p[1])), O.badan, { nu: 28, nv: 18, uv: [9, 2], lipat: .006, n: 11 }));
  // dada dan perut: helai bertumpuk seperti genting, makin panjang ke bawah
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const a = (i - 4 + (j % 2) * .5) * .34, y = 1.10 - j * .145, [qx, qz, z0] = [[.24, .20, .02], [.33, .275, .01], [.375, .315, .012], [.40, .345, .022], [.415, .365, .033], [.41, .370, .044]][j]; helai(sin(a) * qx, y, cos(a) * qz + z0, sin(a) * .30, -1, cos(a) * (.42 - j * .07), .20 + (i * 5 + j * 3) % 4 * .016, .056, aduk(M1, (i + j) % 3 ? M2 : G, .30 + (i % 3) * .14), O.badan); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) { const a = PI + (i - 6 + (j % 2) * .5) * .36, y = 1.02 - j * .20, q = [.26, .36, .40, .41][j]; helai(sin(a) * q, y, cos(a) * q * .85 + .02, sin(a) * .35, -1, cos(a) * .35, .22 + (i * 7 + j) % 5 * .018, .052, aduk(M1, j % 2 ? M2 : G, .22 + (i % 3) * .1), O.badan); }
  // kepala, moncong pucat, dan mata teduh
  r.bola(0, 1.36, .06, .265, .27, .245, bl((u, v, p) => aduk(M1, M2, halus(1.3, 1.6, p[1]) * .6), O.kepala, { nu: 24, nv: 16, uv: [7, 1.4] }));
  r.bola(0, 1.36, .175, .235, .225, .155, { j: 'kulit', w: H, b: O.kepala, nu: 24, nv: 14 }); r.bola(0, 1.265, .275, .138, .108, .098, { j: 'kulit', w: (u, v) => aduk(hx('#b98a6c'), hx(H), halus(.45, .1, v)), b: O.kepala, nu: 20, nv: 12 });
  r.tabung([[-.085, 1.232, .345, .005, .005], [-.03, 1.222, .372, .007, .006], [.03, 1.222, .372, .007, .006], [.085, 1.232, .345, .005, .005]], { j: 'mata', w: '#2c130c', b: O.kepala, nu: 6, nv: 8 });
  for (const s of [-1, 1]) {
    r.bola(s * .022, 1.318, .366, .010, .007, .007, { j: 'mata', w: '#24110b', b: O.kepala, nu: 7, nv: 5 }); r.bola(s * .092, 1.418, .295, .044, .047, .030, { j: 'mata', w: '#e9ddcb', b: O.kepala, nu: 14, nv: 9 }); r.bola(s * .088, 1.415, .309, .034, .037, .025, { j: 'mata', w: '#4a2412', b: O.kepala, nu: 14, nv: 8 }); r.bola(s * .088, 1.415, .318, .019, .021, .020, { j: 'mata', w: '#0d0605', b: O.kepala, nu: 10, nv: 7 }); r.bola(s * .088 + .011, 1.428, .334, .007, .007, .005, { j: 'mata', w: [1.3, 1.3, 1.2], b: O.kepala, nu: 7, nv: 5 });
    r.bola(s * .092, 1.418, .298, .050, .052, .038, { j: 'kulit', w: gelap(H, 1.25), b: O.kedip, nu: 12, nv: 8 }); r.tabung([[s * .030, 1.468, .312, .012, .014], [s * .092, 1.486, .300, .016, .016], [s * .155, 1.462, .255, .010, .012]], { j: 'kulit', w: gelap(H, .9), b: O.kepala, nu: 7, nv: 7 }); r.bola(s * .262, 1.375, .04, .020, .048, .038, { j: 'kulit', w: H, b: O.kepala, nu: 10, nv: 8 });
  }
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .26; helai(sin(a) * .15, 1.60, .10 - abs(a) * .07, sin(a) * .8, .75 - abs(a) * .4, .15, .12 + (i % 3) * .02, .036, aduk(M1, M2, .5 + (i % 2) * .3), O.kepala); }
  for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * .36; helai(sin(a) * .235, 1.32, cos(a) * .20 + .06, sin(a) * .5, -1, cos(a) * .5, .19, .05, aduk(M1, G, .3), O.kepala); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) helai(s * (.215 - i * .012), 1.50 - i * .065, .16 + i * .012, s * .55, -1, .25, .17, .040, aduk(M1, M2, .35 + (i % 2) * .3), O.kepala);
  for (let i = -3; i <= 3; i++) helai(i * .045, 1.175, .285 - abs(i) * .02, i * .06, -1, .15, .13 - abs(i) * .015, .028, aduk(M1, M2, .7), O.kepala);
  const lengan = (N, s, L, [x, y, z]) => { const b1 = O['lengan' + N], b2 = O['siku' + N]; r.tabung(L, bl((u, v) => aduk(M1, G, .15 + v * .5), (p, u, v) => { const k = halus(.36, .54, v); return [b1, 1 - k, b2, k]; }, { nu: 14, nv: 18, uv: [4, 3] })); for (let i = 0; i < 11; i++) { const c = lerpK(L, .06 + i / 12), k = i < 5 ? b1 : b2; for (let q = 0; q < 5; q++) { const t = q / 5 * TAU + i * .6, cx = cos(t) * c[3] * .80, cz = sin(t) * c[4] * .80; helai(c[0] + cx, c[1] + .02 - c[3] * .15, c[2] + cz, s * .10 + cx * 3.2, -1, cz * 3.2, .185 - i * .007, .040, aduk(M1, (i + q) % 3 ? M2 : G, .22 + (q % 3) * .12), k); } } r.bola(x, y, z, .062, .072, .050, { j: 'kulit', w: H, b: b2, nu: 12, nv: 8 }); return b2; };
  if (duduk) {
    for (const [N, s] of [['L', 1], ['R', -1]]) { const b2 = lengan(N, s, [[s * .27, 1.0, .02, .125, .125], [s * .47, .82, .06, .112, .112], [s * .61, .60, .16, .098, .098], [s * .56, .38, .38, .086, .086], [s * .46, .27, .52, .060, .060]], [s * .44, .245, .555]); for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .030; r.tabung([[s * .43 + o, .245, .590, .016, .016], [s * .43 + o, .240, .660, .015, .015], [s * .42 + o * .8, .205, .700, .010, .010]], { j: 'kulit', w: H, b: b2, nu: 7, nv: 5 }); } }
    for (const s of [-1, 1]) { r.tabung([[s * .24, .26, .12, .165, .150], [s * .50, .30, .34, .140, .135], [s * .52, .16, .56, .110, .105], [s * .38, .09, .72, .070, .065]], bl((u, v) => aduk(M1, G, .3 + v * .3), O.badan, { nu: 14, nv: 14, uv: [4, 2] })); r.bola(s * .33, .075, .78, .062, .062, .110, { j: 'kulit', w: H, b: O.badan, nu: 12, nv: 8 }); for (let i = 0; i < 6; i++) helai(s * (.34 + i * .04), .28 - i * .012, .20 + i * .07, s * .5, -.9, .1, .15, .040, aduk(M1, M2, (i % 3) * .3), O.badan); }
    r.bola(.40, .335, .640, .082, .078, .082, { j: 'licin', w: (u, v) => aduk(hx('#e07a1c'), hx('#f6b23a'), 1 - v), b: O.sikuL, nu: 16, nv: 11 }); r.bola(.40, .410, .640, .014, .010, .014, { j: 'licin', w: '#4f7a2c', b: O.sikuL, nu: 7, nv: 5 });
  } else {
    lengan('L', 1, [[.27, .98, .02, .125, .125], [.50, 1.22, .03, .105, .105], [.60, 1.52, .04, .092, .092], [.50, 1.88, .02, .078, .078], [.45, 2.14, 0, .056, .056]], [.45, 2.20, 0]); lengan('R', -1, [[-.27, .98, .02, .125, .125], [-.52, 1.16, .03, .105, .105], [-.68, 1.45, .04, .092, .092], [-.73, 1.80, .02, .078, .078], [-.75, 2.12, 0, .056, .056]], [-.75, 2.19, 0]);
    for (const [x, b] of [[.45, O.sikuL], [-.75, O.sikuR]]) for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .030; r.tabung([[x + o, 2.22, .045, .016, .016], [x + o, 2.285, .030, .015, .015], [x + o, 2.290, -.035, .013, .013], [x + o, 2.235, -.060, .010, .010]], { j: 'kulit', w: H, b, nu: 7, nv: 7 }); }
    for (const s of [-1, 1]) { r.tabung([[s * .20, .28, .04, .155, .145], [s * .36, .02, .20, .125, .120], [s * .34, -.20, .16, .095, .092], [s * .26, -.40, .08, .064, .062]], bl((u, v) => aduk(M1, G, .3 + v * .3), O.badan, { nu: 14, nv: 14, uv: [4, 2] })); r.bola(s * .26, -.46, .13, .056, .052, .105, { j: 'kulit', w: H, b: O.badan, nu: 12, nv: 8 }); for (let i = 0; i < 6; i++) helai(s * (.24 + i * .02), .16 - i * .09, .06 + (i % 3) * .05, s * .35, -1, -.2, .16, .042, aduk(M1, M2, (i % 3) * .3), O.badan); }
  }
  return r.jadi();
}
export function buatOrangutan(duduk) {
  const akar = new THREE.Group(), ayun = new THREE.Group(), R = rangka(RB_O); akar.add(ayun); pasangJala(geoOrang[duduk ? 1 : 0] ||= buatGeoOrangutan(duduk), R, ayun, .9, 1.9); if (!duduk) ayun.position.y = -2.25; R.B.kedip.scale.setScalar(.01); return { akar, ayun, b: R.B, duduk, f: Math.random() * 6 };
}
export const animasiOrangutan = (o, T) => {
  const b = o.b, t = T + o.f, n = sin(t * 1.5); b.kedip.scale.setScalar(t % 3.7 < .13 ? 1 : .01); b.badan.scale.set(1 + n * .006, 1, 1 + n * .012); b.kepala.rotation.set(sin(t * .7) * .06, sin(t * .43) * .38 + sin(t * .19) * .2, sin(t * .37) * .12);
  if (o.duduk) { const m = halus(.35, .75, sin(t * .5)); b.lenganL.rotation.x = -m * .42; b.sikuL.rotation.x = -m * .95; b.sikuL.rotation.y = -m * .30; b.kepala.rotation.x += m * (.10 + sin(t * 9) * .03); b.lenganR.rotation.z = n * .02; b.badan.rotation.z = sin(t * .6) * .025; }
  else { o.ayun.rotation.z = 0; o.akar.children[0].rotation.x = sin(t * .8) * .06; o.akar.rotation.z = sin(t * 1.1) * .10; b.badan.rotation.y = sin(t * .5) * .16; b.kepala.rotation.y -= b.badan.rotation.y; }
};

/* ---------- kawanan burung dan kupu-kupu ---------- */
export function buatKawanan(scene, n, o = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, 0, 0, -.25, 1, 0, -.05, 0, 0, .3, -1, 0, -.05, 0, 0, -.25], 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 0], 1));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: { value: 0 } }, vertexShader: `attribute float aW; varying vec3 vC; uniform float uT; void main(){ vec3 p=position; float ph=instanceMatrix[3].x+instanceMatrix[3].z; p.y += aW*sin(uT*${(o.kepak || 7).toFixed(1)}+ph)*.7; vC = instanceColor; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.); }`, fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const me = new THREE.InstancedMesh(g, m, n), r = acak(o.seed || 9), D = []; me.frustumCulled = false; const c = new THREE.Color(), W = o.warna || ['#3a4a58']; for (let i = 0; i < n; i++) { D.push({ a: r() * TAU, R: (o.R || 60) * (.4 + r() * .8), y: (o.y || 40) + r() * (o.dy || 12), v: (o.v || .12) * (.7 + r() * .6), s: (o.s || .8) * (.7 + r() * .6), x: (o.x || 0) + (r() - .5) * (o.sebar || 40), z: (o.z || 0) + (r() - .5) * (o.sebar || 40) }); me.setColorAt(i, c.set(W[i % W.length])); } scene.add(me); const q = new THREE.Object3D();
  return { me, maju(T, tinggiFn) { m.uniforms.uT.value = T; D.forEach((d, i) => { const a = d.a + T * d.v; let y = d.y + Math.sin(T * .9 + d.a * 5) * (o.goyang || 1.5); const x = d.x + Math.cos(a) * d.R + (o.kecil ? Math.sin(T * 1.7 + i) * 1.2 : 0), z = d.z + Math.sin(a) * d.R; if (tinggiFn) y += Math.max(tinggiFn(x, z), 0); q.position.set(x, y, z); q.rotation.set(0, -a, 0); q.scale.setScalar(d.s); q.updateMatrix(); me.setMatrixAt(i, q.matrix); }); me.instanceMatrix.needsUpdate = true; } };
}
export { campur, Raga, rangka, pasangJala, lerpK, hx, aduk, gelap };
