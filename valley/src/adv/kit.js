// Small tools that the things of adventures 7 and 8 share: showing, popping up, wobbling, jumping, and finding a finger in the valley.
import { T } from '../film.js';
import { height } from '../world.js';

const { sin, PI, abs, max, min, hypot, exp } = Math;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const blink = (t, every) => t % every < .12 ? .08 : 1;
export const wob = (t, a = .12, f = 26, d = 5) => t < 1.6 ? sin(t * f) * exp(-t * d) * a : 0;
export const ease = (o, k, to, speed, dt) => { o[k] += (to - o[k]) * min(1, dt * speed); };
/* corners in order, for shapes that come without a list of corners */
export const indexed = g => { if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; };

export function makeKit({ G, shadow, cam }) {
  const show = (m, p = G, sh = true) => { m.frustumCulled = false; p.add(m); if (sh) shadow.add(m); return m; };
  const group = (p = G) => { const g = new T.Group(); p.add(g); return g; };
  /* thing: something that can pop up, wobble, jump to another place and go away again */
  const thing = (at, y = 0, s = 1) => ({ g: group(), x: at[0], z: at[1], y, k: 0, to: 0, t: 9, s, fly: null });
  const pop = (o, on = 1) => { o.to = on; o.t = 0; };
  const put1 = (o, on) => { o.k = o.to = on ? 1 : 0; o.t = 9; o.fly = null; };
  /* jumps to [x, y above the grass, z] */
  const jump = (o, x, y, z, long = .6, high = 1) => { o.fly = { u: 0, from: [o.x, o.y, o.z], to: [x, y, z], long, high }; };
  const place = (o, dt, speed = 9) => {
    ease(o, 'k', o.to, speed, dt); if (abs(o.to - o.k) < .004) o.k = o.to;
    o.t += dt;
    if (o.fly) { const f = o.fly; f.u = min(1, f.u + dt / f.long); const e = f.u * f.u * (3 - 2 * f.u), at = [0, 1, 2].map(i => f.from[i] + (f.to[i] - f.from[i]) * e); o.x = at[0]; o.y = at[1] + f.high * 4 * f.u * (1 - f.u); o.z = at[2]; if (f.u >= 1) { o.fly = null; o.t = .05; } }
    const on = o.g.visible = o.k > .01;
    if (on) { const w = wob(o.t, .13, 21, 4.6), s = o.s * o.k; o.g.position.set(o.x, height(o.x, o.z) + o.y, o.z); o.g.scale.set(s * (1 + w * .5), s * (1 - w), s * (1 + w * .5)); }
    return on;
  };
  const ray = new T.Raycaster(), hitP = V(), plane = new T.Plane(V(0, 0, 1), 0);
  const px = p => { const v = V().copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const perUnit = p => innerHeight / (2 * Math.tan(cam.fov * PI / 360) * max(.1, cam.position.distanceTo(p)));
  const onSheet = (x, y, z) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); plane.constant = -z; return ray.ray.intersectPlane(plane, hitP) || hitP.set(0, 1, z); };
  /* true when a touch is on a thing of radius r, never smaller than 38 dots */
  const near = (x, y, p, r) => { const [X, Y] = px(p); return hypot(x - X, y - Y) < max(38, r * perUnit(p)); };
  return { show, group, thing, pop, put1, jump, place, px, perUnit, onSheet, near };
}
