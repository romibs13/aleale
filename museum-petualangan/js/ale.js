// Ale-ale yang dikumpulkan: dua cangkang berengsel, butir mutiara, pendar, dan riak di tanah.
// Bentuk dan warnanya mengikuti foto/aleale.webp: luar cokelat madu bergaris tumbuh, dalam putih dengan semburat ungu.
import * as THREE from 'three';
import { U, rias, jepit, campur, halus } from './dunia.js';

const V3 = THREE.Vector3, L = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const DALAM = .33, JAUH = 62;

/** Tepi cangkang dalam bidang x-z: engsel di (0,0), membulat dan melebar ke depan. */
const tepi = a => { const s = Math.sin(a), c = Math.cos(a); return [c * .70 * (1 + .20 * s - .10 * s * s) + .05 * c * c, .48 + s * (.50 - .05 * c)]; };

/** Satu belahan cangkang berbentuk mangkuk. aK = (umur garis tumbuh, sisi dalam, jari-jari, arah engsel..depan). */
function geoCangkang(na = 34) {
  const baris = []; for (let i = 0; i <= 10; i++) baris.push([Math.sin(i / 10 * Math.PI / 2) ** .92, 1, 0]);
  baris.push([.985, -1, 0], [.95, -1, 1]); for (let i = 1; i <= 6; i++) baris.push([.95 * Math.cos(i / 6 * Math.PI / 2), .84, 1]);
  const jari = []; for (let i = 0; i < 180; i++) { const [x, z] = tepi(i / 180 * Math.PI * 2); jari.push([Math.atan2(x, z), Math.hypot(x, z)]); }
  const tumbuh = (x, z) => { const h = Math.atan2(x, z), d = Math.hypot(x, z); let b = 9, r = 1; for (const [q, w] of jari) { const e = Math.abs(q - h); if (e < b && w > .12) { b = e; r = w; } } return Math.min(d / r, 1); };
  const P = [], K = [], I = [];
  for (const [r, k, sisi] of baris) for (let j = 0; j < na; j++) {
    const a = j / na * Math.PI * 2, [ex, ez] = tepi(a), naik = k < 0 ? 0 : Math.max(1 - r * r, 0), x = ex * r + .05 * naik, z = .50 + (ez - .50) * r - (k < 0 ? 0 : sisi ? .15 : .27) * naik * naik;
    const y = k < 0 ? (sisi ? .012 : .022) : -DALAM * k * Math.pow(naik, .58) * (1 - .10 * Math.sin(a) * r);
    P.push(x, y, z); K.push(tumbuh(x, ez * r * .5 + .5 * z), sisi, r, Math.sin(a));
  }
  for (let i = 0; i < baris.length - 1; i++) for (let j = 0; j < na; j++) { const a = i * na + j, b = i * na + (j + 1) % na, c = a + na, d = b + na; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeVertexNormals(); return g;
}

const matCangkang = () => rias(new THREE.MeshLambertMaterial(), {
  uniforms: { uUtuh: { value: 1 } }, rim: .9,
  vPars: 'attribute vec4 aK; attribute vec2 aI; varying vec4 vK; varying vec2 vI;', vBody: 'vK = aK; vI = aI;', fPars: 'varying vec4 vK; varying vec2 vI;',
  warna: `{ float g = vK.x, gr = g + sin(vK.w*5.+g*9.)*.006;
    float ring = sin(gr*66.), alur = smoothstep(.35,.95,ring), punggung = smoothstep(.2,.9,sin(gr*66.-1.9)), pita = smoothstep(.30,.80,.5+.5*sin(gr*17.+1.1+sin(vK.w*3.)*.35));
    vec3 luar = mix(${L('#f3dfb8')}, ${L('#c79a66')}, smoothstep(.10,.80,g)); luar = mix(luar, ${L('#8a5a3c')}, pita*.50); luar *= 1.-alur*vec3(.34,.38,.40); luar *= 1.+punggung*.16; luar = mix(luar, ${L('#75587e')}, smoothstep(.80,1.,vK.z)*.62); luar = mix(luar, ${L('#8b7590')}, smoothstep(.17,.03,g)*.55);
    vec3 dalam = ${L('#fff6ea')}; dalam = mix(dalam, ${L('#8a62b0')}, smoothstep(.62,.96,vK.z)*(.34+.46*smoothstep(.6,-.9,vK.w))); dalam = mix(dalam, ${L('#ffd9c4')}, (1.-smoothstep(.0,.6,vK.z))*.5);
    diffuseColor.rgb = mix(luar, dalam, step(.5, vK.y)); }`,
  akhir: `{ vec3 V = normalize(vViewPosition), S = normalize((viewMatrix*vec4(uSurya,0.)).xyz); float fr = 1.-saturate(dot(V,normal)), d = step(.5,vK.y);
    outgoingLight += diffuseColor.rgb*mix(.20,.24,d);
    float sp = pow(saturate(dot(normal,normalize(S+V))), 46.); outgoingLight += vec3(1.,.93,.8)*sp*mix(.75,.35,d);
    vec3 pel = .5+.5*cos(6.283*(fr*1.1+vK.x*.7+vec3(0.,.33,.67))); outgoingLight += pel*d*(.05+.30*fr*fr);
    outgoingLight += vec3(1.,.62,.22)*d*vI.x*(1.-smoothstep(.05,.85,vK.z))*.55; outgoingLight += vec3(1.,.8,.45)*vI.y; }`
});
const matMutiara = () => rias(new THREE.MeshLambertMaterial(), {
  uniforms: { uUtuh: { value: 1 } }, vPars: 'attribute vec2 aI; varying vec2 vI;', vBody: 'vI = aI;', fPars: 'varying vec2 vI;', warna: `diffuseColor.rgb = ${L('#ffc65a')};`,
  akhir: `{ vec3 V = normalize(vViewPosition), S = normalize((viewMatrix*vec4(uSurya,0.)).xyz); float fr = 1.-saturate(dot(V,normal)); vec3 pel = .5+.5*cos(6.283*(fr*.9+vec3(.02,.30,.62)));
    outgoingLight = mix(outgoingLight, vec3(1.30,.78,.24), .35+.30*vI.x) + pel*fr*.40 + vec3(1.3)*pow(saturate(dot(normal,normalize(S+V))), 60.) + vec3(1.,.8,.45)*vI.y; }`
});

const _m = new THREE.Matrix4(), _q = new THREE.Matrix4(), _p = new V3(), _s = new V3(), _r = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), GESER = new THREE.Matrix4().makeTranslation(0, .10, -.48), BALIK = new THREE.Matrix4().makeRotationZ(Math.PI);

export class KawananAle {
  /** titik: letak tiap ale-ale. lantai: tinggi tanah di bawahnya, atau null bila terlalu jauh. */
  constructor(scene, titik, lantai) {
    const n = this.n = titik.length; this.titik = titik; this.lantai = lantai; this.s = titik.map((_, i) => ({ b: .4, v: 0, dekat: 0, yaw: i * 1.7, u: 0, kilat: 0, a: new V3(), sudut: 0, jari: 0 }));
    const inst = (geo, mat, k) => { const m = new THREE.InstancedMesh(geo, mat, n * k); geo.setAttribute('aI', this[k > 1 ? 'iC' : 'iM'] = new THREE.InstancedBufferAttribute(new Float32Array(n * k * 2), 2)); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
    this.cangkang = inst(geoCangkang(), matCangkang(), 2); this.cangkang.castShadow = true; this.mutiara = inst(new THREE.IcosahedronGeometry(.185, 3), matMutiara(), 1);
    // pendar di belakang cangkang, dengan kilau bintang yang sesekali muncul
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.hP = new Float32Array(n * 3), 3)); g.setAttribute('aH', new THREE.BufferAttribute(this.hA = new Float32Array(n * 3), 3));
    this.pendar = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uP: { value: 500 }, uMalam: U.uMalam },
      vertexShader: 'attribute vec3 aH; varying vec3 vH; uniform float uP; void main(){ vH=aH; vec4 q=modelViewMatrix*vec4(position,1.); q.z-=.55; gl_PointSize=aH.x*uP/-q.z; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'varying vec3 vH; uniform float uMalam; void main(){ vec2 p=(gl_PointCoord-.5)*2.; float d=length(p), h=pow(max(1.-d,0.),2.2)*(.30+.25*uMalam); float c=cos(vH.z*1.3), s=sin(vH.z*1.3); p=mat2(c,-s,s,c)*p; float b=max(0.,1.-d)*(.012/(abs(p.x)+.012)+.012/(abs(p.y)+.012))*vH.z; gl_FragColor=vec4((vec3(1.25,.80,.32)*h*1.25+vec3(1.5,1.3,.95)*b)*vH.y,1.); }' }));
    this.pendar.frustumCulled = false; this.pendar.renderOrder = 6; scene.add(this.pendar);
    // riak cahaya di tanah, seperti air yang disentuh
    const rg = new THREE.CircleGeometry(1.15, 28); rg.rotateX(-Math.PI / 2); rg.setAttribute('aI', this.iR = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2));
    this.riak = new THREE.InstancedMesh(rg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uT: U.uT },
      vertexShader: 'attribute vec2 aI; varying vec2 vP, vI; void main(){ vP=position.xz/1.15; vI=aI; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vP, vI; uniform float uT; void main(){ float d=length(vP), a=0.; for(int i=0;i<2;i++){ float f=fract(uT*.42+vI.y+float(i)*.5); a+=smoothstep(.07,0.,abs(d-f))*(1.-f)*(1.-f)*1.5; } a+=pow(max(1.-d,0.),2.)*.35; gl_FragColor=vec4(1.35,.95,.42,clamp(a*vI.x,0.,.85)); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), n);
    this.riak.frustumCulled = false; this.riak.count = 0; this.riak.renderOrder = 2; scene.add(this.riak);
  }
  /** Mulai gerakan diambil: menutup, melompat, lalu berpusar ke pemain. */
  ambil(i, pemain) { const s = this.s[i]; s.u = .0001; s.a.copy(this.titik[i]); s.kilat = 1; s.sudut = Math.atan2(s.a.x - pemain.x, s.a.z - pemain.z); s.jari = Math.hypot(s.a.x - pemain.x, s.a.z - pemain.z); }
  maju(dt, T, o) {
    let nc = 0, nm = 0, nr = 0; const { pemain, cam, sudah, tenang, jejak, sampai } = o, C = this.iC.array, M = this.iM.array, R = this.iR.array, pg = this.pendar.geometry; dt = Math.min(dt, .05);
    for (let i = 0; i < this.n; i++) {
      const s = this.s[i], t = this.titik[i]; if (sudah.has(i) && !s.u) continue;
      const jk = Math.hypot(t.x - cam.x, t.z - cam.z); if (jk > JAUH && !s.u) continue;
      const d = Math.hypot(t.x - pemain.x, t.y - pemain.y - .8, t.z - pemain.z), ds = halus(7.5, 3, d); s.dekat += (ds - s.dekat) * (1 - Math.exp(-dt * 6)); s.kilat = Math.max(0, s.kilat - dt * 4.5);
      let sk = halus(JAUH, JAUH - 8, jk) || (s.u ? 1 : 0), miring = .46, guling = Math.sin(T * 1.3 + i) * .07, buka;
      // cangkang terbuka dan bernapas pelan. Sesekali mengatup sebentar. Saat pemain dekat, terbuka penuh dan menghadap pemain.
      const f = (T * .23 + i * .37) % 1, intip = Math.exp(-Math.pow((f - .5) * 17, 2)); buka = .98 + .06 * Math.sin(T * 1.7 + i) - .74 * intip; buka = campur(buka, 1.16 + .06 * Math.sin(T * 5), s.dekat);
      const arah = Math.atan2(cam.x - t.x, cam.z - t.z), putar = arah + Math.sin(T * .8 + i * 2.1) * .72; let beda = (s.dekat > .35 ? arah + Math.sin(T * 1.6) * .16 : putar) - s.yaw; beda -= Math.round(beda / 6.2832) * 6.2832; s.yaw += beda * (1 - Math.exp(-dt * 4)); let yaw = s.yaw;
      _p.copy(t); _p.y += tenang ? 0 : Math.sin(T * 1.9 + i * 1.3) * .09 + Math.abs(Math.sin(T * 5.2)) * .10 * s.dekat;
      if (s.u) {
        s.u = Math.min(1, s.u + dt / (tenang ? .4 : .95)); const u = s.u, k = halus(.20, 1, u), l = halus(0, .24, u); buka = u < .5 ? 0 : campur(0, .9, halus(.5, .8, u)); s.v -= u < .2 ? dt * 30 : 0;
        if (tenang) { _p.lerpVectors(s.a, _s.set(pemain.x, pemain.y + 1.6, pemain.z), u * u); }
        else { const a = s.sudut + k * k * 7.4, r = campur(s.jari, 0, k * k) + Math.sin(k * Math.PI) * .75; _p.set(campur(s.a.x, pemain.x + Math.sin(a) * r, Math.min(1, k * 4)), campur(s.a.y, pemain.y + 2.35, k) + l * (1 - k) * .75, campur(s.a.z, pemain.z + Math.cos(a) * r, Math.min(1, k * 4))); yaw = s.yaw + k * 13; if (k > .05) jejak?.(_p); }
        sk = (1 + .32 * Math.sin(l * Math.PI)) * campur(1, .42, k); miring = campur(.34, .1, l);
        if (u >= 1) { s.u = 0; sampai?.(i, _p.clone()); continue; }
      }
      // engsel memakai pegas supaya gerak bukanya memantul sedikit
      s.v += ((buka - s.b) * 130 - s.v * 11) * dt; s.b += s.v * dt; if (s.b < 0) { s.b = 0; s.v *= -.25; }
      _r.setFromEuler(_e.set(miring, yaw, guling)); const z = .74 * sk; _m.compose(_p, _r, _s.set(z, z, z)).multiply(GESER);
      const nyala = jepit(s.b, 0, 1) * (.55 + .45 * s.dekat);
      _q.copy(_m); this.cangkang.setMatrixAt(nc, _q); C[nc * 2] = nyala; C[nc * 2 + 1] = s.kilat * .8; nc++;
      _q.makeRotationX(-s.b * 1.12).premultiply(_m).multiply(BALIK); this.cangkang.setMatrixAt(nc, _q); C[nc * 2] = nyala; C[nc * 2 + 1] = s.kilat * .8; nc++;
      const lo = s.dekat * .10 * (1 + Math.sin(T * 5.2 + 1)); _q.makeTranslation(0, -.10 + lo, .47).premultiply(_m); this.mutiara.setMatrixAt(nm, _q); M[nm * 2] = nyala; M[nm * 2 + 1] = s.kilat * .6;
      const bint = Math.max(Math.pow(Math.max(0, Math.sin(T * 1.45 + i * 2.4)), 14), s.u ? .9 : 0); this.hP.set([_p.x, _p.y + .08, _p.z], nm * 3); this.hA.set([2.1 * sk * (1 + .16 * s.dekat), (.55 + .45 * jepit(s.b, 0, 1)) * Math.min(1, sk), bint], nm * 3); nm++;
      if (this.lantai[i] !== null && !s.u && jk < 34) { _q.makeTranslation(t.x, this.lantai[i] + .05, t.z); this.riak.setMatrixAt(nr, _q); R[nr * 2] = (.42 + .5 * s.dekat) * halus(34, 24, jk); R[nr * 2 + 1] = i * .37 % 1; nr++; }
    }
    this.cangkang.count = nc; this.mutiara.count = nm; this.riak.count = nr; pg.setDrawRange(0, nm); this.cangkang.visible = this.mutiara.visible = this.pendar.visible = nm > 0; this.riak.visible = nr > 0;
    for (const a of [this.cangkang.instanceMatrix, this.mutiara.instanceMatrix, this.riak.instanceMatrix, this.iC, this.iM, this.iR, pg.attributes.position, pg.attributes.aH]) a.needsUpdate = true;
  }
}
