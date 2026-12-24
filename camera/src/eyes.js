// Big wet eyes. One shader for Rexie, the small animals and the child's drawings.
import { T, mat, clay, U } from './film.js';
const v = (x, y, z) => new T.Vector3(x, y, z);
const ball = new T.SphereGeometry(1, 32, 24), small = new T.SphereGeometry(1, 14, 10);
export function eyeMat(o = {}) { return mat({ name: 'eye', uniforms: { uLook: { value: v(0, 0, 1) }, uIris: { value: new T.Color(...(o.iris || [.42, .17, .05])) }, uIris2: { value: new T.Color(...(o.iris2 || [1.0, .56, .16])) }, uPupil: { value: o.pupil ?? .34 }, uIrisR: { value: o.r ?? .74 }, uLid: { value: 1 }, uWet: { value: 0 } }, vary: '@ vec3 vW, vN, vP, vVo;\n',
  vs: `void main(){ vP = normalize(position); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * position); vVo = normalize((inverse(modelMatrix) * vec4(uCam, 1.)).xyz - position); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fs: `uniform vec3 uLook, uIris, uIris2; uniform float uPupil, uIrisR, uLid, uWet; void main(){ vec3 p = normalize(vP), n = normalize(vN), V = normalize(uCam - vW), vo = normalize(vVo), L = normalize(uLook); float day = dayAt(vW);
  // the iris sits a little behind the clear front of the eye
  vec3 rp = normalize(p - vo * .10 * smoothstep(.2, 1., dot(p, L)) + L * .10); float an = acos(clamp(dot(rp, L), -1., 1.)); vec3 X = normalize(cross(vec3(0., 1., 0.), L)), Y = cross(L, X); vec2 q = vec2(dot(rp, X), dot(rp, Y)); float aa = fwidth(an) * 1.2 + .004;
  float ir = 1. - smoothstep(uIrisR - aa - .015, uIrisR + aa, an), pu = 1. - smoothstep(uPupil - aa - .01, uPupil + aa + .01, an); float th = atan(q.y, q.x), fib = texture(uNoise, vec2(th * 1.4, an * .5)).b * .6 + texture(uNoise, vec2(th * 3.3, an * .25)).b * .4;
  vec3 wh = mix(vec3(.93, .90, .92), vec3(1., .97, .93), day); wh *= mix(vec3(1.), vec3(1., .86, .84), smoothstep(.95, 1.5, an));
  float glow = smoothstep(.45, -.75, q.y / uIrisR + .25 * q.x); vec3 ic = mix(uIris, uIris2, clamp(glow * 1.15 * (.75 + .5 * fib), 0., 1.)); ic *= mix(.32, 1., smoothstep(uIrisR, uIrisR * .78, an)); ic *= .85 + .4 * fib; ic = mix(ic, vec3(.030, .018, .03), pu);
  vec3 a = mix(wh, ic, ir); float shade = mix(.58, 1., smoothstep(1.02 * uLid + .02, .45 * uLid, p.y)) * mix(.75, 1., smoothstep(-.98, -.45, p.y));
  float sh = mix(.72, 1., shadowAt(vW, n)); float d = clamp(dot(n, uSun) * .5 + .62, 0., 1.); vec3 lc = mix(vec3(.80, .84, 1.02), vec3(1.12, 1.02, .90), day); vec3 c = a * lc * d * shade * sh * 1.18; c += ir * (1. - pu) * uIris2 * glow * .28 * lc;
  // reflections: a big soft window, a small one below, sky around the edge
  vec3 R = reflect(-V, n); vec3 vr = mat3(viewMatrix) * n; vec2 h1 = vr.xy - vec2(-.30, .36), h2 = vr.xy - vec2(.26, -.30); float w1 = smoothstep(.185, .135, length(h1 * vec2(1., .86))), w2 = smoothstep(.085, .05, length(h2)); float fr = pow(1. - clamp(dot(n, V), 0., 1.), 3.);
  c += skyAt(vec3(R.x, abs(R.y), R.z), day) * (.05 + .35 * fr) * shade; c = mix(c, vec3(1.9), w1 * .97); c += vec3(.75, .8, .9) * w2 * .8; float tear = smoothstep(-.60, -.70, p.y) * smoothstep(-.88, -.76, p.y) * smoothstep(.1, .7, p.z); c += tear * (.22 + .8 * uWet) * lc; c += uWet * .16 * smoothstep(.0, -.7, q.y) * ir;
  O = done(c, vW); }` }); }
/* smaller eyes for small creatures: share one look per creature */
export function littleEyes(pos, r, o = {}) { const m = eyeMat({ pupil: .52, r: .95, iris: [.10, .05, .05], iris2: [.42, .2, .1], ...o }), g = new T.Group(); g.userData.m = m; for (const s of o.one ? [1] : [1, -1]) { const e = new T.Mesh(small, m); e.position.set(pos[0] * s, pos[1], pos[2]); e.scale.set(r, r * (o.tall || 1), r * (o.flat || 1)); g.add(e); } return g; }
/* an eyelid: half a shell with a rounded edge, turned about the eye */
export function lidGeo(r) { const P = []; const n = 14, t = .05; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; P.push(new T.Vector2(Math.sin(a) * r, Math.cos(a) * r)); } for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; P.push(new T.Vector2(r - t / 2 * r + Math.cos(a) * t / 2 * r, -Math.sin(a) * t * .55 * r)); } P.push(new T.Vector2(r * (1 - t), 0)); P.push(new T.Vector2(r * (1 - t), r * .2)); P.reverse(); const g = new T.LatheGeometry(P, 40); const N = g.attributes.position.count, c = new Uint8Array(N * 4), p = g.attributes.position; for (let i = 0; i < N; i++) { const e = Math.min(1, Math.max(0, p.getY(i) / r * 4)); c.set([lerp(24, 70, e), lerp(132, 190, e), lerp(112, 148, e), 235], i * 4); } g.setAttribute('color', new T.BufferAttribute(c, 4, true)); return g; }
const lerp = (a, b, t) => a + (b - a) * t;
export { ball };
