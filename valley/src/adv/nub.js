// The things in Who Is "Nu"?: a robbed hen, a note, Nub (an eraser, then two eyes, then whatever he draws), ten eggs in a sock, a bus,
// a very small bag with a whale in it, a tub, two nests, a chick and a bed. The script is nub.story.js.
// Also proved in plain Node: node test/props.mjs nub
import story from './nub.story.js';
import { T, clay, unpack } from '../film.js';
import { height, waterY } from '../world.js';
import { paint, put, join, turned, ball, rod } from '../things.js';
import { littleEyes, happyArcs } from '../eyes.js';
import { puff, drawnSkin, INKS } from '../pencil.js';
import { clamp, ss, mix } from '../sdf.js';

const { sin, cos, PI, abs, max, min, hypot, exp, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const y0 = height;

/* where things stand: [x, z] */
const HEN = [1.05, .35], NEST = [.95, 1.35], NOTE = [-.55, 1.25], NUB = [.10, 2.35], SOCK = [-.75, 1.5], SIDE = [-.62, 1.95], BACK = [.20, .95], BAG = [.30, 2.65], TWO = [[-.55, 2.0], [1.02, 2.0]], CLOTH = [.22, 2.85], SPARE = [.98, 2.45], BED = [.35, 1.75], WHALE = [1.05, 1.60], AFLOAT = [3.05, 1.0], LADDER = [-.45, .10], TUBA = [.12, .55], STAYS = [1.05, 2.75], YARD = [-1.05, -.75], POLE = [.20, -.70];
const LOOP = [[.35, 1.45], [1.05, -.3], [.2, -2.0], [-1.6, -2.3], [-3.0, -1.2], [-2.7, .3], [-1.1, 1.0], [.35, 1.45]];

/* ---- the body he drew: a few lines of [x, y], about 1.2 high ---- */
const EGG = [Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 2 * PI + PI / 2; return [+(cos(a) * .46).toFixed(2), +(.58 + sin(a) * (.58 + .04 * cos(a))).toFixed(2)]; })];
const LINES = 60, POINTS = 420, SIZE = 1.22;

/* a saved body may come from a damaged save: only short lists of points near the middle count */
export const goodBody = b => Array.isArray(b) && b.length > 0 && b.length <= LINES && b.every(s => Array.isArray(s) && s.length > 0 && s.every(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && abs(v) < 3))) && b.reduce((n, s) => n + s.length, 0) <= POINTS + LINES;
const goodInk = i => Number.isInteger(i) && i >= 0 && i < 5 ? i : 3;

/* his lines on the screen, made into a body: middle at 0, standing on 0, always the same size. A dot or a tiny scribble becomes a body too */
export function bodyOf(lines) {
  const all = lines.flat();
  if (!all.length) return null;
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const [x, y] of all) { a = min(a, x); c = max(c, x); b = min(b, y); d = max(d, y); }
  const big = max(c - a, d - b);
  if (big < .10) return EGG;
  const every = max(1, Math.ceil(all.length / POINTS)), k = SIZE / big, r = v => +v.toFixed(2);
  return lines.slice(-LINES).map(s => s.filter((_, i) => i % every === 0 || i === s.length - 1).map(([x, y]) => [r((x - (a + c) / 2) * k), r((y - b) * k)]));
}

/* the drawn body: his own shape blown up like a balloon, his lines still on it, and little feet if he drew none. He never sees a shape that failed */
function buildBody(lines, ink) {
  const P = puff(lines, lines.map(() => ink)) || puff(EGG, [ink]), G = new T.Group(), skin = drawnSkin(P), dark = INKS[ink][2].map(v => v * .72);
  const body = new T.Mesh(P.g, skin);
  P.g.addEventListener('dispose', () => P.lines.dispose());
  G.add(body);
  if (P.sm) G.add(new T.Mesh(P.sm, clay({ bump: 0, spec: .3, surf: 'a = vec3(.16, .02, .03);', o: { side: T.DoubleSide } })));
  const lift = P.ownLegs ? 0 : .10;
  if (lift) G.add(new T.Mesh(join(P.foot.map(([x, y]) => paint(put(ball(14, 10), x, -.03, .07, .12, .075, .16), dark))), clay({ bump: .02, spec: .14, rim: .9, wrap: .48 })));
  G.traverse(o => { o.frustumCulled = false; });
  return { G, body, P, lift };
}
const eyesOf = P => { const [ex, ey, sp, er, zl, zr] = P.eye; return [[ex + sp, ey, zr - er * .2, er], [ex - sp, ey, zl - er * .2, er]]; };

/* what the finished story leaves in the valley: Nub himself, in the body he drew. Built without the story's own models */
const trace = m => {
  if (!goodBody(m.x?.body)) return null;
  const G = new T.Group(), B = buildBody(m.x.body, goodInk(m.x.ink)), E = eyesOf(B.P), eyes = littleEyes([0, 0, 0], 1, { tall: 1.12, flat: .52 });
  eyes.children.forEach((e, i) => { e.position.set(E[i][0], E[i][1], E[i][2]); e.scale.set(E[i][3], E[i][3] * 1.12, E[i][3] * .52); });
  G.add(B.G, eyes, new T.Mesh(dusterGeo(), clay({ bump: .06, spec: .14, wrap: .5 })));
  G.children[2].position.set(B.P.W * .5 + .10, .22, .12); G.children[2].rotation.z = -.25;
  G.traverse(o => { o.frustumCulled = false; });
  G.position.set(STAYS[0], y0(...STAYS) + B.lift * .8, STAYS[1]);
  G.rotation.y = -.25; G.scale.setScalar(.80);
  return G;
};
const dusterGeo = () => join([paint(rod([[0, -.12, 0], [0, .20, 0], [0, .42, 0]], .026, 8, 8), [.52, .30, .16]), ...[[0, .50, 0, .13], [.09, .56, .02, .10], [-.09, .56, .02, .10], [0, .66, .02, .11], [.05, .58, .09, .09], [-.05, .60, -.07, .09]].map(([x, y, z, s], i) => paint(put(ball(12, 8), x, y, z, s), i % 2 ? [1, .80, .30] : [1, .88, .48]))]);
export default { ...story, props: nub, trace };

function nub({ G, shadow, cam, R, A, things, SP, J, after, world, models, keepsake }) {
  const out = {};
  const show = (m, p = G, sh = true) => { m.frustumCulled = false; p.add(m); if (sh) shadow.add(m); return m; };
  const group = (p = G) => { const g = new T.Group(); p.add(g); return g; };
  const ease = (o, k, to, speed, dt) => o[k] += (to - o[k]) * min(1, dt * speed);
  const wob = (t, a = .12, f = 26, d = 5) => t < 1.6 ? sin(t * f) * exp(-t * d) * a : 0;
  const blink = (t, every) => t % every < .12 ? .08 : 1;
  const soft = clay({ bump: .05, spec: .14, wrap: .5 }), china = clay({ bump: .015, spec: .7, gloss: 60, rim: 1, wrap: .45, sss: [1, .85, .8] }), straw = clay({ bump: .16, scale: 1.6, spec: .06, wrap: .45 });
  /* thing: something that can pop up, wobble and go away again */
  const thing = (at, y = 0) => ({ g: group(), x: at[0], z: at[1], y, k: 0, to: 0, t: 9, s: 1 });
  const pop = (o, on = 1) => { o.to = on; o.t = 0; };
  const crumbs = (x, y, z, n, s = 1.2) => things.bits(2, x, y, z, n, s, [[1, .62, .72], [1, .80, .86]], .22, 1.5);
  const cluck = (n = 3) => { for (let i = 0; i < n; i++) A.note(620 + 90 * (i % 2), .07, .07, 'triangle', i * .15, 420); A.note(560, .09, .26, 'triangle', n * .15, 980); };
  const peep = (p = 1) => { A.note(1900 * p, .05, .08, 'sine', 0, 2500 * p); A.note(2100 * p, .05, .10, 'sine', .13, 2700 * p); };
  const honk = () => { for (const t of [0, .30]) { A.note(311, .10, .20, 'triangle', t); A.note(392, .08, .20, 'triangle', t); } };
  const rubbing = n => { for (let i = 0; i < n; i++) after(i * .13, () => A.air(2300 + (i % 2) * 900, .08, .10, 0, 1700, 1.4)); };

  /* ---- the hen: polka-dot underpants, and later red feathers ---- */
  const hen = thing(HEN); hen.feathers = 0; hen.fTo = 0; hen.blush = 9; hen.talk = 9;
  show(new T.Mesh(unpack(models.hen), soft), hen.g);
  const henEyes = littleEyes([.125, 1.42, .275], .078, { flat: .7, tall: 1.15 });
  hen.g.add(henEyes);
  const FEATHERS = [];
  for (let i = 0; i < 74; i++) { const y = 1 - (i + .5) / 74 * 1.75, r = Math.sqrt(max(0, 1 - y * y)), a = i * 2.39996, d = V(cos(a) * r, y, sin(a) * r); const neck = i < 20; const p = neck ? V(sin(a) * .235, .98 + .22 * ((i * .618) % 1), .05 + cos(a) * .235) : V(d.x * .47, .70 + d.y * .36, d.z * .43); if (p.y > .56) FEATHERS.push({ p, yaw: Math.atan2(p.x, p.z), s: neck ? .8 : 1 }); }
  const plume = join([paint(put(ball(12, 8), 0, -.05, .02, .105, .15, .035), [.93, .16, .12], (x, y) => .72 + .28 * ss(-.18, .05, y)), paint(put(ball(8, 6), 0, -.17, .035, .05, .035, .02), [1, .52, .30])]);
  const feathers = show(new T.InstancedMesh(plume, soft, FEATHERS.length + 5), hen.g);
  { const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(); FEATHERS.forEach((f, i) => feathers.setMatrixAt(i, M.compose(f.p, Q.setFromEuler(E.set(.30, f.yaw, 0, 'YXZ')), V(f.s, f.s, 1)))); for (let i = 0; i < 5; i++) feathers.setMatrixAt(FEATHERS.length + i, M.compose(V((i - 2) * .07, 1.04 + .04 * (2 - abs(i - 2)), -.46), Q.setFromEuler(E.set(-2.5, PI, (i - 2) * .30, 'YXZ')), V(1.3, 2.1, 1.4))); feathers.instanceMatrix.needsUpdate = true; }

  /* ---- her yard: a round house on legs, a ramp, straw, and the washing. The bus drives round it ---- */
  const yard = { g: group(), t: 9, wash: [] };
  yard.g.position.set(YARD[0], y0(...YARD), YARD[1]); yard.g.scale.setScalar(1.32);
  {
    const arch = (w, y, top, n = 22) => { const s = new T.Shape(); s.moveTo(-w, y); s.lineTo(w, y); s.lineTo(w, top - w); for (let i = 1; i < n; i++) { const a = i / n * PI; s.lineTo(cos(a) * w, top - w + sin(a) * w); } s.lineTo(-w, top - w); return s; };
    const slab = (s, depth, z, bevel = .05) => put(indexed(new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 6 })), 0, 0, z);
    const hoop = (r, y, z, thick) => rod(Array.from({ length: 15 }, (_, i) => { const a = -.12 * PI + i / 14 * 1.24 * PI; return [cos(a) * r, y + sin(a) * r, z]; }), thick, 34, 9);
    const wall = [.36, .66, .93], trim = [1, .97, .90], roof = [.95, .34, .26], wood = [.72, .47, .26];
    show(new T.Mesh(join([
      paint(slab(arch(.52, .42, 1.62), .84, -.42), wall, (x, y) => .62 + .38 * ss(.4, .8, y)),
      ...[-.40, -.16, .08, .32].map((z, i) => paint(hoop(.60, 1.08, z, .135), i % 2 ? roof : [1, .50, .38])),
      paint(slab(arch(.24, .47, 1.12), .03, .46, .03), trim), paint(slab(arch(.18, .49, 1.05), .03, .50, .02), [.36, .22, .16]),
      paint(put(ball(18, 14), 0, 1.36, .50, .12, .15, .05), [1, .95, .84]),
      ...[[-.40, .30], [.40, .30], [-.40, -.30], [.40, -.30]].map(([x, z]) => paint(rod([[x * 1.12, -.1, z * 1.1], [x * 1.05, .2, z], [x, .46, z]], .055, 6, 9), wood)),
      paint(rod([[-.13, .46, .50], [-.13, .25, .82], [-.13, .03, 1.14]], .035, 8, 8), wood), paint(rod([[.13, .46, .50], [.13, .25, .82], [.13, .03, 1.14]], .035, 8, 8), wood),
      ...Array.from({ length: 6 }, (_, i) => paint(rod([[-.16, .44 - i * .072, .54 + i * .104], [0, .44 - i * .072, .54 + i * .104], [.16, .44 - i * .072, .54 + i * .104]], .030, 6, 7), [.90, .66, .40])),
      paint(rod([[POLE[0] - YARD[0], -.1, POLE[1] - YARD[1]], [POLE[0] - YARD[0], 1.1, POLE[1] - YARD[1]], [POLE[0] - YARD[0], 2.22, POLE[1] - YARD[1]]], .045, 8, 9), wood), paint(put(ball(12, 9), POLE[0] - YARD[0], 2.27, POLE[1] - YARD[1], .075), [1, .80, .30]),
      paint(rod([[.10, 1.80, .05], [.68, 1.88, .06], [POLE[0] - YARD[0], 2.18, POLE[1] - YARD[1]]], .016, 16, 6), [.98, .96, .90])
    ]), soft), yard.g);
    show(new T.Mesh(join([[.86, .16, .42, .40, .22, .30], [.62, .10, .66, .26, .15, .22], [1.12, .10, .58, .24, .13, .20]].map(([x, y, z, a, b, c], i) => paint(put(ball(22, 14), x, y, z, a, b, c), i % 2 ? [.98, .80, .42] : [.92, .70, .32]))), straw), yard.g);
    /* the same underpants she wears */
    const dots = (x, y) => { const v = (y + .4) / .105, r = Math.round(v), u = x / .12 + (r & 1) * .5; return hypot((u - Math.round(u)) * .12, (v - r) * .105) < .032 ? [1, .35, .54] : [1, .98, .98]; };
    const pants = join([paint(put(ball(26, 18), 0, -.17, 0, .19, .15, .06), dots), paint(put(ball(16, 12), -.095, -.29, 0, .095, .10, .055), dots), paint(put(ball(16, 12), .095, -.29, 0, .095, .10, .055), dots), paint(rod([[-.17, -.06, .02], [0, -.045, .05], [.17, -.06, .02]], .028, 10, 8), [1, .55, .68]), ...[-.13, .13].map(x => paint(put(ball(8, 6), x, .0, .02, .022, .05, .022), [.95, .72, .36]))]);
    for (const [x, y, z] of [[.52, 1.845, .06], [.98, 2.00, .07]]) { const m = show(new T.Mesh(pants, soft), yard.g); m.position.set(x, y, z); m.scale.setScalar(1.15); yard.wash.push(m); }
  }

  /* ---- eggs and nests ---- */
  const eggGeo = join([paint(turned([[0, -.155], [.07, -.142], [.122, -.07], [.128, .0], [.108, .08], [.062, .155], [0, .185]], 24, 22), [1, .955, .87], (x, y) => .76 + .24 * ss(-.15, .08, y)), ...[[.08, .04, .085], [-.06, .09, .075], [.02, -.05, .122], [-.10, -.02, .07]].map(([x, y, z]) => paint(put(ball(6, 5), x, y, z, .013), [.86, .62, .44]))]);
  const eggM = clay({ bump: .02, spec: .30, gloss: 34, rim: .9, wrap: .5 });
  const eggs = Array.from({ length: 10 }, (_, i) => ({ g: show(new T.Mesh(eggGeo, eggM)), i, p: V(), k: 0, to: 0, t: 9, at: null, held: false, fly: null }));
  const nestGeo = () => join([...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .40 + .05 * (i % 3), h = .10 + .055 * (i % 4); return paint(rod(Array.from({ length: 9 }, (_, k) => { const b = a + k * .48; return [cos(b) * r, h + .02 * sin(k * 2.1 + i), sin(b) * r]; }), .040, 14, 6), i % 3 === 0 ? [.96, .74, .36] : i % 3 === 1 ? [.86, .60, .26] : [.74, .48, .20]); }), paint(put(ball(26, 10), 0, .07, 0, .42, .085, .42), [.62, .40, .18])]);
  const nest = thing(NEST); show(new T.Mesh(nestGeo(), straw), nest.g);
  const two = TWO.map(at => { const n = thing(at); n.s = .92; show(new T.Mesh(nest.g.children[0].geometry, straw), n.g); return n; });
  /* ten eggs in one nest: six around, three on top, one more */
  const TEN = Array.from({ length: 10 }, (_, i) => i < 6 ? [cos(i * PI / 3) * .25, .25, sin(i * PI / 3) * .25] : i < 9 ? [cos(i * 2.094 + .5) * .13, .41, sin(i * 2.094 + .5) * .13] : [0, .57, 0]);
  const FIVE = [[-.19, .26, .12], [.19, .26, .12], [0, .28, .20], [-.12, .30, -.14], [.13, .30, -.14]];
  const CLOTHED = [[-.56, 0], [-.28, .10], [0, .02], [.28, .10], [.56, 0]];
  const cloth = thing(CLOTH); show(new T.Mesh(paint(put(ball(30, 8), 0, .02, 0, .86, .035, .34), [.45, .75, .98], (x, y) => .9), soft), cloth.g);

  /* ---- the note, the sock ---- */
  const note = thing(NOTE);
  show(new T.Mesh(join([paint(rod([[0, 0, 0], [0, .5, 0], [0, 1.0, 0]], .045, 8, 9), [.62, .38, .20]), paint(put(new T.BoxGeometry(1, 1, 1, 6, 6, 1), 0, 1.12, .05, 1.02, .74, .05), [1, .98, .90]), ...[[1.34, .74], [1.24, .62], [1.14, .70]].map(([y, w]) => paint(put(ball(10, 6), 0, y, .08, w * .5, .014, .008), [.62, .66, .74])),
    /* N u, and a smudge where the last letter was */
    ...[[[-.30, .84], [-.30, 1.03]], [[-.30, 1.03], [-.17, .84]], [[-.17, .84], [-.17, 1.03]], [[-.06, .97], [-.06, .87], [.0, .84], [.06, .87], [.06, .97]], [[.06, .97], [.06, .84]]].map(l => paint(rod(l.length > 2 ? l.map(([x, y]) => [x, y, .085]) : [[...l[0], .085], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2, .085], [...l[1], .085]], .019, 10, 6), [.16, .26, .62])), paint(put(ball(14, 8), .26, .93, .078, .13, .085, .010), [.74, .76, .84]), paint(put(ball(12, 8), .34, .90, .080, .09, .05, .010), [.82, .84, .90])]), soft), note.g);
  const sock = thing(SOCK);
  show(new T.Mesh(join([paint(rod([[0, 1.12, -.12], [0, .80, -.12], [0, .46, -.10], [0, .26, .06], [0, .22, .36], [0, .24, .52]], .25, 40, 18), (x, y, z) => floor((y - z * .7) * 7) % 2 ? [1, .42, .38] : [1, .95, .88]), paint(put(new T.TorusGeometry(.25, .055, 10, 26), 0, 0, 0).rotateX(PI / 2).translate(0, 1.13, -.12), [.36, .62, .96]), paint(put(ball(18, 12), 0, .24, .52, .245, .235, .24), [.36, .62, .96])]), clay({ bump: .14, scale: 1.8, spec: .04, wrap: .5 })), sock.g);

  /* ---- Nub ---- */
  const N = { g: group(), mode: 'none', x: NUB[0], z: NUB[1], y: 0, size: 1, sizeTo: 1, k: 1, t: 9, look: 0, hop: 9, yaw: 0, yawTo: 0, rub: 9, e: null, home: NUB };
  const old = show(new T.Mesh(unpack(models.nubby), soft), N.g);
  const nEyes = littleEyes([0, 0, 0], 1, { tall: 1.12, flat: .52 });
  const happy = happyArcs([.13, 0, 0], .085);
  N.g.add(nEyes, happy);
  const duster = show(new T.Mesh(dusterGeo(), soft), N.g);
  const OLD_EYES = [[.105, .74, .185, .088], [-.105, .74, .185, .088]], AIR_EYES = [[.20, 1.22, .05, .165], [-.20, 1.22, .05, .165]];
  let drawn = null;
  const wear = () => {
    const x = keepsake().x, lines = goodBody(x?.body) ? x.body : EGG, ink = goodInk(x?.ink), key = JSON.stringify([lines, ink]);
    if (drawn?.key === key) return;
    if (drawn) { shadow.remove(drawn.body); N.g.remove(drawn.G); drawn.G.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
    drawn = { ...buildBody(lines, ink), key };
    N.g.add(drawn.G); shadow.add(drawn.body);
  };
  /* before he has drawn anything he is an egg; built now, so that nothing has to be prepared in the middle of a scene */
  wear();
  const nubHead = () => V(N.x, N.y + (N.mode === 'drawn' ? drawn.P.eye[1] : N.mode === 'eyes' ? 1.22 : .75) * N.size, N.z + .2);

  /* ---- his lines while he draws them ---- */
  const BEADS = 900, beads = show(new T.InstancedMesh(paint(new T.IcosahedronGeometry(1, 1).index ? new T.IcosahedronGeometry(1, 1) : indexed(new T.IcosahedronGeometry(1, 1)), [1, 1, 1]), clay({ bump: 0, spec: .4, rim: .9, wrap: .6 }), BEADS), G, false);
  beads.count = 0;
  const M4 = new T.Matrix4();
  const bead = p => { if (beads.count >= BEADS) return; beads.setMatrixAt(beads.count++, M4.makeScale(.048, .048, .048).setPosition(p[0], p[1], DRAW_Z)); beads.instanceMatrix.needsUpdate = true; };
  const DRAW_Z = NUB[1] + .35;

  /* ---- the bus ---- */
  const bus = { g: group(), k: 0, x: -7, z: LOOP[0][1], yaw: 0, u: 0, v: 0, in: 0, path: null, on: 0, roll: 0 };
  show(new T.Mesh(unpack(models.bus), clay({ bump: .015, spec: .55, gloss: 44, rim: .8, wrap: .42 })), bus.g);
  const wheelGeo = join([paint(put(new T.TorusGeometry(.20, .10, 12, 26), 0, 0, 0), [.20, .20, .26]), paint(put(ball(16, 10), 0, 0, 0, .17, .17, .07), [.96, .96, 1]), ...[0, 1, 2].map(i => paint(put(ball(6, 5), cos(i * 2.09) * .10, sin(i * 2.09) * .10, .065, .028), [1, .48, .32]))]);
  const wheels = [[-.78, .50], [.92, .50], [-.78, -.50], [.92, -.50]].map(([x, z]) => { const w = show(new T.Mesh(wheelGeo, china), bus.g); w.position.set(x, .30, z); if (z < 0) w.rotation.y = PI; return w; });
  const LOOPC = new T.CatmullRomCurve3(LOOP.map(([x, z]) => V(x, 0, z)), true, 'centripetal');
  /* a place on the roof, in the world */
  const roof = (dx, dy = 1.64) => { const c = cos(bus.yaw), s = sin(bus.yaw); return V(bus.x + dx * c, y0(bus.x, bus.z) + dy + bus.bump, bus.z - dx * s); };
  bus.bump = 0;

  /* ---- everything he ever tidied, and the bag it was in ---- */
  const bag = thing(BAG);
  show(new T.Mesh(join([paint(turned([[0, .02], [.24, .02], [.33, .10], [.36, .26], [.28, .42], [.17, .50], [.22, .58], [.19, .58], [.12, .50], [0, .48]], 30, 34), [.62, .42, .90], (x, y) => .68 + .32 * ss(0, .3, y)), paint(put(new T.TorusGeometry(.165, .028, 8, 24), 0, 0, 0).rotateX(PI / 2).translate(0, .50, 0), [1, .80, .30]), paint(put(ball(10, 8), .06, .47, .17, .05), [1, .80, .30])]), soft), bag.g);
  const ladder = thing(LADDER), tuba = thing(TUBA), whale = thing(WHALE), tub = thing(WHALE);
  show(new T.Mesh(join([...[-.24, .24].map(x => paint(rod([[x, 0, 0], [x, 1.2, 0], [x, 2.4, 0]], .05, 8, 9), [1, .70, .30])), ...[.3, .7, 1.1, 1.5, 1.9, 2.2].map(y => paint(rod([[-.24, y, 0], [0, y, 0], [.24, y, 0]], .038, 6, 8), [.98, .82, .48]))]), soft), ladder.g);
  show(new T.Mesh(join([paint(rod([[-.30, .95, 0], [-.36, .45, .02], [-.22, .16, .02], [.06, .12, 0], [.24, .34, -.03], [.22, .75, -.03], [.20, 1.0, 0]], .085, 40, 12), [1, .76, .22]), paint(put(turned([[.085, 0], [.10, .10], [.18, .26], [.38, .40], [.41, .43], [.36, .41], [.12, .22]], 32, 26), .20, .98, 0), [1, .82, .32]), paint(rod([[-.30, .95, 0], [-.30, 1.05, .05], [-.24, 1.10, .16]], .05, 10, 9), [1, .82, .32]), ...[0, 1, 2].map(i => paint(put(ball(10, 8), -.06 + i * .11, .62, .10, .05, .09, .05), [1, .96, .84]))]), china), tuba.g);
  show(new T.Mesh(unpack(models.whale), clay({ bump: .03, spec: .45, gloss: 40, rim: 1, wrap: .45 })), whale.g);
  const whaleEyes = littleEyes([.56, .66, .60], .088, { flat: .7, tall: 1.15 });
  whale.g.add(whaleEyes); whale.g.rotation.order = 'YXZ'; whale.dry = 9; whale.sail = 0; whale.sTo = 0; whale.in = 0; whale.inTo = 0;
  show(new T.Mesh(join([paint(turned([[0, .10], [.62, .10], [.74, .20], [.86, .60], [.90, .70], [.96, .74], [.92, .79], [.84, .72], [.68, .24], [0, .18]], 44, 40), (x, y) => y > .66 ? [1, 1, 1] : [1, .62, .66], (x, y) => .7 + .3 * ss(.1, .5, y)), ...[[.5, .5], [-.5, .5], [.5, -.5], [-.5, -.5]].map(([x, z]) => paint(put(ball(12, 8), x, .08, z, .11, .10, .11), [1, .80, .30]))]), china), tub.g);
  const foam = show(new T.Mesh(join([paint(put(ball(30, 6), 0, .66, 0, .85, .02, .85), [.36, .74, 1]), ...Array.from({ length: 13 }, (_, i) => paint(put(ball(10, 7), cos(i * .483) * .74, .70 + .03 * (i % 3), sin(i * .483) * .74, .10 + .03 * (i % 2)), [1, 1, 1]))]), clay({ bump: .02, spec: .5, gloss: 40, rim: 1.2, wrap: .6 })), tub.g, false);

  /* ---- chicks: one for each way to share five; the last one is Nub's ---- */
  const COLORS = [[.55, .80, 1], [.72, .62, 1], [1, .66, .80], [1, .86, .30], [.62, .90, .50], [1, .68, .36], [1, .90, .42]];
  const chickGeo = unpack(models.chick), chickM = COLORS.map(c => { const m = clay({ bump: .12, scale: 2, spec: .05, rim: 1.1, wrap: .6 }); m.uniforms.uTint.value.setRGB(...c); return m; });
  const chick = c => { const o = thing([0, 0]); o.body = show(new T.Mesh(chickGeo, chickM[c]), o.g); o.eyes = littleEyes([.075, .53, .185], .034, { flat: .7, tall: 1.2 }); o.g.add(o.eyes); o.yaw = 0; o.goal = null; return o; };
  const five = chick(3), baby = chick(6);
  const bed = thing(BED);
  show(new T.Mesh(join([paint(put(new T.BoxGeometry(1, 1, 1, 8, 4, 8), 0, .30, .10, 1.55, .22, 1.5), [.80, .52, .30]), paint(put(ball(30, 18), 0, .72, -.62, .80, .56, .09), [.90, .60, .34]), paint(put(ball(30, 14), 0, .44, .10, .74, .16, .74), [1, .98, .94]), paint(put(ball(22, 14), 0, .58, -.40, .52, .15, .20), [1, 1, 1]), ...[[-.66, .72], [.66, .72], [-.66, -.52], [.66, -.52]].map(([x, z]) => paint(put(ball(12, 10), x, .12, z, .10, .14, .10), [.62, .38, .20]))]), soft), bed.g);
  const quilt = show(new T.Mesh(paint(put(ball(40, 24), 0, .50, .42, .80, .30, .52), (x, y, z) => (floor((x + 3) * 4.2) + floor((z + 3) * 4.2)) % 2 ? [.46, .72, 1] : [1, .88, .52], (x, y) => .74 + .26 * ss(.3, .7, y)), clay({ bump: .10, scale: 1.4, spec: .04, wrap: .55 })), bed.g);

  /* ---- where things are on the screen ---- */
  const ray = new T.Raycaster(), hitP = V(), plane = new T.Plane(V(0, 0, 1), 0);
  const px = p => { const v = V().copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const perUnit = p => innerHeight / (2 * Math.tan(cam.fov * PI / 360) * max(.1, cam.position.distanceTo(p)));
  const onSheet = (x, y, z) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); plane.constant = -z; return ray.ray.intersectPlane(plane, hitP) || hitP.set(0, 1, z); };
  const spot = e => { /* where egg e belongs */
    if (e.held && e.want) return e.want;
    if (e.at === 'nest') { const p = TEN[e.i]; return bus.on ? roof(p[0] - .15, 1.62 + p[1] * .9).add(V(0, 0, p[2])) : V(NEST[0] + p[0], y0(...NEST) + p[1], NEST[1] + p[2]); }
    if (e.at === 0 || e.at === 1) { const p = FIVE[e.n % 5], [x, z] = TWO[e.at]; return V(x + p[0], y0(x, z) + p[1], z + p[2]); }
    if (e.at === 'cloth') { const [a, b] = CLOTHED[e.i % 5]; return V(CLOTH[0] + a, y0(...CLOTH) + .20, CLOTH[1] + b); }
    if (e.at === 'spare') return V(SPARE[0], y0(...SPARE) + .30, SPARE[1]);
    return V(SOCK[0], y0(...SOCK) + 1.0, SOCK[1]);
  };
  const layEgg = (e, at, k = 1) => { e.at = at; e.k = e.to = k; e.held = false; e.t = 9; e.fly = null; e.p.copy(spot(e)); };
  const jump = (e, at) => { e.fly = { t: 0, from: e.p.clone() }; e.at = at; e.to = 1; };

  out.hands = {
    /* he draws Nub's new body: any lines, anywhere on the screen. It ends by itself when he has drawn something and rests */
    draw: {
      start() { this.lines = []; this.busy = false; this.since = 0; this.rest = 0; this.still = 0; this.help = 0; this.cur = null; this.length = 0; beads.count = 0; this.ink = keepsake().x ? (goodInk(keepsake().x.ink) + 1) % 5 : 3; beads.material.uniforms.uTint.value.setRGB(...INKS[this.ink][2]); },
      near: () => true,
      grab(x, y) { if (this.busy) return; if (this.help) { this.help = 0; this.lines = []; this.length = 0; beads.count = 0; } this.cur = []; this.lines.push(this.cur); this.add(onSheet(x, y, DRAW_Z)); A.pent(.5, .05, .3); },
      add(p) {
        const l = this.cur.at(-1), q = [clamp(p.x, -5, 6), clamp(p.y, -1, 7)];
        this.rest = this.still = 0;
        if (!l) { this.cur.push(q); bead(q); return; }
        const d = hypot(q[0] - l[0], q[1] - l[1]);
        if (d < .035) return;
        const n = min(80, Math.ceil(d / .06));
        for (let i = 1; i <= n; i++) { const a = [mix(l[0], q[0], i / n), mix(l[1], q[1], i / n)]; this.cur.push(a); bead(a); }
        this.length += d;
        if (this.cur.length % 9 === 0) A.pent(clamp((q[1] - .2) / 2.4), .04, .25);
      },
      move(x, y) { if (this.busy || !this.cur) return; this.add(onSheet(x, y, DRAW_Z)); },
      release() { this.cur = null; this.rest = 0; },
      cancel() { beads.count = 0; this.lines = []; },
      where: () => V(NUB[0], N.y + .8, NUB[1] + .3),
      nudge() { N.hop = 0; N.look = 1.4; /* the eyes look at a round shape of sparks: here! */ for (let i = 0; i < 10; i++) after(i * .09, () => { const p = EGG[0][floor(i * 2.4)]; if (this.on) SP(V(NUB[0] + p[0] * 1.2, N.y + p[1] * 1.2 + .1, DRAW_Z), 3, .12, [1, .9, .5]); }); },
      auto() { if (!this.lines.length || !this.touching) this.help ||= .01; },
      win() {
        if (this.busy) return;
        this.busy = true;
        const body = bodyOf(this.lines), x = keepsake().x ??= {};
        if (goodBody(body)) { x.body = body; x.ink = this.ink; }
        A.chime(2);
        for (const s of this.lines) for (let i = 0; i < s.length; i += 14) SP(V(s[i][0], s[i][1], DRAW_Z), 2, .2, INKS[this.ink][2].map(v => v * .6 + .4));
        after(.35, () => { beads.count = 0; wear(); N.mode = 'drawn'; N.t = 0; N.hop = 0; A.on2.boing(1.1); });
        after(1.5, () => this.done());
      },
      update(dt) {
        if (this.busy) return;
        if (this.help) { this.help += dt; if (!this.lines.length) { this.cur = []; this.lines.push(this.cur); } const s = EGG[0], n = min(s.length, floor(this.help * 12)); while (this.lines[0].length < n) { const p = s[this.lines[0].length], q = [NUB[0] + p[0] * 1.3, N.y + p[1] * 1.3]; this.lines[0].push(q); bead(q); } if (n >= s.length) this.win(); return; }
        /* he scribbles and scribbles: when the paint is used up, or after 40 s, it is ready at the next lift; without a lift 5 s later */
        if (this.lines.length) this.since += dt;
        if (beads.count >= BEADS) this.since = max(this.since, 40);
        if (this.since > 40 && (!this.touching || this.since > 45)) return this.win();
        /* a hand that lies still on the glass counts as resting */
        this.still += dt;
        if (!this.touching || this.still > 5) this.rest += dt;
        if (this.lines.length && this.rest > (this.length > .5 ? 2.6 : 5)) this.win();
      }
    },
    /* five eggs, two nests: he takes the nearest egg wherever he touches; it lands in the nest that is nearer. Every way is right */
    share: {
      start() { this.h = null; this.n = [0, 0]; eggs.forEach((e, i) => { if (i < 5) { if (e.at !== 'cloth') layEgg(e, 'cloth'); } else { e.to = 0; } }); },
      near: () => true,
      left: () => eggs.slice(0, 5).filter(e => e.at === 'cloth' && !e.held),
      grab(x, y) { if (this.h) this.release(); const e = this.left().map(e => [e, hypot(px(e.p)[0] - x, px(e.p)[1] - y)]).sort((a, b) => a[1] - b[1])[0]?.[0]; if (!e) return; this.h = e; e.held = true; e.t = 0; this.x0 = px(e.p); this.from = [x, y]; this.last = [x, y]; A.on2.up(); this.move(x, y); },
      move(x, y) { if (!this.h) return; this.last = [x, y]; this.h.want = onSheet(x, y - innerHeight * .04, 2.75).clone(); this.h.want.y = max(this.h.want.y, y0(...CLOTH) + .2); },
      release() {
        const e = this.h; this.h = null;
        if (!e) return;
        e.held = false;
        /* only touched, not moved: the egg goes to the nest on its own side; the middle one to the emptier nest */
        const moved = hypot(this.last[0] - this.from[0], this.last[1] - this.from[1]) > 24, X = TWO.map(([x, z]) => px(V(x, y0(x, z) + .3, z))[0]);
        const s = moved ? (abs(this.last[0] - X[0]) < abs(this.last[0] - X[1]) ? 0 : 1) : e.i < 2 ? 0 : e.i > 2 ? 1 : this.n[0] <= this.n[1] ? 0 : 1;
        this.into(e, s);
      },
      into(e, s) { e.n = this.n[s]++; jump(e, s); two[s].t = 0; const k = this.n[0] + this.n[1]; A.pent(.15 + k * .15, .09, .5); after(.38, () => A.on2.clonk()); if (k >= 5 && !this.busy) { this.busy = true; const x = keepsake().x ??= {}; x.ways = [...new Set([...(Array.isArray(x.ways) ? x.ways.filter(v => Number.isInteger(v) && v >= 0 && v < 6) : []), this.n[0]])].sort(); out.way = this.n[0]; after(1.2, () => this.done()); } },
      where() { const e = this.left()[0]; return e ? e.p.clone() : V(CLOTH[0], .4, CLOTH[1]); },
      nudge() { const e = this.left()[0]; if (e) e.t = 0; two.forEach(n => { n.t = 0; }); },
      auto() { if (this.h && !this.touching) return this.release(); const e = this.left()[0]; if (e && !this.busy && !this.touching) this.into(e, this.n[0] <= this.n[1] ? 0 : 1); },
      cancel() { eggs.forEach(e => { e.held = false; }); this.h = null; }, update() { }
    }
  };

  const nubAt = (x, z) => { N.x = x; N.z = z; }, goTo = at => { if (N.home === at) return; N.fly = { t: 0, from: V(N.x, N.y, N.z) }; N.home = at; A.on2.boing(1.3); };
  out.set = s => {
    N.mode = s.nub; N.t = N.hop = N.rub = 9; N.look = 0; N.yaw = N.yawTo = 0; N.bow = 9; N.sleep = false; N.on = false; N.fly = null; N.home = s.side ? SIDE : NUB; nubAt(...N.home);
    N.size = N.sizeTo = s.nub === 'tiny' ? .46 : .92; if (s.nub === 'drawn') wear();
    beads.count = 0;
    hen.to = hen.k = s.hen ? 1 : 0; hen.fTo = hen.feathers = s.hen === 'red' ? 1 : 0; hen.t = hen.blush = hen.talk = 9; hen.on = false; hen.fly = null;
    nest.to = nest.k = s.nest === undefined ? 0 : 1; nest.t = 9;
    bus.k = 0; bus.x = -7; bus.z = LOOP[0][1]; bus.yaw = 0; bus.u = 0; bus.in = 0; bus.on = 0; bus.path = null; bus.v = 0;
    eggs.forEach((e, i) => { e.fly = null; e.held = false; e.want = null; e.t = 9; if (s.nest && i < s.nest) layEgg(e, 'nest'); else { e.at = null; e.k = e.to = 0; e.p.copy(spot(e)); } });
    note.to = note.k = s.note ? 1 : 0; note.t = 9; sock.to = sock.k = 0; sock.t = 9;
    bag.to = bag.k = s.bag ? 1 : 0; bag.t = 9;
    for (const o of [ladder, tuba]) { o.to = o.k = s.out ? 1 : 0; o.t = 9; }
    whale.to = whale.k = s.out || s.afloat ? 1 : 0; whale.t = whale.dry = 9; tub.to = tub.k = s.afloat ? 1 : 0; tub.t = 9; whale.sail = whale.sTo = whale.in = whale.inTo = s.afloat ? 1 : 0;
    two.forEach(n => { n.to = n.k = 0; n.t = 9; }); cloth.to = cloth.k = 0; five.to = five.k = 0; five.t = 9; five.goal = null; out.way = 3; five.x = 0; five.z = 1.4;
    baby.to = baby.k = s.chick ? 1 : 0; baby.t = 9; baby.goal = null; baby.x = s.chick ? .92 : SPARE[0]; baby.z = s.chick ? 2.55 : SPARE[1]; baby.yaw = s.chick ? -.5 : 0; baby.sleep = false; baby.y = 0;
    bed.to = bed.k = 0; bed.t = 9;
  };
  out.at = w => ({ note: V(NOTE[0], 1.1, NOTE[1]), nub: V(NUB[0], .5, NUB[1]), big: V(NUB[0], .5, NUB[1]), ten: V(SOCK[0], .9, SOCK[1]), bus: V(-3.2, 1.2, 1.4), bag: V(BAG[0], .4, BAG[1]), tub: V(WHALE[0], 1.4, WHALE[1]), red: V(HEN[0], 1.0, HEN[1]), bed: V(BED[0], .8, BED[1]) })[w];
  out.do = {
    cluck: () => { hen.t = hen.talk = 0; cluck(); return 1; },
    blush: () => { hen.blush = 0; hen.t = 0; A.note(500, .07, .5, 'sine', 0, 260); return 1; },
    note: () => { pop(note); A.on2.boing(.9); return .8; },
    /* the smudge becomes a b, the note goes pop, and somebody stands there */
    pop: () => { note.to = 0; A.on2.boing(1.5); SP(V(NOTE[0], 1.0, NOTE[1] + .2), 14, .6, [1, .7, .8]); after(.45, () => { N.mode = 'tiny'; N.size = N.sizeTo = .46; N.t = 0; N.hop = 0; A.on2.squeak(); crumbs(NUB[0], .5, NUB[1] + .3, 8, .8); }); return 1.4; },
    bow: () => { N.bow = 0; A.note(900, .05, .25, 'sine', 0, 1300); return 1.3; },
    big: () => { for (let i = 0; i < 4; i++) after(i * .42, () => { N.sizeTo = [.8, 1.35, 2.0, 2.75][i]; N.t = 0; A.on2.boing(1.2 - i * .22); if (i > 1) J.shake = .3 + i * .1; if (i > 1) { hen.t = 0; hen.talk = 0; } }); return 2.2; },
    /* so embarrassed that he rubs himself out. His eyes are left */
    rub: () => { N.rub = 0; rubbing(13); for (let i = 0; i < 7; i++) after(i * .24, () => crumbs(N.x + (i % 3 - 1) * .5, N.y + .4 + i * .28, N.z + .7, 8, 1.6)); after(1.9, () => { N.mode = 'eyes'; N.sizeTo = .92; A.on2.down(); }); return 2.4; },
    look: () => { N.look = 1.6; N.bow = 0; A.note(520, .05, .5, 'sine', 0, 760); return 1.6; },
    hello: () => { N.hop = 0; N.t = 0; A.on2.boing(1.2); A.on2.squeak(); after(.7, () => { N.hop = 0; A.on2.boing(1.35); }); SP(nubHead(), 8, .4, [1, .95, .6]); return 1.5; },
    sock: () => { pop(sock); N.look = 1; A.on2.boing(.8); return .9; },
    /* ten eggs, one after the other, ten notes going up */
    ten: () => { eggs.forEach((e, i) => after(.1 + i * .34, () => { e.p.set(SOCK[0], y0(...SOCK) + 1.15, SOCK[1]); e.k = .7; jump(e, 'nest'); sock.t = 0; A.pent(.08 + i * .09, .09, .4); after(.42, () => { nest.t = .1; A.on2.nut && A.note(300, .05, .06, 'triangle'); }); })); after(3.7, () => { sock.to = 0; }); return 4.3; },
    bus: () => { bus.k = 1; bus.in = .001; honk(); after(1.9, () => { honk(); }); return 2.7; },
    aboard: () => { after(.05, () => { N.fly = { t: 0, from: V(N.x, N.y, N.z) }; N.on = true; A.on2.boing(1.3); }); after(.5, () => { hen.fly = { t: 0, from: V(HEN[0], y0(...HEN), HEN[1]) }; hen.on = true; A.on2.boing(.8); cluck(2); }); after(.95, () => { nest.to = 0; bus.on = 1; eggs.forEach((e, i) => { jump(e, 'nest'); }); A.on2.up(); }); return 2.1; },
    drive: () => { bus.path = 0; honk(); for (let i = 1; i < 4; i++) after(i * 1.7, honk); return 5.9; },
    party: () => { A.music(); for (let i = 0; i < 3; i++) after(i * .7, () => { SP(V(-1.6 + i * 1.5, 3.2, .8), 16, .9, [[1, .7, .8], [1, .9, .5], [.6, .85, 1]][i]); N.hop = N.on || N.sleep ? 9 : 0; }); return 3.4; },

    bag: () => { pop(bag); N.look = 1; A.on2.squeak(); return .9; },
    spill: () => { [[ladder, .1, 1.2], [tuba, .75, .7], [whale, 1.6, .45]].forEach(([o, s, p]) => after(s, () => { bag.t = 0; pop(o); A.on2.boing(p); if (o === tuba) for (const t of [.25, .55]) A.note(87, .16, .24, 'sawtooth', t, 80); if (o === whale) after(.25, () => { A.on2.thud(); J.shake = .5; hen.t = hen.talk = 0; }); })); return 2.9; },
    dry: () => { whale.dry = 0; A.note(170, .12, .8, 'sine', 0, 110); return 1.1; },
    tub: () => { tub.to = 1; tub.t = 0; A.on2.clonk(); after(.45, () => { whale.inTo = 1; A.on2.up(); }); after(1.15, () => { A.on2.splash(); tub.t = 0; J.shake = .3; things.bits(1, WHALE[0], 1.1, WHALE[1] + .7, 26, 2.6, [[.6, .85, 1], [1, 1, 1]], .16, 3); }); return 1.8; },
    spout: () => { for (let i = 0; i < 8; i++) after(i * .11, () => things.bits(1, whale.x, whale.gy + 1.75, whale.z, 8, .8, [[.6, .87, 1], [1, 1, 1]], .16, 4.2)); A.on2.splash(); A.note(210, .10, .7, 'sine', 0, 520); return 1.4; },
    /* he cannot help it: he tidies up again. The whale goes sailing */
    tidy: () => { N.hop = 0; [ladder, tuba].forEach((o, i) => after(.1 + i * .35, () => { o.to = 0; bag.t = 0; A.on2.down(); })); after(.95, () => { bag.to = 0; A.on2.squeak(); whale.sTo = 1; goTo(NUB); }); after(2.2, () => { A.on2.splash(); world.ripple?.(AFLOAT[0], AFLOAT[1]); }); return 2.9; },
    red: () => { hen.fTo = 1; hen.t = 0; A.chime(3); for (let i = 0; i < 6; i++) after(i * .12, () => things.bits(3, HEN[0], 1.2, HEN[1] + .4, 6, 1.6, [[1, .30, .22], [1, .55, .32]], .24, 2)); return 1.3; },
    nests: () => { two.forEach((n, i) => after(i * .18, () => { pop(n); A.on2.boing(1 + i * .2); })); after(.3, () => { pop(cloth); }); goTo(BACK); eggs.slice(0, 5).forEach((e, i) => after(.45 + i * .16, () => { layEgg(e, 'cloth'); e.k = 0; e.to = 1; e.t = 0; A.pent(.2 + i * .12, .06, .3); })); return 1.6; },
    count: () => { eggs.slice(0, 5).sort((a, b) => a.at - b.at || a.n - b.n).forEach((e, i) => after(.05 + i * .30, () => { e.t = 0; A.pent(.2 + i * .15, .08, .4); })); after(1.7, () => A.say('n_five' + out.way)); return 4.6; },
    /* the way he shared them decides which chick comes out */
    hatch: () => { const e = eggs.slice(0, 5).find(e => e.at === (out.way > 0 ? 0 : 1)), [x, z] = e && (e.at === 0 || e.at === 1) ? TWO[e.at] : TWO[0]; five.body.material = chickM[out.way]; five.x = x; five.z = z; if (e) { e.t = 0; after(.7, () => { e.to = 0; }); } after(.35, () => A.on2.knock()); after(.8, () => { SP(V(x, .7, z + .2), 12, .4, COLORS[out.way]); pop(five); five.hop = 0; peep(.9 + out.way * .06); }); after(1.7, () => { five.goal = [x < 0 ? .0 : .45, 2.85]; peep(1.1); }); return 2.8; },
    home: () => { after(.9, () => goTo(NUB)); five.goal = [HEN[0] - .1, HEN[1] + .8]; cluck(2); eggs.forEach((e, i) => { if (e.to) after(i * .07, () => { e.to = 0; }); }); two.forEach(n => { n.to = 0; }); cloth.to = 0; A.on2.down(); after(1.3, () => { five.to = 0; hen.t = 0; }); return 1.9; },
    spare: () => { const e = eggs[9]; layEgg(e, 'spare'); e.k = 0; e.to = 1; e.t = 0; e.rock = 1; A.on2.boing(1.3); after(.8, () => A.on2.knock()); return 1.4; },
    crack: () => { const e = eggs[9]; e.t = 0; A.on2.knock(); after(.9, () => { e.to = 0; e.rock = 0; pop(baby); peep(1); SP(V(SPARE[0], .7, SPARE[1] + .2), 14, .4, [1, .95, .7]); }); after(1.8, () => { baby.goal = [.92, 2.55]; peep(1.15); }); return 2.4; },
    behind: () => { N.yawTo = PI; A.note(420, .05, .4, 'sine', 0, 300); return 1.1; },
    mama: () => { N.yawTo = .45; after(.5, () => { N.hop = 0; baby.t = 0; peep(1.1); SP(V(.5, 1.0, 2.5), 10, .4, [1, .6, .7]); }); after(1.3, () => { N.yawTo = 0; }); return 1.6; },
    bed: () => { pop(bed); A.on2.boing(.7); after(.7, () => { N.fly = { t: 0, from: V(N.x, N.y, N.z) }; N.home = NUB; N.sleep = true; A.on2.up(); }); after(1.1, () => { baby.fly = { t: 0, from: V(baby.x, y0(baby.x, baby.z), baby.z) }; baby.sleep = true; peep(1); }); return 2.1; },
    snore: () => { A.on2.snore(); after(1.6, () => peep(.7)); return 2.4; }
  };

  /* he can touch any of them at any time */
  out.tap = (x, y) => {
    const near = (p, r) => { const [X, Y] = px(p); return hypot(x - X, y - Y) < max(38, r * perUnit(p)); };
    if (N.mode !== 'none' && near(nubHead(), .55 * max(.7, N.size))) { N.hop = N.sleep || N.on ? 9 : 0; N.t = 0; A.on2.squeak(); return true; }
    if (baby.k > .5 && near(V(baby.x, .6, baby.z), .4)) { baby.t = 0; peep(1); return true; }
    if (five.k > .5 && near(V(five.x, .5, five.z), .4)) { five.t = 0; peep(1.2); return true; }
    if (whale.k > .5 && near(V(whale.x, whale.gy + .6, whale.z), .8)) { whale.t = 0; out.do.spout(); return true; }
    if (hen.k > .5 && near(V(hen.x, .9, hen.z), .7)) { hen.t = hen.talk = 0; if (hen.fTo < .5) hen.blush = 0; cluck(2); return true; }
    for (const [o, f] of [[sock, A.on2.boing], [note, A.on2.knock], [bag, A.on2.squeak], [ladder, A.on2.knock], [tuba, () => A.note(87, .16, .3, 'sawtooth', 0, 80)], [nest, cluck], [bed, A.on2.boing]]) if (o.k > .5 && near(V(o.x, .7, o.z), .5)) { o.t = 0; f(); return true; }
    if (bus.k > .5 && near(V(bus.x, 1, bus.z), 1.1)) { honk(); return true; }
    if (near(V(YARD[0] + 1.0, 2.3, YARD[1]), .50)) { yard.t = 0; A.on2.boing(1.4); if (hen.k > .5) { hen.blush = hen.t = 0; } return true; }
    if (near(V(YARD[0], 1.2, YARD[1]), .85)) { yard.t = 0; A.on2.knock(); after(.55, () => peep(1.1)); after(.85, () => peep(.95)); return true; }
    return false;
  };
  out.faces = () => { const L = []; if (N.mode !== 'none') L.push([nubHead(), .30 * N.size]); if (hen.k > .5) L.push([V(hen.x, hen.gy + 1.42, hen.z), .30]); if (baby.k > .5) L.push([V(baby.x, baby.g.position.y + .5, baby.z), .2]); return L; };

  const place = (o, dt, speed = 9) => { ease(o, 'k', o.to, speed, dt); if (abs(o.to - o.k) < .004) o.k = o.to; o.t += dt; const on = o.g.visible = o.k > .01; if (on) { const w = wob(o.t, .15, 21, 4.6), s = o.s * o.k; o.gy = y0(o.x, o.z) + o.y; o.g.position.set(o.x, o.gy, o.z); o.g.scale.set(s * (1 + w * .5), s * (1 - w), s * (1 + w * .5)); } return on; };
  /* a jump from where it was to a place, u = 0 to 1 */
  const leap = (f, to, dt, long = .55, high = 1.1) => { f.t += dt; const u = min(1, f.t / long), e = u * u * (3 - 2 * u); return [V().copy(f.from).lerp(to, e).add(V(0, high * 4 * u * (1 - u), 0)), u >= 1]; };
  const TA = V(), TB = V();

  out.update = (dt, t) => {
    /* the bus first: others may sit on it */
    if (bus.g.visible = bus.k > 0) {
      let v = 0;
      if (bus.in > 0 && bus.in < 1) { const a = bus.x; bus.in = min(1, bus.in + dt / 2.5); bus.x = mix(-7, LOOP[0][0], 1 - (1 - bus.in) ** 2.2); v = (bus.x - a) / max(dt, 1e-3); }
      if (bus.path !== null) { bus.path = min(1, bus.path + dt / 5.6); const u = ss(0, 1, bus.path) * .5 + bus.path * .5; LOOPC.getPointAt(u % 1, TA); v = hypot(TA.x - bus.x, TA.z - bus.z) / max(dt, 1e-3); if (bus.path < 1) { LOOPC.getTangentAt(u % 1, TB); const want = Math.atan2(-TB.z, TB.x); bus.yaw += (((want - bus.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * min(1, dt * 7); } else { bus.path = null; bus.turn = 1; } bus.x = TA.x; bus.z = TA.z; }
      else if (bus.in >= 1) bus.yaw += (((0 - bus.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * min(1, dt * 4);
      bus.roll -= v * dt / .30; bus.bump = abs(sin(t * 11)) * .035 * clamp(v) + .012 * sin(t * 30);
      wheels.forEach((w, i) => { w.rotation.z = i > 1 ? -bus.roll : bus.roll; });
      bus.g.position.set(bus.x, y0(bus.x, bus.z) + bus.bump, bus.z); bus.g.rotation.set(0, bus.yaw, .02 * sin(t * 9) * clamp(v));
    }

    /* the washing swings in the wind, and more when he touches it or the bus goes by */
    yard.t += dt; { const gust = 1.3 * exp(-yard.t * 1.1) + (bus.path !== null ? .5 : 0); yard.wash.forEach((m, i) => { m.rotation.set(.16 * sin(t * 1.7 + i * 1.4) + gust * sin(t * 9 + i) * .5, 0, .05 * sin(t * 1.2 + i)); }); }

    /* the hen */
    if (hen.on) { const to = roof(-.85); if (hen.fly) { const [p, end] = leap(hen.fly, to, dt, .6, 1.0); TA.copy(p); if (end) hen.fly = null; } else TA.copy(to); hen.x = TA.x; hen.z = TA.z; hen.y = TA.y - y0(hen.x, hen.z); } else { hen.x = HEN[0]; hen.z = HEN[1]; hen.y = 0; }
    hen.blush += dt; hen.talk += dt; hen.s = hen.on ? .72 : 1;
    if (place(hen, dt)) {
      const shy = hen.blush < 1.6 ? sin(hen.blush / 1.6 * PI) : 0;
      hen.g.rotation.set(hen.talk < .8 ? .10 * abs(sin(hen.talk * 15)) : .02 * sin(t * 1.3), -.18 + (hen.on ? bus.yaw : 0) + shy * .75 + .10 * sin(t * .6), .04 * sin(t * 2.1) + shy * .10 * sin(hen.blush * 16));
      henEyes.children.forEach(o => { o.scale.y = .078 * 1.15 * (shy > .3 ? .25 : blink(t, 3.4)); });
      ease(hen, 'feathers', hen.fTo, 5, dt); feathers.visible = hen.feathers > .02;
      feathers.scale.setScalar(max(1e-3, mix(.55, 1, hen.feathers))); feathers.position.y = (1 - hen.feathers) * .30;
    }

    for (const o of [nest, note, sock, cloth, ...two, bag, ladder, tuba, bed]) place(o, dt);
    note.g.rotation.y = .16; sock.g.rotation.set(0, .55, wob(sock.t, .10, 23, 4)); bag.g.rotation.z = wob(bag.t, .20, 19, 3.4);
    ladder.g.rotation.set(-.12, .15, .10 + wob(ladder.t, .16, 11, 2.4)); tuba.g.rotation.y = -.25;
    quilt.scale.y = 1 + (N.sleep ? .05 * sin(t * 2.2) : 0);

    /* the whale and her tub; both sail away together */
    ease(whale, 'sail', whale.sTo, 1.9, dt); ease(whale, 'in', whale.inTo, 5, dt);
    { const u = whale.sail, x = mix(WHALE[0], AFLOAT[0], u), z = mix(WHALE[1], AFLOAT[1], u), arc = .9 * 4 * u * (1 - u), rock = u > .97 ? 1 : 0;
      whale.x = tub.x = x; whale.z = tub.z = z; whale.dry += dt;
      const ground = mix(y0(...WHALE), waterY(AFLOAT[1]) - .22, u) + arc + rock * .03 * sin(t * 1.6);
      tub.y = ground - y0(x, z); whale.y = tub.y + whale.in * .34 + (whale.in > .02 && whale.in < .98 ? .9 * 4 * whale.in * (1 - whale.in) : 0);
      whale.s = mix(.92, .78, whale.in);
      place(tub, dt); foam.visible = whale.in > .8;
      if (place(whale, dt)) { whale.g.rotation.set(-.10 * whale.in + rock * .03 * sin(t * 1.3), .50 - .15 * u, whale.dry < 1.2 ? .10 * sin(whale.dry * 13) * (1 - whale.dry / 1.2) : .02 * sin(t)); whaleEyes.children.forEach(o => { o.scale.y = .088 * 1.15 * (whale.dry < 1.2 ? .3 : blink(t, 4.1)); }); }
      tub.g.rotation.z = rock * .03 * sin(t * 1.3 + 1);
    }

    /* the eggs */
    for (const e of eggs) {
      ease(e, 'k', e.to, 11, dt); if (abs(e.to - e.k) < .004) e.k = e.to; e.t += dt;
      if (!(e.g.visible = e.k > .01)) continue;
      const to = spot(e);
      if (e.fly) { const [p, end] = leap(e.fly, to, dt, .42, .75); e.p.copy(p); if (end) { e.fly = null; e.t = 0; } } else if (e.held) e.p.lerp(to, min(1, dt * 18)); else e.p.copy(to);
      const w = wob(e.t, .16, 23, 5), s = e.k * (e.at === 'nest' ? bus.on ? .85 : 1 : e.at === 'spare' ? 1.7 : e.at === 'cloth' || e.held ? 1.32 : 1.15);
      e.g.position.copy(e.p); e.g.scale.set(s * (1 + w * .5), s * (1 - w), s * (1 + w * .5));
      e.g.rotation.set(e.at === 'nest' && e.i < 6 ? .25 : 0, e.i * 1.3, (e.at === 'spare' && e.rock ? .16 * sin(t * 9) * max(0, sin(t * 2.2)) : 0) + wob(e.t, .2, 15, 4) + (e.fly ? e.fly.t * 6 * (e.i % 2 ? 1 : -1) * (e.fly.t < .42 ? 1 : 0) : 0));
    }

    /* the chicks */
    for (const c of [five, baby]) {
      let v = 0;
      if (c.goal) { const dx = c.goal[0] - c.x, dz = c.goal[1] - c.z, d = hypot(dx, dz), s = min(d, dt * 1.1); if (d > .02) { c.x += dx / d * s; c.z += dz / d * s; c.yaw = Math.atan2(dx, dz); v = 1; } else { c.goal = null; c.yaw = c === baby ? -.9 : 0; } }
      c.y = v ? abs(sin(t * 13)) * .07 : 0; c.s = c === baby ? .82 : .74;
      if (c.sleep) { const to = V(BED[0] + .42, y0(...BED) + .52, BED[1] - .12); if (c.fly) { const [p, end] = leap(c.fly, to, dt, .5, .8); TA.copy(p); if (end) c.fly = null; } else TA.copy(to); c.x = TA.x; c.z = TA.z; c.y = TA.y - y0(c.x, c.z); c.yaw = 0; }
      if (place(c, dt)) { c.g.rotation.set(c.sleep ? -.25 : 0, c.yaw, v ? .12 * sin(t * 13) : .03 * sin(t * 2)); c.eyes.children.forEach(o => { o.scale.y = .034 * 1.2 * (c.sleep && !c.fly ? .12 : blink(t, 2.9)); }); }
    }

    /* Nub */
    if (N.g.visible = N.mode !== 'none') {
      N.t += dt; N.hop += dt; N.rub += dt; N.bow = (N.bow ?? 9) + dt; N.look = max(0, N.look - dt); ease(N, 'size', N.sizeTo, 8, dt);
      const turn = N.yawTo - N.yaw; N.yaw += turn * min(1, dt * 6);
      const base = V(N.home[0], y0(...N.home), N.home[1]);
      let to = base;
      if (N.on) to = roof(.75); if (N.sleep) to = V(BED[0] - .22, y0(...BED) + .50, BED[1] - .22);
      if (N.fly) { const [p, end] = leap(N.fly, to, dt, .55, 1.0); to = p; if (end) N.fly = null; }
      N.x = to.x; N.z = to.z; N.y = to.y;
      const isDrawn = N.mode === 'drawn', isOld = N.mode === 'tiny', air = N.mode === 'eyes', rub = N.rub < 1.9 ? clamp(N.rub / 1.8) : 0;
      const hop = N.hop < .55 ? sin(N.hop / .55 * PI) : 0, w = wob(N.t, .22, 17, 4), bow = N.bow < 1.3 ? sin(N.bow / 1.3 * PI) : 0, s = N.size * (N.on || N.sleep ? .70 : 1);
      N.g.position.set(N.x, N.y + hop * .42 * max(.6, N.size) + (isDrawn ? drawn.lift * s * .9 : 0) + (air ? .06 * sin(t * 2.1) : 0), N.z);
      N.g.scale.set(s * (1 + w * .5), s * (1 - w), s * (1 + w * .5));
      N.g.rotation.set((air ? .1 : .28) * bow - (N.sleep && !N.fly ? .22 : 0), N.yaw + (N.on ? bus.yaw : 0) + .08 * sin(t * .9), .05 * sin(t * 1.7) + (rub ? .10 * sin(t * 42) : 0));
      old.visible = isOld; drawn.G.visible = isDrawn; duster.visible = !N.sleep;
      if (isOld) { old.scale.set(1 - rub * .35, max(.02, 1 - rub), 1 - rub * .5); old.position.y = rub * .74; }
      /* the eyes find their new place by themselves */
      const E = isDrawn ? eyesOf(drawn.P) : air ? AIR_EYES : OLD_EYES;
      N.e ??= E.map(v => [...v]);
      const lid = N.sleep && !N.fly ? .10 : rub ? .55 : blink(t, 3.7), side = N.look ? sin(N.look * 7) * .02 : 0;
      nEyes.children.forEach((o, i) => { const q = N.e[i], k = min(1, dt * 11); for (let j = 0; j < 4; j++) q[j] += (E[i][j] - q[j]) * k; o.position.set(q[0] + side, q[1] - bow * .02, q[2]); o.scale.set(q[3], q[3] * 1.12 * lid, q[3] * .52); });
      happy.visible = false;
      const wide = isDrawn ? drawn.P.W * .5 + .10 : air ? .52 : .47, swing = rub ? .9 * sin(t * 26) : isDrawn || isOld ? .22 * sin(t * 2.6) : .12 * sin(t * 1.5);
      duster.position.set(wide - rub * .3, air ? .82 : .30, .16 + rub * .2); duster.rotation.z = -.25 + swing; duster.scale.setScalar(isDrawn ? 1 : .8);
    }
  };

  const all = () => [N.g, old, drawn.G, duster, happy, hen.g, feathers, nest.g, note.g, sock.g, cloth.g, ...two.map(n => n.g), bag.g, ladder.g, tuba.g, whale.g, tub.g, foam, bus.g, bed.g, five.g, baby.g, ...eggs.map(e => e.g), beads];
  /* once before the story: everything is drawn, so nothing has to be prepared in the middle of a scene */
  out.warm = on => { const L = all(); if (on) { out.kept = L.map(o => o.visible); L.forEach(o => { o.visible = true; }); beads.count = 1; beads.setMatrixAt(0, M4.makeScale(.001, .001, .001)); chickM.forEach(m => m); } else { L.forEach((o, i) => { o.visible = out.kept[i]; }); beads.count = 0; } };
  out.free = () => { beads.dispose(); feathers.dispose(); chickM.forEach(m => m.dispose()); };
  /* for the tests: what is standing in the valley, in words */
  out.state = () => [N.mode === 'none' ? 'no Nub' : 'Nub ' + N.mode, hen.to && (hen.fTo ? 'red hen' : 'bare hen'), nest.to && 'nest with ' + eggs.filter(e => e.to && e.at === 'nest').length, note.to && 'note', sock.to && 'sock', bus.k && 'bus', bag.to && 'bag', ladder.to && 'ladder', tuba.to && 'tuba', whale.to && (whale.sTo ? 'whale afloat' : 'whale'), tub.to && 'tub', two[0].to && 'two nests', five.to && 'five chick', baby.to && 'chick', bed.to && 'bed', eggs.some(e => e.to && e.at !== 'nest') && 'loose eggs'].filter(Boolean).join(', ');
  Object.assign(out, { N, hen, eggs, two, bus, whale, px, onSheet, DRAW_Z, get drawn() { return drawn; } });
  return out;
}
/* corners in order, for shapes that come without a list of corners */
function indexed(g) { g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; }
