// Benda di Surut Pantai: ale-ale, tanda di pasir, kepiting, keranjang, penggali (tangan atau pengeruk), dan Uci pembawa keranjang.
import * as THREE from 'three';
import { jepit, halus, campur, acak, bahan } from '../terbang/alam.js';
import { Uci, Rakit, VS_K, FS_K } from '../terbang/uci.js';
import { tabung, KULIT, GELANG } from '../sumpit/alat.js';
import { tinggi, galian, anyam, jejak, P, O, FG, GP } from './pantai.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2, L = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
export const lantai = (x, z) => tinggi(x, z) + galian(x, z);
const _v = new V3(), _m = new THREE.Matrix4(), _q = new THREE.Matrix4(), _s = new V3(), _r = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), GESER = new THREE.Matrix4().makeTranslation(0, .10, -.48), BALIK = new THREE.Matrix4().makeRotationZ(Math.PI);

/* ---------- ale-ale: dua cangkang berengsel, sama bentuknya dengan yang dikumpulkan di museum ---------- */
const tepi = a => { const s = Math.sin(a), c = Math.cos(a); return [c * .67 * (1 + .17 * s) + .03 * (1 - s) * c * c, .50 + s * .52]; };
function geoCangkang(na = 28) {
  const baris = []; for (let i = 0; i <= 7; i++) baris.push([Math.sin(i / 7 * Math.PI / 2) ** .92, 1, 0]); baris.push([.985, -1, 0], [.95, -1, 1]); for (let i = 1; i <= 5; i++) baris.push([.95 * Math.cos(i / 5 * Math.PI / 2), .84, 1]);
  const jari = []; for (let i = 0; i < 180; i++) { const [x, z] = tepi(i / 180 * TAU); jari.push([Math.atan2(x, z), Math.hypot(x, z)]); }
  const tumbuh = (x, z) => { const h = Math.atan2(x, z), d = Math.hypot(x, z); let b = 9, r = 1; for (const [q, w] of jari) { const e = Math.abs(q - h); if (e < b && w > .12) { b = e; r = w; } } return Math.min(d / r, 1); };
  const A = [], K = [], I = []; for (const [r, k, sisi] of baris) for (let j = 0; j < na; j++) { const a = j / na * TAU, [ex, ez] = tepi(a), naik = k < 0 ? 0 : Math.max(1 - r * r, 0), x = ex * r, z = .50 + (ez - .50) * r - .17 * naik; A.push(x, k < 0 ? (sisi ? .012 : .022) : -.40 * k * Math.pow(naik, .58) * (1 - .10 * Math.sin(a) * r), z); K.push(tumbuh(x, ez * r * .5 + .5 * z), sisi, r, Math.sin(a)); }
  for (let i = 0; i < baris.length - 1; i++) for (let j = 0; j < na; j++) { const a = i * na + j, b = i * na + (j + 1) % na, c = a + na, d = b + na; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export class Kawanan {
  constructor(scene, n = 72) {
    this.n = n; const g = geoCangkang(); g.setAttribute('aI', this.iA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 2)); // (kilat, emas)
    this.c = new THREE.InstancedMesh(g, bahan('attribute vec4 aK; attribute vec2 aI; varying vec4 vK; varying vec3 vN, vW; varying vec2 vI; void main(){ vec4 w = instanceMatrix*vec4(position,1.); vK = aK; vI = aI; vN = normalize(mat3(instanceMatrix)*normal); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', /* glsl */`varying vec4 vK; varying vec3 vN, vW; varying vec2 vI; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW); float g = vK.x, gr = g+sin(vK.w*5.+g*9.)*.006, d = step(.5,vK.y), fr = 1.-max(dot(n,V),0.);
      float ring = smoothstep(.55,.95,.5+.5*sin(gr*74.)), pita = smoothstep(.35,.75,.5+.5*sin(gr*15.+1.1)); vec3 luar = mix(${L('#ffd58c')}, ${L('#cf7d3c')}, smoothstep(.12,.72,g)); luar = mix(luar, ${L('#9a4a20')}, pita*.42); luar *= 1.-ring*vec3(.26,.36,.42); luar = mix(luar, ${L('#7d4a63')}, smoothstep(.93,1.,vK.z)*.55); luar = mix(luar, ${L('#fff0cf')}, smoothstep(.16,.02,g)*.55); luar = mix(luar, mix(${L('#ffd34a')},${L('#c77a10')},ring*.7+pita*.2), vI.y*.85);
      vec3 dalam = ${L('#fff6ea')}; dalam = mix(dalam, ${L('#8d5cb8')}, smoothstep(.72,.97,vK.z)*(.30+.45*smoothstep(.5,-.9,vK.w))); dalam = mix(dalam, ${L('#ffd9c4')}, (1.-smoothstep(.0,.6,vK.z))*.5); vec3 al = mix(luar,dalam,d)*.86;
      vec3 c = cahaya(al,n,1.,.95,V,0.); vec3 H = normalize(V+uS); c += uSW*pow(max(dot(n,H),0.),mix(60.,120.,vI.y))*mix(.42,.25,d)*(1.+vI.y*1.6); c += mix(uKD,uZ,.5)*pow(fr,4.)*.35; vec3 pel = .5+.5*cos(6.283*(fr*1.1+vK.x*.7+vec3(0.,.33,.67))); c += pel*d*(.05+.30*fr*fr); c += vec3(1.5,.95,.30)*vI.y*(.12+.5*fr*fr); c += vec3(1.,.8,.45)*vI.x; gl_FragColor = vec4(kabut(c,vW),1.); }`), n * 2); this.c.frustumCulled = false; this.c.count = 0; scene.add(this.c);
    this.mt = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 3), bahan(VS_K.replace('vC = aW;', 'vC = vec4(1.);').replace('attribute vec4 aW;', ''), 'varying vec3 vN, vW, vL; varying vec4 vC; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW); float fr = 1.-max(dot(n,V),0.); vec3 c = cahaya(vec3(1.,.66,.20),n,1.,1.,V,0.)*.8 + vec3(1.1,.62,.16)*.5 + (.5+.5*cos(6.283*(fr*.9+vec3(.02,.30,.62))))*fr*.4 + vec3(3.)*pow(max(dot(n,normalize(V+uS)),0.),60.); gl_FragColor = vec4(kabut(c,vW),1.); }')); this.mt.frustumCulled = false; this.mt.visible = false; scene.add(this.mt);
  }
  mulai() { this.k = 0; this.mt.visible = false; }
  /** o: { p, yaw, miring, guling, z: besar, buka, kilat, emas } */
  taruh(o) {
    if (this.k >= this.n) return; const k = this.k++, z = o.z * .34; _r.setFromEuler(_e.set(o.miring || 0, o.yaw || 0, o.guling || 0)); _m.compose(o.p, _r, _s.set(z, z, z)).multiply(GESER); this.c.setMatrixAt(k * 2, _m); if (o.emas && o.buka > .2) { this.mt.visible = true; this.mt.matrixAutoUpdate = false; this.mt.matrix.makeTranslation(0, -.10 + o.buka * .1, .47).premultiply(_m); this.mt.matrixWorldNeedsUpdate = true; }
    _q.makeRotationX(-(o.buka || 0) * 1.12).premultiply(_m).multiply(BALIK); this.c.setMatrixAt(k * 2 + 1, _q); const a = this.iA.array; a[k * 4] = a[k * 4 + 2] = o.kilat || 0; a[k * 4 + 1] = a[k * 4 + 3] = o.emas ? 1 : 0;
  }
  selesai() { this.c.count = this.k * 2; this.c.instanceMatrix.needsUpdate = this.iA.needsUpdate = true; }
}

/* ---------- tanda di pasir: dua lubang napas ale-ale, atau satu lubang kepiting dengan butir pasir ---------- */
export class Tanda {
  constructor(scene, n = 14) {
    const N = 6, A = [], I = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) A.push(i / N * 2 - 1, 0, j / N * 2 - 1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.setAttribute('aT', this.aT = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aA', this.aA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.instanceCount = 0; this.g = g; this.n = n;
    const m = new THREE.Mesh(g, bahan(GP + FG + 'attribute vec4 aT, aA; varying vec2 v; varying vec4 vA; varying vec3 vW; varying float vS; void main(){ v = position.xz; vA = aA; vS = aT.z; float c = cos(aA.z), s = sin(aA.z); vec2 q = mat2(c,-s,s,c)*(position.xz*1.30*mix(1.,aT.z,.6)); q *= 1.+.22*smoothstep(8.,15.,length(cameraPosition-vec3(aT.x,0.,aT.y))); q.y *= 1.16; q += aT.xy; vec3 p = vec3(q.x, tinggiP(q)+gali(q)+.016, q.y); vW = p; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }', /* glsl */`varying vec2 v; varying vec4 vA; varying vec3 vW; varying float vS;
      float lub(vec2 p, float r, out float bibir){ float l = length(p); bibir = smoothstep(r*1.9,r*1.25,l)*smoothstep(r*.85,r*1.2,l); return smoothstep(r*1.05,r*.72,l); }
      void main(){ vec3 tua = vec3(.055,.030,.016)*(uLA+uSW*.12), al = vec3(.62,.44,.26); float a = 0., bb; vec3 c = vec3(0.); vec2 S = normalize(uS.xz);
        if(vA.y < .5){ // ale-ale: sepasang lubang bersih, pasir di sekitarnya lembap
          float d = .185, b1, b2, nz = texture2D(uTex,vW.xz*1.9).g-.5; vec2 q1 = (v-vec2(d,.03))*(1.+nz*.5), q2 = (v+vec2(d,0.))*(1.22-nz*.5); float h = max(lub(q1,.122,b1), lub(q2,.122,b2)); vec4 nt = texture2D(uTex,vW.xz*.9); float lr = length(v*vec2(.86,1.12)), lb = smoothstep(.98,.50,lr+(nt.r-.5)*.55); c = mix(vec3(.335,.235,.145),vec3(.215,.145,.085),smoothstep(.62,.22,lr))*(.86+.30*nt.g)*(uLA+uSW*max(uS.y,.25)*.62); a = lb*.90; bb = max(b1,b2); vec2 qq = v.x > 0. ? q1 : q2; float lq = length(qq), sis = dot(mat2(cos(vA.z),sin(vA.z),-sin(vA.z),cos(vA.z))*qq/max(lq,.001),S); /* bibir lubang: hanya sisi yang menghadap surya yang terang */ c = mix(c, vec3(.39,.28,.175)*(uLA*.9+uSW*max(0.,.24+.50*sis)), bb*(.45+.5*abs(sis))); a = max(a,bb*(.30+.60*abs(sis))); c = mix(c, mix(tua, vec3(.235,.160,.10)*(uLA*.8+uSW*.42), smoothstep(.45,1.,lq/.122)*smoothstep(.0,.8,-sis)), h); a = max(a,h);
          float kb = pow(max(0.,sin(vA.w*2.1+uT*2.)),6.); c += uSW*.035*lb*kb*(1.-h); }
        else { // kepiting: satu lubang lebar dengan butir-butir pasir melingkar
          float h = lub(v,.215,bb), but = 0., sis = 0.; for(int i=0;i<16;i++){ float k = float(i), an = k*2.4+vA.w, r = .40+.50*fract(sin(k*7.1+vA.w)*43.7); vec2 q = v-vec2(cos(an),sin(an))*r; float R = .045+.030*fract(k*.37); float l = length(q); float e = smoothstep(R,R*.75,l); if(e > but){ but = e; sis = dot(mat2(cos(vA.z),sin(vA.z),-sin(vA.z),cos(vA.z))*q/R,S); } float by = smoothstep(R*1.7,R*.5,length(q+S*R*.7))*.45; if(by > a){ a = by; c = tua; } }
          c = mix(c, al*1.05*(uLA+uSW*(.45+.45*sis)), but); a = max(a,but); float sb = dot(mat2(cos(vA.z),sin(vA.z),-sin(vA.z),cos(vA.z))*normalize(v+.0001),S); c = mix(c, al*(uLA+uSW*(.40+.4*sb)), bb*.95*(1.-but)); a = max(a,bb*.95); c = mix(c,tua,h); a = max(a,h); }
        a *= vA.x*smoothstep(1.,.9,max(abs(v.x),abs(v.y))); if(a < .01) discard; gl_FragColor = vec4(kabut(c,vW),a); }`, { ...O, ...P }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.frustumCulled = false; m.renderOrder = 2; scene.add(m);
  }
  gambar(A) { let k = 0; for (const q of A) { if (q.al <= .01 || k >= this.n) continue; this.aT.array.set([q.x, q.z, q.jenis === 'kepiting' ? 1.05 : .62 + q.s * .42, 0], k * 4); this.aA.array.set([q.al, q.jenis === 'kepiting' ? 1 : 0, q.r, q.benih], k * 4); k++; } this.g.instanceCount = k; this.aT.needsUpdate = this.aA.needsUpdate = true; }
}

/* ---------- kepiting ---------- */
export class Kepiting {
  constructor(scene) {
    const mk = bahan(VS_K, FS_K, { uBy: { value: 1 } }, { side: THREE.DoubleSide }), w = '#d2502a', w2 = '#f08a4a'; this.g = new THREE.Group(); this.g.scale.setScalar(1.25); const b = new Rakit(); b.bola(0, .13, 0, .2, w, [1.18, .55, .86], .35); b.bola(0, .10, .03, .17, '#f3c79a', [1.1, .42, .85], .2); for (const s of [-1, 1]) { b.pipa([[s * .07, .20, .12], [s * .085, .30, .15]], .014, w2, .2, 4, 6); b.bola(s * .085, .32, .15, .034, '#17120f', [1, 1.15, 1], .9); } this.g.add(b.jadi(mk));
    this.kaki = [0, 1].map(k => { const r = new Rakit(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) if ((i + (s > 0)) % 2 === k) { const z = .10 - i * .085; r.pipa([[s * .16, .12, z], [s * .31, .21, z * 1.7], [s * .43, .0, z * 2.3]], .021, i % 2 ? w : w2, .2, 7, 6); } const m = r.jadi(mk); this.g.add(m); return m; });
    this.capit = [-1, 1].map(s => { const o = new THREE.Group(), r = new Rakit(); r.pipa([[0, 0, 0], [s * .10, .04, .08], [s * .06, .05, .19]], .032, w, .3, 7, 7); r.bola(s * .05, .06, .24, .07, w2, [.8, .7, 1.25], .4); r.pipa([[s * .085, .07, .29], [s * .09, .07, .37], [s * .05, .07, .41]], .021, '#fbe3c4', .4, 6, 6); r.pipa([[s * .02, .06, .29], [s * .0, .06, .36], [s * .025, .06, .40]], .017, '#fbe3c4', .4, 6, 6); o.add(r.jadi(mk)); o.position.set(s * .17, .13, .10); this.g.add(o); return o; });
    this.g.traverse(o => { o.frustumCulled = false; }); scene.add(this.g); this.g.visible = false; this.t = 9; this.p = this.g.position; this.arah = 1;
  }
  muncul(x, z, arah) { this.g.visible = true; this.t = 0; this.x = x; this.z = z; this.arah = arah; this.p.set(x, lantai(x, z), z); this.g.rotation.set(0, 0, 0); }
  maju(dt) {
    if (!this.g.visible) return; const t = this.t += dt, lari = halus(.75, 1.1, t); this.x += this.arah * lari * dt * 4.2; this.z += lari * dt * .5; const y = tinggi(this.x, this.z) + galian(this.x, this.z) * halus(.6, .3, t); this.p.set(this.x, y + Math.sin(jepit(t / .45) * Math.PI) * .55 - .3 * halus(.12, 0, t), this.z); this.g.rotation.y = Math.sin(t * 11) * .1 * (1 - lari); this.g.rotation.z = Math.sin(t * 26) * .06 * lari;
    this.kaki.forEach((m, i) => { const f = Math.sin(t * 30 + i * Math.PI); m.position.y = Math.max(0, f) * .05 * lari; m.rotation.y = f * .12 * lari; }); this.capit.forEach((o, i) => { o.rotation.x = -.75 + Math.sin(t * 17 + i * 2) * .35; o.rotation.y = (i ? 1 : -1) * .25; }); if (t > 4.2) this.g.visible = false;
  }
}

/* ---------- keranjang ---------- */
let texA; const VS_U = 'varying vec2 vU; varying vec3 vN, vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vU = uv; vN = normalize(mat3(modelMatrix)*normal); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }';
export function keranjang(profil, ulang = [2, 1]) {
  texA ||= anyam(); const g = new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 34); const m = new THREE.Mesh(g, bahan(VS_U, 'varying vec2 vU; varying vec3 vN, vW; uniform sampler2D uM; uniform vec2 uU; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW); if(dot(n,V) < 0.) n = -n; vec3 al = texture2D(uM,vU*uU).rgb; vec3 c = cahaya(al,n,.95,gl_FrontFacing ? .9 : .62,V,.12); c += uSW*pow(max(dot(n,normalize(V+uS)),0.),26.)*.05; gl_FragColor = vec4(kabut(c,vW),1.); }', { uM: { value: texA }, uU: { value: new THREE.Vector2(...ulang) } }, { side: THREE.DoubleSide })); m.frustumCulled = false; return m;
}
/** Wadah besar di pasir kering. Isinya aman dari ombak. */
export class Lanjung {
  constructor(scene, p) {
    const g = this.g = new THREE.Group(); g.add(keranjang([[.01, .02], [.30, .02], [.36, .10], [.45, .46], [.55, .84], [.57, .88], [.52, .86], [.42, .46], [.33, .12], [.01, .10]], [3, 2.4])); const R = new Rakit(); R.tambah(new THREE.TorusGeometry(.56, .032, 8, 40), '#c9983f', .2, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, .87, 0)); R.tambah(new THREE.TorusGeometry(.46, .020, 7, 40), '#8d2b1c', .1, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, .47, 0)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, c = Math.cos(a), s = Math.sin(a); R.pipa([[c * .37, 0, s * .37], [c * .47, .46, s * .47], [c * .57, .92, s * .57]], .024, '#b98436', .1, 5, 6); } for (const k of [-1, 1]) R.pipa([[k * .20, .82, .52], [k * .24, .62, .66], [k * .21, .30, .52], [k * .19, .12, .38]], .020, '#7a2418', .1, 12, 6);
    const m = R.jadi(bahan(VS_K, FS_K, { uBy: { value: 1 } }, { side: THREE.DoubleSide })); m.frustumCulled = false; g.add(m); g.position.set(p.x, tinggi(p.x, p.z) - .03, p.z); g.rotation.y = .3; scene.add(g); this.pukul = 0;
  }
  pindah(p) { this.g.position.set(p.x, tinggi(p.x, p.z) - .03, p.z); }
  maju(dt) { this.pukul *= Math.exp(-dt * 9); this.g.scale.set(1 + this.pukul * .07, 1 - this.pukul * .10, 1 + this.pukul * .07); }
  /** Letak isi ke-i di dalam wadah. */
  isi(i, n, out) { const a = i * 2.4, l = Math.floor(i / 7), r = i % 7 ? .29 : .05; return out.set(this.g.position.x + Math.cos(a) * r, this.g.position.y + .46 + Math.min(l, 4) * .125 + (i % 3) * .02, this.g.position.z + Math.sin(a) * r); }
}

/* ---------- penggali: tangan kosong atau pengeruk bergagang ---------- */
function gelang(H, o, arah, rad, n = 4) { const ar = new V3(...arah).normalize(), qt = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), ar); for (let i = 0; i < n; i++) { const c = new V3(...o).addScaledVector(ar, i * .0098); for (let k = 0; k < 20; k++) { const a = k / 20 * TAU, b = new V3(Math.cos(a) * rad, Math.sin(a) * rad, 0).applyQuaternion(qt).add(c); H.bola(b.x, b.y, b.z, .0052, GELANG[(i + (k % 4 === 0 ? 2 : 0)) % 6], [1, 1, 1], .5); } } }
/** Tangan mengepal di pegangan melintang (sumbu x), dilihat dari sisi pemain: punggung tangan di atas, jari melingkar ke depan. s 1 kanan, -1 kiri. */
function pegang(s) {
  const H = new Rakit(), [kulit, kulit2, kuku] = KULIT;
  for (let i = 0; i < 4; i++) { const x = -.033 + i * .0222, l = [.93, 1.03, 1, .86][s > 0 ? i : 3 - i], w = i % 2 ? kulit2 : kulit; tabung(H, [[x * .55, .024, .070], [x * .85, .031, .036], [x, .030, .004]], q => .0150 - q * .0012, kulit, .06, 10, 11); H.bola(x, .0315, .001, .0128, w, [.95, .85, 1.05], .08);
    tabung(H, [[x, .030, .002], [x * 1.03, .024, -.021 * l], [x * 1.05, .004, -.031 * l], [x * 1.04, -.015, -.023 * l], [x * 1.02, -.021, -.004]], q => (.0124 - q * .0026) * (1 + .08 * Math.sin(q * 15)), w, .08, 18, 11); }
  H.bola(0, .019, .040, .040, kulit, [1.02, .52, 1.05], .06); tabung(H, [[-s * .026, .014, .060], [-s * .047, .004, .034], [-s * .047, -.010, .010], [-s * .030, -.020, -.006]], q => (.0160 - q * .0048) * (1 + .09 * Math.sin(q * 9 + .5)), kulit, .08, 16, 11); H.bola(-s * .0465, -.004, .004, .0076, kuku, [.55, .95, 1.1], .45);
  tabung(H, [[0, .020, .052], [s * .002, .020, .085], [s * .012, .028, .140], [s * .046, .050, .270], [s * .090, .078, .420]], q => campur(.0225, .0400, halus(.08, .8, q)), kulit, .05, 22, 16); gelang(H, [s * .003, .021, .092], [s * .16, .11, 1], .0262, 3); return H;
}
/** Tangan kanan dengan jari menekuk ke pasir. Ujung jari di -z, lengan ke +z. */
function tanganGali() {
  const H = new Rakit(), [kulit, kulit2, kuku] = KULIT, r = acak(9); H.bola(0, -.002, .004, .046, kulit, [.98, .44, 1.12], .06);
  for (let i = 0; i < 4; i++) {
    const x = -.033 + i * .0222, l = [.93, 1.04, 1, .80][i], z = [-.040, -.046, -.043, -.034][i], y = [.004, .008, .007, .001][i], w = i % 2 ? kulit2 : kulit;
    tabung(H, [[x * .55, 0, .046], [x * .86, y + .003, 0], [x, y, z]], q => .0125 + q * .0012, kulit, .06, 8, 10);
    tabung(H, [[x, y, z + .004], [x * 1.05, y + .004, z - .024 * l], [x * 1.09, y - .012, z - .049 * l], [x * 1.10, y - .036, z - .060 * l], [x * 1.08, y - .056 * l, z - .062 * l]], q => (.0128 - q * .0032) * (1 + .07 * Math.sin(q * 14)), w, .08, 18, 11);
    H.bola(x * 1.09, y - .046 * l, z - .0705 * l, .0070, kuku, [.95, 1.25, .45], .45, [.12, 0, 0]);
    for (let k = 0; k < 5; k++) H.bola(x * 1.09 + (r() - .5) * .020, y - .026 - r() * .026, z - .066 * l, .0018 + r() * .0022, r() < .5 ? '#6f4a28' : '#8a6136', [1, 1, .7], .5); // pasir basah yang menempel
  }
  tabung(H, [[-.020, -.004, .034], [-.046, -.006, .010], [-.060, -.014, -.018], [-.055, -.028, -.042]], q => (.0162 - q * .0050) * (1 + .09 * Math.sin(q * 9 + .5)), kulit, .08, 16, 11); H.bola(-.0565, -.0215, -.0455, .0078, kuku, [.95, .60, 1.05], .45, [.6, .15, .2]);
  tabung(H, [[0, -.002, .020], [.002, -.003, .058], [.008, -.004, .110], [.040, -.030, .230], [.075, -.060, .400]], q => campur(.0245, .0390, halus(.1, .9, q)), kulit, .05, 20, 16); gelang(H, [.0045, -.0045, .076], [.014, -.004, .080], .0268);
  return H;
}
/** Pengeruk bergagang: bilah tipis selebar 2 LEBAR di titik nol, tiang ke +z, pegangan melintang, dan tali bahu. */
export const LEBAR = .72; const TIANG = 2.25;
function pengeruk() {
  const H = new Rakit(), besi = '#47525f', kotak = (x, y, z, w, h, d, c, k = .45, rot = [0, 0, 0]) => H.tambah(new THREE.BoxGeometry(w, h, d), c, k, new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(1, 1, 1)));
  kotak(0, .02, 0, LEBAR * 2, .13, .11, besi); kotak(0, .088, .0, LEBAR * 2, .012, .115, '#6c7a88', .5); kotak(0, -.075, -.075, LEBAR * 2 + .02, .018, .20, '#dfe3dc', .85, [-.85, 0, 0]); for (const s of [-1, 1]) { kotak(s * (LEBAR + .010), -.01, -.045, .020, .20, .20, '#ccd2d0', .8); H.bola(s * (LEBAR + .02), .02, .01, .022, '#8d979c', [.5, 1, 1], .7); } // palang dan bilah
  kotak(0, .02, TIANG / 2, .115, .085, TIANG, besi); kotak(0, .064, TIANG / 2, .075, .010, TIANG, '#6c7a88', .5); for (const s of [-1, 1]) { const l = Math.hypot(.40, .40); kotak(s * .22, .02, .22, .042, .042, l, besi, .45, [0, -s * Math.PI / 4, 0]); } // tiang dan sokong
  H.tambah(new THREE.CylinderGeometry(.040, .040, 1.02, 16), '#2a2e35', .25, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, .02, TIANG)); for (const s of [-1, 1]) H.bola(s * .51, .02, TIANG, .046, '#2a2e35', [.6, 1, 1], .3);
  for (const s of [-1, 1]) { // tali hijau di ujung palang, lalu sabuk hitam yang disangkutkan ke ujung pegangan
    const x = s * (LEBAR - .02), z1 = .34; for (let i = 0; i < 2; i++) H.pipa([[x, .08, .01], [x + s * (.035 - i * .05), .13, .12], [x + s * (i * .045 - .02), .16, .24], [x - s * .01, .17, z1]], .017, i ? '#2fae86' : '#5fd6ae', .15, 12, 7); H.pipa([[x - s * .01, .17, z1], [x + s * .06, .10, .28], [x + s * .05, .02, .22]], .013, '#5fd6ae', .15, 8, 6);
    const kv = new THREE.CatmullRomCurve3([[x - s * .01, .17, z1 - .02], [s * .72, .15, .85], [s * .64, .06, 1.45], [s * .53, .03, TIANG - .22], [s * .47, .055, TIANG]].map(p => new V3(...p))), n = 26, A = [], Nn = [], I = [], t = new V3(), o = new V3(); for (let i = 0; i <= n; i++) { kv.getPointAt(i / n, o); kv.getTangentAt(i / n, t); const l = new V3(t.z, 0, -t.x).normalize().multiplyScalar(.036); for (const k of [-1, 1]) { A.push(o.x + l.x * k, o.y + .004, o.z + l.z * k); Nn.push(0, 1, 0); } if (i) { const b = i * 2; I.push(b - 2, b, b - 1, b - 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); H.tambah(g, '#2b2f36', .15); H.bola(x - s * .01, .175, z1, .030, '#20242a', [1, .7, 1.2], .3);
  }
  for (const s of [-1, 1]) { const G = pegang(s), M = new THREE.Matrix4().makeScale(3.5, 3.5, 3.5).setPosition(s * .255, .02, TIANG), v = new V3(), i0 = H.P.length / 3; for (let i = 0; i < G.P.length; i += 3) { v.fromArray(G.P, i).applyMatrix4(M); H.P.push(v.x, v.y, v.z); } H.N.push(...G.N); for (const w of G.W) H.W.push(w); for (const i of G.I) H.I.push(i + i0); }
  return H;
}
/** Butir dan gumpal pasir yang jatuh di tepi jalur kerukan. Air menghanyutkannya. */
export class Gumpal {
  constructor(scene, n = 420) {
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .22 * Math.sin(a * 4 + b * 3) + .16 * Math.sin(c * 5 + a * 2); p.setXYZ(i, a * k, b * k * .72, c * k); } g.computeVertexNormals();
    this.n = n; this.i = 0; this.D = Array.from({ length: n }, () => null); this.m = new THREE.InstancedMesh(g, bahan('varying vec3 vN, vW; varying float vB; void main(){ vec4 w = instanceMatrix*vec4(position,1.); vN = normalize(mat3(instanceMatrix)*normal); vW = w.xyz; vB = fract(instanceMatrix[3].x*37.7+instanceMatrix[3].z*91.3); gl_Position = projectionMatrix*viewMatrix*w; }', 'varying vec3 vN, vW; varying float vB; void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition-vW); vec4 c = texture2D(uTex,vW.xz*3.1+vW.y*2.); vec3 al = mix(vec3(.20,.142,.092),vec3(.38,.28,.185),vB*.7+c.r*.4)*mix(1.,1.55,smoothstep(-.8,2.2,vW.z)); gl_FragColor = vec4(kabut(cahaya(al*(.8+.4*c.a),normalize(n+(c.rgb-.5)*.5),1.,mix(.55,1.,n.y*.5+.5),V,0.),vW),1.); }'), n);
    this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m); this.kosong(); this.t = 0;
  }
  kosong() { _m.makeScale(0, 0, 0); for (let i = 0; i < this.n; i++) { this.D[i] = null; this.m.setMatrixAt(i, _m); } this.m.instanceMatrix.needsUpdate = true; }
  pasang(i) { const o = this.D[i]; _r.setFromEuler(_e.set(o.r, o.r * 2.3, o.r * .7)); _m.compose(_s.set(o.x, o.y + o.s * .35, o.z), _r, _v.set(o.s, o.s, o.s)); this.m.setMatrixAt(i, _m); this.m.instanceMatrix.needsUpdate = true; }
  taruh(x, z, s) { const i = this.i = (this.i + 1) % this.n; this.D[i] = { x, z, s, y: lantai(x, z), r: Math.random() * 6 }; this.pasang(i); }
  /** Singkirkan butir yang terlindas bilah selebar h di (x, z). */
  sapu(x, z, h) { this.D.forEach((o, i) => { if (o && Math.abs(o.x - x) < h - .03 && Math.abs(o.z - z) < .10) { this.D[i] = null; _m.makeScale(0, 0, 0); this.m.setMatrixAt(i, _m); this.m.instanceMatrix.needsUpdate = true; } }); }
  maju(dt, muka) { if ((this.t -= dt) > 0) return; this.t = .12; this.D.forEach((o, i) => { if (!o || o.z > muka(o.x)) return; o.s *= .72; if (o.s < .006) { this.D[i] = null; o.s = 0; const q = o; _m.makeScale(0, 0, 0).setPosition(q.x, -9, q.z); this.m.setMatrixAt(i, _m); this.m.instanceMatrix.needsUpdate = true; } else this.pasang(i); }); }
}
export class Penggali {
  constructor(scene) {
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; scene.add(this.g); const pasang = (H, a, b) => { const m = H.jadi(bahan(VS_K, FS_K.replace('vec4(kabut(c,vW),1.)', `vec4(kabut(c,vW),smoothstep(${b.toFixed(3)},${a.toFixed(3)},vL.z))`), { uBy: { value: 1 } }, { side: THREE.DoubleSide })), o = new THREE.Group(); m.frustumCulled = false; m.material.transparent = true; m.renderOrder = 7; o.add(m); /* lengan memudar halus ke arah pemain */ this.g.add(o); return o; };
    const tg = pasang(tanganGali(), .13, .36); tg.children[0].position.set(0, .046, .100); tg.scale.setScalar(5.1); tg.rotation.x = -.24; this.alat = { tangan: tg, pengeruk: pasang(pengeruk(), TIANG + .42, TIANG + 1.25) }; this.pasang('tangan'); this.p = new V3(0, 1, 0); this.f = 0; this.k = 0; this.sakit = 0; this.belok = 0;
  }
  pasang(j) { if (this.jenis === j) return; this.jenis = j; for (const k in this.alat) this.alat[k].visible = k === j; }
  maju(dt, o) { // o: {x,z,gali,laju,tampak}
    this.g.visible = o.tampak; const h = Math.min(1, dt * 24); this.k += ((o.gali ? 1 : 0) - this.k) * Math.min(1, dt * 16); this.f += Math.min(o.laju, 7) * dt * 5; this.sakit = Math.max(0, this.sakit - dt); const s = Math.sin(this.f), gg = this.sakit > 0 ? Math.sin(this.sakit * 60) * .16 : 0;
        if (this.jenis === 'pengeruk') { // bilah rata dengan pasir saat ditarik, terangkat saat dipindahkan
      const y = tinggi(o.x, o.z), g = this.k * Math.min(1, o.laju); _s.set(o.x + gg * .4, y + campur(.34, .075, this.k) + Math.abs(gg) * .5, o.z); if (this.p.distanceTo(_s) > 5) this.p.copy(_s); else this.p.lerp(_s, h); this.belok += (jepit(o.belok || 0, -.6, .6) - this.belok) * Math.min(1, dt * 8); this.g.position.copy(this.p); this.g.rotation.set(-campur(.10, .17, this.k) + Math.sin(this.f * 5) * .010 * g, this.belok * .45 - o.x * .035, Math.sin(this.f * 3.3) * .008 * g + gg * .3); return;
    }
    const y = tinggi(o.x, o.z) + galian(o.x, o.z) * .75; _s.set(o.x + gg, y + campur(.30, -.03, this.k) + s * .05 * this.k + (this.sakit > 0 ? .35 : 0), o.z + s * .06 * this.k); if (this.p.distanceTo(_s) > 5) this.p.copy(_s); else this.p.lerp(_s, h); this.g.position.copy(this.p); this.sisi = (this.sisi ?? 1) + ((o.sisi || 1) - (this.sisi ?? 1)) * Math.min(1, dt * 6); this.g.rotation.set(campur(.06, -.04, this.k) + s * .12 * this.k, this.sisi * .30 - o.x * .03, Math.cos(this.f) * .10 * this.k + gg * 2);
  }
}

/* ---------- Uci pembawa keranjang ---------- */
export class UciPantai extends Uci {
  constructor(scene, lapis) {
    super(scene, lapis); /* bulu Uci di pantai: sisi teduh sejuk, tepi yang kena surya menyala */ this.mBulu.fragmentShader = this.mBulu.fragmentShader.replace('c += ujung*uLA*pow(1.-NV,2.)*.35*h;', 'vec3 nd = normalize(vN); float sd = dot(nd,uS); c *= mix(vec3(.60,.60,.70),vec3(1.10),smoothstep(-.45,.50,sd)); float ml = max(dot(-V,uS),0.); c += vec3(1.,.60,.24)*uSW*pow(1.-max(dot(nd,V),0.),mix(2.6,1.7,ml))*smoothstep(-.30,.40,sd+.35*nd.y)*(.42+.75*ml)*h; c += ujung*uLA*pow(1.-NV,2.)*.25*h;'); this.sayap.g.removeFromParent(); this.tubuh.position.y = .372; this.g.scale.setScalar(1.22); this.pos = new V3(0, 0, 4); this.yaw = 0; this.kerK = 1; this.taruh = new V3(); this.miring = 0; this.pukul = 0; this.lariT = 0; this.langkah = 0; this.ganti('lambai');
    this.ker = new THREE.Group(); this.ker.add(keranjang([[.01, .0], [.26, .0], [.30, .06], [.35, .19], [.39, .31], [.365, .31], [.28, .07], [.01, .05]], [2, 1.2])); const R = new Rakit(); R.tambah(new THREE.TorusGeometry(.385, .020, 7, 36), '#d8ad5e', .2, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, .31, 0)); this.ker.add(R.jadi(this.mk)); this.ker.traverse(o => { o.frustumCulled = false; }); scene.add(this.ker);
  }
  sasaran(t, o) {
    const s = Math.sin, R = Array.from({ length: 11 }, () => [0, 0, 0]), lengan = (a, b, d, e) => { R[3] = a; R[4] = b; R[5] = [d[0], -d[1], -d[2]]; R[6] = [e[0], -e[1], -e[2]]; }, kaki = (a, b, d, e, z) => { R[7] = [a, 0, z]; R[8] = [b, 0, 0]; R[9] = [d, 0, -z]; R[10] = [e, 0, 0]; };
    switch (this.pose) {
      case 'tunjuk': lengan([.05, 0, .2], [-.35, 0, 0], [-1.62 + s(t * 6) * .07, 0, .06], [-.06, 0, 0]); kaki(-.08, .14, -.08, .14, .15); R[1] = [0, .16, 0]; R[2] = [-.12, s(t * 1.1) > .2 ? .55 : 0, .06]; return [R, Math.abs(s(t * 6)) * .02];
      case 'intip': { const f = s(t * 3.1); lengan([-1.05, 0, .16], [-.95, 0, -.2], [-1.05, 0, .16], [-.95, 0, -.2]); kaki(-1.25, 1.75, -1.25, 1.75, .34); R[0] = [.42 + f * .03, 0, 0]; R[1] = [.16, 0, 0]; R[2] = [-.34 + s(t * 6.2) * .04, s(t * 1.7) * .12, 0]; return [R, -.105 + Math.abs(f) * .012]; }
      case 'pamer': { const f = s(t * 1.9); lengan([-1.95 + f * .06, 0, .10], [-.62 + f * .08, 0, .1], [.08, 0, .30], [-.75, 0, -.5]); kaki(-.08, .14, -.16, .3, .16); R[0] = [0, 0, f * .035]; R[1] = [-.05, .12, 0]; R[2] = [-.16, s(t * .7) > .1 ? .30 : -.08, .12 + f * .05]; return [R, f * .006]; }
      case 'tuang': lengan([-2.2, 0, .1], [-.5, 0, 0], [-2.2, 0, .1], [-.5, 0, 0]); kaki(-.10, .2, -.10, .2, .2); R[0] = [.20 + s(t * 14) * .05, 0, 0]; R[2] = [.1, 0, 0]; return [R, 0];
      default: return super.sasaran(t, o);
    }
  }
  /** Tempat keranjang: di atas kepala saat berjalan, di pasir saat Uci menunjuk atau melambai. */
  aturKeranjang(dt) { const atas = ['lari', 'siap', 'tuang'].includes(this.pose); this.kerK += ((atas ? 1 : 0) - this.kerK) * Math.min(1, dt * 9); if (this.kerK > .98 || dt > 1) this.taruh.set(this.pos.x + Math.cos(this.yaw) * .72, 0, this.pos.z - Math.sin(this.yaw) * .72); this.taruh.y = lantai(this.taruh.x, this.taruh.z); this.pukul *= Math.exp(-dt * 10); this.miring += ((this.pose === 'tuang' ? 1 : 0) - this.miring) * Math.min(1, dt * 8); _s.set(0, 1.19 + this.naikB - this.pukul * .12 - this.miring * .05, .02 + this.miring * .42).applyMatrix4(this.g.matrixWorld); this.ker.position.lerpVectors(this.taruh, _s, this.kerK); this.ker.rotation.set(0, 0, 0); this.ker.rotation.order = 'YXZ'; this.ker.rotation.y = this.yaw; this.ker.rotation.x = this.miring * 1.15; this.ker.scale.setScalar(1 + this.pukul * .08); this.ker.updateMatrixWorld(); }
  isi(i, out) { const a = i * 2.4 + .4, r = i % 6 ? .20 : .02; return out.set(Math.cos(a) * r, .22 + Math.floor(i / 6) * .12 + (i % 2) * .03, Math.sin(a) * r).applyMatrix4(this.ker.matrixWorld); }
  /** Bergerak menuju (x,z) dengan laju k. Mengembalikan sisa jarak. */
  ke(x, z, k, dt, hadap) {
    const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), l = Math.min(d, k * dt), gerak = d > .16; if (d > .02) { this.pos.x += dx / d * l; this.pos.z += dz / d * l; } this.lariT = gerak ? .12 : Math.max(0, this.lariT - dt); const y = gerak ? Math.atan2(dx, dz) : hadap ?? this.yaw; this.yaw += Math.atan2(Math.sin(y - this.yaw), Math.cos(y - this.yaw)) * Math.min(1, dt * 11);
    if (gerak) { this.langkah += l; if (this.langkah > .42) { this.langkah = 0; this.sisi = -(this.sisi || 1); jejak(this.pos.x + Math.cos(this.yaw) * .11 * this.sisi, this.pos.z - Math.sin(this.yaw) * .11 * this.sisi, this.yaw); this.menapak = true; } } return d;
  }
  gambar(dt, t) { this.riang = Math.max(0, (this.riang || 0) - dt); const y = tinggi(this.pos.x, this.pos.z) + Math.max(-.12, galian(this.pos.x, this.pos.z)); this.pos.y += (y - this.pos.y) * Math.min(1, dt * 16); this.g.position.copy(this.pos); this.g.position.y += Math.abs(Math.sin(this.riang * 8)) * .26 * Math.min(1, this.riang * 2); this.g.rotation.y = this.yaw; this.maju(dt, t, { by: 1, naik: .5, angin: _s.set(.06, 0, .05) }); this.aturKeranjang(dt); }
}
