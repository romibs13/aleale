// Efek Pangkak Gasing: debu dan serpih, jejak paksi di tanah, gelombang benturan, lingkar bidik, dan angin di sekeliling gasing.
import * as THREE from 'three';
import { U, jepit, campur } from '../../js/dunia.js';
const V3 = THREE.Vector3, { sin, cos, exp, random, sqrt, min, max, hypot, PI } = Math, TAU = PI * 2, tC = new THREE.Color();
const CAHAYA = 'uniform float uMalam, uSenja; vec3 terang(vec3 c){ return c*mix(mix(vec3(1.12,1.05,.96), vec3(1.25,.86,.62), uSenja), vec3(.62,.46,.38), uMalam); }';
const uCahaya = () => ({ uMalam: U.uMalam, uSenja: U.uSenja });

/** Butiran: jenis 0 kabut debu, 1 serpih kayu, 2 percik terang, 3 kertas sorak. */
export class Butir {
  constructor(scene, n = 700) {
    this.n = n; this.i = 0; const z = k => new Float32Array(n * k); Object.assign(this, { p: z(3), v: z(3), c: z(3), s: z(4), h: z(1), l: z(1), g: z(1), d: z(1), lantai: -99 }); this.uPx = { value: 700 };
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('aS', new THREE.BufferAttribute(this.s, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...uCahaya(), uPx: this.uPx, uNoise: U.uNoise },
      vertexShader: 'attribute vec3 aC; attribute vec4 aS; uniform float uPx; varying vec3 vC; varying vec4 vS; void main(){ vC = aC; vS = aS; vec4 p = viewMatrix*vec4(position,1.); gl_Position = aS.z > 0. ? projectionMatrix*p : vec4(2.,2.,2.,1.); float k = aS.y < .5 ? 1.7-aS.z*.9 : 1.; gl_PointSize = clamp(aS.x*k*uPx/max(-p.z,.08), 1.5, 260.); }',
      fragmentShader: `varying vec3 vC; varying vec4 vS; uniform sampler2D uNoise; ${CAHAYA} void main(){ vec2 q = gl_PointCoord-.5; float l = length(q)*2., L = vS.z; if (l > 1.) discard; vec3 c = vC; float a;
        if (vS.y < .5) { float n = texture2D(uNoise, gl_PointCoord*.23 + vS.w).r*.6 + texture2D(uNoise, gl_PointCoord*.61 + vS.w*1.7).g*.4; a = smoothstep(1.,.15,l + (n-.5)*1.1)*min(1.,(1.-L)*9.)*L*sqrt(L)*.62; c = terang(c*(.80 - .45*q.y + .25*(n-.4))); }
        else if (vS.y < 1.5) { float w = vS.w*6.28 + (1.-L)*14.*(vS.w-.5); vec2 r = mat2(cos(w),-sin(w),sin(w),cos(w))*q; if (abs(r.x) > .46 || abs(r.y) > .13+.05*sin(r.x*9.)) discard; a = min(1.,L*4.); c = terang(c*(.75+.5*step(0.,r.y))); }
        else if (vS.y < 2.5) { a = pow(1.-l,2.)*min(1.,L*3.); gl_FragColor = vec4(c*a*2.6, 0.); return; }
        else { float w = vS.w*6.28 + (1.-L)*9.; vec2 r = mat2(cos(w),-sin(w),sin(w),cos(w))*q; float t = cos((1.-L)*26.+vS.w*40.); if (abs(r.x) > .40 || abs(r.y) > .28*abs(t)+.03) discard; a = min(1.,L*5.); c = terang(c*(.72+.38*t)); }
        gl_FragColor = vec4(c*a, a); }` });
    const j = this.jala = new THREE.Points(g, m); j.frustumCulled = false; j.renderOrder = 7; scene.add(j);
  }
  /** o: {n, jenis, warna, cepat, naik, arah: V3, sebar, ukuran, hidup, g, hambat} */
  sembur(x, y, z, o) { const w = [].concat(o.warna || '#fff'); for (let k = 0; k < o.n; k++) { const i = this.i = (this.i + 1) % this.n, a = random() * TAU, q = (o.cepat || 0) * (.3 + random() * .7), s = o.sebar || 0, b = random() * TAU, e = sqrt(random()) * s, j = i * 3; this.p[j] = x + cos(b) * e; this.p[j + 1] = y + random() * s * .3; this.p[j + 2] = z + sin(b) * e; this.v[j] = cos(a) * q + (o.arah?.x || 0) * (.5 + random() * .8); this.v[j + 1] = (o.naik || 0) * (.4 + random() * .8); this.v[j + 2] = sin(a) * q + (o.arah?.z || 0) * (.5 + random() * .8); tC.set(w[random() * w.length | 0]); const t = .85 + random() * .3; this.c[j] = tC.r * t; this.c[j + 1] = tC.g * t; this.c[j + 2] = tC.b * t; this.s[i * 4] = (o.ukuran || .1) * (.6 + random() * .8); this.s[i * 4 + 1] = o.jenis || 0; this.s[i * 4 + 3] = random(); this.h[i] = this.l[i] = (o.hidup || 1) * (.6 + random() * .7); this.g[i] = o.g || 0; this.d[i] = o.hambat ?? 1.2; } }
  maju(dt) { const { p, v, h, l, g, d, s } = this; for (let i = 0; i < this.n; i++) { if (h[i] > 0) { h[i] -= dt; const j = i * 3, k = exp(-d[i] * dt); v[j] *= k; v[j + 1] = v[j + 1] * k - g[i] * dt; v[j + 2] *= k; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; if (g[i] > 0 && p[j + 1] < this.lantai + .012) { p[j + 1] = this.lantai + .012; v[j + 1] *= -.28; v[j] *= .5; v[j + 2] *= .5; } } s[i * 4 + 2] = h[i] > 0 ? h[i] / l[i] : 0; } for (const k of ['position', 'aC', 'aS']) this.geo.attributes[k].needsUpdate = true; }
}

/** Goresan yang ditinggalkan paksi di tanah liat; memudar perlahan. */
export class Jejak {
  constructor(scene, warna = '#5e3a20', n = 150) {
    this.n = n; this.P = new Float32Array(n * 2 * 3); this.A = new Float32Array(n * 2 * 2); this.i = 0; this.lama = new V3(9e9, 0, 0); const g = this.geo = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < n; i++) { const a = i * 2, b = (i + 1) % n * 2; ix.push(a, b, a + 1, a + 1, b, b + 1); this.A[i * 4 + 2] = 1; }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(this.A, 2)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { ...uCahaya(), uC: { value: new THREE.Color(warna) } }, vertexShader: 'attribute vec2 aA; varying vec2 vA; void main(){ vA = aA; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vA; uniform vec3 uC; ${CAHAYA} void main(){ float e = 1.-abs(vA.x*2.-1.), a = vA.y*smoothstep(0.,.5,e); if (a < .01) discard; gl_FragColor = vec4(terang(uC)*mix(1.9,.8,smoothstep(.1,.6,e)), a*.62); }` });
    this.jala = new THREE.Mesh(g, m); this.jala.frustumCulled = false; this.jala.renderOrder = .95; scene.add(this.jala);
  }
  bersih() { for (let i = 0; i < this.n * 2; i++) this.A[i * 2 + 1] = 0; this.lama.set(9e9, 0, 0); this.geo.attributes.aA.needsUpdate = true; }
  /** p: letak paksi, atau null bila gasing tidak menyentuh tanah. */
  maju(dt, p, y, kuat = 1) { const A = this.A, k = exp(-dt * .42); for (let i = 0; i < this.n * 2; i++) A[i * 2 + 1] *= k; if (p) { const dx = p.x - this.lama.x, dz = p.z - this.lama.z, d = hypot(dx, dz); if (d > .022) { const putus = d > .5, w = .0075 + .0045 * random(), nx = putus ? 0 : -dz / d * w, nz = putus ? 0 : dx / d * w, i = this.i = (this.i + 1) % this.n; this.P.set([p.x + nx, y + .013, p.z + nz, p.x - nx, y + .013, p.z - nz], i * 6); A[i * 4 + 1] = A[i * 4 + 3] = putus ? 0 : kuat; const q = (i + 1) % this.n; A[q * 4 + 1] = A[q * 4 + 3] = 0; this.lama.copy(p); } } else this.lama.set(9e9, 0, 0); this.geo.attributes.position.needsUpdate = this.geo.attributes.aA.needsUpdate = true; }
}

const datar = () => new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2);
/** Gelombang debu tipis yang melebar di tanah dan kilat singkat di titik benturan. */
export class Kejut {
  constructor(scene) { const u = this.u = { uK: { value: 0 }, uA: { value: 0 }, uNoise: U.uNoise, ...uCahaya() }; this.j = new THREE.Mesh(datar(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, vertexShader: 'varying vec2 v; void main(){ v = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float uK, uA; uniform sampler2D uNoise; ${CAHAYA} void main(){ float l = length(v), n = texture2D(uNoise, v*.35 + uA).r; float r = l - uK*.86 + (n-.5)*.16, a = smoothstep(-.20,0.,r)*smoothstep(.05,0.,r)*pow(1.-uK,1.3)*uA*(.45+.55*n); if (a < .01) discard; gl_FragColor = vec4(terang(vec3(.94,.82,.63)), a*.72); }` })); this.j.renderOrder = 1.2; this.j.visible = false; scene.add(this.j); this.t = 9;
    const k = this.kilat = new THREE.Sprite(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: this.uk = { uA: { value: 0 }, uP: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv*2.-1.; vec4 p = modelViewMatrix*vec4(0.,0.,0.,1.); p.xy += position.xy*length(modelMatrix[0].xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec2 v; uniform float uA, uP; void main(){ float l = length(v), a = atan(v.y,v.x), s = pow(abs(cos(a*2.+uP)),14.) + .7*pow(abs(cos(a*3.5+uP*2.)),22.); float t = max(1.-l,0.), c = t*t*t*(.25 + s*1.5) + smoothstep(.16,.0,l)*.9; gl_FragColor = vec4(vec3(1.,.66,.28)*c*uA, 1.); }' })); k.renderOrder = 9; k.visible = false; scene.add(k); }
  pukul(x, y, z, kuat = 1) { this.t = 0; this.kuat = kuat; this.j.position.set(x, y + .016, z); this.j.scale.setScalar(.7 + kuat * 1.0); this.kilat.position.set(x, y + .14, z); this.kilat.scale.setScalar(.25 + kuat * .42); this.uk.uP.value = random() * 6; this.j.visible = this.kilat.visible = true; }
  maju(dt) { if (this.t > 1) { this.j.visible = this.kilat.visible = false; return; } this.t += dt * 1.5; this.u.uK.value = 1 - (1 - min(1, this.t)) ** 2.4; this.u.uA.value = min(1, this.kuat); this.uk.uA.value = max(0, 1 - this.t * 4.2) * min(1.2, this.kuat); }
}

/** Lingkar bidik di tanah. lebar: jari-jari sebaran saat ini (meter). */
export class Bidikan {
  constructor(scene) { this.u = { uL: { value: .3 }, uA: { value: 0 }, uT: U.uT, uS: { value: 0 } }; this.j = new THREE.Mesh(datar(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: this.u, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float uL, uA, uT, uS; float cincin(float l, float r, float w){ float f = fwidth(l)*1.2; return smoothstep(w+f, w, abs(l-r)); } void main(){ float l = length(v), a = atan(v.y,v.x), k = smoothstep(.20,.09,uL); vec3 w = mix(vec3(1.,.93,.80), vec3(1.,.70,.16), k); float o = cincin(l,uL,.011)*1. + smoothstep(uL,uL-.10,l)*.0 + step(l,uL)*.13;
      float g = cincin(l,uL+.055,.016)*step(.72,abs(cos(a*2. + uT*.9))); o = max(o, g); o = max(o, smoothstep(.022+fwidth(l),.022,l)); float s = cincin(l, uL+.055+uS*.5, .008)*uS; float by = cincin(l,uL,.026)*.42*(1.-o); gl_FragColor = vec4(mix(vec3(.13,.05,.02), w*1.25, clamp(o+s,0.,1.)), max(max(o,by),s)*uA); }` })); this.j.renderOrder = 6; this.j.visible = false; scene.add(this.j); }
  pasang(x, y, z, lebar, a) { this.j.visible = a > .01; this.j.position.set(x, y + .03, z); this.u.uL.value = lebar; this.u.uA.value = a; }
}

/** Alur angin tipis yang berputar bersama gasing cepat, dan debu halus di paksinya. */
export class Angin {
  constructor(scene) { this.u = { uA: { value: 0 }, uP: { value: 0 }, uNoise: U.uNoise, ...uCahaya() }; const g = new THREE.CylinderGeometry(1, .62, .34, 48, 1, true); this.j = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'varying vec2 v; varying float vN; void main(){ v = uv; vec4 p = modelViewMatrix*vec4(position,1.); vN = abs(dot(normalize(normalMatrix*vec3(normal.x,0.,normal.z)), normalize(p.xyz))); gl_Position = projectionMatrix*p; }', fragmentShader: `varying vec2 v; varying float vN; uniform float uA, uP; uniform sampler2D uNoise; ${CAHAYA} void main(){ float x = v.x + uP*.159155, y = v.y; float n = texture2D(uNoise, vec2(x*1. + y*.10, y*.33 + .13)).r, m = texture2D(uNoise, vec2(x*2. - y*.18, y*.62 + .5)).g; float a = smoothstep(.56,.74, n*.6+m*.4)*smoothstep(0.,.35,y)*smoothstep(1.,.62,y)*smoothstep(.10,.55,vN)*uA; if (a < .01) discard; gl_FragColor = vec4(terang(vec3(1.,.92,.78)), a*.50); }` })); this.j.renderOrder = 6.5; this.j.visible = false; scene.add(this.j); }
  maju(dt, g) { const s = g && g.keadaan === 'putar' && g.akar.visible ? jepit((g.s - .22) * 1.5, 0, 1) : 0; this.j.visible = s > .02; if (!this.j.visible) return; this.u.uA.value = s; this.u.uP.value += dt * campur(5, 15, s); this.j.position.copy(g.p); this.j.position.y += g.yPing * .95; const k = g.R * 1.55; this.j.scale.set(k, k * 1.4, k); }
}
