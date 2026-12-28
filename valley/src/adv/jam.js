// The things in The Hill Full of Jam: a hill without a lid, very slow jam, a snail who is faster, a fan, a house with legs, a log, a lid he pokes holes in,
// a loaf as big as a mountain, ten jugs, a jet, lamps and four ants. The script is jam.story.js.
import story from './jam.story.js';
import { T, clay } from '../film.js';
import { height } from '../world.js';
import { paint, put, join, turned, ball, rod } from '../things.js';
import { littleEyes } from '../eyes.js';
import { clamp, ss, mix } from '../sdf.js';

const { sin, cos, PI, abs, max, min, hypot, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const y0 = height;

/* where things stand: [x, z] */
/* the left bank is at 1.1 beside the hill and at 1.5 beside the snail (test/river.mjs): everything stays left of it */
const HILL = [-.25, -.9], HOUSE = [-.5, 1.35], LOG = [-.55, 2.55], FAN = [-2.12, 1.7], SNAIL = [.75, 1.6], BATH = [.98, 2.2], BREAD = [-1.75, -3.4], SHEET = [-1.05, 1.45, 2.4], ROW = [-2.05, 2.45], LAMPS = [[-2.4, .1], [.95, .1]], ANTS = [[-2.0, 2.5], [-1.4, 2.8], [-.8, 2.5], [-.2, 2.8]];
const GAP = .285, HOLES = 12, LID = .80;
/* how far the jam has come, by step: 0 not at all, 1 over the edge, 2 down the hill, 3 across the grass */
const FLOW = [0, .30, .58, 1];

/* the holes in his lid may come from a damaged save: only short lists of points on the lid count */
export const goodHoles = h => Array.isArray(h) && h.length > 0 && h.length <= HOLES && h.every(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && abs(v) <= 1) && hypot(...p) <= 1);
export default { ...story, props: jam };

function jam({ G, shadow, cam, R, A, things, SP, J, after, keepsake }) {
  const out = {};
  const show = (m, p = G, sh = true) => { m.frustumCulled = false; p.add(m); if (sh) shadow.add(m); return m; };
  const group = (p = G) => { const g = new T.Group(); p.add(g); return g; };
  const ease = (o, k, to, speed, dt) => o[k] += (to - o[k]) * min(1, dt * speed);
  const wob = (t, a = .12, f = 26, d = 5) => t < 1.6 ? sin(t * f) * exp(-t * d) * a : 0;
  const blink = (t, every) => t % every < .12 ? .08 : 1;
  const soft = clay({ bump: .05, spec: .14, wrap: .5 }), china = clay({ bump: .015, spec: .7, gloss: 60, rim: 1, wrap: .45 });
  const jelly = clay({ bump: .02, spec: 1.1, gloss: 70, rim: 1.2, wrap: .6, sss: [1, .3, .3] });
  const thing = (at, y = 0) => ({ g: group(), x: at[0], z: at[1], y, k: 0, to: 0, t: 9, s: 1 });
  const pop = (o, on = 1) => { o.to = on; o.t = 0; };
  const RED = [.86, .07, .14], drops = (x, y, z, n, s = 1.4, up = 3) => things.bits(1, x, y, z, n, s, [RED, [1, .30, .36]], .17, up);

  /* ---- the hill and its jam ---- */
  const hill = thing(HILL); hill.to = hill.k = 1;
  show(new T.Mesh(join([paint(put(ball(40, 26), 0, 0, 0, 1.42, 1.62, 1.30), [.44, .74, .30], (x, y) => .72 + .28 * ss(0, 1.3, y)), paint(put(new T.TorusGeometry(.46, .12, 12, 30), 0, 0, 0).rotateX(PI / 2).translate(0, 1.56, 0), [.98, .90, .74])]), soft), hill.g);
  const pool = show(new T.Mesh(paint(put(ball(26, 8), 0, 1.58, 0, .42, .10, .42), RED), jelly), hill.g);
  /* the way of the jam: over the edge, down the front, then along the grass */
  const N = 30, WAY = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); if (u < .55) { const a = .28 + u / .55 * (PI / 2 - .30); return [HILL[0] - .25 * u + .10 * sin(u * 9), 1.62 * cos(a), HILL[1] + 1.33 * sin(a), 0]; } const v = (u - .55) / .45; return [HILL[0] - .14 - .22 * v + .10 * sin(u * 9), .04, HILL[1] + 1.33 + 1.95 * v, 1]; });
  const jamG = show(new T.InstancedMesh(paint(ball(16, 10), RED), jelly, N)), J4 = new T.Matrix4(), JQ = new T.Quaternion(), JS = V();
  const stream = { u: 0, to: 0, step: 0 };
  const flow = n => { stream.step = n; stream.to = FLOW[n]; };
  const front = () => WAY[min(N - 1, Math.round(stream.u * (N - 1)))];

  /* ---- the new lid ---- */
  const lid = { g: group(), k: 0, to: 0, mode: 'off', p: V(...SHEET), t: 9, face: 1, fly: null };
  show(new T.Mesh(join([paint(put(ball(44, 18), 0, 0, 0, LID, LID, .10), [.95, .20, .22]), paint(put(new T.TorusGeometry(LID, .06, 10, 44), 0, 0, 0), [1, .86, .40]), paint(put(ball(16, 12), 0, 0, .15, .10, .10, .09), [1, .86, .40])]), china), lid.g);
  const holeG = paint(put(ball(16, 8), 0, 0, 0, .085, .085, .035), [.28, .02, .06]), holes = Array.from({ length: HOLES }, () => { const m = show(new T.Mesh(holeG, soft), lid.g, false); m.visible = false; return m; });
  let cut = [];
  const drill = L => { cut = L; holes.forEach((m, i) => { const p = L[i]; if (m.visible = !!p) { const x = p[0] * LID * .82, y = p[1] * LID * .82; m.position.set(x, y, .10 * Math.sqrt(max(0, 1 - (x * x + y * y) / LID ** 2)) + .012); } }); };
  const kept = () => goodHoles(keepsake().x?.holes) ? keepsake().x.holes : [[0, .45], [.4, -.3], [-.4, -.3]];

  /* ---- the snail, the fan, the house, the log ---- */
  const snail = thing(SNAIL); snail.at = 0; snail.swim = 9;
  show(new T.Mesh(join([paint(rod([[-.34, .06, 0], [-.05, .08, 0], [.22, .09, 0], [.33, .24, 0], [.36, .36, 0]], .085, 18, 10), [1, .84, .60]), paint(put(ball(22, 16), -.06, .29, 0, .25, .25, .17), [.96, .55, .30]), ...[.17, .10].map((r, i) => paint(put(new T.TorusGeometry(r, .026, 8, 22), -.06, .29, .13 + i * .03), [1, .80, .46])), ...[-1, 1].map(s => paint(rod([[.36, .38, s * .05], [.38, .48, s * .07], [.39, .54, s * .08]], .018, 6, 6), [1, .84, .60]))]), soft), snail.g);
  const snailEyes = littleEyes([.065, 0, .02], .062, { flat: .8, tall: 1.1 }); snailEyes.position.set(.40, .57, .02); snail.g.add(snailEyes);
  /* his bath: the jam has found the way round the log */
  const bath = show(new T.Mesh(join([[0, 0, .50, .34], [-.38, -.10, .26, .20], [.24, .16, .28, .20], [-.16, .22, .26, .17]].map(([x, z, a, b]) => paint(put(ball(24, 10), x, 0, z, a, .16, b), RED))), jelly)); bath.position.set(BATH[0], y0(...BATH) + .03, BATH[1]); bath.visible = false;
  const fan = thing(FAN); fan.v = 0; fan.vTo = 0;
  show(new T.Mesh(join([paint(put(ball(22, 10), 0, .06, 0, .34, .07, .28), [.98, .98, 1]), paint(rod([[0, .08, 0], [0, .5, 0], [0, .92, 0]], .05, 8, 10), [.98, .98, 1]), paint(put(new T.TorusGeometry(.50, .035, 8, 36), 0, 1.0, .06), [.40, .72, 1])]), china), fan.g);
  const blades = show(new T.Mesh(join([...[0, 1, 2, 3].map(i => paint(put(ball(14, 10), 0, .24, 0, .13, .23, .03).rotateZ(i * PI / 2), i % 2 ? [1, .80, .30] : [1, .48, .40])), paint(put(ball(12, 10), 0, 0, .03, .09), [.98, .98, 1])]), china), fan.g); blades.position.set(0, 1.0, .06);
  const house = thing(HOUSE); house.up = 0; house.uTo = 0; house.walk = 9;
  const home = group(house.g);
  show(new T.Mesh(join([paint(turned([[0, 0], [.44, 0], [.47, .10], [.44, .62], [0, .66]], 34, 26), [1, .95, .84]), paint(turned([[.58, .58], [.50, .66], [.26, .98], [0, 1.20], [0, .60]], 34, 26), [.96, .46, .36]), paint(put(ball(18, 14), 0, .20, .43, .13, .20, .05), [.55, .36, .22])]), soft), home);
  const houseEyes = littleEyes([.17, .45, .43], .068, { flat: .6, tall: 1.15 }); home.add(houseEyes);
  const legG = join([paint(rod([[0, .62, 0], [0, .30, .02], [0, .06, 0]], .065, 10, 10), [1, .70, .34]), paint(put(ball(16, 10), 0, .05, .08, .12, .06, .19), [.36, .58, .96])]), legs = [-1, 1].map(s => { const m = show(new T.Mesh(legG, soft), house.g); m.position.x = s * .20; return m; });
  const log = thing(LOG); log.roll = 0;
  const trunk = show(new T.Mesh(join([paint(rod([[-.95, 0, 0], [0, .02, 0], [.95, 0, 0]], .23, 16, 18), [.62, .42, .26], (x, y, z) => .82 + .18 * sin(Math.atan2(y, z) * 9)), ...[-1, 1].flatMap(s => [paint(put(ball(18, 12), s * .95, 0, 0, .05, .215, .215), [.96, .80, .54]), paint(put(new T.TorusGeometry(.11, .016, 6, 20), 0, 0, 0).rotateY(PI / 2).translate(s * 1.0, 0, 0), [.72, .50, .30])])]), soft), log.g); trunk.position.y = .22;

  /* ---- the bread, with jam on it at the end ---- */
  const bread = thing(BREAD); bread.s = 1.45; bread.top = 0; bread.tTo = 0;
  show(new T.Mesh(join([paint(put(ball(44, 30), 0, .80, 0, 1.50, 1.25, .95), [.96, .72, .38], (x, y) => .72 + .28 * ss(0, 1.5, y)), ...[-.75, 0, .75].map(x => paint(put(ball(18, 12), x, 1.86 - .22 * x * x, .32, .30, .10, .34), [1, .88, .62]))]), soft), bread.g);
  const breadEyes = littleEyes([.30, 1.48, .84], .15, { flat: .5, tall: 1.12 }); bread.g.add(breadEyes);
  const spread = show(new T.Mesh(join([paint(put(new T.SphereGeometry(1, 44, 14, 0, PI * 2, 0, .92), 0, .80, 0, 1.56, 1.31, 1.01), RED), ...[-.75, 0, .75].map(x => paint(put(ball(18, 12), x, 1.86 - .22 * x * x, .32, .37, .16, .41), RED)), ...[[-1.02, 1.44, .28], [-.64, 1.36, .36], [0, 1.60, .18], [.64, 1.30, .40], [1.02, 1.46, .26]].map(([x, y, l]) => paint(put(ball(14, 12), x, y, 1.0 * Math.sqrt(max(0, 1 - (x / 1.55) ** 2 - ((y - .8) / 1.30) ** 2)) - .05, .18, l, .12), RED))]), jelly), bread.g);

  /* ---- ten jugs and a stick ---- */
  const jugG = join([paint(turned([[0, 0], [.10, 0], [.125, .08], [.115, .20], [.075, .27], [.09, .33], [.07, .33], [.055, .27], [0, .26]], 24, 24), [1, 1, 1]), paint(rod([[.10, .24, 0], [.17, .20, 0], [.17, .12, 0], [.115, .08, 0]], .018, 12, 7), [1, 1, 1])]);
  const jugM = [[1, .45, .42], [.42, .70, 1]].map(c => { const m = clay({ bump: .015, spec: .7, gloss: 60, rim: 1, wrap: .5 }); m.uniforms.uTint.value.setRGB(...c); return m; });
  const jugs = Array.from({ length: 10 }, (_, i) => { const o = thing([ROW[0] + i * GAP, ROW[1]]); o.m = show(new T.Mesh(jugG, jugM[0]), o.g); o.s = 1.15; return o; });
  const stick = thing([ROW[0] + 4.5 * GAP, ROW[1] + .02]);
  show(new T.Mesh(join([paint(rod([[0, 0, 0], [0, .35, 0], [0, .72, 0]], .035, 8, 9), [.98, .82, .40]), paint(put(ball(16, 12), 0, .80, 0, .12), [1, .52, .30])]), soft), stick.g);
  const share = { n: 5 };
  const divide = n => { const old = share.n; share.n = n; jugs.forEach((o, i) => { const m = jugM[i < n ? 0 : 1]; if (o.m.material !== m) { o.m.material = m; o.t = 0; } }); return n !== old; };

  /* ---- the jet, the lamps, the ants ---- */
  const jet = { g: group(), u: 1, puff: 0 };
  show(new T.Mesh(join([paint(rod([[-.75, 0, 0], [-.2, .02, 0], [.4, .02, 0], [.78, -.02, 0]], .20, 20, 16), [.98, .98, 1]), paint(put(ball(16, 12), .80, -.02, 0, .20, .19, .19), [1, .42, .36]), paint(put(ball(18, 8), -.02, -.02, 0, .22, .035, .86), [.38, .66, 1]), paint(put(ball(14, 8), -.70, .08, 0, .13, .03, .36), [.38, .66, 1]), paint(put(ball(14, 10), -.72, .26, 0, .13, .25, .03), [1, .42, .36]), ...[-.15, .08, .31].map(x => paint(put(ball(10, 8), x, .08, .17, .06, .06, .04), [.55, .84, 1]))]), china), jet.g);
  const lamps = thing([0, 0]); lamps.on = 0; lamps.oTo = 0;
  const [LA, LB] = LAMPS, hang = u => V(mix(LA[0], LB[0], u), 2.05 - .45 * 4 * u * (1 - u), mix(LA[1], LB[1], u));
  show(new T.Mesh(join([...LAMPS.map(([x, z]) => paint(rod([[x, 0, z], [x, 1.1, z], [x, 2.1, z]], .045, 8, 9), [.72, .50, .30])), paint(rod(Array.from({ length: 13 }, (_, i) => hang(i / 12).toArray()), .014, 40, 6), [.45, .36, .30])]), soft), lamps.g);
  const lampM = clay({ bump: .01, spec: .5, rim: 1.3, wrap: .9 }), glass = show(new T.Mesh(join([.12, .31, .5, .69, .88].map(u => { const p = hang(u); return paint(put(ball(16, 12), p.x, p.y - .21, p.z, .19, .22, .19), [1, 1, 1]); })), lampM), lamps.g, false);
  const antG = join([paint(put(ball(16, 12), -.17, .16, 0, .15, .13, .12), [.42, .22, .16]), paint(put(ball(14, 10), .02, .17, 0, .09), [.42, .22, .16]), paint(put(ball(18, 14), .19, .25, 0, .15), [.50, .27, .19]), paint(put(ball(18, 10), .19, .34, 0, .16, .10, .16), [1, .80, .20]), paint(put(ball(18, 6), .21, .325, 0, .21, .02, .20), [1, .80, .20]), ...[-.12, .02, .14].flatMap(x => [-1, 1].map(s => paint(rod([[x, .13, s * .05], [x, .10, s * .16], [x, .0, s * .19]], .016, 7, 6), [.34, .18, .13])))]);
  const ants = ANTS.map((at, i) => { const o = thing(at); show(new T.Mesh(antG, soft), o.g); o.eyes = littleEyes([.06, 0, 0], .045, { flat: .7, tall: 1.2 }); const e = group(o.g); e.position.set(.325, .26, 0); e.rotation.y = PI / 2; e.add(o.eyes); o.i = i; o.s = 1.25; return o; });
  let dancing = false;

  /* ---- where things are on the screen ---- */
  const ray = new T.Raycaster(), hitP = V(), plane = new T.Plane(V(0, 0, 1), 0);
  const px = p => { const v = V().copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const perUnit = p => innerHeight / (2 * Math.tan(cam.fov * PI / 360) * max(.1, cam.position.distanceTo(p)));
  const onSheet = (x, y, z) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); plane.constant = -z; return ray.ray.intersectPlane(plane, hitP) || hitP.set(0, 1, z); };

  out.hands = {
    /* he pokes holes in the lid: every touch makes one, at the place on the lid nearest to his finger. It ends when he rests, when twelve are in, or after 35 s */
    holes: {
      start() { this.busy = false; this.rest = this.since = 0; this.L = []; this.last = null; drill([]); lid.k = lid.to = 1; lid.mode = 'hand'; lid.p.set(...SHEET); lid.fly = null; },
      near: () => true,
      poke(x, y) {
        if (this.busy || this.L.length >= HOLES) return;
        const p = onSheet(x, y, SHEET[2]); let a = (p.x - lid.p.x) / (LID * .82), b = (p.y - lid.p.y) / (LID * .82); const r = hypot(a, b);
        if (r > .92) { a *= .92 / r; b *= .92 / r; }
        this.rest = 0; lid.t = 0;
        /* a hole is there already: the lid only wobbles and answers */
        if (this.L.some(q => hypot(q[0] - a, q[1] - b) < .22)) { A.on2.knock(); return; }
        this.L.push([+a.toFixed(2), +b.toFixed(2)]); drill(this.L); A.on2.boing(.9 + this.L.length * .06); A.pent(this.L.length / HOLES, .08, .3); SP(V(lid.p.x + a * LID * .82, lid.p.y + b * LID * .82, SHEET[2] + .2), 6, .25, [1, .9, .5]);
      },
      grab(x, y) { this.last = [x, y]; this.poke(x, y); },
      move(x, y) { this.rest = 0; if (!this.last || hypot(x - this.last[0], y - this.last[1]) < max(34, .34 * LID * perUnit(lid.p))) return; this.last = [x, y]; this.poke(x, y); },
      release() { this.last = null; this.rest = 0; },
      where: () => V(lid.p.x, lid.p.y, SHEET[2] + .15),
      nudge() { lid.t = 0; SP(V(lid.p.x + .3, lid.p.y + .25, SHEET[2] + .2), 8, .25, [1, .9, .5]); },
      auto() { if (this.busy || this.touching) return; const P = [[0, .5], [.45, -.28], [-.45, -.28]][this.L.length]; if (P) { const [x, y] = px(V(lid.p.x + P[0] * LID * .82, lid.p.y + P[1] * LID * .82, SHEET[2])); this.poke(x, y); } },
      cancel() { this.L = []; },
      win() { if (this.busy) return; this.busy = true; (keepsake().x ??= {}).holes = this.L.map(p => [...p]); A.chime(2); after(.5, () => this.done()); },
      update(dt) { if (this.busy || !this.L.length) return; this.since += dt; if (!this.touching) this.rest += dt; if (this.L.length >= HOLES && this.rest > .6 || this.rest > 2.6 || this.since > 35 && (!this.touching || this.since > 40)) this.win(); }
    },
    /* ten jugs, one stick: it goes to the gap nearest to his finger, wherever he touches. Every way makes ten */
    split: {
      start() { this.busy = false; this.rest = this.since = 0; this.did = false; jugs.forEach(o => { o.k = o.to = 1; }); stick.k = stick.to = 1; divide(5); },
      near: () => true,
      go(x, y) { if (this.busy) return; const n = clamp(Math.round((onSheet(x, y, ROW[1]).x - ROW[0]) / GAP + .5), 0, 10); this.did = true; this.rest = 0; if (divide(n)) { A.pent(n / 10, .08, .3); stick.t = 0; } },
      grab(x, y) { A.on2.up(); this.go(x, y); }, move(x, y) { this.go(x, y); }, release() { this.rest = 0; A.on2.clonk(); },
      where: () => V(stick.x, y0(stick.x, stick.z) + .8, stick.z),
      nudge() { stick.t = 0; jugs.forEach((o, i) => after(i * .05, () => { o.t = 0; })); },
      auto() { if (this.busy || this.touching) return; this.did = true; if (divide(share.n > 6 ? 3 : 7)) stick.t = 0; },
      cancel() { },
      win() { if (this.busy) return; this.busy = true; const x = keepsake().x ??= {}; x.ten = [...new Set([...(Array.isArray(x.ten) ? x.ten.filter(v => Number.isInteger(v) && v >= 0 && v <= 10) : []), share.n])].sort((a, b) => a - b); after(.3, () => this.done()); },
      update(dt) { if (this.busy || !this.did) return; this.since += dt; if (!this.touching) this.rest += dt; if (this.rest > 2.4 || this.since > 35 && (!this.touching || this.since > 40)) this.win(); }
    }
  };

  out.set = s => {
    flow(s.flow ?? 0); stream.u = stream.to; stream.lift = 0; dancing = false; jet.u = 1; share.n = -1; divide(5);
    lid.fly = null; lid.t = 9; lid.mode = s.lid === 'on' ? 'on' : 'off'; lid.k = lid.to = s.lid === 'on' ? 1 : 0; drill(s.lid === 'on' ? kept() : []);
    const put1 = (o, on) => { o.k = o.to = on ? 1 : 0; o.t = 9; };
    put1(hill, true); put1(house, s.house); house.up = house.uTo = s.legs ? 1 : 0; house.walk = 9; put1(log, s.log); log.roll = 0; put1(fan, false); fan.v = fan.vTo = 0;
    put1(snail, s.snail); snail.at = snail.aTo = s.snail === 'in' ? 1 : 0; snail.swim = 9; put1(bread, false); bread.top = bread.tTo = 0;
    jugs.forEach(o => put1(o, false)); put1(stick, false); put1(lamps, s.lamps); lamps.on = lamps.oTo = s.lamps === 'lit' ? 1 : 0; ants.forEach(o => put1(o, false));
  };
  out.at = w => ({ fan: V(FAN[0], 1.0, FAN[1]), leg: V(HOUSE[0], .4, HOUSE[1]), log: V(LOG[0], .4, LOG[1]), lid: V(...SHEET), jug: V(ROW[0] + 4.5 * GAP, .5, ROW[1]), jet: V(-2.4, 3.2, .2), lit: V(-.72, 1.6, .1), fun: V(-1.1, 1.0, 2.4) })[w];
  out.do = {
    ooze: () => { flow(2); A.on2.flop?.(); A.note(120, .10, .9, 'sine', 0, 70); return 1.6; },
    /* the snail overtakes the jam, and rings his bell */
    snail: () => { pop(snail); A.on2.squeak(); after(.6, () => { A.note(1500, .05, .3, 'sine', 0); A.note(1500, .05, .3, 'sine', .22); }); return 1.6; },
    fan: () => { pop(fan); A.on2.boing(1); return .8; },
    blow: () => { fan.vTo = 1; A.air(700, .14, 1.4, 0, 1500, 1.2); after(.4, () => { flow(1); }); for (let i = 0; i < 6; i++) after(.3 + i * .16, () => drops(HILL[0], 1.9, HILL[1] + .5, 9, 1.2, 6)); return 1.7; },
    /* what goes up comes down */
    rain: () => { for (let i = 0; i < 9; i++) after(i * .16, () => { drops(-3.2 + (i * 1.7) % 4, 3.3, .8 + (i % 3) * .6, 6, .9, -.5); A.pent(1 - i / 9, .04, .12); }); after(.5, () => { fan.vTo = 0; }); after(1.5, () => { fan.to = 0; flow(2); }); return 2.2; },
    leg: () => { house.t = 0; house.uTo = 1; A.on2.boing(.8); after(.5, () => A.on2.boing(1.1)); return 1.3; },
    step: () => { house.walk = 0; flow(3); for (let i = 0; i < 4; i++) after(i * .35, () => A.on2.knock()); return 2; },
    log: () => { pop(log); log.roll = 1; A.on2.thud(); after(.7, () => { A.on2.thud(); J.shake = .3; }); return 1.4; },
    dive: () => { snail.aTo = 1; A.on2.up(); after(.65, () => { A.on2.splash(); drops(BATH[0], .4, BATH[1], 16, 1.6, 3); }); return 1.4; },
    swim: () => { snail.swim = 0; A.on2.squeak(); A.note(1500, .05, .3, 'sine', .4); return 1.6; },
    lid: () => { lid.mode = 'hand'; drill([]); lid.p.set(...SHEET); lid.to = 1; lid.t = 0; A.on2.boing(.8); return .9; },
    cover: () => { lid.fly = { t: 0, from: lid.p.clone() }; lid.mode = 'on'; A.on2.up(); after(.75, () => { A.on2.clonk(); A.on2.thud(); J.shake = .4; lid.t = 0; hill.t = 0; }); return 1.3; },
    /* one hole makes a fountain, many make a sprinkler */
    spray: () => { const n = max(1, cut.length), one = n === 1; lid.t = 0; for (let i = 0; i < 9; i++) after(i * .17, () => { if (one) drops(HILL[0], 1.95, HILL[1], 10, .5, 7); else for (const p of cut.slice(0, 6)) drops(HILL[0] + p[0] * .55, 1.9, HILL[1] - p[1] * .45, 3, 1.5, 4.5); }); A.on2.splash(); A.air(1300, .10, 1.4, 0, 2300, 1.4); after(.5, () => A.say(one ? 'j_one' : 'j_many')); return 3.2; },
    bread: () => { pop(bread); A.note(90, .14, 1.2, 'sine', 0, 190); after(.5, () => A.on2.boing(.6)); J.shake = .4; return 1.7; },
    spread: () => { bread.tTo = 1; bread.t = 0; A.on2.splash(); for (let i = 0; i < 4; i++) after(i * .12, () => drops(BREAD[0], 3.6, BREAD[1] + .9, 9, 2, 1)); A.chime(3); return 1.4; },
    party: () => { A.music(); for (let i = 0; i < 3; i++) after(i * .7, () => SP(V(-2.9 + i * 1.5, 3.2, .8), 16, .9, [[1, .6, .6], [1, .9, .5], [.6, .85, 1]][i])); return 3.4; },

    jugs: () => { jugs.forEach((o, i) => after(i * .09, () => { pop(o); A.pent(i / 10, .06, .2); })); after(1.0, () => { pop(stick); }); return 1.6; },
    /* the red ones, then the blue ones, ten notes; then the voice says it */
    count: () => { jugs.forEach((o, i) => after(i * .2 + (i >= share.n ? .35 : 0), () => { o.t = 0; A.pent((i < share.n ? .15 : .55) + (i % 5) * .08, .09, .35); })); after(2.6, () => A.say('j_t' + share.n)); return 5.4; },
    stow: () => { jugs.forEach((o, i) => after(i * .05, () => { o.to = 0; })); stick.to = 0; flow(3); A.on2.down(); return 1.1; },
    jet: () => { jet.u = 0; A.air(400, .16, 3.4, 0, 900, 1); return 3.8; },
    lamps: () => { pop(lamps); A.on2.clonk(); return .9; },
    lit: () => { lamps.oTo = 1; [.12, .31, .5, .69, .88].forEach((u, i) => after(i * .16, () => { A.pent(.3 + i * .14, .07, .5); SP(hang(u).add(V(0, y0(0, .1), .2)), 5, .2, [1, .9, .5]); })); return 1.5; },
    ants: () => { ants.forEach((o, i) => after(i * .22, () => { pop(o); A.note(900 + i * 120, .05, .08, 'sine'); })); return 1.6; },
    dance: () => { dancing = true; ants.forEach(o => { o.t = 0; }); A.on2.boing(1.3); return 1.2; }
  };

  /* he can touch any of them at any time */
  out.tap = (x, y) => {
    const near = (p, r) => { const [X, Y] = px(p); return hypot(x - X, y - Y) < max(38, r * perUnit(p)); };
    for (const o of ants) if (o.k > .5 && near(V(o.x, .3, o.z), .3)) { o.t = 0; A.note(1000, .05, .08, 'sine'); return true; }
    if (snail.k > .5 && near(V(snail.x, .3, snail.z), .4)) { snail.t = snail.swim = 0; A.on2.squeak(); return true; }
    if (house.k > .5 && near(V(HOUSE[0], .7 + house.up * .5, HOUSE[1]), .6)) { house.t = 0; A.on2.knock(); return true; }
    for (const [o, h, r, f] of [[fan, 1, .5, () => { fan.v = 1; A.air(900, .1, .5, 0, 1300, 1.2); }], [log, .3, .8, A.on2.knock], [bread, 2.1, 1.6, A.on2.boing], [lamps, 1.6, .5, A.on2.clonk]]) if (o.k > .5 && near(o === lamps ? V(-.72, 1.6, .1) : V(o.x, h, o.z), r)) { o.t = 0; f(); return true; }
    if (near(V(HILL[0], 1.2, HILL[1]), 1.1)) { hill.t = 0; A.on2.flop(); drops(HILL[0], 1.9, HILL[1] + .2, 8, 1.4, 4); return true; }
    return false;
  };
  out.faces = () => { const L = []; if (house.k > .5) L.push([V(HOUSE[0], house.g.position.y + .45 + house.up * .55, HOUSE[1]), .4]); if (snail.k > .5) L.push([V(snail.x, .55, snail.z), .2]); if (bread.k > .5) L.push([V(BREAD[0], 2.15, BREAD[1] + 1.2), .5]); return L; };

  const place = (o, dt, speed = 9) => { ease(o, 'k', o.to, speed, dt); if (abs(o.to - o.k) < .004) o.k = o.to; o.t += dt; const on = o.g.visible = o.k > .01; if (on) { const w = wob(o.t, .13, 21, 4.6), s = o.s * o.k; o.g.position.set(o.x, y0(o.x, o.z) + o.y, o.z); o.g.scale.set(s * (1 + w * .5), s * (1 - w), s * (1 + w * .5)); } return on; };

  out.update = (dt, t) => {
    place(hill, dt); pool.scale.y = 1 + .15 * sin(t * 2);
    /* jam: slow, except when it is blown */
    stream.u += clamp(stream.to - stream.u, -dt * .9, dt * .16);
    const F = stream.u * N, base = y0(...HILL);
    for (let i = 0; i < N; i++) { const [x, y, z, flat] = WAY[i], on = clamp(F - i), k = on * (1 + .07 * sin(t * 1.8 - i * .7)), head = F - i < 2.2 && on > 0 ? 1.18 : 1; JS.set(max(1e-3, .30 * k * head), max(1e-3, (flat ? .10 : .20) * k * head), max(1e-3, .24 * k * head)); jamG.setMatrixAt(i, J4.compose(V(x, flat ? y0(x, z) + y : base + y, z), JQ, JS)); }
    jamG.instanceMatrix.needsUpdate = true;

    /* the lid: in front of him while he pokes, then on the hill */
    ease(lid, 'k', lid.to, 9, dt); lid.t += dt;
    if (lid.g.visible = lid.k > .01) {
      const home2 = V(HILL[0], base + 1.72, HILL[1]); let lie = lid.mode === 'on' ? 1 : 0;
      if (lid.fly) { lid.fly.t += dt; const u = min(1, lid.fly.t / .8), e = u * u * (3 - 2 * u); lid.p.copy(lid.fly.from).lerp(home2, e); lid.p.y += 1.0 * 4 * u * (1 - u); lie = e; if (u >= 1) lid.fly = null; } else if (lid.mode === 'on') lid.p.copy(home2);
      const w = wob(lid.t, .12, 24, 5), s = lid.k * mix(1, .74, lie);
      lid.g.position.copy(lid.p); lid.g.scale.set(s * (1 + w), s * (1 - w), s); lid.g.rotation.set(-lie * (PI / 2 - .30), 0, .03 * sin(t * 1.4) * (1 - lie) + wob(lid.t, .10, 17, 3));
    }

    /* the snail: a little faster than the jam */
    snail.at += clamp(snail.aTo - snail.at, -dt * 1.5, dt * 1.5); snail.swim += dt;
    { const u = snail.at, e = u * u * (3 - 2 * u); snail.x = mix(SNAIL[0], BATH[0], e); snail.z = mix(SNAIL[1], BATH[1], e); { const b = ss(0, .7, u) * snail.k, w = snail.swim < 1.6 ? .06 * sin(snail.swim * 14) * exp(-snail.swim * 1.5) : 0; bath.visible = b > .02; bath.scale.set(max(.02, b * (1 + w)), max(.02, b), max(.02, b * (1 - w))); } snail.y = .7 * 4 * u * (1 - u) + (snail.swim < 1.6 ? .10 * abs(sin(snail.swim * 9)) : 0); }
    if (place(snail, dt)) { snail.g.rotation.set(0, PI + .5, .05 * sin(t * 3)); snailEyes.children.forEach(o => { o.scale.y = .062 * 1.1 * blink(t, 3.3); }); }

    ease(fan, 'v', fan.vTo, 2.5, dt); if (place(fan, dt)) { fan.g.rotation.y = 1.0; blades.rotation.z -= fan.v * dt * 26 + dt * .3; }

    /* the house stands up and steps */
    ease(house, 'up', house.uTo, 5, dt); house.walk += dt;
    if (place(house, dt)) { const w = house.walk < 2 ? 1 : 0, st = w * sin(house.walk * 9); home.position.y = house.up * .55 + w * .05 * abs(st); home.rotation.z = .05 * st + .015 * sin(t * 1.2); house.g.rotation.y = -.15; legs.forEach((m, i) => { m.visible = house.up > .03; m.scale.set(1, max(.02, house.up), 1); m.rotation.x = (i ? -1 : 1) * .5 * st; }); houseEyes.children.forEach(o => { o.scale.y = .068 * 1.15 * blink(t, 3.9); }); }
    log.roll = max(0, log.roll - dt * 1.1); log.x = LOG[0] - 2.2 * log.roll * log.roll; if (place(log, dt)) { log.g.rotation.y = .06; trunk.rotation.x = log.roll * 7; }

    ease(bread, 'top', bread.tTo, 5, dt); if (place(bread, dt, 2.6)) { bread.g.rotation.z = .012 * sin(t * 1.1); spread.visible = bread.top > .02; spread.scale.set(1, max(.02, bread.top), 1); spread.position.y = (1 - bread.top) * 1.9; breadEyes.children.forEach(o => { o.scale.y = .15 * 1.12 * blink(t, 4.3); }); }

    jugs.forEach(o => { if (place(o, dt)) o.g.position.y += .10 * max(0, sin(min(o.t, .45) / .45 * PI)); });
    stick.x += (ROW[0] + (share.n - .5) * GAP - stick.x) * min(1, dt * 16); place(stick, dt);

    jet.u = min(1, jet.u + dt / 3.8);
    if (jet.g.visible = jet.u < 1) { const u = jet.u, a = u * 1.3 * PI; jet.g.position.set(mix(-7, 5.5, u), 2.6 + .7 * sin(a), .6); jet.g.rotation.set(.35 * sin(u * 9), -.12, .30 * cos(a)); jet.puff += dt; if (jet.puff > .10) { jet.puff = 0; things.bits(2, jet.g.position.x - .9, jet.g.position.y, .6, 3, .4, [[1, 1, 1], [.9, .96, 1]], .22, .2); } }

    ease(lamps, 'on', lamps.oTo, 4, dt); if (place(lamps, dt)) { const v = lamps.on * (.94 + .06 * sin(t * 5)); lampM.uniforms.uTint.value.setRGB(mix(.60, 2.6, v), mix(.64, 1.75, v), mix(.74, .30, v)); }
    ants.forEach(o => { const h = dancing ? abs(sin(t * 6 + o.i * 1.4)) * .20 : 0; o.y = h; if (place(o, dt)) { o.g.rotation.set(0, dancing ? sin(t * 3 + o.i) * 1.1 - .9 : -.9, 0); o.eyes.children.forEach(e => { e.scale.y = .045 * 1.2 * blink(t + o.i, 3.1); }); } });
  };

  const all = () => [hill.g, jamG, lid.g, ...holes, bath, snail.g, fan.g, house.g, ...legs, log.g, bread.g, spread, ...jugs.map(o => o.g), stick.g, jet.g, lamps.g, ...ants.map(o => o.g)];
  out.warm = on => { const L = all(); if (on) { out.kept = L.map(o => o.visible); L.forEach(o => { o.visible = true; }); jugs[9].m.material = jugM[1]; } else L.forEach((o, i) => { o.visible = out.kept[i]; }); };
  out.free = () => { jamG.dispose(); jugM.forEach(m => m.dispose()); };
  /* for the tests: what is standing in the valley, in words */
  out.state = () => ['jam ' + stream.step, 'lid ' + lid.mode, house.to && (house.uTo ? 'house on legs' : 'house'), log.to && 'log', fan.to && 'fan', snail.to && (snail.aTo ? 'snail in the jam' : 'snail'), bread.to && 'bread', jugs[0].to && 'jugs', stick.to && 'stick', lamps.to && (lamps.oTo ? 'lamps lit' : 'lamps'), ants[0].to && 'ants'].filter(Boolean).join(', ');
  Object.assign(out, { px, onSheet, lid, share, LID, HOLES, cut: () => cut });
  return out;
}
