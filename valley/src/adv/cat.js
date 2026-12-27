// The things in It Is Snowing Cat: a cloud that is a cat, two cups, his haircut, a mirror, fluffy hats, and a hut. The script is cat.story.js.
// Also proved in plain Node: node test/props.mjs cat
import story from './cat.story.js';
import { T, clay, unpack } from '../film.js';
import { height, waterY } from '../world.js';
import { paint, put, join, turned, ball, rod } from '../things.js';
import { littleEyes, happyArcs } from '../eyes.js';
import { clamp, ss, mix } from '../sdf.js';

const { sin, cos, PI, abs, max, min, hypot, exp, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const y0 = height;

/* where things stand: [x, z] */
const CLOUD = [.55, 5.0, -1.2], GROUND = [.40, 1.35], FAR = [2.0, -3.2], BY_REXIE = [-.12, 2.75], CUPS = [[-.15, 2.7], [1.15, 2.7]], HUT_AT = [4.15, -1.75], PIG_AT = [.95, .75], FISH_AT = [2.1, 1.7], HATS_AT = [[-.65, 2.95], [.25, 3.05], [1.15, 2.95]], SLEEP = [.70, .9];

/* ---- the fluff: soft puffs all over the body. Cutting one away leaves the fur below. The haircut is the list of puffs that are gone ---- */
const PUFFS = 84;
const puffAt = Array.from({ length: PUFFS }, (_, i) => {
  const y = 1 - (i + .5) / PUFFS * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return { d: V(cos(a) * r, y, sin(a) * r), s: .30 + .09 * ((i * .618) % 1), turn: i * 1.7 };
});
const puffGeo = () => join([[0, 0, 0, .78], [.42, .22, .10, .52], [-.38, .26, -.12, .50], [.06, -.20, .42, .48], [-.10, .46, .20, .44]].map(([x, y, z, s]) => paint(put(ball(9, 7), x, y, z, s), [1, .985, .96], (a, b) => .72 + .28 * ss(-.7, .5, b))));
/* the cat himself: less light through the edges than fluff has, so his outline and his ginger stay clear beside the white */
const catMat = () => clay({ bump: .09, scale: 1.4, spec: .07, gloss: 14, rim: .55, wrap: .34, sss: [1, .56, .34] });
const furMat = () => clay({ bump: .16, scale: 1.1, spec: .05, gloss: 10, rim: 1.25, wrap: .72, sss: [1, .93, .88] });

/* a saved haircut may come from a damaged save: only a list of different puff numbers counts */
export const goodCut = c => Array.isArray(c) && c.length <= PUFFS && c.every(i => Number.isInteger(i) && i >= 0 && i < PUFFS) && new Set(c).size === c.length;

/* sets all puffs on an ellipsoid; k(i) = how much of puff i is there */
const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler(), P4 = V(), S4 = V();
function layPuffs(mesh, c, r, out, k, t = 0, size = 1) {
  puffAt.forEach((p, i) => {
    const q = k(i), b = 1 + .035 * sin(t * 1.9 + i);
    P4.set(c[0] + p.d.x * (r[0] + out * q), c[1] + p.d.y * (r[1] + out * q), c[2] + p.d.z * (r[2] + out * q));
    E4.set(p.turn, p.turn * 1.3, p.turn * .7);
    mesh.setMatrixAt(i, M4.compose(P4, Q4.setFromEuler(E4), S4.setScalar(max(1e-3, p.s * q * b * size))));
  });
  mesh.instanceMatrix.needsUpdate = true;
}

/* what the finished story leaves in the valley: the cat, asleep in the sun, with the haircut he gave it. Built without the story's own models */
const trace = m => {
  const cut = m.x?.cut;
  if (!goodCut(cut)) return null;
  const G = new T.Group(), fur = [.95, .66, .36], tip = [1, .95, .86];
  const loaf = join([paint(put(ball(26, 18), 0, .30, 0, .50, .33, .40), fur), paint(put(ball(24, 16), .36, .40, .22, .29, .25, .25), fur), paint(put(ball(12, 8), .40, .33, .44, .11, .08, .07), tip), paint(put(ball(8, 6), .40, .37, .505, .032, .024, .02), [.95, .45, .45]), ...[-1, 1].map(s => paint(put(new T.ConeGeometry(.10, .20, 14, 1), .36 + .16 * s, .66, .18, 1, 1, .6, 0, -.25 * s), fur)), paint(rod([[-.44, .16, .10], [-.30, .12, .42], [.10, .11, .50], [.34, .14, .52]], .085, 26, 10), (x) => x > .16 ? tip : fur)]);
  const mat = catMat(), body = new T.Mesh(loaf, mat), puffs = new T.InstancedMesh(puffGeo(), furMat(), PUFFS), gone = new Set(cut);
  layPuffs(puffs, [-.06, .32, -.02], [.44, .28, .34], .10, i => gone.has(i) || puffAt[i].d.y < -.35 || puffAt[i].d.x > .62 ? 0 : 1, 0, .62);
  const eyes = happyArcs([.115, .42, .455], .055);
  eyes.visible = true; eyes.position.x = .385;
  G.add(body, puffs, eyes);
  G.traverse(o => { o.frustumCulled = false; });
  G.position.set(SLEEP[0], y0(...SLEEP) + .02, SLEEP[1]);
  G.rotation.y = -.75; G.scale.setScalar(1.25);
  return G;
};
export default { ...story, props: cat, trace };

function cat({ G, shadow, cam, R, A, things, SP, J, after, models, keepsake }) {
  const out = {};
  const show = (m, p = G, sh = true) => { m.frustumCulled = false; p.add(m); if (sh) shadow.add(m); return m; };
  const group = (p = G) => { const g = new T.Group(); p.add(g); return g; };
  const ease = (o, k, to, speed, dt) => o[k] += (to - o[k]) * min(1, dt * speed);
  const wob = (t, a = .12, f = 26, d = 5) => t < 1.6 ? sin(t * f) * exp(-t * d) * a : 0;
  const fluff = (x, y, z, n, s = 1.2) => things.bits(2, x, y, z, n, s, [[1, 1, 1], [1, .97, .92]], .26, 1.8);
  const soft = clay({ bump: .05, spec: .14, wrap: .5 }), china = clay({ bump: .015, spec: .7, gloss: 60, rim: 1, wrap: .45, sss: [1, .85, .8] });
  const purr = (long = 1) => { for (let i = 0; i < 12 * long; i++) A.note(58 + (i % 2) * 7, .10, .07, 'triangle', i * .075, 52); };
  const meow = (p = 1) => { A.note(520 * p, .09, .16, 'triangle', 0, 880 * p); A.note(880 * p, .10, .34, 'triangle', .15, 430 * p); };

  /* ---- the cat: a thin little somebody inside a cloud ---- */
  const C = { g: group(), x: 0, y: 0, z: 0, yaw: 0, wantYaw: 0, size: 1.3, mode: 'none', t: 9, head: 0, headTo: 0, run: 0, step: 0, goal: null, path: null, look: 0, pant: 0, squash: 9, shiver: 9, cut: new Set(), k: new Float32Array(PUFFS).fill(1), grow: 1 };
  const inner = group(C.g), fur = catMat();
  show(new T.Mesh(unpack(models.catbody), fur), inner);
  const head = group(inner);
  head.position.set(0, .93, .47);
  show(new T.Mesh(unpack(models.cathead), fur), head);
  const eyes = littleEyes([.165, .045, .335], .098, { flat: .62, tall: 1.12, iris: [.10, .30, .12], iris2: [.62, .92, .38] });
  head.add(eyes);
  { /* whiskers, and the tongue that comes out when it is hot */
    const w = []; for (const s of [-1, 1]) for (const a of [-.05, .015, .08]) w.push(paint(rod([[.13 * s, -.10 + a * .5, .38], [.30 * s, -.09 + a, .40], [.50 * s, -.12 + a * 2, .34]], .0075, 10, 5), [.98, .98, 1]));
    show(new T.Mesh(join(w), soft), head, false);
    C.tongue = show(new T.Mesh(paint(rod([[0, -.17, .37], [0, -.22, .42], [0, -.31, .41]], .045, 10, 8), [1, .46, .50]), soft), head, false);
    C.tongue.visible = false;
  }
  const legGeo = join([paint(rod([[0, 0, 0], [0, -.20, .01], [0, -.40, .02]], .092, 10, 12), [.95, .66, .36]), paint(put(ball(16, 10), 0, -.43, .05, .115, .085, .14), [1, .97, .90])]);
  const legs = [[.17, .30], [-.17, .30], [.18, -.36], [-.18, -.36]].map(([x, z], i) => { const g = group(inner); g.position.set(x, .50, z); show(new T.Mesh(legGeo, fur), g); g.userData.i = i; return g; });
  const tail = group(inner);
  tail.position.set(0, .72, -.50);
  show(new T.Mesh(paint(rod([[0, 0, 0], [0, .10, -.22], [.02, .38, -.36], [0, .70, -.28], [.03, .86, -.10]], .078, 30, 10), (x, y) => y > .62 ? [1, .95, .86] : floor(y * 9) % 2 ? [.80, .46, .22] : [.95, .66, .36]), fur), tail);
  const puffs = show(new T.InstancedMesh(puffGeo(), furMat(), PUFFS), inner);
  puffs.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const BODY = [0, .64, -.04], ROUND = [.30, .27, .48];

  /* fluff that fell on the grass */
  const heap = { g: group(), k: 0, to: 0 };
  show(new T.Mesh(join([[0, .20, 0, .55, .34], [.50, .12, .12, .36, .22], [-.48, .13, .06, .40, .24], [.16, .12, .42, .38, .22], [-.24, .10, -.32, .36, .20]].map(([x, y, z, r, h]) => paint(put(ball(16, 10), x, y, z, r, h, r), [1, .985, .96], (a, b) => .7 + .3 * ss(-.1, .3, b)))), furMat()), heap.g);

  /* ---- the snow: big slow flakes. While he plays "catch" they fall where the cup can reach them ---- */
  const FL = 26, flakes = show(new T.InstancedMesh(puffGeo(), furMat(), FL), G, false), F = Array.from({ length: FL }, (_, i) => ({ x: 0, y: -9, z: 0, v: .55 + .25 * ((i * .37) % 1), w: i * 2.1, s: .13 + .08 * ((i * .618) % 1) }));
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  let snowing = false;
  const flake = (f, i, y = 5.6) => { f.x = -2.6 + ((i * 1.618 + f.w) % 1 + 1) % 1 * 6; f.w += .731; f.z = -.6 + (i * .77 % 1) * 3.4; f.y = y; };

  /* ---- two cups ---- */
  const cupC = [[.42, .70, 1], [1, .62, .50]];
  const cups = CUPS.map(([x, z], i) => {
    const g = group(), c = cupC[i];
    show(new T.Mesh(join([paint(turned([[0, .02], [.30, .02], [.34, .05], [.40, .32], [.46, .62], [.485, .65], [.45, .65], [.37, .30], [0, .08]], 36, 34), (a, y) => y > .44 && y < .53 ? [1, 1, 1] : c, (a, y) => .65 + .35 * ss(0, .3, y)), paint(rod([[.42, .52, 0], [.66, .50, 0], [.66, .24, 0], [.38, .20, 0]], .05, 16, 9), c)]), china), g);
    const snow = show(new T.Mesh(join([[0, 0, 0, .27], [.17, -.03, .06, .20], [-.17, -.03, .02, .21], [.02, -.03, -.16, .20]].map(([a, b, d, s]) => paint(put(ball(14, 10), a, b, d, s, s * .8, s), i ? [1, .97, .90] : [.93, .97, 1]))), furMat()), g, false);
    const water = show(new T.Mesh(paint(put(ball(24, 6), 0, .44, 0, .405, .012, .405), [.30, .66, .98]), clay({ bump: .02, spec: .9, gloss: 70, rim: 1.3, wrap: .5, sss: [.5, .85, 1] })), g, false);
    return { g, snow, water, x, z, k: 0, to: 0, t: 9, fill: 0, fillTo: 0, melt: 0, meltTo: 0, i };
  });
  const cupEyes = littleEyes([.085, .70, .20], .052, { flat: .7 });
  cups[1].g.add(cupEyes);

  /* ---- the mirror, and the scissors ---- */
  const mirror = { g: group(), k: 0, to: 0, t: 9 };
  show(new T.Mesh(join([paint(put(new T.TorusGeometry(1, .09, 12, 44), 0, 1.25, 0, .62, .86, 1), [1, .76, .28]), paint(rod([[-.34, .02, .16], [0, .42, 0], [.34, .02, .16]], .06, 18, 8), [1, .76, .28])]), clay({ bump: .02, spec: .6, gloss: 50 })), mirror.g);
  show(new T.Mesh(paint(put(ball(32, 8), 0, 1.25, 0, .60, .84, .025), [.72, .88, 1]), clay({ bump: 0, spec: 1, gloss: 90, rim: 1.4, wrap: .6, surf: 'a = mix(a, vec3(1.), .55 * smoothstep(.10, .04, abs(fract((vR.x + vR.y) * 1.1) - .5)));' })), mirror.g, false);
  const snips = { g: group(), k: 0, to: 0, t: 9 };
  const blade = s => { const g = group(snips.g); show(new T.Mesh(join([paint(put(ball(14, 10), .05 * s, .42, 0, .075, .46, .03), [.86, .91, .98]), paint(put(new T.TorusGeometry(.17, .055, 10, 26), -.13 * s, -.22, 0), [.98, .42, .34])]), china), g); return g; };
  const blades = [blade(1), blade(-1)];

  /* ---- fluffy hats, and the friends who want one ---- */
  const hatGeo = () => join([paint(turned([[0, .02], [.34, .02], [.36, .06], [.33, .14], [.32, .16], [0, .16]], 30, 20), [.98, .42, .34]), ...[[0, .34, 0, .32], [.16, .28, .10, .22], [-.17, .29, .06, .22], [.02, .27, -.17, .22], [.04, .56, 0, .25], [-.05, .75, .02, .17]].map(([x, y, z, s]) => paint(put(ball(13, 9), x, y, z, s), [1, .985, .96], (a, b) => .75 + .25 * ss(.1, .6, b)))]);
  const hat1 = hatGeo(), hatM = furMat();
  const hats = HATS_AT.map(([x, z], i) => { const g = group(); show(new T.Mesh(hat1, hatM), g); return { g, i, x, z, p: V(), k: 0, to: 0, t: 9, on: null, held: false }; });
  const big = { g: group(), k: 0, to: 0, t: 9 };
  show(new T.Mesh(hat1, hatM), big.g);
  const plain = (j, tint = [1, 1, 1]) => { const g = unpack(j), n = g.attributes.normal, N = new Float32Array(n.count * 3), c = g.attributes.color; for (let i = 0; i < n.count; i++) { N[i * 3] = n.getX(i); N[i * 3 + 1] = n.getY(i); N[i * 3 + 2] = n.getZ(i); c.setXYZ(i, c.getX(i) * tint[0], c.getY(i) * tint[1], c.getZ(i) * tint[2]); } g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; };
  const friend = (at, top) => ({ g: group(), at, top, k: 0, to: 0, t: 9 });
  const pig = friend(PIG_AT, 1.72), fish = friend(FISH_AT, 1.02), hut = friend(HUT_AT, 1.98);
  show(new T.Mesh(plain(models.pig), soft), pig.g);
  pig.g.add(littleEyes([.19, 1.44, .425], .098, { flat: .7, tall: 1.1, iris: [.12, .06, .04] }));
  show(new T.Mesh(join([put(plain(models.fish, [1, .62, .36]), 0, .20, 0, 1.05), paint(turned([[0, .02], [.20, .02], [.23, .06], [.40, .20], [.46, .44], [.48, .46], [.45, .46], [.38, .22], [0, .10]], 30, 30), [.66, .86, 1]), paint(rod([[.42, .40, 0], [.62, .40, 0], [.64, .22, 0], [.38, .20, 0]], .04, 12, 8), [.66, .86, 1])]), china), fish.g);
  fish.g.add(littleEyes([.155, .725, .29], .092, { flat: .8 }));
  show(new T.Mesh(join([paint(turned([[0, 0], [.72, .0], [.78, .10], [.74, .80], [.70, .92], [0, .94]], 40, 24), [1, .90, .72], (x, y) => .62 + .38 * ss(0, .35, y)), paint(turned([[.98, .84], [1.02, .92], [.80, 1.20], [.40, 1.62], [.10, 1.92], [0, 1.96]], 40, 26), [.96, .62, .28], (x, y) => .7 + .3 * ss(.8, 1.2, y)), paint(put(ball(24, 14), 0, .30, .70, .25, .36, .10), [.50, .28, .14])]), clay({ bump: .12, scale: 1.2, spec: .08, wrap: .45 })), hut.g);
  const hutEyes = littleEyes([.32, .68, .655], .115, { flat: .6 });
  hut.g.add(hutEyes);
  const friends = [pig, fish, hut];

  /* ---- where things are on the screen ---- */
  const ray = new T.Raycaster(), hitP = V(), plane = new T.Plane(V(0, 0, 1), 0);
  const px = p => { const v = V().copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const perUnit = p => innerHeight / (2 * Math.tan(cam.fov * PI / 360) * max(.1, cam.position.distanceTo(p)));
  /* the point under the finger on an upright sheet at depth z */
  const onSheet = (x, y, z) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); plane.constant = -z; return ray.ray.intersectPlane(plane, hitP) || hitP.set(0, 1, z); };
  const headTop = i => i < 0 ? R.B.head.localToWorld(V(0, .98, -.12)) : V(friends[i].at[0], y0(...friends[i].at) + friends[i].top, friends[i].at[1]);
  const catHead = () => head.localToWorld(V(0, .05, .1));

  const place = (x, y, z) => { C.x = x; C.y = y; C.z = z; };
  const go = (x, z, speed, then) => { C.goal = [x, z]; C.speed = speed; C.then = then; };
  const cutPuff = i => { if (C.cut.has(i)) return; C.cut.add(i); puffs.updateMatrixWorld(); puffs.getMatrixAt(i, M4); P4.setFromMatrixPosition(M4).applyMatrix4(puffs.matrixWorld); if (C.cut.size % 2) fluff(P4.x, P4.y, P4.z + .1, 2, 1); heap.to = min(1, C.cut.size / 46); };
  /* a neat pair of stripes, when somebody has to help */
  const HAIRCUT = puffAt.map((p, i) => i).filter(i => abs(puffAt[i].d.x) > .30 || puffAt[i].d.y < -.2);
  /* the haircut he gave it, if there is one */
  const his = () => { const c = keepsake().x?.cut; return goodCut(c) && c.length > 9 ? c : HAIRCUT; };
  const thin = () => { C.cut = new Set(his()); C.k.forEach((_, i) => { C.k[i] = C.cut.has(i) ? 0 : 1; }); };
  const hatsUp = () => hats.forEach((h, i) => after(i * .18, () => { h.to = 1; h.t = 0; A.on2.boing(1 + i * .15); }));

  out.hands = {
    /* he moves a cup, any touch will do; the flakes come to where it can reach them */
    catch: {
      start() { this.n = 0; this.c = 0; this.x = CUPS[0][0]; this.wait = 0; cups.forEach((c, i) => { c.to = 1; c.fillTo = 0; c.x = CUPS[i][0]; }); F.slice(0, 5).forEach((f, i) => { f.mine = true; f.y = 2.8 + i * .8; f.x = -1 + i * .6; }); },
      near: () => true,
      grab(x, y) { this.move(x, y); },
      move(x, y) { this.x = clamp(onSheet(x, y, CUPS[0][1]).x, -1.3, 2.4); },
      release() { },
      where() { const c = cups[this.c] || cups[1]; return V(c.x, y0(c.x, c.z) + .5, c.z); },
      nudge() { const c = cups[this.c]; if (c) { c.t = 0; A.on2.clonk(); } },
      auto() { this.help = true; },
      cancel() { F.forEach(f => { f.mine = false; }); },
      got() { const c = cups[this.c]; c.t = 0; c.fillTo = min(1, c.fillTo + .34); A.pent(.2 + this.n * .12, .08, .5); if (this.c) purr(.4); SP(V(c.x, y0(c.x, c.z) + .9, c.z), 5, .3, [1, 1, 1]); this.n++; if (this.n === 3) { this.wait = .7; after(.6, () => { if (this.on) { this.c = 1; this.x = cups[1].x; } }); } if (this.n >= 6 && !this.busy) { this.busy = true; F.forEach(f => { f.mine = false; }); after(.7, () => this.done()); } },
      update(dt) {
        this.wait -= dt;
        const c = cups[this.c];
        if (!c || this.busy) return;
        const mine = F.filter(f => f.mine);
        if (this.help) { const f = mine.sort((a, b) => a.y - b.y)[0]; if (f) this.x = f.x; }
        ease(c, 'x', this.x, 12, dt);
        const top = y0(c.x, c.z) + .66;
        for (const f of mine) {
          f.z = c.z;
          /* a flake helps a little: near the cup it drifts toward it */
          if (f.y < top + 1.6 && abs(f.x - c.x) < 1.1) f.x += (c.x - f.x) * min(1, dt * 1.8);
          if (f.y < top && f.y > top - .3 && abs(f.x - c.x) < .52 && this.wait < 0) { this.got(); f.y = 5.2; f.x = clamp(c.x + ((f.w += .731) * 7 % 1 - .5) * 3, -1.2, 2.2); if (this.busy) return; }
          else if (f.y < y0(f.x, f.z) + .1) { f.y = 5.0; f.x = clamp(c.x + ((f.w += .731) * 7 % 1 - .5) * 2, -1.2, 2.2); }
        }
      }
    },
    /* his haircut: every puff near the finger comes off. It ends by itself when he has cut a good part and rests, or when all is gone */
    trim: {
      start() { this.rest = 0; this.last = null; this.help = 0; C.cut = new Set(); C.k.fill(1); },
      near: () => true,
      grab(x, y) { this.last = [x, y]; this.move(x, y); },
      move(x, y) {
        this.rest = 0;
        const l = this.last || [x, y], n = max(1, Math.ceil(hypot(x - l[0], y - l[1]) / 22)), before = C.cut.size;
        puffs.updateWorldMatrix(true, false);
        const at = puffAt.map((p, i) => { if (C.cut.has(i)) return null; puffs.getMatrixAt(i, M4); P4.setFromMatrixPosition(M4).applyMatrix4(puffs.matrixWorld); return [i, ...px(P4)]; }).filter(Boolean);
        const r = max(34, perUnit(V(C.x, C.y + 1, C.z)) * .24);
        for (let k = 1; k <= n; k++) { const X = mix(l[0], x, k / n), Y = mix(l[1], y, k / n); for (const [i, a, b] of at) if (hypot(a - X, b - Y) < r) cutPuff(i); }
        if (C.cut.size > before) { if (!A.busy()) A.air(3200 + Math.random() * 900, .07, .05, 0, 2200, 2); snips.t = 0; }
        this.last = [x, y];
      },
      release() { this.last = null; },
      where: () => V(C.x, C.y + .85 * C.size, C.z + .4),
      nudge() { C.shiver = 0; purr(.5); },
      auto() { this.help ||= .01; /* may be asked more than once: never start again */ },
      win() { if (this.busy) return; this.busy = true; if (goodCut([...C.cut])) keepsake().x = { cut: [...C.cut].sort((a, b) => a - b) }; A.chime(2); after(.6, () => this.done()); },
      update(dt) {
        if (this.help) { this.help += dt; const i = HAIRCUT[floor(this.help * 22)]; if (i === undefined) this.win(); else cutPuff(i); return; }
        if (!this.touching) this.rest += dt;
        if (C.cut.size >= PUFFS - 4 || C.cut.size > PUFFS * .28 && this.rest > 2.6) this.win();
      }
    },
    /* he takes the nearest hat, wherever he touches, and lets it go near a head */
    hats: {
      start() { this.h = null; hats.forEach(h => { h.on = null; if (!h.to) { h.to = 1; h.t = 0; } }); this.free = [-1, 0, 1]; },
      near: () => true,
      pick(x, y) { return hats.filter(h => h.on === null).map(h => [h, hypot(...px(h.p).map((v, i) => v - [x, y][i]))]).sort((a, b) => a[1] - b[1])[0]?.[0]; },
      grab(x, y) { this.h = this.pick(x, y); if (this.h) { this.h.held = true; A.on2.up(); this.move(x, y); } },
      move(x, y) { if (this.h) this.h.want = onSheet(x, y - innerHeight * .05, 2.6).clone(); },
      release() {
        const h = this.h; this.h = null;
        if (!h) return;
        h.held = false;
        const [x, y] = px(h.want || h.p), best = this.free.map(i => [i, hypot(...px(headTop(i)).map((v, k) => v - [x, y][k]))]).sort((a, b) => a[1] - b[1])[0];
        if (best && best[1] < max(150, innerHeight * .24)) this.put(h, best[0]); else A.on2.down();
      },
      put(h, i) { h.on = i; h.t = 0; this.free = this.free.filter(k => k !== i); A.on2.boing(1.3); A.pent(.3 + .2 * this.free.length, .08, .5); if (i < 0) R.do('giggle'); else { friends[i].t = 0; if (i === 0) after(.2, A.on2.squeak); else after(.2, A.on2.water); } if (!this.free.length && !this.busy) { this.busy = true; after(1.1, () => this.done()); } },
      where() { const h = hats.find(h => h.on === null); return h && h.p.clone(); },
      nudge() { const h = hats.find(h => h.on === null); if (h) h.t = 0; },
      auto() { const h = hats.find(h => h.on === null && !h.held); if (h && this.free.length) this.put(h, this.free[0]); },
      update() { }, cancel() { hats.forEach(h => { h.held = false; }); this.h = null; }
    }
  };

  out.set = s => {
    snowing = !!s.snow; F.forEach((f, i) => { f.mine = false; flake(f, i, snowing ? 5.6 - (i * .618 % 1) * 5.2 : -9); });
    C.mode = s.cat; C.t = 9; C.goal = C.path = C.then = null; C.run = 0; C.yaw = C.wantYaw = 0; C.pant = 0; C.squash = C.shiver = 9; C.size = 1.3; C.pose = 0;
    C.cut = new Set(); C.k.fill(1); C.head = C.headTo = s.cat === 'cloud' ? 0 : 1;
    if (s.cat === 'cloud') { place(...CLOUD); C.size = 2.1; }
    if (s.cat === 'fluffy') place(GROUND[0], y0(...GROUND), GROUND[1]);
    if (s.cat === 'thin' || s.cat === 'tower') { thin(); const p = s.cat === 'tower' ? [.9, 2.2] : [-.45, 1.5]; place(p[0], y0(...p), p[1]); }
    if (s.cat === 'far') { thin(); place(FAR[0], y0(...FAR), FAR[1]); }
    heap.to = heap.k = s.fluff ? 1 : 0; heap.at = s.fluff ? [.35, 3.3] : GROUND;
    cups.forEach((c, i) => { c.to = c.k = s.cups ? 1 : 0; c.t = 9; c.x = CUPS[i][0]; c.fill = c.fillTo = s.cups ? 1 : 0; c.melt = c.meltTo = s.cups === 'melted' && !i ? 1 : 0; });
    mirror.to = mirror.k = snips.to = snips.k = 0;
    friends.forEach(f => { f.to = f.k = s.friends ? 1 : 0; f.t = 9; f.sad = false; });
    hats.forEach((h, i) => { h.held = false; h.want = null; h.t = 9; h.on = s.friends === 'hats' ? i - 1 : s.cat === 'tower' ? 'cat' : null; h.to = h.k = h.on === null ? 0 : 1; h.p.set(h.x, y0(h.x, h.z), h.z); });
    big.to = big.k = s.hut === 'hat' ? 1 : 0; big.on = 'hut'; big.t = 9;
  };
  out.at = w => ({ cloud: V(CLOUD[0], CLOUD[1], CLOUD[2]), cup: V(CUPS[0][0], .8, CUPS[0][1]), hot: V(CUPS[0][0], 1.4, CUPS[0][1]), cat: V(CLOUD[0], CLOUD[1] + .6, CLOUD[2]), cut: V(GROUND[0], 1.6, GROUND[1]), hat: V(.35, .8, 3.3), run: V(C.x, C.y + 1.4, C.z), hug: V(-1.3, 1.6, 2.7) })[w];
  out.do = {
    tongue: () => { SP(R.B.head.localToWorld(V(0, .25, .9)), 4, .3, [1, 1, 1]); fluff(R.g.position.x + .25, 1.75, R.g.position.z + .9, 5, .6); R.do('giggle'); return 1; },
    cups: () => { cups.forEach((c, i) => after(i * .2, () => { c.to = 1; c.t = 0; A.on2.clonk(); })); return .9; },
    purr: () => { cups[1].t = 0; cups[1].purr = 2; purr(2); return 1.8; },
    hot: () => { A.on2.sun(); for (let i = 0; i < 5; i++) after(i * .22, () => SP(V(CUPS[0][0] + (i % 3 - 1) * .3, y0(...CUPS[0]) + 1.5 - i * .1, CUPS[0][1]), 6, .35, [1, .8, .35])); after(.8, () => { cups[0].meltTo = 1; A.on2.water(); }); return 2.2; },
    whiskers: () => { C.headTo = 1; C.t = 0; A.on2.boing(.8); fluff(CLOUD[0], CLOUD[1] + .6, CLOUD[2] + 1.4, 14, 2); return 1; },
    meow: () => { C.shiver = 0; meow(); return .7; },
    /* the second time it goes quickly: snip, the friends come to look, and the cat makes room */
    zip: () => { snips.to = 1; snips.t = 0; his().forEach((i, n) => after(.3 + n * .02, () => cutPuff(i))); for (let i = 0; i < 5; i++) after(.3 + i * .22, () => { snips.t = 0; A.air(5200, .10, .05, 0, 3800, 3); }); after(1.7, () => { snips.to = 0; go(-.45, 1.5, 1.6, () => { C.wantYaw = 0; }); }); friends.forEach((f, i) => after(1.9 + i * .3, () => { if (!f.to) { f.to = 1; f.t = 0; A.on2.boing(1 + i * .2); } })); return 3.2; },
    down: () => { cups.forEach(c => { c.to = 0; }); snowing = false; C.fall = 0; C.mode = 'fall'; A.on2.down(); after(1.7, () => { A.on2.thud(); J.shake = .5; fluff(GROUND[0], .5, GROUND[1] + .5, 18, 2.4); C.squash = 0; }); return 2.3; },
    pant: () => { C.pant = 1; for (let i = 0; i < 7; i++) after(i * .26, () => A.air(1500, .05, .11, 0, 900, 1.5)); return 1.8; },
    snip: () => { snips.to = 1; snips.t = 0; C.pant = 0; for (let i = 0; i < 3; i++) after(.25 + i * .24, () => { A.air(5200, .12, .05, 0, 3800, 3); A.note(2100, .03, .05, 'square', .03); }); return 1.1; },
    mirror: () => { snips.to = 0; mirror.to = 1; mirror.t = 0; C.wantYaw = .60; C.pose = 1; A.chime(3); return 1.1; },
    strut: () => { mirror.to = 0; heap.to = 0; C.pose = 2; go(-.35, 2.5, .95, () => go(1.0, 2.6, .95, () => { meow(1.2); C.pose = 0; go(...FAR, 2.6, () => { C.wantYaw = 0; }); })); return .6; },
    ran: () => { C.pose = 0; go(...BY_REXIE, 4.6, () => { C.wantYaw = -1.0; C.squash = 0; }); for (let i = 0; i < 6; i++) after(i * .16, A.on2.grass); return 1.5; },
    squash: () => { C.squash = 0; A.on2.squeak(); purr(2); fluff(BY_REXIE[0], 1.2, BY_REXIE[1] + .3, 8, 1); return 1; },
    shiver: () => { C.shiver = 0; A.note(180, .05, .5, 'triangle', 0, 230); return .8; },
    hats: () => { heap.to = 0; fluff(.35, .7, 3.3, 18, 2.2); hatsUp(); return 1.1; },
    sad: () => { hut.sad = true; hut.t = 0; A.on2.down(); return .8; },
    huthat: () => { big.to = 1; big.on = 'hut'; big.t = 0; hut.sad = false; after(.55, () => { hut.t = 0; A.on2.bonk(.6); A.on2.squeak(); J.shake = .3; fluff(HUT_AT[0], 2.2, HUT_AT[1] + .8, 10, 1.6); }); return 1.4; },
    steal: () => { hats.forEach((h, i) => after(.15 + i * .3, () => { h.on = 'cat'; h.t = 0; A.on2.up(); })); after(1.0, () => { big.to = 0; hut.sad = true; hut.t = 0; meow(1.3); }); return 1.6; },
    chase: () => { C.path = { t: 0, long: 4.4, c: new T.CatmullRomCurve3([[C.x, C.z], [1.7, 1.9], [1.5, 3.5], [-.3, 3.9], [-3.1, 3.6], [-3.4, 1.4], [-1.4, .7], [.7, 2.2]].map(([x, z]) => V(x, 0, z)), false, 'centripetal') }; for (let i = 0; i < 16; i++) after(i * .27, A.on2.grass); after(4.4, () => { C.squash = 0; C.wantYaw = -.5; }); return 4.7; },
    party: () => { A.music(); for (let i = 0; i < 3; i++) after(i * .7, () => fluff(-2 + i * 1.6, 3.4, 0, 14, 1.4)); return 3.4; }
  };

  /* he can touch any of them at any time */
  out.tap = (x, y) => {
    const near = (p, r) => { const [X, Y] = px(p); return hypot(x - X, y - Y) < max(38, r * perUnit(p)); };
    if (C.mode !== 'none' && near(V(C.x, C.y + .8 * C.size, C.z), .8 * C.size)) { C.shiver = 0; C.squash = 0; if (C.head > .5) meow(.9 + Math.random() * .4); purr(1); fluff(C.x, C.y + C.size, C.z + .6, 4, 1); return true; }
    for (const c of cups) if (c.k > .5 && near(V(c.x, y0(c.x, c.z) + .4, c.z), .5)) { c.t = 0; if (c.i && c.fill > .3) { c.purr = 1; purr(1); } else A.on2.clonk(); return true; }
    for (const f of friends) if (f.k > .5 && near(V(f.at[0], y0(...f.at) + f.top * .5, f.at[1]), f.top * .55)) { f.t = 0; (f === pig ? A.on2.squeak : f === fish ? A.on2.water : A.on2.knock)(); return true; }
    return false;
  };
  out.faces = () => { const L = []; if (C.mode !== 'none' && C.head > .5) L.push([catHead(), .42 * C.size]); if (pig.k > .5) L.push([V(PIG_AT[0], y0(...PIG_AT) + 1.35, PIG_AT[1]), .55]); return L; };

  const blink = (t, every) => t % every < .12 ? .08 : 1;
  out.update = (dt, t) => {
    const grow = (o, speed = 8) => { ease(o, 'k', o.to, speed, dt); if (abs(o.to - o.k) < .004) o.k = o.to; o.t += dt; return o.k > .01; };

    /* the cat */
    C.g.visible = C.mode !== 'none';
    if (C.g.visible) {
      C.t += dt; C.squash += dt; C.shiver += dt; ease(C, 'head', C.headTo, 7, dt);
      if (C.mode === 'fall') { C.fall += dt; const u = ss(0, 1.7, C.fall), e = u * u; place(mix(CLOUD[0], GROUND[0], e) + sin(C.fall * 4) * .25 * (1 - e), mix(CLOUD[1], y0(...GROUND), e), mix(CLOUD[2], GROUND[1], e)); C.size = mix(2.1, 1.3, e); if (C.fall >= 1.75) { C.mode = 'fluffy'; place(GROUND[0], y0(...GROUND), GROUND[1]); } }
      let v = 0;
      if (C.path) { const P = C.path; P.t = min(1, P.t + dt / P.long); P.c.getPointAt(P.t, P4); const dx = P4.x - C.x, dz = P4.z - C.z; v = hypot(dx, dz) / max(dt, 1e-3); if (v > .05) C.wantYaw = Math.atan2(dx, dz); C.x = P4.x; C.z = P4.z; if (P.t >= 1) C.path = null; }
      else if (C.goal) { const dx = C.goal[0] - C.x, dz = C.goal[1] - C.z, d = hypot(dx, dz), s = min(d, C.speed * dt); if (d > .02) { C.x += dx / d * s; C.z += dz / d * s; C.wantYaw = Math.atan2(dx, dz); v = C.speed; } else { C.goal = null; const f = C.then; C.then = null; f?.(); } }
      const landed = C.mode !== 'cloud' && C.mode !== 'fall';
      if (landed) C.y = y0(C.x, C.z);
      ease(C, 'run', clamp(v / 3), 10, dt);
      C.step += dt * (v > 2 ? 15 : 7.5) * (v > .05 ? 1 : 0);
      const turn = ((C.wantYaw - C.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
      C.yaw += turn * min(1, dt * 8);
      const fast = v > 2, air = fast ? abs(sin(C.step)) * .20 : v > .05 ? abs(sin(C.step)) * .035 : 0, q = wob(C.squash, .24, 17, 4), sh = C.shiver < .8 ? sin(C.shiver * 60) * .022 * (1 - C.shiver / .8) : 0, float = landed ? 0 : sin(t * .9) * .12;
      C.g.position.set(C.x + sh, C.y + float, C.z);
      C.g.rotation.set(0, C.yaw, 0);
      const round = landed ? 0 : 1 - (C.mode === 'fall' ? ss(.8, 1.7, C.fall) : 0);
      C.g.scale.set(C.size * (1 + q * .5) * (1 + .34 * round), C.size * (1 - q + .012 * sin(t * 2.4)) * (1 - .10 * round), C.size * (1 + q * .5));
      inner.position.y = air;
      inner.rotation.set(fast ? sin(C.step) * .13 : 0, 0, v > .05 && !fast ? sin(C.step) * .06 : 0);
      legs.forEach((g, i) => { const ph = fast ? (i < 2 ? 0 : PI * .8) + (i % 2) * .5 : (i === 0 || i === 3 ? 0 : PI); g.visible = landed || C.mode === 'fall' && C.fall > .9; g.rotation.x = v > .05 ? sin(C.step + ph) * (fast ? 1.0 : .48) : 0; });
      tail.visible = landed; tail.rotation.set(fast ? -.7 : -.1, 0, sin(t * (C.pose === 2 ? 3.4 : 1.7)) * .32);
      head.visible = C.head > .02;
      head.scale.setScalar(max(1e-3, C.head * (1 + wob(C.t, .22, 15, 3.4))) * (landed ? 1 : mix(1, .62, round)));
      head.position.set(0, mix(.93, .74, round), mix(.47, .74, round));
      const face = clamp(-C.yaw, -.9, .9) * (fast ? 0 : .8);
      head.rotation.set(C.pose === 2 ? -.20 : C.pant ? .05 + sin(t * 13) * .035 : 0, C.pose === 1 ? face * .3 + sin(t * 1.1) * .30 : face, sin(t * .8) * .05 + (C.pose === 1 ? sin(t * 1.1) * .14 : 0));
      C.tongue.visible = !!C.pant; C.tongue.scale.y = 1 + .12 * sin(t * 13);
      const lid = C.pose === 2 ? .45 : blink(t, 3.9);
      eyes.children.forEach(o => { o.scale.y = .098 * 1.12 * lid; });
      for (let i = 0; i < PUFFS; i++) C.k[i] += ((C.cut.has(i) ? 0 : 1) - C.k[i]) * min(1, dt * 14);
      layPuffs(puffs, BODY, ROUND, .20, i => C.k[i], t);
    }
    if (heap.g.visible = grow(heap, 4)) { const [x, z] = heap.at || GROUND; heap.g.position.set(x, y0(x, z) - .02, z + (heap.at === GROUND ? .55 : 0)); heap.g.scale.setScalar(heap.k); }

    /* the snow */
    F.forEach((f, i) => { if (f.y > -5) { f.y -= dt * f.v * (f.mine ? 1.5 : 1); if (!f.mine) { f.x += sin(t * .9 + i) * dt * .22; if (f.y < y0(f.x, f.z)) { if (snowing) flake(f, i); else f.y = -9; } } } const s = f.y < -5 ? 1e-3 : f.s * (f.mine ? 1.9 : 1); E4.set(t * .5 + i, t * .4 + i * 2, 0); flakes.setMatrixAt(i, M4.compose(P4.set(f.x, f.y, f.z), Q4.setFromEuler(E4), S4.setScalar(s))); });
    flakes.instanceMatrix.needsUpdate = true;
    flakes.visible = F.some(f => f.y > -5);

    /* the cups */
    for (const c of cups) {
      if (!(c.g.visible = grow(c))) continue;
      ease(c, 'fill', c.fillTo, 6, dt); ease(c, 'melt', c.meltTo, 1.6, dt); c.purr = max(0, (c.purr || 0) - dt);
      const w = wob(c.t, .14, 24, 5), z = c.purr ? sin(t * 70) * .012 : 0, full = c.fill * (1 - c.melt);
      c.g.position.set(c.x + z, y0(c.x, c.z), c.z); c.g.scale.set(c.k * (1 + w * .5), c.k * (1 - w), c.k * (1 + w * .5)); c.g.rotation.z = wob(c.t, .10, 19, 4);
      c.snow.visible = full > .02; c.snow.position.y = mix(.30, .66, full); c.snow.scale.setScalar(max(1e-3, mix(.5, 1.12, full)));
      c.water.visible = c.melt > .3;
    }
    cupEyes.visible = cups[1].fill > .8; cupEyes.children.forEach(o => { o.scale.y = .052 * (cups[1].purr ? .12 : blink(t, 3.1)); });

    /* the barber's things */
    if (mirror.g.visible = grow(mirror)) { mirror.g.position.set(GROUND[0] + 1.22, y0(GROUND[0] + 1.22, GROUND[1] + .25), GROUND[1] + .25); mirror.g.rotation.y = -.85; mirror.g.scale.setScalar(mirror.k * (1 + wob(mirror.t, .12))); }
    if (snips.g.visible = grow(snips)) { snips.g.position.set(GROUND[0] + 1.25, y0(...GROUND) + 2.35 + sin(t * 2) * .06, GROUND[1] + .3); snips.g.rotation.z = .7; snips.g.scale.setScalar(snips.k * .8); const o = snips.t < 1 ? .32 * abs(sin(snips.t * 13)) : .14; blades[0].rotation.z = -o; blades[1].rotation.z = o; }

    /* the friends */
    for (const f of friends) { if (!(f.g.visible = grow(f))) continue; const w = wob(f.t, .10, 19, 4); f.g.position.set(f.at[0], y0(...f.at) - (f === pig ? .10 : 0), f.at[1]); f.g.rotation.set(f.sad ? .06 : 0, -.12 + (f === hut ? 0 : sin(t * .7 + f.top) * .08), wob(f.t, .06, 13, 3)); f.g.scale.set(f.k * (1 + w * .5), f.k * (1 - w) * (f.sad ? .94 : 1), f.k * (1 + w * .5)); }
    hutEyes.children.forEach(o => { o.scale.y = .115 * (hut.sad ? .55 : blink(t, 4.3)); });

    /* the hats: on the grass, in his hand, on a head, or in a tower on the cat */
    hats.forEach((h, i) => {
      if (!(h.g.visible = grow(h))) return;
      let to, tilt = 0;
      if (h.held && h.want) to = h.want;
      else if (h.on === 'cat') { to = catHead(); to.y += (.42 + i * .60) * C.size * .92; to.x += sin(t * 6 - i * .7) * .07 * i * (.3 + C.run); tilt = sin(t * 6 - i * .7) * .10 * (.3 + C.run) * (i + 1); }
      else if (h.on !== null) { to = headTop(h.on); tilt = h.on < 0 ? .10 : -.06; }
      else to = V(h.x, y0(h.x, h.z), h.z);
      h.p.lerp(to, min(1, dt * (h.held ? 16 : h.on === 'cat' ? 22 : h.on !== null && h.t > .5 ? 30 : 9)));
      const w = wob(h.t, .20, 19, 4.4), s = h.k * (h.on === 1 ? .78 : 1);
      h.g.position.copy(h.p); h.g.rotation.z += (tilt - h.g.rotation.z) * min(1, dt * 10); h.g.scale.set(s * (1 + w * .5), s * (1 - w), s * (1 + w * .5));
    });
    if (big.g.visible = grow(big, 9)) { const drop = 1 - ss(0, .55, big.t), w = big.t > .5 ? wob(big.t - .5, .20, 17, 4) : 0; big.g.position.set(HUT_AT[0], y0(...HUT_AT) + hut.top - .62 + drop * 3.2, HUT_AT[1]); big.g.scale.set(2.5 * big.k * (1 + w * .5), 2.1 * big.k * (1 - w), 2.5 * big.k * (1 + w * .5)); }
  };

  const all = () => [C.g, head, tail, C.tongue, ...legs, heap.g, flakes, ...cups.flatMap(c => [c.g, c.snow, c.water]), cupEyes, mirror.g, snips.g, ...friends.map(f => f.g), ...hats.map(h => h.g), big.g];
  /* once before the story: everything is drawn, so nothing has to be prepared in the middle of a scene */
  out.warm = on => { const L = all(); if (on) { out.kept = L.map(o => o.visible); L.forEach(o => { o.visible = true; }); } else L.forEach((o, i) => { o.visible = out.kept[i]; }); };
  out.free = () => { puffs.dispose(); flakes.dispose(); };
  /* for the tests: what is standing in the valley, in words */
  out.state = () => [C.mode === 'cloud' ? 'cloud cat' : C.cut.size > 9 ? 'thin cat' : 'fluffy cat', cups.some(c => c.to) && 'cups', mirror.to && 'mirror', snips.to && 'scissors', friends.filter(f => f.to).length + ' friends', big.to && 'big hat', ['on heads', 'on cat', 'on grass'].filter((_, i) => hats.some(h => h.to && (i === 2 ? h.on === null : i === 1 ? h.on === 'cat' : typeof h.on === 'number'))).join()].filter(Boolean).join(', ');
  Object.assign(out, { C, F, cups, hats, friends, px, headTop, PUFFS });
  return out;
}
