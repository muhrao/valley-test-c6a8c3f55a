// The things in The Yak Who Said No: a big shaggy yak, a wig with a tail, a web, a vet, a cat, a kid, a rope bridge, a van, a cloud and forty cookies.
// The script is yak.story.js. The figures are sculpted (sculpt/shapes.mjs: yakbody yakhead wig kidbody kidhead vet yakvan, and the cat's head of adventure 4); small things are made here.
import story from './yak.story.js';
import { T, clay, unpack } from '../film.js';
import { height } from '../world.js';
import { paint, put, join, turned, ball, rod } from '../things.js';
import { littleEyes, happyArcs } from '../eyes.js';
import { clamp, ss, mix } from '../sdf.js';
import { V, blink, wob, ease, makeKit } from './kit.js';

const { sin, cos, PI, abs, max, min, hypot } = Math;

/* where things stand: [x, z] */
const YAK = [.20, -.85], ASIDE = [-.62, -1.5], DOOR = [.80, -.55], COOKIE = [-.35, 1.7], VET = [.44, 2.1], CAT = [1.0, 1.5], KID = [.95, 1.75], VAN = [.05, .75], HEAP = [.55, 1.9];
/* the web hangs in front, [x, y above 0, z] */
const WEB = [1.05, 2.0, 1.5], WIND = [-.55, 1.95, 1.5], ROOM = [-1.7, 1.75, .85, 2.75];
/* the bridge: thirteen planks, ten are there */
const PLANKS = 13, STEP = .18, BRIDGE = [-.48, 2.2], ROPE = [1.94, 2.2];
const BROWN = [.50, .30, .19], CREAM = [1, .92, .78];

export default { ...story, props: yakThings };

function yakThings({ G, shadow, cam, A, things, SP, J, after, models }) {
  const out = {}, { show, group, thing, pop, put1, jump, place, px, perUnit, onSheet, near } = makeKit({ G, shadow, cam });
  const soft = clay({ bump: .05, spec: .14, wrap: .5 }), china = clay({ bump: .015, spec: .7, gloss: 60, rim: 1, wrap: .45 }), fluffy = clay({ bump: .07, spec: .10, wrap: .62, rim: .8 });
  const sculpt = (name, m, p) => show(new T.Mesh(unpack(models[name]), m), p);
  const bits = (x, y, z, n, cols, s = 1.1, up = 2) => things.bits(1, x, y, z, n, s, cols, .15, up);
  const lids = (e, r, tall, k) => e.children.forEach(o => { o.scale.y = r * tall * k; });

  /* ---- the yak ---- */
  const yak = Object.assign(thing(YAK), { mood: 'bare', no: 9, yes: 9, tx: YAK[0], tz: YAK[1], shake: 9, wet: 0, sleepy: 0, hop: 9 });
  sculpt('yakbody', fluffy, yak.g);
  const head = group(yak.g);
  sculpt('yakhead', fluffy, head);
  /* the shiny top: bare, polished */
  show(new T.Mesh(paint(put(ball(30, 16), 0, .52, .02, .40, .195, .355), [1, .80, .66]), clay({ bump: 0, spec: 1.2, gloss: 90, rim: 1.2, wrap: .5 })), head);
  const yakEyes = littleEyes([.25, .17, .43], .128, { flat: .6, tall: 1.15 }), yakHappy = happyArcs([.25, .16, .52], .13); head.add(yakEyes, yakHappy);
  /* brows: up in the middle while he cannot say yes, high and round afterwards */
  const brows = [-1, 1].map(s => { const g = group(head); g.position.set(s * .25, .38, .47); show(new T.Mesh(paint(rod([[-.12, -.015, -.01], [0, .02, .02], [.12, -.015, -.01]], .034, 12, 8), [.46, .27, .16]), soft), g, false); return g; });
  const mouths = { flat: paint(rod([[-.15, -.30, .655], [0, -.265, .675], [.15, -.30, .655]], .022, 12, 7), [.46, .20, .16]), smile: paint(rod([[-.21, -.20, .635], [-.11, -.285, .66], [0, -.315, .665], [.11, -.285, .66], [.21, -.20, .635]], .025, 18, 7), [.46, .20, .16]), open: join([paint(put(ball(20, 14), 0, -.30, .60, .15, .125, .075), [.62, .20, .22]), paint(put(ball(14, 10), 0, -.36, .635, .09, .05, .05), [1, .52, .52])]) };
  for (const k in mouths) mouths[k] = show(new T.Mesh(mouths[k], soft), head, false);
  const tear = show(new T.Mesh(paint(put(ball(12, 10), 0, 0, 0, .070, .095, .06), [.50, .82, 1]), china), head, false); tear.u = 9;
  const crown = () => { G.updateMatrixWorld(true); return head.localToWorld(V(0, .66, .03)); };

  /* ---- the wig that is a cat ---- */
  const wig = { g: group(), mode: 'none', p: V(...WIND), v: V(), k: 0, to: 0, t: 9, fly: null, purr: false };
  sculpt('wig', fluffy, wig.g);
  show(new T.Mesh(paint(rod([[-.26, .02, -.14], [-.50, .02, -.16], [-.66, .18, -.12], [-.62, .40, -.08]], .070, 24, 12), (x, y) => y > .28 ? [1, .97, .92] : [.96, .70, .40]), fluffy), wig.g);
  const face = group(wig.g);
  face.position.set(0, .13, .20); face.scale.setScalar(.60);
  sculpt('cathead', fluffy, face);
  const catEyes = littleEyes([.165, .045, .335], .098, { flat: .62, tall: 1.12, iris: [.10, .30, .12], iris2: [.62, .92, .38] }), catNap = happyArcs([.165, .02, .40], .10); face.add(catEyes, catNap);
  /* what is under the curls, seen once it has jumped down: a small orange cat, sitting */
  const paws = group(wig.g);
  show(new T.Mesh(join([paint(put(ball(22, 16), 0, -.10, .08, .25, .24, .22), [.97, .72, .42]), paint(put(ball(18, 14), 0, -.10, .21, .15, .18, .11), [1, .95, .86]), ...[-1, 1].map(s => paint(put(ball(14, 10), s * .11, -.25, .28, .085, .065, .11), [1, .95, .86]))]), fluffy), paws);

  /* ---- the web between two sticks, and its spider ---- */
  const web = { g: group(), k: 0, to: 0, t: 9 };
  const spokes = Array.from({ length: 10 }, (_, i) => i / 10 * PI * 2), ring = r => paint(rod([...spokes, spokes[0]].map((a, i) => [cos(a) * r, sin(a) * r, .02 * (i % 2)]), .014, 60, 6), [1, 1, 1]);
  show(new T.Mesh(join([...[.18, .34, .50, .66].map(ring), ...spokes.map(a => paint(rod([[0, 0, 0], [cos(a) * .40, sin(a) * .40, 0], [cos(a) * .80, sin(a) * .80, 0]], .013, 6, 6), [.96, .98, 1])), /* one bent branch holds it, so that nothing stands in front of the yak */ paint(rod([[.82, -2.0, -.02], [.90, -.4, -.02], [.86, .62, -.02], [.52, .98, -.02], [.0, 1.04, -.02], [-.52, .90, -.02]], .055, 34, 9), [.66, .46, .28])]), china), web.g);
  const spider = group(web.g); spider.position.set(.52, .62, .06);
  show(new T.Mesh(join([paint(put(ball(18, 14), 0, 0, 0, .12, .11, .10), [.55, .36, .78]), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => paint(rod([[s * .08, .02 - i * .025, 0], [s * .19, .09 - i * .05, 0], [s * .24, -.02 - i * .05, 0]], .013, 8, 5), [.40, .25, .60])))]), soft), spider);
  const spiderEyes = littleEyes([.045, .02, .085], .034, { flat: .7, tall: 1.2 }); spider.add(spiderEyes);

  /* ---- the vet and the kid ---- */
  const vet = thing(VET);
  vet.s = 1.08; sculpt('vet', soft, vet.g);
  /* blue tubes round his neck and a round mirror on his forehead */
  show(new T.Mesh(join([paint(rod([[-.19, .66, .14], [-.16, .50, .27], [0, .40, .305], [.16, .50, .27], [.19, .66, .14]], .021, 24, 8), [.24, .58, .94]), paint(rod(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI * 2; return [sin(a) * .285, 1.03 + .02 * cos(a), .02 + cos(a) * .235]; }), .017, 40, 7), [.36, .62, .90]), paint(put(ball(20, 12), 0, 1.055, .255, .075, .075, .025), [.92, .97, 1])]), china), vet.g);
  const vetEyes = littleEyes([.115, .925, .225], .053, { flat: .6, tall: 1.2 }); vet.g.add(vetEyes); vet.lean = 0; vet.lTo = 0;
  /* the tube that goes from his ears to the wig */
  const tube = { g: group(), k: 0 };
  { const y0 = height(...VET), end = [WEB[0] - .10, WEB[1] - .02, WEB[2] + .50]; show(new T.Mesh(join([paint(rod([[VET[0] + .10, y0 + .70, VET[1] + .20], [VET[0] + .34, y0 + .42, VET[1] + .30], [end[0] - .14, end[1] - .16, end[2] + .12], end], .022, 26, 8), [.24, .58, .94]), paint(put(ball(18, 12), ...end, .085, .085, .045), [1, .82, .34])]), china), tube.g); }
  const kid = Object.assign(thing(KID, 0, 1.15), { chew: 9 });
  sculpt('kidbody', fluffy, kid.g);
  const kidHead = group(kid.g); kidHead.position.set(0, .79, .24);
  sculpt('kidhead', fluffy, kidHead);
  const kidEyes = littleEyes([.085, .035, .155], .046, { flat: .6, tall: 1.2 }); kidHead.add(kidEyes);
  const lunch = [thing([KID[0] - .42, KID[1] + .25]), thing([KID[0] - .70, KID[1] + .25])];
  show(new T.Mesh(join([paint(put(ball(14, 8), 0, .22, 0, .22, .045, .035), [1, .52, .42]), ...Array.from({ length: 7 }, (_, i) => paint(rod([[-.17 + i * .057, .20, 0], [-.17 + i * .057, .12, 0], [-.17 + i * .057, .04, 0]], .015, 4, 6), [1, .52, .42]))]), china), lunch[0].g);
  show(new T.Mesh(join([paint(turned([[0, 0], [.09, 0], [.10, .06], [.10, .22], [.04, .28], [0, .29]], 22, 18), [.40, .74, 1]), paint(turned([[0, .27], [.045, .27], [.03, .38], [0, .39]], 16, 10), [1, .80, .30])]), china), lunch[1].g);

  /* ---- the rope bridge ---- */
  const plankG = paint(put(ball(14, 10), 0, 0, 0, .092, .045, .30), [1, 1, 1]), plankM = [[.90, .62, .36], [.40, .76, 1]].map(c => { const m = clay({ bump: .04, spec: .2, wrap: .5 }); m.uniforms.uTint.value.setRGB(...c); return m; });
  const sag = i => .62 - .16 * 4 * (i / (PLANKS - 1)) * (1 - i / (PLANKS - 1));
  const planks = Array.from({ length: PLANKS }, (_, i) => { const o = thing([BRIDGE[0] + i * STEP, BRIDGE[1]], sag(i)); show(new T.Mesh(plankG, plankM[i < 10 ? 0 : 1]), o.g); return o; });
  const rails = thing([0, BRIDGE[1]]); const X0 = BRIDGE[0] - .18, X1 = BRIDGE[0] + (PLANKS - 1) * STEP + .18;
  show(new T.Mesh(join([...[X0, X1].flatMap(x => [-1, 1].map(q => paint(rod([[x, 0, q * .30], [x, .5, q * .30], [x, 1.02, q * .30]], .05, 8, 9), [.62, .42, .26]))), ...[-1, 1].map(q => paint(rod(Array.from({ length: 9 }, (_, i) => [mix(X0, X1, i / 8), .96 - .20 * 4 * (i / 8) * (1 - i / 8), q * .30]), .018, 40, 6), [.98, .84, .52]))]), soft), rails.g);
  const rope = Object.assign(thing([ROPE[0] - .28, ROPE[1] + .35]), { pull: 0 });
  const cord = show(new T.Mesh(join([paint(rod([[0, 2.9, 0], [0, 2.2, 0], [0, 1.42, 0]], .026, 8, 7), [.98, .84, .52]), paint(put(new T.TorusGeometry(.15, .05, 12, 28), 0, 1.24, 0), [1, .42, .36])]), china), rope.g);
  const bridge = { n: 10 };

  /* ---- a van, a cloud, cookies, a small door ---- */
  const van = Object.assign(thing(VAN), { low: 0, lTo: 0, tow: 0, tTo: 0 });
  const vanG = group(van.g);
  sculpt('yakvan', china, vanG); van.s = .94;
  const wheels = [[-.74, .52], [.78, .52], [-.74, -.52], [.78, -.52]].map(([x, z]) => { const m = show(new T.Mesh(join([paint(put(new T.TorusGeometry(.155, .085, 12, 28), 0, 0, 0), [.36, .34, .42]), paint(put(ball(16, 10), 0, 0, 0, .12, .12, .07), [1, .84, .36])]), soft), van.g); m.position.set(x, .24, z); m.x0 = x; return m; });
  const cloud = Object.assign(thing([YAK[0], YAK[1] + .3], 0), { x0: -4.5, wetFor: 0, drip: 0 });
  show(new T.Mesh(join([[0, 0, 0, .52], [.48, -.05, .05, .38], [-.50, -.06, .04, .40], [.20, .22, -.05, .38], [-.20, .20, -.04, .36]].map(([x, y, z, r]) => paint(put(ball(22, 16), x, y, z, r, r * .82, r), [.84, .91, 1]))), fluffy), cloud.g);
  const cloudEyes = littleEyes([.15, -.02, .47], .055, { flat: .6, tall: 1.2 }); cloud.g.add(cloudEyes);
  const cookieG = join([paint(put(ball(22, 12), 0, 0, 0, .20, .055, .20), [.92, .68, .38]), ...[[.07, .06], [-.08, .04], [.01, -.10], [-.05, .13], [.12, -.05]].map(([x, z]) => paint(put(ball(8, 6), x, .048, z, .03, .022, .03), [.40, .22, .14]))]);
  const cookie = thing(COOKIE, .34); { const m = show(new T.Mesh(cookieG, soft), cookie.g); m.rotation.x = 1.0; }
  show(new T.Mesh(join([paint(turned([[0, -.30], [.16, -.30], [.13, -.24], [.04, -.18], [.04, -.10], [.20, -.06], [.22, -.03], [0, -.04]], 26, 24), [1, 1, 1])]), china), cookie.g);
  /* forty cookies: four rows of ten */
  const many = show(new T.InstancedMesh(cookieG, soft, 40)), heap = { k: 0, to: 0, ate: 0, aTo: 0 }, M4 = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(.10, 0, 0));
  const door = thing(DOOR);
  show(new T.Mesh(join([paint(put(ball(26, 20), 0, .42, 0, .42, .62, .10), [.62, .36, .72]), paint(put(new T.TorusGeometry(.46, .07, 12, 40), 0, 0, 0).scale(.95, 1.36, 1).translate(0, .42, .02), [.98, .86, .56]), paint(put(ball(12, 10), .20, .40, .12, .05), [1, .84, .30]), paint(put(ball(12, 6), .20, .27, .11, .022, .036, .02), [.24, .14, .24])]), china), door.g);

  const mine = [vet, kid, cookie, door, van, rails, rope, ...lunch, ...planks];
  const home = () => yak.tx === ASIDE[0];
  const goTo = p => { [yak.tx, yak.tz] = p; };
  const setPlanks = n => { bridge.n = n; };
  /* one more plank flies into the bridge */
  const plank = () => { const i = bridge.n; if (i >= PLANKS) return false; bridge.n++; const o = planks[i]; put1(o, true); o.x = ROPE[0]; o.y = 2.2; o.z = BRIDGE[1]; jump(o, BRIDGE[0] + i * STEP, sag(i), BRIDGE[1], .5, .5); rope.t = 0; rope.pull = 1; A.on2.up(); after(.5, () => { A.on2.knock(); A.pent(i / 13, .10, .4); }); after(.55, () => A.say('y_n' + (i + 1))); return true; };
  const caught = () => hypot(wig.p.x - WEB[0], wig.p.y - WEB[1]) < .50;

  out.hands = {
    /* his finger is the wind. Any stroke moves the wig along; each gust also carries it a little nearer to the web */
    blow: {
      start() { this.busy = false; this.gusts = this.since = 0; this.last = null; this.path = 0; wig.mode = 'wind'; wig.k = wig.to = 1; wig.p.set(...WIND); wig.v.set(0, 0, 0); web.k = web.to = 1; },
      near: () => true,
      gust() { this.gusts++; wig.t = 0; A.air(800, .10, .5, 0, 1500, 1.2); },
      grab(x, y) { if (this.busy) return; this.last = [x, y]; this.path = 0; const p = onSheet(x, y, WIND[2]), dx = wig.p.x - p.x, dy = wig.p.y - p.y, d = max(.3, hypot(dx, dy)); wig.v.x += dx / d * .5; wig.v.y += dy / d * .4; this.gust(); },
      move(x, y) { if (this.busy || !this.last) return; const k = 1 / perUnit(wig.p), dx = (x - this.last[0]) * k, dy = (this.last[1] - y) * k; this.last = [x, y]; this.path += hypot(dx, dy); wig.v.x = clamp(wig.v.x + dx * 1.7, -3, 3); wig.v.y = clamp(wig.v.y + dy * 1.7, -3, 3); if (this.path > .8) { this.path = 0; this.gust(); SP(V(wig.p.x - .3, wig.p.y, WIND[2] + .3), 3, .2, [1, 1, 1]); } },
      release() { this.last = null; },
      where: () => V(wig.p.x, wig.p.y, WIND[2] + .3),
      nudge() { wig.t = 0; web.t = 0; SP(V(...WEB), 8, .4, [1, .95, .6]); },
      auto() { if (this.busy || this.touching) return; wig.v.x += (WEB[0] - wig.p.x) * 1.1; wig.v.y += (WEB[1] - wig.p.y) * 1.1; this.gust(); },
      cancel() { },
      win() { if (this.busy) return; this.busy = true; wig.mode = 'web'; web.t = 0; A.on2.boing(.9); A.chime(2); SP(V(...WEB), 14, .6, [1, .95, .6]); after(.7, () => this.done()); },
      update(dt) {
        if (this.busy) return;
        this.since += dt; const pull = this.gusts ? min(2.4, .12 * this.gusts + max(0, this.since - 12) * .10) : 0;
        wig.v.x += (WEB[0] - wig.p.x) * pull * dt; wig.v.y += (WEB[1] - wig.p.y) * pull * dt;
        if (this.gusts && caught()) this.win();
      }
    },
    /* he pulls the rope: every touch is one pull, however long or short. Three pulls and the bridge is whole */
    pull: {
      start() { this.busy = false; this.wait = 0; this.from = null; setPlanks(10); planks.forEach((o, i) => put1(o, i < 10)); rails.k = rails.to = rope.k = rope.to = 1; rope.pull = 0; },
      near: () => true,
      tug() { if (this.busy || this.wait > 0 || !plank()) return; this.wait = 1.0; if (bridge.n >= PLANKS) { this.busy = true; after(1.7, () => this.done()); } },
      grab(x, y) { this.from = [x, y]; A.on2.up(); rope.t = 0; },
      move(x, y) { if (!this.from) return; const d = hypot(x - this.from[0], y - this.from[1]); rope.pull = max(rope.pull, clamp(d / 160)); if (d > 46) { this.from = null; this.tug(); } },
      release() { if (this.from) { this.from = null; this.tug(); } },
      where: () => V(rope.x, height(rope.x, rope.z) + 1.24, rope.z),
      nudge() { rope.t = 0; rope.pull = .6; },
      auto() { if (!this.touching) this.tug(); },
      cancel() { },
      update(dt) { this.wait -= dt; }
    }
  };

  const wigTo = (mode, long) => { wig.fly = { u: 0, from: wig.p.clone(), long }; wig.mode = mode; };
  out.set = s => {
    yak.mood = s.yak === 'happy' ? 'happy' : 'bare'; put1(yak, s.yak && s.yak !== 'none'); goTo(s.side ? ASIDE : YAK); [yak.x, yak.z] = [yak.tx, yak.tz]; yak.y = 0; yak.no = yak.yes = yak.shake = yak.hop = 9; yak.wet = yak.sleepy = 0; tear.u = 9; yak.inVan = false;
    wig.mode = s.wig || 'none'; wig.k = wig.to = wig.mode === 'none' ? 0 : 1; wig.fly = null; wig.t = 9; wig.purr = false; wig.v.set(0, 0, 0); wig.p.set(...(wig.mode === 'web' ? WEB : wig.mode === 'cat' ? [CAT[0], height(...CAT) + .24, CAT[1]] : WIND));
    web.k = web.to = s.web ? 1 : 0; web.t = 9; mine.forEach(o => put1(o, false)); put1(cookie, s.cookie); put1(kid, s.kid); put1(door, s.side); kid.chew = 9; kid.y = 0; [kid.x, kid.z] = KID; [cookie.x, cookie.z] = COOKIE; cookie.y = .34; vet.lean = vet.lTo = 0;
    planks.forEach((o, i) => { o.x = BRIDGE[0] + i * STEP; o.y = sag(i); o.z = BRIDGE[1]; }); setPlanks(10); van.low = van.lTo = van.tow = van.tTo = 0; put1(cloud, false); cloud.wetFor = 0; cloud.drip = 0; heap.k = heap.to = heap.ate = heap.aTo = 0;
  };
  out.at = w => ({ wig: crown(), web: V(...WEB), vet: V(VET[0], .8, VET[1]), yes: V(yak.x, yak.y + 1.6, yak.z + 1.4), kid: V(KID[0], .6, KID[1]), van: V(VAN[0], .7, VAN[1]), wet: V(yak.x, 3.1, yak.z + .3), yum: V(HEAP[0], .5, HEAP[1]) })[w];
  const moo = (f = 105, l = .9) => { A.note(f, .13, l, 'sine', 0, f * .72); A.note(f * 1.5, .05, l, 'sine', 0, f * 1.1); };

  out.do = {
    no: () => { yak.no = 0; moo(); after(.35, () => A.on2.thud()); return 1.5; },
    cookie: () => { pop(cookie); A.on2.boing(1.2); return .7; },
    tear: () => { tear.u = 0; A.note(1200, .05, .7, 'sine', .1, 500); return 1.6; },
    shine: () => { yak.t = 0; A.chime(1); const p = crown(); SP(p, 14, .5, [1, .95, .6]); return 1; },
    wig: () => { wig.mode = 'hat'; wig.p.copy(crown()); wig.k = 0; wig.to = 1; wig.t = 0; A.on2.flop(); return 1.2; },
    gone: () => { A.air(600, .16, 1.6, 0, 1700, 1.2); wig.v.set(0, 0, 0); wigTo('wind', 1.1); return 1.6; },
    web: () => { web.to = 1; web.t = 0; A.on2.boing(1.2); return .9; },
    caught: () => { web.t = 0; A.on2.boing(1.4); return .8; },
    purr: () => { wig.purr = true; wig.t = .4; for (let i = 0; i < 9; i++) A.note(52, .10, .09, 'triangle', i * .11); return 1.2; },
    vet: () => { pop(vet); A.on2.boing(1); return .8; },
    listen: () => { vet.lTo = 1; A.on2.knock(); for (let i = 0; i < 12; i++) A.note(52, .09, .08, 'triangle', .3 + i * .1); return 1.7; },
    /* the wig opens its eyes, jumps down and is a cat; the vet and the web have nothing left to do */
    cat: () => { wigTo('cat', .8); A.on2.squeak(); A.note(700, .08, .5, 'triangle', .5, 460); after(.8, () => { wig.t = 0; vet.to = 0; web.to = 0; wig.purr = false; }); return 1.6; },
    beg: () => { wig.t = .2; A.note(700, .08, .5, 'triangle', .1, 460); return 1; },
    /* the word goes into his mouth, and out come all the yeses he saved up */
    yes: () => { yak.mood = 'happy'; yak.yes = 0; yak.hop = 0; for (let i = 0; i < 3; i++) after(i * .4, () => { moo(150 + i * 25, .3); SP(V(yak.x - .6 + i * .6, 3, yak.z + 1), 8, .5, [1, .9, .4]); }); return 1.6; },
    eat: () => { jump(cookie, yak.x, 1.25, yak.z + .95, .6, .5); after(.62, () => { put1(cookie, false); A.on2.knock(); A.on2.flop(); bits(yak.x, 1.3, yak.z + 1.1, 8, [[.92, .68, .38], [.40, .22, .14]]); yak.yes = 0; }); wigTo('hat', .9); return 1.7; },
    aside: () => { goTo(ASIDE); A.on2.thud(); after(.5, () => { pop(door); A.chime(2); }); return 1.8; },
    mess: () => { wig.t = 0; yak.no = .6; A.on2.squeak(); bits(wig.p.x, wig.p.y, wig.p.z + .3, 6, [[1, 1, 1], [1, .97, .9]]); return 1; },
    kid: () => { pop(kid); A.note(620, .10, .35, 'triangle', .1, 560); lunch.forEach((o, i) => after(.4 + i * .2, () => pop(o))); return 1.2; },
    munch: () => { lunch.forEach((o, i) => after(i * .8, () => { kid.chew = 0; jump(o, KID[0] - .10, .78, KID[1] + .42, .3, .2); for (let k = 0; k < 4; k++) after(.3 + k * .13, () => A.on2.knock()); after(.32, () => { put1(o, false); [o.x, o.y, o.z] = [KID[0] - .42 - i * .28, 0, KID[1] + .25]; bits(KID[0] - .10, .85, KID[1] + .45, 6, i ? [[.4, .74, 1]] : [[1, .52, .42]]); }); })); return 1.9; },
    bridge: () => { pop(rails); jump(kid, X0 + .12, .62, BRIDGE[1], .6, .5); planks.slice(0, 10).forEach((o, i) => after(.2 + i * .10, () => { pop(o); A.pent(i / 13, .06, .2); })); after(1.3, () => pop(rope)); return 1.9; },
    count: () => { planks.forEach((o, i) => after(i * .16 + (i > 9 ? .4 : 0), () => { o.t = 0; A.pent(i / 13, .09, .3); })); return 2.8; },
    trot: () => { const hop = (x, y, l) => jump(kid, x, y, BRIDGE[1], l, .22); for (let i = 0; i < 5; i++) after(i * .34, () => { const k = min(PLANKS - 1, 1 + i * 3); hop(BRIDGE[0] + k * STEP, sag(k) + .04, .30); A.on2.knock(); }); return 2; },
    stow: () => { [rails, rope, kid, ...planks].forEach((o, i) => after(i * .02, () => { o.to = 0; })); setPlanks(10); A.on2.down(); return .9; },
    yawn: () => { yak.sleepy = 1; moo(95, 1.5); after(2, () => { yak.sleepy = 0; }); return 1.5; },
    van: () => { pop(van); A.on2.boing(.8); after(.4, () => { A.note(440, .08, .18, 'square'); A.note(440, .08, .22, 'square', .24); }); return 1.1; },
    /* he can. The van sinks to its wheels */
    sit: () => { yak.inVan = true; jump(yak, VAN[0] - .08, .34, VAN[1] - .50, .9, 1.2); after(.9, () => { goTo(VAN); van.lTo = 1; van.t = 0; J.shake = .5; A.on2.thud(); A.on2.squeak(); bits(VAN[0], .3, VAN[1] + .5, 14, [[1, .86, .36], [.36, .74, .96]], 1.4, 3); }); return 2; },
    tow: () => { yak.inVan = false; jump(yak, ASIDE[0], 0, ASIDE[1], .8, .9); after(.8, () => { goTo(ASIDE); }); after(.4, () => { van.lTo = 0; van.tTo = 1; A.on2.boing(.7); }); after(1.5, () => put1(van, false)); return 1.8; },
    cloud: () => { pop(cloud); cloud.x0 = -4.5; A.air(300, .10, 1.4, 0, 500, 1); return 1.6; },
    soak: () => { cloud.wetFor = 2.2; yak.wet = 1; A.on2.splash(); A.air(2200, .08, 2, 0, 1800, .8); return 2.4; },
    shake: () => { yak.shake = 0; for (let i = 0; i < 5; i++) after(i * .16, () => { bits(yak.x, 1.6, yak.z + .8, 14, [[.55, .82, 1], [.82, .94, 1]], 1.3, 3.5); A.on2.flop(); }); after(.8, () => { yak.wet = 0; cloud.to = 0; }); return 1.7; },
    heap: () => { heap.to = 1; for (let i = 0; i < 8; i++) A.pent(i / 8, .07, .2, i * .08); return 1.3; },
    forty: () => { heap.aTo = 1; for (let i = 0; i < 8; i++) after(i * .3, () => { yak.yes = min(yak.yes, .1); A.on2.knock(); bits(yak.x, 1.3, yak.z + 1.1, 5, [[.92, .68, .38], [.40, .22, .14]]); }); return 3; },
    party: () => { A.music(); yak.hop = 0; for (let i = 0; i < 3; i++) after(i * .7, () => { SP(V(-1.6 + i * 1.5, 3.2, .8), 16, .9, [[1, .6, .6], [1, .9, .5], [.6, .85, 1]][i]); yak.hop = 0; }); return 3.4; }
  };

  /* he can touch any of them at any time */
  out.tap = (x, y) => {
    if (wig.k > .5 && near(x, y, wig.p, .4)) { wig.t = 0; A.on2.squeak(); return true; }
    if (web.k > .5 && near(x, y, V(...WEB), .7)) { web.t = 0; A.on2.boing(1.3); return true; }
    for (const [o, h, r, f] of [[kid, .5, .4, () => { kid.chew = 0; A.note(620, .10, .35, 'triangle', 0, 560); }], [vet, .65, .5, A.on2.knock], [cookie, .1, .3, A.on2.clonk], [van, .6, .9, () => A.note(440, .08, .2, 'square')], [door, .5, .5, A.on2.knock], [cloud, 0, .7, A.on2.flop]]) if (o.k > .5 && near(x, y, V(o.x, o.g.position.y + h, o.z), r)) { o.t = 0; f(); return true; }
    for (const [i, o] of planks.entries()) if (o.k > .5 && near(x, y, o.g.position, .12)) { o.t = 0; A.pent(i / 13, .08, .3); return true; }
    if (yak.k > .5 && near(x, y, V(yak.x, 1.4 + yak.y, yak.z + .8), 1.1)) { yak.t = 0; if (yak.mood === 'happy') yak.yes = 0; else yak.no = 0; moo(120, .4); return true; }
    return false;
  };
  out.faces = () => { const L = []; if (yak.k > .5) L.push([V(yak.x, 1.75 + yak.y, yak.z + 1), .75]); if (kid.k > .5) L.push([V(kid.x, .92 + kid.y, kid.z + .2), .28]); if (vet.k > .5) L.push([V(vet.x, 1.0, vet.z), .33]); return L; };

  out.update = (dt, t) => {
    /* the yak: no is a slow shake of the head, yes is a quick nod */
    yak.no += dt; yak.yes += dt; yak.shake += dt; yak.hop += dt; tear.u += dt;
    if (!yak.fly && !yak.inVan) { const d = hypot(yak.tx - yak.x, yak.tz - yak.z), k = min(1, dt * 1.3 / max(.01, d)); yak.x += (yak.tx - yak.x) * k; yak.z += (yak.tz - yak.z) * k; yak.y = d > .03 ? .06 * abs(sin(t * 9)) : yak.hop < 1.2 ? .22 * abs(sin(yak.hop * PI / .4)) : 0; }
    if (place(yak, dt, 5)) {
      const no = yak.no < 1.4 ? sin(yak.no / 1.4 * PI * 4) * .42 * (1 - yak.no / 1.4 * .4) : 0, yes = yak.yes < 1.3 ? sin(yak.yes / 1.3 * PI * 6) * .20 : 0, sh = yak.shake < 1.1 ? sin(yak.shake * 34) * .12 * (1 - yak.shake / 1.1) : 0;
      yak.g.rotation.set(0, sh + .10, sh * .7); head.position.set(0, 1.62 + .02 * sin(t * 1.4) - .12 * yak.sleepy, .86); head.rotation.set(yes + .20 * yak.sleepy, no, .02 * sin(t));
      const joy = !!yak.sleepy || yak.mood === 'happy' && (yak.yes < 1.3 || yak.hop < 1.2); yakHappy.visible = joy; yakEyes.visible = !joy; lids(yakEyes, .128, 1.15, blink(t, 4.1)); mouths.open.visible = joy || !!yak.sleepy; mouths.flat.visible = !mouths.open.visible && yak.mood !== 'happy'; mouths.smile.visible = !mouths.open.visible && yak.mood === 'happy';
      brows.forEach((g, i) => { const s = i ? 1 : -1, sad = yak.mood !== 'happy'; g.rotation.z += ((sad ? -s * .38 : s * .10) - g.rotation.z) * min(1, dt * 6); g.position.y = (sad ? .37 : .42) + (joy ? .03 : 0); });
    }
    if (tear.visible = tear.u < 1.8) tear.position.set(.34 + .03 * tear.u, .02 - .26 * tear.u, .53 + .05 * sin(tear.u * 1.6));

    /* the wig */
    ease(wig, 'k', wig.to, 8, dt); wig.t += dt; if (abs(wig.to - wig.k) < .004) wig.k = wig.to;
    if (wig.g.visible = wig.k > .01) {
      const goal = wig.mode === 'hat' ? crown() : wig.mode === 'web' ? V(...WEB).add(V(0, 0, .12)) : wig.mode === 'cat' ? V(CAT[0], height(...CAT) + .24, CAT[1]) : null;
      if (wig.fly) { const f = wig.fly; f.u = min(1, f.u + dt / f.long); const e = f.u * f.u * (3 - 2 * f.u), to = goal || V(...WIND); wig.p.lerpVectors(f.from, to, e); wig.p.y += .8 * 4 * f.u * (1 - f.u); if (f.u >= 1) { wig.fly = null; wig.t = 0; } }
      else if (goal) wig.p.lerp(goal, wig.mode === 'hat' ? 1 : min(1, dt * 9));
      else { wig.p.addScaledVector(wig.v, dt); wig.v.multiplyScalar(Math.exp(-dt * 1.6)); wig.p.x = clamp(wig.p.x, ROOM[0], ROOM[1]); wig.p.y = clamp(wig.p.y + .10 * sin(t * 2.1) * dt, ROOM[2], ROOM[3]); }
      const w = wob(wig.t, .16, 24, 4), pr = wig.purr ? .02 * sin(t * 60) : 0, s = wig.k * (wig.mode === 'hat' ? 1.18 : 1.05);
      wig.g.position.copy(wig.p); wig.g.scale.set(s * (1 + w + pr), s * (1 - w), s * (1 + w + pr)); wig.g.rotation.set(0, wig.mode === 'wind' ? sin(t * 1.3) * .6 : .1, wig.mode === 'wind' ? clamp(-wig.v.x * .25, -.6, .6) + .12 * sin(t * 2.4) : 0);
      /* it has a face only once somebody has looked */
      face.visible = wig.mode === 'cat' || wig.mode === 'hat' && yak.mood === 'happy'; catNap.visible = wig.mode === 'hat'; catEyes.visible = !catNap.visible; paws.visible = wig.mode === 'cat'; lids(catEyes, .098, 1.12, blink(t, 3.4));
    }
    ease(web, 'k', web.to, 8, dt); web.t += dt; if (web.g.visible = web.k > .01) { const w = wob(web.t, .10, 26, 4); web.g.position.set(...WEB); web.g.scale.set(web.k * (1 + w), web.k * (1 - w), web.k); spider.position.y = .62 + .05 * sin(t * 1.7); lids(spiderEyes, .034, 1.2, blink(t, 2.9)); }

    ease(vet, 'lean', vet.lTo, 5, dt); if (place(vet, dt)) { vet.g.rotation.set(0, .30 * vet.lean + .15, -.05 * vet.lean + (vet.lean > .5 ? .02 * sin(t * 5) : 0)); lids(vetEyes, .053, 1.2, blink(t, 3.7)); }
    tube.k = vet.to ? vet.lean : 0; if (tube.g.visible = tube.k > .5 && vet.k > .5) tube.g.scale.setScalar(1);
    kid.chew += dt; if (place(kid, dt)) { kid.g.rotation.y = -.35; kidHead.rotation.set(kid.chew < 1 ? .15 * sin(kid.chew * 26) : 0, .2 * sin(t * .9), .06 * sin(t * 1.3)); lids(kidEyes, .046, 1.2, blink(t, 3.1)); }
    lunch.forEach(o => place(o, dt)); place(rails, dt); planks.forEach(o => place(o, dt));
    ease(rope, 'pull', 0, 3.5, dt); if (place(rope, dt)) { cord.position.y = -.34 * rope.pull; cord.rotation.z = .05 * sin(t * 1.6); }
    if (place(cookie, dt)) cookie.g.rotation.y = .4 * sin(t * .8);
    place(door, dt, 5);
    ease(van, 'low', van.lTo, 9, dt); ease(van, 'tow', van.tTo, 2.2, dt);
    if (place(van, dt)) { van.g.position.x += 5 * van.tow; vanG.position.y = -.10 * van.low; vanG.scale.set(1 + .10 * van.low, 1 - .22 * van.low, 1 + .06 * van.low); wheels.forEach((m, i) => { m.rotation.z = -van.tow * 14 + (i & 1 ? -1 : 1) * .3 * van.low; m.position.x = m.x0 * (1 + .12 * van.low); }); }
    cloud.x0 += ((cloud.to ? yak.x : 5) - cloud.x0) * min(1, dt * 1.8); cloud.x = cloud.x0; cloud.z = yak.z + .5; cloud.y = 3.35;
    if (place(cloud, dt, 4)) { cloud.g.rotation.z = .03 * sin(t * 1.2); lids(cloudEyes, .055, 1.2, blink(t, 3.5)); }
    if (cloud.wetFor > 0) { cloud.wetFor -= dt; cloud.drip += dt; if (cloud.drip > .07) { cloud.drip = 0; bits(cloud.x + .5 * sin(t * 13), 3.1, cloud.z, 3, [[.55, .82, 1], [.82, .94, 1]], .5, -2); } }

    /* four stacks of ten; he eats them from the top */
    ease(heap, 'k', heap.to, 4, dt); heap.ate += clamp(heap.aTo - heap.ate, 0, dt / 2.6);
    if (many.visible = heap.k > .01) { const base = height(...HEAP), left = 40 * (1 - heap.ate); for (let i = 0; i < 40; i++) { const row = Math.floor(i / 4), col = i % 4, on = clamp(heap.k * 1.4 * 10 - row) * clamp(left - i), s = max(1e-3, on * .92); many.setMatrixAt(i, M4.compose(V(HEAP[0] - .72 + col * .46, base + .07 + row * .095, HEAP[1] + .05 * sin(i * 2.4)), Q, V(s, s, s))); } many.instanceMatrix.needsUpdate = true; }
  };

  const all = () => [yak.g, tear, ...Object.values(mouths), yakEyes, yakHappy, wig.g, face, catEyes, catNap, paws, web.g, vet.g, tube.g, kid.g, ...lunch.map(o => o.g), rails.g, rope.g, ...planks.map(o => o.g), van.g, cloud.g, cookie.g, many, door.g];
  out.warm = on => { const L = all(); if (on) { out.kept = L.map(o => o.visible); L.forEach(o => { o.visible = true; }); } else L.forEach((o, i) => { o.visible = out.kept[i]; }); };
  out.free = () => { many.dispose(); plankM.forEach(m => m.dispose()); };
  /* for the tests: what is standing in the valley, in words */
  out.state = () => [yak.to && 'yak ' + yak.mood + (home() ? ' aside' : ''), 'wig ' + wig.mode, web.to && 'web', vet.to && 'vet', kid.to && 'kid', cookie.to && 'cookie', door.to && !home() && 'door', rails.to && 'bridge', van.to && 'van', cloud.to && 'cloud'].filter(Boolean).join(', ');
  Object.assign(out, { px, wig, bridge, WEB });
  return out;
}
