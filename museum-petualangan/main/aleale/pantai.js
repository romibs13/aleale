// Pantai Surut Pantai: pasir yang bisa digali, laut dengan ombak yang naik ke darat, langit, dan hiasan pantai.
// Laut ada di arah -z, daratan di arah +z. Satuan meter.
import * as THREE from 'three';
import { jepit, halus, campur, acak, U, SUASANA, bahan, kanvas, tekstur } from '../terbang/alam.js';
import { Rakit, VS_K, FS_K } from '../terbang/uci.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2;
Object.assign(SUASANA, {
  pantaiPagi: { arah: [-.62, .62, -.30], surya: '#ffe9c0', kuat: 2.75, atas: '#a9cdea', bawah: '#a88e66', amb: .80, dingin: '#b9d6e4', hangat: '#fff0d2', zenit: '#3f8fd0', ufuk: '#cfe9ee', rapat: .22 },
  pantaiSiang: { arah: [.50, .78, -.22], surya: '#fff6e2', kuat: 2.95, atas: '#a6d0f2', bawah: '#b39a70', amb: .84, dingin: '#c6e2ee', hangat: '#fff6e0', zenit: '#2d84cf', ufuk: '#c3e8f2', rapat: .18 },
  pantaiSenja: { arah: [.34, .27, -.90], surya: '#ffb272', kuat: 3.3, atas: '#a99fc8', bawah: '#8c6650', amb: 1.0, dingin: '#c79f9e', hangat: '#ffb36c', zenit: '#5a63a6', ufuk: '#ffbe8c', rapat: .30 },
});

/* ---------- bentuk pantai dan garis air: rumus yang sama di JS dan GLSL ---------- */
export const LERENG = .055, TEPI = 9, LAUT = -15.5, LANJUNG = new V3(-3.1, 0, 4.0);
export const tinggi = (x, z) => z * LERENG + Math.max(0, z - 5.5) ** 2 * .012 + .045 * Math.sin(x * .31 + 1.2) * Math.sin(z * .23 + .6) + .018 * Math.sin(x * .9 + z * .5);
export const O = { uZt: { value: -3 }, uRun: { value: 0 }, uSv: { value: 0 }, uFs: { value: 0 }, uGl: { value: new THREE.Vector4(0, -60, 0, 0) } }; // garis pasang, naiknya lidah ombak, arah geraknya, benih, gulungan: (.,z,tinggi,buih)
const lekuk = x => Math.sin(x * .53 + O.uFs.value) * .6 + Math.sin(x * 1.27 + O.uFs.value * 1.7) * .4;
/** Letak z tepi air di x. Semua yang lebih kecil dari ini terendam. */
export const muka = x => O.uZt.value + .22 * lekuk(x * .7 + 2) + O.uRun.value * (.90 + .13 * lekuk(x));
export const GP = /* glsl */`uniform float uZt, uRun, uSv, uFs; uniform vec4 uGl;
float tinggiP(vec2 p){ float d = max(0.,p.y-5.5); return p.y*${LERENG}+d*d*.012+.045*sin(p.x*.31+1.2)*sin(p.y*.23+.6)+.018*sin(p.x*.9+p.y*.5); }
float lekuk(float x){ return sin(x*.53+uFs)*.6+sin(x*1.27+uFs*1.7)*.4; }
float mukaP(float x){ return uZt+.22*lekuk(x*.7+2.)+uRun*(.90+.13*lekuk(x)); }
`;

/* ---------- pasir yang bisa digali ---------- */
const SEL = .05, X0 = -9.6, Z0 = -17, NX = 384, NZ = 456; export const G = new Float32Array(NX * NZ); const H = new Uint16Array(NX * NZ), kh = THREE.DataUtils.toHalfFloat;
const texG = new THREE.DataTexture(H, NX, NZ, THREE.RedFormat, THREE.HalfFloatType); texG.magFilter = texG.minFilter = THREE.LinearFilter; texG.needsUpdate = true;
const NB = 256, BZ0 = -24, BZ1 = 9, bas = new Float32Array(NB), basB = new Uint8Array(NB), texBas = new THREE.DataTexture(basB, NB, 1, THREE.RedFormat); texBas.magFilter = texBas.minFilter = THREE.LinearFilter; texBas.needsUpdate = true;
const K8 = new Uint8Array(NX * NZ), texK = new THREE.DataTexture(K8, NX, NZ, THREE.RedFormat); texK.magFilter = texK.minFilter = THREE.LinearFilter; texK.needsUpdate = true; // jalur pasir yang terkupas pengeruk
let kotor = false; const tulis = i => { H[i] = kh(G[i]); kotor = true; };
export const galian = (x, z) => { const a = jepit((x - X0) / SEL - .5, 0, NX - 1.01), b = jepit((z - Z0) / SEL - .5, 0, NZ - 1.01), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * NX + i; return campur(campur(G[q], G[q + 1], u), campur(G[q + NX], G[q + NX + 1], u), v); };
const petak = (x, z, r, fn) => { const i0 = Math.max(1, (x - r - X0) / SEL | 0), i1 = Math.min(NX - 2, (x + r - X0) / SEL | 0), j0 = Math.max(1, (z - r - Z0) / SEL | 0), j1 = Math.min(NZ - 2, (z + r - Z0) / SEL | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * NX + i, Math.hypot(X0 + (i + .5) * SEL - x, Z0 + (j + .5) * SEL - z)); };
/** Keruk pasir selebar r sedalam d di pusatnya. Pasirnya menumpuk di sekeliling. */
export function keruk(x, z, r, d, dasar = -.62) { petak(x, z, r * 2.3, (q, l) => { const a = l / r; if (a < 1) { const k = 1 - a * a; G[q] = Math.max(dasar, G[q] - d * k * k); } else { const b = (a - 1.55) / .5; G[q] = Math.min(.12, G[q] + d * .12 * Math.exp(-b * b)); } tulis(q); }); }
const retak = (x, z) => -.012 + .030 * Math.sin(z * 10 + Math.sin(x * 3.1 + z * 1.7) * 2.2) + .016 * Math.sin(x * 11 + z * 6 + Math.sin(z * 4) * 2);
/** Kupas pasir setipis mata pengeruk dari (x0,z0) mundur ke (x1,z1), selebar 2h. Pasirnya melewati mata pengeruk lalu rebah lagi sambil retak. */
export function kupas(x0, z0, x1, z1, h) {
  const baris = (a, b, fn) => { for (let j = Math.max(1, (a - Z0) / SEL | 0), n = Math.min(NZ - 2, (b - Z0) / SEL | 0); j <= n; j++) fn(j, Z0 + (j + .5) * SEL); }, kolom = (j, c, l, fn) => { for (let i = Math.max(1, (c - l - X0) / SEL | 0), n = Math.min(NX - 2, (c + l - X0) / SEL | 0); i <= n; i++) { const x = X0 + (i + .5) * SEL; fn(j * NX + i, x, Math.abs(x - c)); } };
  baris(z0, z1, (j, z) => kolom(j, campur(x0, x1, jepit((z - z0) / (z1 - z0 + 1e-6))), h + .10, (q, x, a) => { if (a < h) { K8[q] = 255; G[q] = retak(x, z); } else if (!K8[q]) G[q] = Math.max(G[q], .020); tulis(q); }));
  baris(z1 - .50, z1, (j, z) => kolom(j, x1, h + .06, (q, x) => { if (K8[q] < 200) return; const u = jepit((z1 - z) / .42); G[q] = retak(x, z) + .11 * Math.sin(Math.PI * Math.sqrt(u)); tulis(q); }));
}
export function jejak(x, z, yaw, kiri) { const s = Math.sin(yaw), c = Math.cos(yaw); petak(x, z, .16, (q) => { const i = q % NX, j = q / NX | 0, dx = X0 + (i + .5) * SEL - x, dz = Z0 + (j + .5) * SEL - z, a = (dx * c - dz * s) / .065, b = (dx * s + dz * c) / .11, l = a * a + b * b; if (l < 1.9) { G[q] = campur(G[q], G[q] > -.05 ? -.020 * (1 - l) + (l > 1 ? .005 : 0) : G[q], .8); tulis(q); } }); }
/** Longsorkan dinding lubang yang terlalu curam. */
export function longsor(x, z, r) { petak(x, z, r, q => { const m = (G[q - 1] + G[q + 1] + G[q - NX] + G[q + NX]) / 4, d = m - G[q]; if (Math.abs(d) > .016) { G[q] += d * .30; tulis(q); } }); }
let rataT = 0;
/** Air meratakan bekas galian dan membasahi pasir. */
export function majuPasir(dt) {
  const f = muka(0); for (let i = 0; i < NB; i++) { const z = BZ0 + (i + .5) / NB * (BZ1 - BZ0); if (z < f) bas[i] = 1; else bas[i] = Math.max(z < 1.2 ? .60 : z < 2.9 ? .60 * halus(2.9, 1.2, z) : 0, bas[i] - dt * (bas[i] > .8 ? .11 : .035)); basB[i] = bas[i] * 255; } texBas.needsUpdate = true;
  if ((rataT -= dt) < 0) { rataT = .11; const k = Math.exp(-.11 * 2.1); for (let i = 0; i < NX; i++) { const j1 = Math.min(NZ, (muka(X0 + (i + .5) * SEL) - Z0) / SEL | 0); for (let j = 0; j < j1; j++) { const q = j * NX + i; if (G[q] !== 0) { G[q] = Math.abs(G[q]) < .0015 ? 0 : G[q] * k; tulis(q); } if (K8[q]) { K8[q] = K8[q] * k | 0; kotor = true; } } } }
  if (kotor) { texG.needsUpdate = texK.needsUpdate = true; kotor = false; }
}
export const basah = z => bas[jepit((z - BZ0) / (BZ1 - BZ0) * NB | 0, 0, NB - 1)];
export function ratakan() { G.fill(0); H.fill(0); K8.fill(0); bas.fill(0); texG.needsUpdate = texK.needsUpdate = true; for (let i = 0; i < NB; i++) { const z = BZ0 + (i + .5) / NB * (BZ1 - BZ0); bas[i] = z < 1.2 ? .8 : halus(2.9, 1.2, z) * .6; } }

export const bola = Array.from({ length: 9 }, () => new THREE.Vector4(0, -50, 0, .1)); // penghalang surya yang bergerak: pusat dan jari-jari
export const P = { uGa: { value: texG }, uKu: { value: texK }, uBa: { value: texBas }, uBola: { value: bola }, uPt: { value: new THREE.Vector4(0, 0, 0, 0) }, uJr: { value: new THREE.Vector4(0, 0, 0, 0) }, uTd: { value: null }, uTdR: { value: new THREE.Vector4(-20, -12, 40, 28) } };
export const FG = /* glsl */`uniform sampler2D uGa, uBa, uKu; float gali(vec2 p){ vec2 u = (p-vec2(${X0.toFixed(2)},${Z0.toFixed(2)}))/vec2(${(NX * SEL).toFixed(2)},${(NZ * SEL).toFixed(2)}); vec2 m = step(vec2(.004),u)*step(u,vec2(.996)); return texture2D(uGa,u).r*m.x*m.y; } float basahP(vec2 p){ return texture2D(uBa, vec2((p.y-(${BZ0.toFixed(1)}))/${(BZ1 - BZ0).toFixed(1)}, .5)).r; }\n`;
const sumbu = (...b) => { const a = [b[0][0]]; for (const [ke, d, akhir = d] of b.slice(1)) { let x = a[a.length - 1], n = Math.max(1, Math.round((ke - x) / ((d + akhir) / 2))), s = 0; const w = Array.from({ length: n }, (_, i) => { const q = campur(d, akhir, (i + .5) / n); s += q; return q; }), k = (ke - x) / s; for (const q of w) a.push(x += q * k); } return a; };
const kisi = (X, Z) => { const g = new THREE.BufferGeometry(), A = new Float32Array(X.length * Z.length * 3), I = new Uint32Array((X.length - 1) * (Z.length - 1) * 6); let k = 0; for (const z of Z) for (const x of X) { A[k++] = x; A[k++] = 0; A[k++] = z; } k = 0; for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const a = j * X.length + i, b = a + X.length; I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; I[k++] = a + 1; } g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; };
export function buatPasir(scene) {
  const vs = GP + FG + 'uniform vec4 uPt; uniform float uKecil; varying vec3 vW; void main(){ vec3 p = position; if(uKecil > .5) p.xz += uPt.xy; float g = gali(p.xz); p.y = tinggiP(p.xz)+g; vW = p; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }';
  const fs = GP + FG + /* glsl */`uniform vec4 uPt, uJr, uBola[9], uTdR; uniform sampler2D uTd; uniform float uKecil; varying vec3 vW;
    float naung(vec3 w){ float s = 1.; for(int i=0;i<9;i++){ vec3 o = uBola[i].xyz-w; float t = dot(o,uS); if(t < 0.) continue; float d = length(o-uS*t), r = uBola[i].w; s *= 1.-smoothstep(r*1.05+t*.07, r*.62-t*.02, d)*.86; } return s; }
    void main(){ vec2 p = vW.xz; if(uKecil < .5 && uPt.z > 0. && abs(p.x-uPt.x) < uPt.z && abs(p.y-uPt.y) < uPt.z) discard;
      float L = length(cameraPosition-vW), g = gali(p), e = .05, dekat = 1.-smoothstep(4.,16.,L); vec3 V = normalize(cameraPosition-vW); vec2 gd = vec2(gali(p+vec2(e,0.))-gali(p-vec2(e,0.)), gali(p+vec2(0.,e))-gali(p-vec2(0.,e)))/(2.*e);
      vec4 a = texture2D(uTex,p*.11), b = texture2D(uTex,p*.63), c = texture2D(uTex,p*2.7), d = texture2D(uTex,p*8.3); float w0 = basahP(p+vec2(0.,(a.r-.5)*1.7+.25*lekuk(p.x))), w = clamp(w0-max(g,0.)*3.+smoothstep(-.03,-.16,g)*.55,0.,1.);
      // riak pasir yang ditinggalkan air surut, sejajar garis pantai
      float rk = p.y*13.+(a.g-.5)*9.+sin(p.x*.8+a.r*6.)*1.6, ra = smoothstep(.36,.66,a.r)*smoothstep(3.6,.5,p.y)*(1.-smoothstep(.02,.07,abs(g)))*(1.-smoothstep(7.,24.,L)); vec2 rn = vec2(.12,1.)*cos(rk)*.20*ra;
      float ks = mix(.55,.14,smoothstep(.5,1.,w)); vec3 n = normalize(vec3(-gd.x-rn.x+(b.g-.5)*.16*ks+(c.g-.5)*.42*ks*dekat+(d.r-.5)*.30*ks*dekat, 1., -gd.y-${LERENG}-rn.y+(b.r-.5)*.16*ks+(c.r-.5)*.42*ks*dekat+(d.g-.5)*.30*ks*dekat)); float NV = max(dot(n,V),0.);
      vec3 kering = mix(vec3(.60,.41,.22), vec3(.74,.54,.32), a.g*.6+b.r*.4), lembap = mix(vec3(.190,.125,.070), vec3(.290,.195,.115), a.g*.5+b.r*.5); vec3 al = mix(kering, lembap, smoothstep(.05,.62,w)); al *= .86+.24*c.a+.10*(d.a-.5); al *= 1.-.10*ra*sin(rk+.6);
      float bk = step(.86,d.a)*step(.52,c.r)*dekat; al = mix(al, vec3(.86,.78,.68), bk*.55); al = mix(al, al*vec3(.60,.56,.54), smoothstep(-.02,-.22,g)*.7); // butir cangkang pecah, pasir dalam lebih gelap
      // jalur terkupas: retakan melintang dan garis potong di kedua sisinya. r1 dan r2 dihitung dari jarak ke garis retak supaya lebarnya rata
      vec2 ug = (p-vec2(${X0.toFixed(2)},${Z0.toFixed(2)}))/vec2(${(NX * SEL).toFixed(2)},${(NZ * SEL).toFixed(2)}); float ku = abs(ug.x-.5) < .49 && abs(ug.y-.5) < .49 ? texture2D(uKu,ug).r : 0., rt = 0.;
      if(ku > .02){ vec2 qk = p*vec2(.17,.42)+vec2(b.g*.05,b.r*.13+c.g*.022); float k1 = texture2D(uTex,qk).r, k2 = texture2D(uTex,qk+vec2(0.,.014)).r, k3 = texture2D(uTex,p*vec2(.40,.95)+vec2(.37,b.a*.10+c.r*.04)).g, k4 = texture2D(uTex,p*vec2(.40,.95)+vec2(.37,b.a*.10+c.r*.04+.02)).g; float r1 = 1.-smoothstep(.25,1.15,abs(k1-.5)/max(abs(k2-k1),.010)), r2 = (1.-smoothstep(.15,.80,abs(k3-.5)/max(abs(k4-k3),.010)))*.6; rt = max(r1,r2)*smoothstep(.45,.95,ku); float sisi = smoothstep(.12,.42,ku)*smoothstep(.86,.56,ku); n = normalize(n+vec3((c.r-.5)*.5,0.,(k2-k1)*5.)*ku); al = mix(al, mix(kering,lembap,.86)*(.62+.36*c.a+.24*(d.r-.5)), ku*.85); al *= 1.-.70*max(rt,sisi*.8); w *= 1.-.55*ku; }
      vec2 tu = (p+uS.xz/max(uS.y,.2)*0.-uTdR.xy)/uTdR.zw; float ts = texture2D(uTd, tu+vec2(sin(uT*.9+p.x*.4),cos(uT*.7))*.0016).r*step(0.,tu.x)*step(tu.x,1.)*step(0.,tu.y)*step(tu.y,1.); float sh = naung(vW)*(1.-ts*.80), ao = clamp(1.+g*2.3,.34,1.08)*(1.-.35*rt);
      vec3 col = cahaya(al, n, sh, ao, V, 0.);
      // kilap pasir basah memantulkan langit; genangan di dasar lubang
      float gn = smoothstep(-.17,-.25,g+(c.g-.5)*.02)*smoothstep(.4,.7,w0), kl = max(smoothstep(.55,1.,w)*(1.-smoothstep(.0,.05,abs(g))*.6), gn); vec3 nk = normalize(mix(n, vec3((b.g-.5)*.05,1.,(b.r-.5)*.05-${LERENG}*(1.-gn)), max(smoothstep(.72,1.,w)*.85,gn))); vec3 R = reflect(-V,nk); R.y = abs(R.y); float su = max(dot(R,uS),0.), fr = .03+.16*smoothstep(.62,1.,w)+.81*pow(1.-max(dot(nk,V),0.),4.2); vec3 lg = mix(uHz,uZ,smoothstep(.02,.65,R.y))+uSW*pow(su,9.)*.10;
      col = mix(col, vec3(.15,.115,.075)*(uLA+uSW*.2*sh), gn*.75); col = mix(col, mix(lg,lg*vec3(1.,.86,.66),gn)*mix(.78,1.,sh), fr*kl*mix(.92,.55,gn)); col += uSW*sh*kl*(pow(su,420.)*1.3+pow(su,40.)*.05);
      col += uSW*sh*step(.975,d.a*c.a*1.35+.12)*dekat*pow(max(dot(n,normalize(V+uS)),0.),14.)*.35;
      if(uJr.w > 0.){ float q = length(p-uJr.xy), rr = uJr.z; float cc = smoothstep(.018,.0,abs(q-rr))+smoothstep(rr,rr*.2,q)*.16; col = mix(col, vec3(1.5,1.15,.55), cc*uJr.w*.75); }
      gl_FragColor = vec4(kabut(col,vW),1.); }`;
  const buat = (g, kecil) => { const m = new THREE.Mesh(g, bahan(vs, fs, { ...O, ...P, uKecil: { value: kecil } })); m.frustumCulled = false; scene.add(m); return m; };
  buat(kisi(sumbu([-70], [-10, 6, .3], [10, .16], [70, .3, 6]), sumbu([-30], [-17, 1.6, .2], [6, .16], [34, .3, 3])), 0); const pt = buat(kisi(sumbu([-1], [1, .026]), sumbu([-1], [1, .026])), 1); pt.visible = false;
  return { petak: (x, z, on) => { pt.visible = on; P.uPt.value.set(x, z, on ? 1 : 0, 0); } };
}

/* ---------- laut ---------- */
export function buatLaut(scene) {
  const g = kisi(sumbu([-420], [-24, 50, 1.2], [24, .55], [420, 1.2, 50]), sumbu([-700], [-60, 60, 1.4], [-20, 1.2, .30], [8.5, .20]));
  const m = new THREE.Mesh(g, bahan(GP + /* glsl */`varying vec3 vW; varying vec3 vD; void main(){ vec3 p = position; float f = mukaP(p.x), h = tinggiP(p.xz), lv = uZt*${LERENG}, d = f-p.z, t = uT, dl = smoothstep(0.,9.,uZt-p.z);
      float y = sin(p.x*.34+p.z*.55+t*1.1)*.045+sin(p.x*-.21+p.z*.83+t*1.45)*.035+sin(p.x*.9+p.z*1.4+t*2.1)*.014; y *= dl;
      float zc = uGl.y+1.1*lekuk(p.x*.35+uFs), q = p.z-zc, gl = uGl.z*exp(-q*q/(q > 0. ? .55 : 3.2)); // gulungan curam di sisi darat
      float film = .016+.085*smoothstep(0.,2.6,d)*(.6+.4*max(uSv,0.)); float Y = max(lv+y+gl, h+film*smoothstep(-.02,.25,d)); p.y = Y; vW = p; vD = vec3(d, Y-h, gl); gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
    GP + /* glsl */`varying vec3 vW, vD; uniform sampler2D uGa; void main(){ vec2 p = vW.xz; vec4 a = texture2D(uTex,p*.13+vec2(uT*.012,uT*.02)), b = texture2D(uTex,p*.41-vec2(uT*.02,uT*-.035)), c = texture2D(uTex,p*1.3+vec2(-uT*.03,uT*.06)); float f = mukaP(p.x), d = f-p.y+(b.r-.5)*.30+(c.g-.5)*.14; if(d < 0.) discard;
      vec3 V = normalize(cameraPosition-vW); float L = length(cameraPosition-vW), dal = max(vD.y,0.), jauh = 1.-smoothstep(20.,160.,L)*.72;
      vec3 dx = dFdx(vW), dy = dFdy(vW), ng = normalize(cross(dx,dy)); if(ng.y < 0.) ng = -ng; vec2 r = ((a.rg-.5)*.34+(b.gr-.5)*.26+(c.rg-.5)*.16)*jauh*smoothstep(0.,.25,dal+.06); vec3 n = normalize(mix(vec3(0.,1.,0.),ng,smoothstep(120.,20.,L))+vec3(r.x,0.,r.y)); float NV = max(dot(n,V),0.02);
      vec3 R = reflect(-V,n); R.y = abs(R.y)+.01; float su = max(dot(normalize(R),uS),0.); vec3 lg = mix(uHz,uZ,smoothstep(0.,.55,R.y))+uSW*pow(su,9.)*.12; float fr = .025+.975*pow(1.-NV,4.4);
      float pj = dal*(1.+.6/max(V.y,.25)); vec3 T = exp(-pj*vec3(3.4,1.25,1.05)); vec3 ds = mix(vec3(.030,.265,.255), vec3(.012,.110,.165), smoothstep(.3,2.4,dal))*(uLA*.8+uSW*.34); float al = 1.-dot(T,vec3(.34)); vec3 w = ds*(1.-T);
      // cahaya menembus gulungan ombak
      float ck = smoothstep(.05,.34,vD.z); w += vec3(.05,.42,.34)*ck*(uSW*.22+uLA*.25); al = max(al,ck*.92); w = w*(1.-fr)+lg*fr; al = 1.-(1.-al)*(1.-fr);
      // buih: tepi lidah ombak, renda yang tertinggal, puncak gulungan, dan garis pecah jauh
      float rn = 1.-abs(texture2D(uTex,p*mat2(.23,.09,-.09,.23)+a.rg*.12+vec2(0.,uT*.02*uSv)).r*2.-1.), rh = 1.-abs(texture2D(uTex,p*mat2(.71,-.4,.4,.71)+b.rg*.2).g*2.-1.), rd = smoothstep(.66,.95,rn*.62+rh*.42);
      float tp = smoothstep(.42,.0,d)*(.62+.5*c.g), sw = smoothstep(uZt-2.2,uZt+.5,p.y), rb = rd*sw*mix(.42,.95,max(uSv,0.))*smoothstep(7.,.6,d); float zc = uGl.y+1.1*lekuk(p.x*.35+uFs), q = p.y-zc; float pk = uGl.w*(smoothstep(-.9,.1,q)*smoothstep(.95,.35,q)*(.55+.6*c.r)+smoothstep(-7.,-.6,q)*step(q,0.)*rd*.95);
      float gj = smoothstep(.72,.98,sin(p.y*.42+uT*.62+a.r*5.+p.x*.03)*.5+.5)*smoothstep(-17.,-26.,p.y)*smoothstep(-95.,-50.,p.y)*smoothstep(.5,.72,b.r+a.g*.25)*.55;
      float bh = clamp(tp+rb+pk+gj,0.,.96); vec3 bw = uLA*.92+uSW*.30; w = mix(w,bw,bh); al = mix(al,1.,bh);
      vec3 H = normalize(V+uS); w += uSW*pow(max(dot(H,normalize(n+vec3((c.r-.5)*.24,0.,(b.b-.3)*.18)*jauh)),0.),340.)*.85*(1.-bh);
      float uj = smoothstep(0.,.05,d); al *= uj; w *= uj; gl_FragColor = vec4(kabut(w/max(al,.02),vW)*al, al); }`, O, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m;
}

/* ---------- langit dengan pulau di cakrawala ---------- */
export function buatLangit(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), bahan('varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position = p.xyww; }', /* glsl */`varying vec3 d; float gn(float a, float f, float k){ return texture2D(uTex, vec2(a*f+k, k*.37)).r; }
    void main(){ vec3 v = normalize(d); float y = v.y, su = max(dot(v,uS),0.), az = atan(v.x,-v.z); vec3 c = mix(uHz, uZ, smoothstep(-.01,.55,y)); c += uSW*(pow(su,7.)*.09+pow(su,60.)*.28+smoothstep(.9988,.9996,su)*9.);
      vec2 q = v.xz/(max(y,0.)+.16); float a = texture2D(uTex,q*.060+uT*.0012).r*.60+texture2D(uTex,q*.17-uT*.0014).r*.28+texture2D(uTex,q*.47+uT*.002).g*.12, a2 = texture2D(uTex,(q+normalize(uS.xz)*.4)*.060+uT*.0012).r; float aw = smoothstep(.50,.70,a)*smoothstep(.01,.13,y); vec3 wA = mix(uKD*.84, uHz*.75+uSW*(.17+.30*pow(su,4.)), clamp(.62+(a-a2)*3.2,0.,1.)); c = mix(c,wA,aw*.92);
      for(int i=0;i<3;i++){ float k = float(i), sisi = smoothstep(.30-.05*k,.85,abs(az-.12)), t = -.012+sisi*(.030+.050*k)*(.35+gn(az,.9+k*.7,.13+k*.21))+sisi*(gn(az,5.+k*3.,.4+k*.17)-.5)*.020; float e = smoothstep(t+.0025,t-.0025,y); vec3 g = mix(kabutWarna(v), uZ*vec3(.20,.42,.36), .22+k*.17); c = mix(c,g,e); }
      gl_FragColor = vec4(c,1.); }`, {}, { side: THREE.BackSide, depthWrite: false })); m.renderOrder = -5; m.frustumCulled = false; scene.add(m); return m;
}

/* ---------- hiasan pantai ---------- */
const KELAPA = [[-12.6, 6.4, 7.6, .9, 11], [-15.2, 9.6, 9.0, 1.3, 23], [12.9, 6.9, 8.2, -1.0, 37], [16.8, 4.6, 6.8, -1.5, 41], [-19.5, 5.0, 7.4, 1.7, 57], [10.6, 12.0, 8.6, -.4, 63], [-7.8, 13.2, 8.0, .5, 71]];
export function buatHiasan(scene) {
  const matK = bahan(VS_K, FS_K, { uBy: { value: 1 } }, { side: THREE.DoubleSide }), R = new Rakit(), rd = acak(77);
  // batu granit membingkai pantai
  const batu = (x, z, r, n) => { for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position, k = rd() * 90, s = r * (i ? .35 + rd() * .5 : 1); for (let j = 0; j < p.count; j++) { const a = p.getX(j), b = p.getY(j), c = p.getZ(j), w = 1 + .13 * Math.sin(a * 2.3 + k) * Math.sin(b * 2.9 + k) + .10 * Math.sin(c * 3.7 + k * 2) + .04 * Math.sin(a * 9 + b * 7 + k); p.setXYZ(j, a * w * 1.25, b * w * .82, c * w); } g.computeVertexNormals(); const px = x + (i ? (rd() - .5) * r * 3.2 : 0), pz = z + (i ? (rd() - .5) * r * 2.6 : 0); R.tambah(g, ['#8f8a80', '#a39a8b', '#7d7a74', '#b0a38f'][rd() * 4 | 0], .04, new THREE.Matrix4().compose(new V3(px, tinggi(px, pz) + s * .22, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rd() * .5, rd() * 6, rd() * .5)), new V3(s, s, s))); } };
  batu(-12.4, -7.5, 1.5, 6); batu(-14.6, -12.5, 2.2, 6); batu(12.6, -10.5, 1.8, 6); batu(15.6, -5, 1.3, 5); batu(-11.9, 1.8, .8, 4); batu(17.5, -16, 2.4, 5);
  // kayu hanyut
  R.pipa([[7.2, tinggi(7.2, 4.6) + .13, 4.6], [8.7, tinggi(8.7, 4.2) + .22, 4.1], [10.3, tinggi(10.3, 4.4) + .16, 4.5]], .15, '#a48d70', .02, 14, 9); R.pipa([[8.7, tinggi(8.7, 4.2) + .25, 4.1], [9.0, tinggi(9, 3.7) + .75, 3.6]], .07, '#a48d70', .02, 6, 7);
  // bagan ikan di laut dan dermaga kecil di kiri
  const tg = (x, z, y0, y1, r, w = '#7a5a3c') => R.pipa([[x, y0, z], [x, y1, z]], r, w, 0, 1, 6), papan = (x, y, z, a, b, c, w) => R.tambah(new THREE.BoxGeometry(a, b, c), w, 0, new THREE.Matrix4().makeTranslation(x, y, z));
  { const x = 17, z = -58; for (const a of [-3.4, 0, 3.4]) for (const b of [-3.4, 0, 3.4]) tg(x + a, z + b, -4, 3.4 + (a || b ? 0 : 0), .13); papan(x, 3.3, z, 8.4, .18, 8.4, '#8d6a45'); papan(x - .6, 4.5, z, 3.6, 2.3, 3.2, '#a8794a'); R.tambah(new THREE.ConeGeometry(3.4, 1.7, 4), '#6b4a33', 0, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(x - .6, 6.5, z)); for (const [a, b] of [[-4.2, 3], [4.2, 2.4], [4.2, -3], [-4.2, -2.6]]) R.pipa([[x + a * .9, 3.4, z + b], [x + a * 1.9, 5.2, z + b * 1.5]], .07, '#8d6a45', 0, 2, 5); }
  { for (let i = 0; i < 12; i++) { const z = 3 - i * 2.4, x = -23.5; for (const s of [-.9, .9]) tg(x + s, z, -4, 1.35, .10); papan(x, 1.36, z - 1.2, 2.2, .1, 2.3, i % 2 ? '#9a7650' : '#8c6a47'); } papan(-23.5, 1.3, -27.5, 6, .14, 5.6, '#8d6a45'); papan(-23.5, 2.7, -28.2, 3.8, 2.6, 3, '#b98a55'); R.tambah(new THREE.ConeGeometry(3.6, 1.9, 4), '#7a4a34', 0, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(-23.5, 4.9, -28.2)); }
  const diam = R.jadi(matK); diam.frustumCulled = false; scene.add(diam);
  // sampan nelayan yang terapung
  const sampan = (x, z, w, ry) => { const q = new Rakit(), g = new THREE.SphereGeometry(1, 22, 12, 0, TAU, Math.PI / 2, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const c = p.getZ(i); p.setXYZ(i, p.getX(i) * .62 * (1 - c * c * .25), p.getY(i) * .46 + c * c * .42, c * 2.5); } g.computeVertexNormals(); q.tambah(g, w); q.pipa([[-.60, .0, 0], [-.50, .09, 1.4], [0, .43, 2.52], [.50, .09, 1.4], [.60, 0, 0], [.50, .09, -1.4], [0, .43, -2.52], [-.50, .09, -1.4], [-.60, 0, 0]], .045, '#f2e3bf', .1, 40, 6); for (const c of [-1, .7]) q.tambah(new THREE.BoxGeometry(1.1, .05, .28), '#c89a5c', 0, new THREE.Matrix4().makeTranslation(0, -.03, c)); const m = q.jadi(matK); m.position.set(x, 0, z); m.rotation.order = 'YXZ'; m.rotation.y = ry; m.frustumCulled = false; scene.add(m); return m; };
  const apung = [sampan(-9, -33, '#b23a26', 1.9), sampan(7.5, -40, '#1f6f78', -1.2), sampan(-28, -20, '#d2872c', .5)];
  // kelapa: batang dan pelepah yang bergoyang
  const Q = new Rakit(), PL = [], N = [], C = [], I = [], bat = []; for (const [x, z, t, cd, bn] of KELAPA) {
    const r = acak(bn), y0 = tinggi(x, z), pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [x + cd * u * u * 2.0, y0 - .2 + t * u, z - u * u * 1.5]; }); const kv = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), tb = new THREE.TubeGeometry(kv, 22, .17, 8, false), tp = tb.attributes.position; for (let i = 0; i <= 22; i++) { const c = kv.getPointAt(i / 22), k = campur(1.5, .72, Math.pow(i / 22, .5)) * (1 + (i % 2) * .09); for (let j = 0; j < 9; j++) { const n = i * 9 + j; tp.setXYZ(n, c.x + (tp.getX(n) - c.x) * k, c.y + (tp.getY(n) - c.y) * k, c.z + (tp.getZ(n) - c.z) * k); } } Q.tambah(tb, '#9b8264'); const A = new V3(...pts[8]); for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(); Q.bola(A.x + Math.cos(a) * .27, A.y - .20 - r() * .12, A.z + Math.sin(a) * .27, .17, i % 3 ? '#7d9a3a' : '#c98f3a', [1, 1.15, 1], .1); } bat.push(A);
    const np = 15; for (let f = 0; f < np; f++) { const a = f * 2.4 + r() * .3, naik = campur(1.05, -.25, f / np) + (r() - .5) * .15, pj = 2.9 + r() * .7, dx = Math.cos(a), dz = Math.sin(a), ti = u => new V3(A.x + dx * pj * Math.sin(u * 1.45) * .92, A.y + Math.sin(naik) * pj * u - u * u * pj * (.62 + (1 - naik) * .22), A.z + dz * pj * Math.sin(u * 1.45) * .92), hij = .8 + r() * .35;
      for (let q = 0; q < 19; q++) { const u = .10 + q / 19 * .90, o = ti(u), o2 = ti(Math.min(1.02, u + .055)), lb = Math.sin(Math.min(1, (1 - u) * 1.4 + .12) * 1.57) * (.30 + u * .62) + .12; for (const s of [-1, 1]) { const w = new V3(-dz * s, -.55 - .25 * r(), dx * s).normalize(), e = o.clone().addScaledVector(w, lb).add(new V3(dx * .26, 0, dz * .26)), i0 = PL.length / 3; PL.push(o.x, o.y, o.z, o2.x, o2.y, o2.z, e.x, e.y, e.z); const nn = new V3().subVectors(o2, o).cross(new V3().subVectors(e, o)).normalize(); if (nn.y < 0) nn.negate(); for (let k = 0; k < 3; k++) { N.push(nn.x, nn.y, nn.z); const h = hij * (k === 2 ? 1.15 : .8); C.push(.115 * h, .285 * h, .045 * h, u + k * .1); } I.push(i0, i0 + 1, i0 + 2); } } }
  }
  const batang = Q.jadi(matK); batang.frustumCulled = false; scene.add(batang); const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(PL, 3)); gl.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); gl.setAttribute('aW', new THREE.Float32BufferAttribute(C, 4)); gl.setIndex(I);
  const daun = new THREE.Mesh(gl, bahan('attribute vec4 aW; varying vec3 vN, vW, vC; void main(){ vec3 p = position; float k = aW.w*aW.w; p.x += sin(uT*1.1+p.z*.7)*.16*k; p.y += sin(uT*2.3+p.x*1.3+p.z)*.07*k; p.z += cos(uT*1.4+p.x*.6)*.12*k; vW = p; vN = normal; vC = aW.rgb; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }', 'varying vec3 vN, vW, vC; void main(){ vec3 V = normalize(cameraPosition-vW), n = normalize(vN); vec3 c = cahaya(vC,n,1.,.9,V,.75); c += uSW*pow(max(dot(n,normalize(V+uS)),0.),24.)*.05; gl_FragColor = vec4(kabut(c,vW),1.); }', {}, { side: THREE.DoubleSide })); daun.frustumCulled = false; scene.add(daun);
  // semak pandan di belakang garis pasir kering
  const sp = [], sn = [], sc = [], si = []; const rs = acak(9); for (let k = 0; k < 90; k++) { const sisi = k % 3 ? (k % 2 ? 1 : -1) : 0, x = sisi ? sisi * (9.5 + rs() * 18) : (rs() - .5) * 60, z = sisi ? 7 + rs() * 9 : 15 + rs() * 12, y = tinggi(x, z) - .05, b = .7 + rs() * .9; for (let i = 0; i < 16; i++) { const a = rs() * TAU, l = b * (.7 + rs() * .6), dx = Math.cos(a), dz = Math.sin(a), w = .07 * b, tt = u => [x + dx * l * u, y + Math.sin(u * 2.2) * l * .78, z + dz * l * u], h = .75 + rs() * .5; for (let j = 0; j < 3; j++) { const p = tt(j / 3), q = tt((j + 1) / 3), w0 = w * (1 - j / 3 * .8), w1 = w * (1 - (j + 1) / 3 * .95), i0 = sp.length / 3; sp.push(p[0] - dz * w0, p[1], p[2] + dx * w0, p[0] + dz * w0, p[1], p[2] - dx * w0, q[0] - dz * w1, q[1], q[2] + dx * w1, q[0] + dz * w1, q[1], q[2] - dx * w1); for (let m = 0; m < 4; m++) { sn.push(-dx * .3, .9, -dz * .3); sc.push(.10 * h, .235 * h, .07 * h, .05); } si.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2); } } } const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); gs.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3)); gs.setAttribute('aW', new THREE.Float32BufferAttribute(sc, 4)); gs.setIndex(si); const semak = new THREE.Mesh(gs, daun.material); semak.frustumCulled = false; scene.add(semak);
  return { diam, batang, daun, semak, apung, maju(t) { for (const [i, m] of apung.entries()) { m.position.y = O.uZt.value * LERENG + .10 + Math.sin(t * 1.1 + i * 2) * .07 + (Math.abs(m.position.z - O.uGl.value.y) < 4 ? O.uGl.value.z * .4 : 0); m.rotation.x = Math.sin(t * .9 + i) * .05; m.rotation.z = Math.sin(t * 1.3 + i * 3) * .07; } } };
}
/** Bayangan benda diam diproyeksikan sekali ke tekstur setiap suasana berganti. */
export function panggangBayang(r, benda) {
  const rt = P.uTd.value ? P._rt : (P._rt = new THREE.WebGLRenderTarget(1024, 720)), s = new THREE.Scene(), [x, z, w, h] = P.uTdR.value.toArray(), k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mt = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, uniforms: { uS: U.uS, uK: { value: new THREE.Vector4(x, z, w, h) } }, vertexShader: `uniform vec3 uS; uniform vec4 uK; void main(){ vec3 p = position; float g = p.z*${LERENG}; p.xz -= uS.xz/uS.y*max(p.y-g,0.); vec2 q = (p.xz-uK.xy)/uK.zw*2.-1.; gl_Position = vec4(q,0.,1.); }`, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' });
  for (const b of benda) { const m = new THREE.Mesh(b.geometry, mt); m.frustumCulled = false; s.add(m); } const c0 = r.getClearColor(new THREE.Color()).clone(), a0 = r.getClearAlpha(); r.setClearColor(0, 1); r.setRenderTarget(rt); r.clear(); r.render(s, k); r.setRenderTarget(null); r.setClearColor(c0, a0); P.uTd.value = rt.texture; mt.dispose();
}
export const anyam = () => tekstur(kanvas(256, 128, (g, W, T) => { const s = 16, r = acak(12); for (let y = 0; y < T / s; y++) for (let x = 0; x < W / s; x++) { const a = (x + y) % 2, v = 170 + r() * 50, m = y === 3 || y === 4; g.fillStyle = m && (x + y) % 4 < 2 ? `rgb(${v * .62 | 0},${v * .20 | 0},${v * .12 | 0})` : `rgb(${v | 0},${v * .74 | 0},${v * .42 | 0})`; g.fillRect(x * s, y * s, s, s); const q = g.createLinearGradient(x * s, y * s, a ? x * s + s : x * s, a ? y * s : y * s + s); q.addColorStop(0, 'rgba(45,20,4,.55)'); q.addColorStop(.5, 'rgba(255,240,200,.22)'); q.addColorStop(1, 'rgba(45,20,4,.55)'); g.fillStyle = q; g.fillRect(x * s, y * s, s, s); } }), true, 8);
