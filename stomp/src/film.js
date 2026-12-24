// The "film look": one shared light model, soft shadows, haze, depth blur, glow and grading.
import * as T from '../../lib/three.module.js';
import { bakedBytes } from './bake.js';
export { T };
const v3 = (x, y, z) => new T.Vector3(x, y, z), un = v => ({ value: v });
export const U = {
  uTime: un(0), uSweep: un(0), uSun: un(v3(-.50, .64, .58).normalize()), uDisc: un(v3(-.015, .185, -1).normalize()), uCam: un(v3(0, 0, 0)), uNoise: un(null),
  uShadow: un(null), uShadowM: un(new T.Matrix4()), uShOn: un(1), uFocus: un(v3(8, .5, 1)), uBlob: un([0, 1, 2, 3].map(() => new T.Vector4(0, 0, 1, 0))), uWind: un(1), uGrade: un(0), uHaze: un(1), uLeafAmt: un(0), uNight: un(0), uLamp: un(v3(0, 0, 0)), uOut: un(0),
};
/* one small tiling texture: RG = pebbly bumps, B = soft clouds, A = fine grain */
export function noiseTexture(N = 256) {
  const t = new T.DataTexture(bakedBytes('noise', () => noiseBytes(N)), N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}
function noiseBytes(N) {
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const d = new Uint8Array(N * N * 4);
  const G = 22, px = [], H = new Float32Array(N * N); for (let i = 0; i < G * G; i++) px.push([rnd(), rnd()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * G, v = y / N * G, a = Math.floor(u), b = Math.floor(v); let f1 = 9, f2 = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = px[((b + j + G) % G) * G + (a + i + G) % G], e = Math.hypot(a + i + .5 + (p[0] - .5) * .75 - u, b + j + .5 + (p[1] - .5) * .75 - v); if (e < f1) { f2 = f1; f1 = e; } else if (e < f2) f2 = e; } H[y * N + x] = Math.min(1, (f2 - f1) * 2.2); }
  const lat = n => { const g = Float32Array.from({ length: n * n }, rnd); return (u, v) => { u *= n; v *= n; const a = Math.floor(u), b = Math.floor(v); let s = u - a, t = v - b; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); const q = (i, j) => g[((b + j) % n) * n + (a + i) % n]; return (q(0, 0) * (1 - s) + q(1, 0) * s) * (1 - t) + (q(0, 1) * (1 - s) + q(1, 1) * s) * t; }; };
  const o = [4, 8, 16, 32].map(lat);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, r = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], t = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]; let c = 0, w = .53; for (const f of o) { c += w * f(x / N, y / N); w *= .5; } d[i * 4] = 128 - r * 150 | 0; d[i * 4 + 1] = 128 - t * 150 | 0; d[i * 4 + 2] = Math.min(255, Math.max(0, (c - .5) * 330 + 128)); d[i * 4 + 3] = rnd() * 255; }
  return d;
}
export const DAY = /* glsl */`
uniform float uTime, uSweep, uWind; uniform vec3 uSun, uDisc, uCam; uniform sampler2D uNoise; uniform vec4 uBlob[4];
float dayAt(vec3 w){ float s = clamp((w.z + 90.) / 104., 0., 1.); return smoothstep(0., 1., clamp((uSweep * 1.5 - s) * 2.2, 0., 1.)); }
float blobAt(vec3 w){ float o = 1.; for (int i = 0; i < 4; i++) { float d = length(w.xz - uBlob[i].xy) / uBlob[i].z; o *= 1. - uBlob[i].w * exp(-d * d * 1.6); } return o; }
`;
export const WINDV = /* glsl */`
vec2 windAt(vec2 p){ float g = textureLod(uNoise, p * .012 + vec2(uTime * .022, uTime * .006), 0.).b; float g2 = textureLod(uNoise, p * .05 + vec2(uTime * .07, -uTime * .02), 0.).b; return vec2(g * g * 1.7 + .16, g2 - .5) * uWind; }
`;
export const LIGHT = DAY + /* glsl */`
uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM; uniform float uShOn, uHaze; uniform vec3 uFocus;
struct Srf { vec3 a; vec3 n; vec3 sss; float wrap, spec, gloss, ao, rim, back; };
vec3 lin(vec3 c){ return c * c * (.75 + .25 * c); }
float shadowAt(vec3 w, vec3 n){ vec4 p = uShadowM * vec4(w + n * .035, 1.); vec3 q = p.xyz; if (uShOn < .5 || q.x < .01 || q.x > .99 || q.y < .01 || q.y > .99 || q.z > .999) return 1.;
  float r = 1.15 / float(textureSize(uShadow, 0).x), z = q.z - .0012, s = 0.; float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) * 1.2; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a));
  s += texture(uShadow, vec3(q.xy, z)); s += texture(uShadow, vec3(q.xy + m * vec2(1.6, .5) * r, z)); s += texture(uShadow, vec3(q.xy + m * vec2(-.5, 1.6) * r, z)); s += texture(uShadow, vec3(q.xy + m * vec2(-1.6, -.5) * r, z)); s += texture(uShadow, vec3(q.xy + m * vec2(.5, -1.6) * r, z));
  s *= .2; vec2 e = smoothstep(vec2(.0), vec2(.08), q.xy) * smoothstep(vec2(1.), vec2(.92), q.xy); return mix(1., s, e.x * e.y); }
vec3 skyAt(vec3 d, float day){ float h = clamp(d.y, 0., 1.), k = pow(h, .52); vec3 a = mix(vec3(.93, .80, .84), vec3(.44, .58, .90), smoothstep(0., .62, k)); a = mix(a, vec3(.36, .50, .86), smoothstep(.55, 1., k)); vec3 b = mix(vec3(1.0, .87, .66), vec3(.42, .74, .98), smoothstep(.02, .55, k)); b = mix(b, vec3(.20, .52, .92), smoothstep(.45, 1., k)); return mix(a, b, day); }
vec3 hazeCol(vec3 d, float day){ float g = pow(clamp(dot(d, uDisc), 0., 1.), 6.); vec3 a = vec3(.70, .70, .90), b = mix(vec3(.60, .80, .98), vec3(1.10, .86, .58), g); return mix(a, b, day); }
vec3 tone(vec3 c){ c = 1. - exp(-c * 1.28); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.22); return clamp(c, 0., 1.); }
vec3 enc(vec3 c){ return pow(max(c, 0.), vec3(1. / 1.9)); }
float coc(float d){ return clamp(uFocus.y * abs(d - uFocus.x) / d - .06, 0., 1.) * uFocus.z; }
uniform float uNight, uOut; uniform vec3 uLamp;
const vec3 HC = vec3(-2.2, .30, 2.0); // house centre x, ground floor, open front z
float inHouse(vec3 w){ vec3 d = vec3(abs(w.x - HC.x) - 5.12, max(.2 - w.y, w.y - 6.36), max(-1.06 - w.z, w.z - 2.1)); return (1. - smoothstep(0., .12, max(d.x, d.y))) * (1. - smoothstep(0., .7, d.z)) * (1. - uOut); }
// how much sun comes in through the open front (soft edges that get softer with depth)
float gobo(vec3 w){ float t = max(0., (HC.z - w.z) / uSun.z); vec3 h = w + uSun * t; float c = w.x < HC.x ? -1. : 1., f = w.y > 3.32 ? 3.40 : .30, k = .10 + t * .16; float x = h.x - HC.x - c * 2.58; return smoothstep(-2.5 - k, -2.5 + k, x) * (1. - smoothstep(2.9 - k, 2.9 + k, h.y - f)); }
vec3 roomLit(Srf s, vec3 w, float sh, vec3 gi, float lampk, float baked){ vec3 V = normalize(uCam - w); float nl = dot(s.n, uSun), nv = clamp(dot(s.n, V), 0., 1.), N = uNight; float g = gobo(w);
  float k = clamp((nl + s.wrap) / (1. + s.wrap), 0., 1.) * mix(sh, 1., .06) * mix(.24, 1., g);
  vec3 sunC = mix(vec3(1.0, .82, .60) * 1.55, vec3(.34, .36, .66) * .30, N);
  float up = s.n.y * .5 + .5, fr = clamp(s.n.z * .5 + .5, 0., 1.);
  // soft light of the room itself: open front, pale ceiling, warm floor
  vec3 amb = baked > .5 ? gi : (mix(vec3(.50, .36, .29), vec3(.60, .60, .70), up) * (.38 + .62 * fr) + vec3(.26, .20, .18) * clamp(dot(s.n, V), 0., 1.)) * mix(.66, 1., s.ao) * mix(.35, 1., s.ao) * 1.30;
  vec3 ambN = amb * vec3(.56, .50, .84) * .74; amb = mix(amb, ambN, N);
  vec3 term = mix(s.sss, vec3(1.), smoothstep(0., .55, k)); vec3 c = s.a * (sunC * k * term + amb);
  c += s.a * s.sss * sunC * s.back * (.25 + .75 * sh) * clamp(.6 - nl * .7, 0., 1.) * .8;
  // the lamp: honey light at bedtime, a small glow by day
  { vec3 L = uLamp; if (length(L - w) > 5.5 || (w.y > 3.32) != (L.y > 3.32) || (w.x > HC.x) != (L.x > HC.x)) L = vec3(HC.x + (w.x < HC.x ? -2.58 : 2.58), (w.y > 3.32 ? 3.40 : .30) + 2.3, 1.); vec3 d = L - w; float r = length(d); d /= r; float a = clamp((dot(s.n, d) + .45) / 1.45, 0., 1.) / (.5 + r * r * .42); if (baked > .5) a *= lampk; c += s.a * vec3(1.50, .86, .42) * a * (.06 + 1.30 * N) * s.ao; }
  vec3 H = normalize(uSun + V); float sp = pow(clamp(dot(s.n, H), 0., 1.), s.gloss); c += sunC * sp * s.spec * sh * g * step(0., nl + .1);
  // a broad soft window reflection from the open front: this is what makes things look glazed, not plastic
  vec3 R = reflect(-V, s.n); float win = smoothstep(.15, .75, R.z) * smoothstep(-.35, .25, R.y) * smoothstep(1., .55, abs(R.x)); c += s.spec * win * mix(vec3(.62, .64, .70), vec3(.20, .20, .40), N) * (.22 + .78 * pow(1. - nv, 2.));
  float f2 = pow(1. - nv, 3.2); c += f2 * s.rim * mix(vec3(.62, .52, .46), vec3(.42, .36, .62), N) * s.ao * .62; return c; }
vec3 lit0(Srf s, vec3 w, float sh);
vec3 lit(Srf s, vec3 w, float sh){ float i = inHouse(w); vec3 a = vec3(0.), b = vec3(0.); if (i < .999) a = lit0(s, w, sh); if (i > .001) b = roomLit(s, w, sh, vec3(0.), 1., 0.); return mix(a, b, i); }
vec3 lit0(Srf s, vec3 w, float sh){ vec3 V = normalize(uCam - w); float day = dayAt(w), nl = dot(s.n, uSun), nv = clamp(dot(s.n, V), 0., 1.);
  float d = clamp((nl + s.wrap) / (1. + s.wrap), 0., 1.); float sd = mix(sh, 1., .0); float k = d * sd;
  vec3 sunC = mix(vec3(.40, .47, .74) * .62, vec3(1.0, .80, .53) * 2.15, day), skyC = mix(vec3(.62, .68, .98) * .86, vec3(.50, .70, 1.02) * .60, day), gndC = mix(vec3(.46, .46, .66) * .62, vec3(.80, .68, .32) * .55, day);
  float up = s.n.y * .5 + .5; vec3 amb = mix(gndC, skyC, up) * mix(.35, 1., s.ao) * s.ao;
  // soft fill from the camera side, so faces never go dark
  amb += mix(vec3(.30, .32, .46), vec3(.34, .27, .22), day) * (.35 + .65 * clamp(dot(s.n, normalize(V + vec3(.5, .4, 0.))), 0., 1.)) * s.ao * .62;
  vec3 term = mix(s.sss, vec3(1.), smoothstep(0., .55, k)); vec3 c = s.a * (sunC * k * term + amb);
  c += s.a * s.sss * sunC * s.back * mix(.25, 1., sh) * (.35 + .65 * pow(clamp(dot(-V, uSun) * .5 + .5, 0., 1.), 2.)) * clamp(.6 - nl * .7, 0., 1.);
  vec3 H = normalize(uSun + V); float sp = pow(clamp(dot(s.n, H), 0., 1.), s.gloss); c += sunC * sp * s.spec * sh * step(0., nl + .1);
  float fr = pow(1. - nv, 3.2); vec3 R = vec3(uDisc.x * 1.5, .35, uDisc.z); c += fr * s.rim * (mix(vec3(.55, .60, .92), vec3(1.5, 1.1, .66), day) * (.25 + .9 * clamp(dot(s.n, normalize(R)), 0., 1.)) + skyC * .22) * s.ao; return c; }
vec4 done(vec3 c, vec3 w){ vec3 r = w - uCam; float d = length(r), day = dayAt(w); float f = (1. - inHouse(w)) * (1. - exp(-pow(max(d - 7., 0.) * mix(.0088, .0056, day) * uHaze, 1.25))); f *= mix(1., clamp(1. - (w.y - 2.) * .02, .3, 1.), .6); c = mix(c, hazeCol(r / d, day) * mix(.95, 1.02, day), f); return vec4(enc(tone(c)), coc(d)); }
`;
export const GLV = 300;
let mid = 0;
export function mat(o) { // o: {vs, fs, vary, uniforms, ...}
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...(o.uniforms || {}) }, defines: o.defines || {}, side: o.side ?? T.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? !o.transparent, depthTest: o.depthTest ?? true,
    vertexShader: (o.raw ? '' : DAY + WINDV) + (o.vary || '').replace(/@/g, 'out') + o.vs, fragmentShader: (o.frag0 || '') + LIGHT + (o.vary || '').replace(/@/g, 'in') + '\nlayout(location=0) out highp vec4 O;\n' + o.fs });
  m.name = o.name || 'm' + mid++; if (o.transparent) { m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = o.add ? T.OneFactor : T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; } return m;
}
/* unpack a sculpted mesh */
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export function unpack(j) { const g = new T.BufferGeometry(), q = new Int16Array(bytes(j.p)), p = new Float32Array(j.n * 3); for (let i = 0; i < j.n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = q[i * 4 + k] / 32767 * j.R;
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes(j.nn)), 4, true)); g.setAttribute('color', new T.BufferAttribute(new Uint8Array(bytes(j.c)), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(j.i)), 1));
  if (j.si) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(bytes(j.si)), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(bytes(j.sw)), 4, true)); } if (j.j) { const l = new T.BufferGeometry(); for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new T.BufferAttribute(new Uint16Array(bytes(j.j)), 1)); l.userData = { low: l, full: g }; g.userData.low = l; g.userData.full = g; } return g; }
export const SKINV = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
`;
/* sculpted things: skin with pebbly bumps, soft light through the edges */
export function clay(o = {}) { return mat({ name: o.name || 'clay', uniforms: { uBump: un(o.bump ?? .1), uScale: un(o.scale ?? 1.6), uMat: un(new T.Vector4(o.wrap ?? .35, o.spec ?? .16, o.gloss ?? 22, o.rim ?? .8)), uSss: un(new T.Color(...(o.sss || [1, .55, .42]))), uTint: un(new T.Color(1, 1, 1)), uJelly: un(0), uBack: un(o.back ?? .06), ...(o.uniforms || {}) }, vary: '@ vec3 vW, vN, vR; @ vec4 vC;\n',
  vs: SKINV + `in vec4 color; uniform float uJelly;\n` + (o.vpars || '') + `void main(){ vec3 objectNormal = normal; vec3 transformed = position; ${o.vmove || ''}
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
  vR = position; vC = color; mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = modelMatrix * instanceMatrix;
#endif
  vN = mat3(M) * objectNormal; vec4 w = M * vec4(transformed, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fs: `uniform float uBump, uScale, uBack; uniform vec4 uMat; uniform vec3 uSss, uTint;\n` + (o.fpars || '') + `void main(){ vec3 n = normalize(vN); vec3 a = lin(vC.rgb) * uTint; float ao = vC.a, spec = uMat.y; vec3 b = abs(normalize(cross(dFdx(vR), dFdy(vR)))); b = pow(b, vec3(4.)); b /= b.x + b.y + b.z;
  vec2 g = (texture(uNoise, vR.zy * uScale).rg * b.x + texture(uNoise, vR.xz * uScale).rg * b.y + texture(uNoise, vR.xy * uScale).rg * b.z) - .502; vec3 t = normalize(cross(n, vec3(.13, 1., .21))), bt = cross(n, t); n = normalize(n + (t * g.x + bt * g.y) * uBump * 2.);
  float cl = texture(uNoise, vR.xy * .35 + vR.z * .21).b; a *= .92 + .16 * cl; ${o.surf || ''}
  Srf s = Srf(a, n, uSss, uMat.x, spec, uMat.z, ao, uMat.w, uBack); float sh = ${o.sh || 'shadowAt(vW, normalize(vN))'}; vec3 c = lit(s, vW, sh); ${o.after || ''} O = done(c, vW); }`, ...(o.o || {}) }); }

/* ------------ shadows ------------ */
export class Shadow { constructor(size = 1024) { this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = false; this.cam = new T.OrthographicCamera(-9, 9, 9, -9, .5, 46); this.set(size); this.center = v3(.8, 1.6, 1.2); }
  set(size) { if (this.rt) this.rt.dispose(); const d = new T.DepthTexture(size, size, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.magFilter = d.minFilter = T.LinearFilter; this.rt = new T.WebGLRenderTarget(size, size, { depthTexture: d, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); U.uShadow.value = d; this.dirty = true; }
  add(mesh, vs, uniforms = {}) { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: { ...U, ...uniforms }, vertexShader: DAY + WINDV + SKINV + (vs || `void main(){ vec3 transformed = position;
#ifdef USE_SKINNING
  vec3 objectNormal = vec3(0.);
#include <skinbase_vertex>
#include <skinning_vertex>
#endif
  mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = M * instanceMatrix;
#endif
  gl_Position = projectionMatrix * viewMatrix * M * vec4(transformed, 1.); }`), fragmentShader: 'out highp vec4 O; void main(){ O = vec4(1.); }', colorWrite: false });
    const GE = mesh.geometry.userData?.low || mesh.geometry; let t; if (mesh.isSkinnedMesh) { t = new T.SkinnedMesh(GE, m); t.skeleton = mesh.skeleton; t.bindMatrix = mesh.bindMatrix; t.bindMatrixInverse = mesh.bindMatrixInverse; } else if (mesh.isInstancedMesh) { t = new T.InstancedMesh(mesh.geometry, m, mesh.count); t.instanceMatrix = mesh.instanceMatrix; } else t = new T.Mesh(GE, m);
    t.matrixAutoUpdate = false; t.matrixWorldAutoUpdate = false; t.matrixWorld = mesh.matrixWorld; t.frustumCulled = false; t.userData.src = mesh; this.scene.add(t); mesh.userData.shadow = t; return t; }
  remove(mesh) { const t = mesh.userData.shadow; if (t) { this.scene.remove(t); t.material.dispose(); } }
  render(r) { this.dirty = false; const c = this.cam, s = U.uSun.value; c.position.copy(this.center).addScaledVector(s, 22); c.lookAt(this.center); c.updateMatrixWorld(); c.updateProjectionMatrix(); for (const t of this.scene.children) { let v = true, p = t.userData.src; while (p) { v = v && p.visible && !(this.far && p.userData.near); p = p.parent; } t.visible = v; }
    U.uShadowM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c); } }

/* ------------ finishing: depth blur, glow, grade ------------ */
export class Finish { constructor(r) { this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new T.Scene(); this.sc.add(this.q); this.dof = true; this.samples = 4;
    const V = 'out vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', P = (fs, u) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: 'in vec2 v; out highp vec4 O;\n' + fs, uniforms: u, depthTest: false, depthWrite: false });
    this.down = P(`uniform sampler2D t; uniform vec2 p; void main(){ vec4 s = vec4(0.); for (int i = 0; i < 4; i++) { vec4 c = texture(t, v + (vec2(i & 1, i >> 1) - .5) * 2. * p); float w = c.a + .004; s += vec4(c.rgb * w, w); } O = vec4(s.rgb / s.a, s.a * .25); }`, { t: un(null), p: un(new T.Vector2()) });
    this.blur = P(`uniform sampler2D t; uniform vec2 p; void main(){ vec4 s = vec4(0.); float W = 0.; float w[5] = float[5](.227, .194, .122, .054, .016); for (int i = -4; i <= 4; i++) { vec4 c = texture(t, v + p * float(i) * 1.25); float k = w[abs(i)]; s.rgb += c.rgb * k * (c.a + .004); W += k * (c.a + .004); s.a += c.a * k; } O = vec4(s.rgb / W, s.a); }`, { t: un(null), p: un(new T.Vector2()) });
    this.bright = P(`uniform sampler2D t; uniform vec2 p; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec3 c = texture(t, v + (vec2(i & 1, i >> 1) - .5) * 4. * p).rgb; float l = max(c.r, max(c.g, c.b)); s += c * smoothstep(.80, 1., l) * smoothstep(.55, .95, dot(c, vec3(.4, .5, .1))); } O = vec4(s * .25, 1.); }`, { t: un(null), p: un(new T.Vector2()) });
    this.last = P(`uniform sampler2D t, b, g; uniform float uDof, uVig, uGlow, uAsp; uniform vec4 uFlash; void main(){ vec4 c = texture(t, v); vec4 q = texture(b, v); vec3 s = c.rgb; if (uDof > .5) { float k = smoothstep(.02, .5, max(c.a, q.a * .55 * step(.02, c.a))); s = mix(s, q.rgb, k); } vec3 gl = texture(g, v).rgb; s = 1. - (1. - s) * (1. - gl * uGlow);
      s = mix(s, s * s * (3. - 2. * s), .42); vec2 e = v - .5; float vg = 1. - uVig * smoothstep(.25, .95, dot(e, e) * 2.2); s *= mix(vec3(.80, .78, .92), vec3(1.), vg); s = mix(s, uFlash.rgb, uFlash.a); s += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 190.; O = vec4(s, 1.); }`, { t: un(null), b: un(null), g: un(null), uDof: un(1), uVig: un(.55), uGlow: un(.38), uAsp: un(1), uFlash: un(new T.Vector4(1, 1, 1, 0)) });
  }
  size(w, h) { for (const k of ['rt', 'a', 'b', 'c', 'd']) this[k]?.dispose(); const o = { generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }, R = (n) => new T.WebGLRenderTarget(Math.max(2, w / n | 0), Math.max(2, h / n | 0), o); this.rt = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: this.samples }); this.a = R(4); this.b = R(4); this.c = R(8); this.d = R(8); this.w = w; this.h = h; }
  pass(m, dst) { this.q.material = m; this.r.setRenderTarget(dst); this.r.render(this.sc, this.cam); }
  run() { const { w, h } = this, B = this.blur.uniforms; if (this.dof) { this.down.uniforms.t.value = this.rt.texture; this.down.uniforms.p.value.set(1 / w, 1 / h); this.pass(this.down, this.a); B.t.value = this.a.texture; B.p.value.set(4 / w, 0); this.pass(this.blur, this.b); B.t.value = this.b.texture; B.p.value.set(0, 4 / h); this.pass(this.blur, this.a); }
    this.bright.uniforms.t.value = this.rt.texture; this.bright.uniforms.p.value.set(1 / w, 1 / h); this.pass(this.bright, this.c); B.t.value = this.c.texture; B.p.value.set(10 / w, 0); this.pass(this.blur, this.d); B.t.value = this.d.texture; B.p.value.set(0, 10 / h); this.pass(this.blur, this.c);
    const L = this.last.uniforms; L.t.value = this.rt.texture; L.b.value = this.a.texture; L.g.value = this.c.texture; L.uDof.value = this.dof ? 1 : 0; L.uAsp.value = w / h; this.pass(this.last, null); } }
