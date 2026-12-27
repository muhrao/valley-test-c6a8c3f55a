// Visits. In the valley: his camera toys, one doll and the unicorn. In the dollhouse: his camera toys.
// The child opens the picture button, touches one, and it stands there alive. It can be pushed along with a finger, and goes
// home when it is let go on the button, or touched again in the list. At most MOST toys at once: a further one sends the first home.
// Who is on a visit, and where, is kept in 'azp-playground' under 'visit:valley' and 'visit:house'. The toys, the dolls and
// their houses are only read. If anything here fails, the world goes on without visitors.
import { look, peek, readAll, write, aside } from './own.js';

const MOST = 3, { abs, max, min, hypot, exp } = Math, cl = (x, a, b) => min(b, max(a, x));
const DOLLS = { mimi: 'Mimi', sasa: 'Sasa', tut: 'Tut', bibi: 'Bibi' };
const isNumber = (v, m) => typeof v === 'number' && abs(v) <= m, isToy = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
const good = q => q && typeof q === 'object' && isNumber(q.x, 60) && isNumber(q.y, 60) && isNumber(q.z, 60) && (q.kind === 'toy' ? isToy(q.id) : q.kind === 'doll' ? Object.hasOwn(DOLLS, q.id) : q.kind === 'unicorn' && q.id === 'unicorn');

/* ---- the two worlds: what a visitor needs to know of each ---- */
async function valley() {
  const w = window.__w, [film, eyes, land] = await Promise.all([import('./valley/src/film.js'), import('./valley/src/eyes.js'), import('./valley/src/world.js')]);
  const onGround = (x, z) => land.height(x, z);
  return {
    name: 'valley', film, eyes, shadow: w.sh, size: 1.35, near: 1.0, cam: w.cam, scene: w.world.G.parent, others: true,
    ground: onGround,
    // the place on the ground under a finger
    under(ray) { let t = 0; for (let i = 0; i < 160; i++) { t += .15 + t * .01; const y = ray.origin.y + ray.direction.y * t; if (y <= onGround(ray.origin.x + ray.direction.x * t, ray.origin.z + ray.direction.z * t)) break; } return [ray.origin.x + ray.direction.x * t, ray.origin.z + ray.direction.z * t]; },
    // dry land, not too far away, and beside Rexie
    keep(p, q) { const N = 1 + (q?.W || .9) * .42; p[1] = cl(p[1], -9, w.cam.position.z - 4.6); p[0] = cl(p[0], -9, 9); const R = land.riverX(p[1]), W = land.riverW(p[1]) * 1.25 + .3; if (abs(p[0] - R) < W) p[0] = R + (p[0] < R ? -W : W); const r = w.R.g.position, d = hypot(p[0] - r.x, p[1] - r.z); if (d < N) { const a = d < .01 ? 0 : (p[0] - r.x) / d, b = d < .01 ? 1 : (p[1] - r.z) / d; p[0] = r.x + a * N; p[1] = r.z + b * N; } return p; },
    places: [[.13, .84], [.56, .86], [.90, .80], [.35, .90], [.72, .92], [.07, .70]],
    playing: () => w.J.z < .06 && w.J.want < .02 && !w.S.adv && !w.S.seq && !w.story.on && !w.pen.waiting() && !w.pen.down,
    shown: () => !w.S.adv,
    button: () => w.J.z < .06 && w.J.want < .02 && !w.S.adv && !w.S.seq && !document.getElementById('shelf')?.classList.contains('up'),
    hello() { w.R.do(['clap', 'wave', 'hop'][Math.random() * 3 | 0]); }, busy: () => w.A.busy(), pop: () => w.A.pop(), up: () => w.A.on2.up(), down: () => w.A.on2.down(),
    taken: () => false,
  };
}
async function house() {
  const X = window.X, [film, eyes, land] = await Promise.all([import('./house/src/film.js'), import('./house/src/eyes.js'), import('./house/src/world.js')]);
  const here = () => X.room(), V = new film.T.Vector3();
  const seen = (x, y, z) => { V.set(x, y, z).project(X.cam); return [(V.x + 1) / 2, (1 - V.y) / 2]; };
  const front = n => { if (!n) return 1.62; const o = X.OFF[n]; let z = 1.62; while (z > .8 && seen(o[0], o[1], z)[1] > .95) z -= .04; return z; };
  const side = (n, z) => { const o = X.OFF[n]; let a = -2, b = 2; while (a < -.5 && seen(o[0] + a, o[1], z)[0] < .1) a += .05; while (b > .5 && seen(o[0] + b, o[1], z)[0] > .9) b -= .05; return [a, b]; };
  const floor = (x, y) => x > 3.6 ? 'garden' : y > 3.3 ? (x < -2.2 ? 'dress' : 'bed') : (x < -2.2 ? 'tea' : 'bath');
  const me = {
    name: 'house', film, eyes, shadow: X.sh, size: .82, near: .62, cam: X.cam, scene: X.sc, others: false,
    ground: (x, z, y) => { const n = floor(x, y + .4); return n === 'garden' ? land.height(x, z) : X.OFF[n][1]; },
    // a finger in the house moves along the front of a room, not into it
    under(ray) { const z = me.z(), t = (z - ray.origin.z) / ray.direction.z; return [ray.origin.x + ray.direction.x * t, z, ray.origin.y + ray.direction.y * t]; },
    z: () => here() === 'garden' ? 3.35 : front(here()),
    keep(p) {
      let n = here(); if (!n) n = floor(p[0], max(0, p[2] ?? 0)); const o = X.OFF[n];
      if (n === 'garden') { p[0] = cl(p[0], 4.7, 8.6); p[1] = 3.35; p[2] = 0; return p; }
      const z = front(here()), [a, b] = here() ? side(n, z) : [-2, 2]; p[0] = cl(p[0], o[0] + a, o[0] + b); p[1] = z; p[2] = o[1]; return p;
    },
    places: [[.10, .86], [.90, .86], [.32, .9], [.68, .9], [.5, .9]],
    start() { const n = here() || 'tea', o = X.OFF[n]; return n === 'garden' ? [5.1, 8.4, 7.4].map(x => [x, 3.35, 0]) : (() => { const z = front(here()), [a, b] = here() ? side(n, z) : [-1.85, 1.85]; return [a, b, a * .45, b * .45, 0].map(x => [o[0] + x, z, o[1]]); })(); },
    playing: () => X.J.k > .9 && !X.scribble && X.J.at !== 'cloth',
    shown: q => { const n = here(); return X.J.at === 'cloth' ? false : !n || X.J.k < .97 || floor(q.g.position.x, q.g.position.y + .3) === n; },
    button: () => X.J.k > .9 && !X.scribble && X.J.at !== 'cloth',
    hello() { const d = X.focus?.(here() || 'tea'); d?.do('clap'); }, busy: () => X.A.busy(), pop: () => X.A.tick(3), up: () => X.A.tick(3), down: () => X.A.tick(2),
    taken: (x, y) => !!X.at?.(x, y),
    dolls: () => X.list().filter(d => d.g.visible).map(d => d.g.position),
  };
  return me;
}

/* ---- a doll or the unicorn in the valley: the dollhouse's own code, with the light of the valley ---- */
let kin = null;
const dollhouse = film => kin ||= (async () => {
  const at = '../house/', models = { 'src/gen/head.json': at + 'src/gen/head.json', 'src/gen/body.json': at + 'src/gen/body.json', '../shared/models/unicorn.json': '../shared/models/unicorn.json' };
  await Promise.all(Object.entries(models).map(async ([key, file]) => { if (!(key in JOIN.models)) JOIN.models[key] = await JOIN.json(file); }));
  const bake = await import('./house/src/bake.js'), light = await import('./house/src/film.js');
  for (const k in film.U) if (k in light.U) light.U[k] = film.U[k]; // the same sun, shadow, haze and camera
  await bake.openShapes(new URL('./house/src/gen/shapes.bin', import.meta.url).href);
  bake.BK.boot = false; // the unnamed shapes of the house were stored in the order of the house
  const [d, u, c, g, k] = await Promise.all(['doll', 'unicorn', 'clothes', 'gifts', 'check'].map(f => import(`./house/src/${f}.js`)));
  return { Doll: d.Doll, Unicorn: u.Unicorn, tex: c.tex, scribbleCloth: c.scribbleCloth, gift: g.gift, check: k };
})().catch(e => { kin = null; throw e; });

async function makeDoll(W, id) {
  const K = await dollhouse(W.film), d = new K.Doll(id, W.shadow), q = K.check.house(await peek('azp-dollhouse', 'kv', 'house').catch(() => null)).data?.dolls?.[id], s = 1.42 * d.k;
  if (q) try { // what she wears at home
    let art = null; const a = q.art, e = q.wear;
    if (a?.gift !== undefined) { art = K.gift(a.gift); art = { ...art, tex: K.Doll.pat(art.pat) }; }
    else if (a?.id) { const r = K.check.drawing(await peek('azp-dollhouse', 'kv', a.id).catch(() => null), a.id); if (r) art = { ...r, tex: K.tex(K.scribbleCloth(r.strokes)) }; }
    else if (a?.strokes) art = { strokes: a.strokes, tex: K.tex(K.scribbleCloth(a.strokes)) };
    if (e.dress) d.setDress(a && !art && e.dress !== 'white' ? 'white' : e.dress, art);
    d.setCrown(e.crown); d.setShoes(e.shoes); if (e.hair) d.setHair(e.hair);
  } catch (e) { console.info('her clothes', e); d.setDress('white'); }
  d.g.scale.setScalar(s); d.wantYaw = 0;
  let jump = 0; const TRICK = ['wave', 'twirl', 'clap', 'hop', 'hug'];
  return {
    g: d.g, H: 1.22 * s, W: .62 * s, doll: d, poke() { d.do(TRICK[jump++ % TRICK.length]); d.feel('happy', 3); },
    set held(v) { d.pose = v ? 'held' : 'stand'; if (!v) d.do('hop'); },
    update(dt, y) { d.g.position.y += (y - d.g.position.y) * (1 - exp(-dt * 16)); d.lookW = W.cam.position; d.update(dt); },
    free() { out(W, d.g); },
  };
}
async function makeUnicorn(W) {
  const K = await dollhouse(W.film), u = new K.Unicorn(W.shadow), s = .92;
  const home = K.check.house(await peek('azp-dollhouse', 'kv', 'house').catch(() => null)).data?.more?.garden, p = home?.id && K.check.painting(await peek('azp-dollhouse', 'kv', home.id).catch(() => null), u.data.length, u.hairs.length);
  if (p) u.load(p);
  u.awake = true; u.g.scale.setScalar(s); u.homeYaw = u.yaw = u.wantYaw = -.62;
  let jump = 0; const TRICK = ['nod', 'hop', 'rear', 'shake'];
  return {
    g: u.g, H: 2.05 * s, W: 1.5 * s, unicorn: u, poke() { u.do(TRICK[jump++ % TRICK.length]); }, set held(v) { if (!v) u.do('hop'); },
    update(dt, y) { u.home.y += (y - u.home.y) * (1 - exp(-dt * 16)); u.update(dt, W.cam.position); },
    set y(v) { u.home.y = v; }, free() { out(W, u.g); },
  };
}
const out = (W, g) => { g.traverse(m => { if (m.isMesh) W.shadow.remove(m); }); g.removeFromParent(); };
let toyCode = null;
async function makeCameraToy(W, id) {
  const [save, toy] = await (toyCode ||= Promise.all([import('./camera/src/save.js'), import('./camera/src/toy.js')]));
  const rec = await look('azp-toycam').then(d => { if (!d) return null; d.close(); return save.readToy(id); }).catch(() => null);
  if (!rec?.png) return null;
  rec.eyes = (rec.eyes || []).map(e => ({ ...e, x: e.x * W.size / 1.95, y: e.y * W.size / 1.95 })); // the camera makes its toys 1.95 tall and notes the eyes in that measure
  const t = await toy.makeToy(W.film, rec, { eyes: W.eyes, shadow: W.shadow, size: W.size });
  let jump = 0; const TRICK = ['hop', 'wiggle', 'spin', 'dance'];
  t.ground = (x, z) => W.ground(x, z, t.g.position.y);
  return { g: t.g, H: t.H, W: t.W, toy: t, poke() { t.do(TRICK[jump++ % TRICK.length]); }, set held(v) { t.held = v; if (!v) t.do('hop'); }, update(dt) { t.look = W.cam.position; t.update(dt); }, free() { t.free(); }, set vx(v) { t.vx = v; } };
}

/* ---- who is here ---- */
export async function begin() {
  const W = await (window.__w ? valley() : house()), KEY = 'visit:' + W.name, { T } = W.film, here = [], ray = new T.Raycaster(), v2 = new T.Vector2(), v3 = new T.Vector3();
  const toRay = (x, y) => { W.cam.updateMatrixWorld(); ray.setFromCamera(v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), W.cam); return ray.ray; };
  const scr = p => { v3.copy(p).project(W.cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; };
  // the rectangle of a visitor on the screen, and how far a finger is from it
  const box = q => { const p = q.g.position.clone(), a = scr(p); p.y += q.H; const b = scr(p), h = max(20, a[1] - b[1]), w = h * q.W / q.H; return [a[0] - w / 2, b[1], a[0] + w / 2, a[1]]; };
  const away = (q, x, y) => { const [a, b, c, d] = box(q); return hypot(max(a - x, 0, x - c), max(b - y, 0, y - d)); };

  let sure = true;
  const keep = () => { if (sure) write({ [KEY]: { v: 1, list: here.map(q => ({ kind: q.kind, id: q.id, x: q.g.position.x, y: q.g.position.y, z: q.g.position.z })) } }); };
  const free = (p, me) => here.every(q => q === me || hypot(q.g.position.x - p[0], q.g.position.z - p[1], W.name === 'house' ? q.g.position.y - p[2] : 0) > W.near);
  const place = q => {
    const L = W.start ? W.start() : W.places.map(([x, y]) => W.keep(W.under(toRay(x * innerWidth, y * innerHeight)), q));
    const D = W.dolls?.() || [], room = p => min(9, ...D.map(d => hypot(d.x - p[0], (d.y - (p[2] || 0)) * .5)));
    const open = L.filter(p => free(p));
    return (open.length ? open : L).sort((a, b) => W.dolls ? room(b) - room(a) : 0)[0];
  };
  const coming = new Set();
  async function come(kind, id, at) {
    const name = kind + id;
    if (coming.has(name) || here.some(q => q.kind === kind && q.id === id)) return null;
    coming.add(name);
    try {
      const q = kind === 'toy' ? await makeCameraToy(W, id) : kind === 'doll' ? await makeDoll(W, id) : await makeUnicorn(W);
      if (!q) return null;
      Object.defineProperties(q, { kind: { value: kind }, id: { value: id } });
      const same = here.filter(o => o.kind === kind); if (same.length >= (kind === 'toy' ? MOST : 1)) leave(same[0]);
      const p = at ? [at.x, at.z, at.y] : place(q), y = W.ground(p[0], p[1], p[2] || 0); q.g.position.set(p[0], y + (at ? 0 : 1.3), p[1]); if ('y' in q) q.y = q.g.position.y;
      q.grow = at ? 1 : 0; q.size = q.g.scale.x; W.scene.add(q.g); here.push(q);
      if (!at) { q.poke(); W.hello(); keep(); }
      return q;
    } finally { coming.delete(name); }
  }
  function leave(q) { const i = here.indexOf(q); if (i < 0) return; here.splice(i, 1); try { q.free(); } catch (e) { console.info('leaving', e); } keep(); }

  /* every picture of the world; called from its own loop */
  JOIN.visit = { step(dt) {
    dt = min(dt, .05);
    for (const q of here) try {
      const p = q.g.position;
      q.g.visible = W.shown(q) || !!q.finger; for (const m of q.meshes ||= (() => { const L = []; q.g.traverse(m => { if (m.userData.shadow) L.push(m.userData.shadow); }); return L; })()) m.visible = q.g.visible;
      if (!q.g.visible) continue;
      if (q.want) { const k = 1 - exp(-dt * 18), x0 = p.x; p.x += (q.want[0] - p.x) * k; p.z += (q.want[1] - p.z) * k; if (W.name === 'house') p.y += (max(q.want[2] - q.H * .5, W.ground(p.x, p.z, q.want[2])) - p.y) * k; if ('vx' in q) q.vx = (p.x - x0) / max(dt, .001); }
      else if (W.name === 'valley') { const a = W.keep([p.x, p.z], q), k = 1 - exp(-dt * 4); if (hypot(a[0] - p.x, a[1] - p.z) > .02) { p.x += (a[0] - p.x) * k; p.z += (a[1] - p.z) * k; } } // Rexie walks by: it makes room
      if (q.grow < 1) { q.grow = min(1, q.grow + dt * 2.6); const g = q.grow; q.g.scale.setScalar(q.size * (g < 1 ? 1 + .25 * Math.sin(g * 9) * (1 - g) : 1) * min(1, g * 3 + .05)); }
      q.update(dt, W.ground(p.x, p.z, p.y) + (q.want && W.name === 'valley' ? .3 : 0));
    } catch (e) { if (!q.told) { q.told = 1; console.warn('visitor', e); } }
    look2();
  } };

  /* ---- fingers: on a visitor, or up to 95 dots beside it when nothing else is meant ---- */
  const cv = document.getElementById('world'); let f = null;
  const at = (x, y) => {
    let best = null, d = 1e9;
    for (const q of here) { if (!q.g.visible) continue; const e = away(q, x, y) + (q.g.position.distanceTo(W.cam.position) * .001); if (e < d) { d = e; best = q; } }
    if (!best) return null;
    if (d < 1) { if (best.toy) { const h = best.toy.pick(toRay(x, y)); if (!h?.on && W.taken(x, y)) return null; } return best; }
    return d < (W.others ? 40 : 95) && !W.taken(x, y) ? best : null;
  };
  addEventListener('pointerdown', e => {
    if (e.target !== cv || f || !here.length || !W.playing()) return;
    const q = at(e.clientX, e.clientY); if (!q) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const p = scr(q.g.position); f = q.finger = { id: e.pointerId, q, x: e.clientX, y: e.clientY, dx: p[0] - e.clientX, dy: p[1] - e.clientY, far: 0, t: performance.now() };
    try { cv.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ }
  }, true);
  const over = (x, y) => { const r = button.getBoundingClientRect(); return hypot(max(r.left - x, 0, x - r.right), max(r.top - y, 0, y - r.bottom)) < 46; };
  addEventListener('pointermove', e => {
    if (f?.id !== e.pointerId) return;
    e.stopImmediatePropagation();
    const q = f.q; f.far = max(f.far, hypot(e.clientX - f.x, e.clientY - f.y)); if (f.far < 14) return;
    if (!q.want) { q.held = true; W.up(); button.classList.add('home'); }
    q.want = W.name === 'house' ? W.under(toRay(e.clientX, e.clientY)) : W.keep(W.under(toRay(e.clientX + f.dx, e.clientY + f.dy)), q);
    button.classList.toggle('on', over(e.clientX, e.clientY));
  }, true);
  const up = e => {
    if (f?.id !== e.pointerId) return;
    e.stopImmediatePropagation();
    const { q } = f; f = q.finger = null; button.classList.remove('home', 'on');
    if (!q.want) { q.poke(); W.pop(); return; }
    const w = q.want; q.want = null; q.held = false;
    if (e.type === 'pointerup' && over(e.clientX, e.clientY)) { leave(q); W.pop(); say('bye'); return; }
    const p = W.keep([...w], q); if (W.name === 'house') { for (let i = 0; i < 8 && !free(p, q); i++) { p[0] += (i % 2 ? -1 : 1) * W.near * (i + 1) * .6; W.keep(p, q); } q.g.position.set(p[0], max(q.g.position.y, p[2]), p[1]); }
    W.down(); keep(); setTimeout(keep, 700);
  };
  addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);

  /* ---- the button and the list ---- */
  let voice = null; const say = n => { try { if (W.busy() || !JOIN.loud()) return; voice?.pause(); voice = new Audio(`../audio/${n}.m4a`); voice.volume = JOIN.loud(); voice.play().catch(() => { }); } catch { /* no voice then */ } };
  const button = document.createElement('button'); button.id = 'visit'; button.type = 'button'; button.hidden = true;
  button.innerHTML = '<svg viewBox="0 0 48 48"><circle cx="16" cy="17" r="8" fill="#ffb84d"/><circle cx="10" cy="10" r="4" fill="#ffb84d"/><circle cx="22" cy="10" r="4" fill="#ffb84d"/><path d="M4 41q0-15 12-15t12 15z" fill="#ffb84d"/><circle cx="33" cy="20" r="7" fill="#ff8fb6"/><path d="M22 41q1-13 11-13t11 13z" fill="#ff8fb6"/><g fill="#5a3524"><circle cx="13.500" cy="16.500" r="1.500"/><circle cx="18.500" cy="16.500" r="1.500"/><circle cx="31" cy="20" r="1.400"/><circle cx="35.500" cy="20" r="1.400"/></g></svg><svg class="h" viewBox="0 0 48 48"><path d="M6 24 24 8l18 16v17q0 3-3 3H9q-3 0-3-3z" fill="#ffd257"/><path d="M4 25 24 7l20 18" fill="none" stroke="#f2645a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 44V33q0-5 5-5t5 5v11z" fill="#a8643a"/></svg><span>Visitors</span><span class="h">Go home</span>';
  const panel = document.createElement('div'); panel.id = 'visits'; panel.hidden = true; panel.innerHTML = '<h2>Who comes to visit?</h2><div></div><button type="button" class="shut"><svg viewBox="0 0 48 48"><path d="M12 12l24 24M36 12 12 36" stroke="#e8604f" stroke-width="8" stroke-linecap="round"/></svg><span>Close</span></button>';
  document.body.append(button, panel);
  const fresh = document.getElementById('fresh'); let has = W.others, was = '';
  const look2 = () => { const hide = !has || !W.button() || !panel.hidden, low = W.name === 'house' && fresh && !fresh.hidden, s = hide + '' + low; if (s === was) return; was = s; button.hidden = hide; button.classList.toggle('low', low); };
  let urls = [], opened = 0; const close = () => { panel.hidden = true; for (const u of urls) URL.revokeObjectURL(u); urls = []; };
  const toys = async () => { const d = await look('azp-toycam').catch(() => null); if (!d) return []; d.close(); const [save] = await (toyCode ||= Promise.all([import('./camera/src/save.js'), import('./camera/src/toy.js')])); return (await save.readToys().catch(() => [])).reverse(); };
  async function open() {
    const L = await toys(), row = panel.querySelector('div'), tile = (kind, id, src, name) => {
      const b = document.createElement('button'), q = here.find(q => q.kind === kind && q.id === id); b.type = 'button'; b.className = q ? 'here' : ''; b.dataset.who = kind + ':' + id;
      const i = document.createElement('img'); i.src = src; i.alt = ''; i.draggable = false; const s = document.createElement('span'); s.textContent = q ? 'Go home' : name; b.append(i, s);
      b.onclick = async () => { if (performance.now() - opened < 350) return; close(); W.pop(); if (q) { leave(q); say('bye'); return; } try { if (!await come(kind, id)) console.info('not there any more', id); } catch (e) { console.warn('visit', e); } };
      return b;
    };
    close();
    row.replaceChildren(...(W.others ? [...Object.keys(DOLLS).map(id => tile('doll', id, `../pics/visit-${id}.webp`, DOLLS[id])), tile('unicorn', 'unicorn', '../pics/visit-unicorn.webp', 'Unicorn')] : []), ...L.slice(0, 24).map(t => { const u = URL.createObjectURL(new Blob([t.png], { type: 'image/png' })); urls.push(u); return tile('toy', t.id, u, 'My toy'); }));
    panel.hidden = false; row.scrollTop = 0; opened = performance.now(); say('visit');
  }
  button.addEventListener('click', () => { W.pop(); open(); });
  panel.addEventListener('click', e => { if (performance.now() - opened > 350 && (e.target === panel || e.target.closest('.shut'))) close(); });

  /* ---- those who were here before ---- */
  let all = {}; try { all = await readAll(); } catch (e) { sure = false; console.info('visits cannot be read now', e); } // not readable: nothing is written over it
  const old = all[KEY]; let list = [];
  if (old !== undefined) { const L = Array.isArray(old?.list) ? old.list : []; list = L.filter(good); if (old?.v !== 1 || list.length !== L.length || !Array.isArray(old?.list)) await write(aside(all, KEY)); }
  if (!W.others) has = (await toys()).length > 0;
  const n = { toy: 0, doll: 0, unicorn: 0 };
  for (const q of list) if (n[q.kind]++ < (q.kind === 'toy' ? MOST : 1) && (W.others || q.kind === 'toy')) try { await come(q.kind, q.id, q); } catch (e) { console.warn('visit', e); }
  Object.assign(JOIN.visit, { here, come, leave, open, box, keep, W, ready: true });
}
