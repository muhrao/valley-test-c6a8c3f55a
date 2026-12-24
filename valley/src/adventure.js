// Plays an adventure from its script. An adventure is data (src/adv/<name>.story.js) and things (src/adv/<name>.js); how to add one is in ADVENTURES.md.
// Progress is kept scene by scene: leaving or closing the page in the middle goes on from the start of the same scene.
// The voices and sculpted models of an adventure live in a file of their own (adv-<name>.js). It is read, and its things are built, only when he starts it; afterwards they are thrown away.
import { openBook } from './book.js'; import { clipsOf } from './clips.js'; import { T } from './film.js';
const GONE = Symbol('stopped'), PACK = window.RexiePacks ??= {}, asked = {};
const fetchPack = id => PACK[id] ? Promise.resolve(PACK[id]) : asked[id] ??= JOIN.pack(id).then(p => PACK[id] = p, e => { delete asked[id]; throw e; });
export function makeAdventures(list, c) { const { A, R, S, M, J, story, line, after } = c, out = { on: null, word: null, hand: null, log: [], shot: null, home: c.home, times: {} }, props = {}, groups = {}, traces = {}; let run = 0;
  const peek = a => M.adv?.[a.id] || { s: 0, n: 0 }, mem = a => (M.adv ??= {})[a.id] ??= { s: 0, n: 0 }, play = a => a.plays[peek(a).n % a.plays.length];
  /* ---- building and clearing away ---- */
  const build = async a => { if (props[a.id]) return; const p = await fetchPack(a.id); if (props[a.id]) return; const t0 = performance.now(), g = new T.Group(); c.G.add(g); groups[a.id] = g; A.add(p.clips); props[a.id] = a.props({ ...c, G: g, models: p.models, keepsake: () => mem(a), adv: out }); rest(a); props[a.id].warm?.(true); c.look(); props[a.id].warm?.(false); out.times[a.id] = Math.round(performance.now() - t0); };
  const free = a => { const g = groups[a.id]; if (!g) return; props[a.id].free?.(); const seen = new Set(), rid = o => { if (o?.dispose && !seen.has(o)) { seen.add(o); o.dispose(); } }; g.traverse(o => { if (o.userData.shadow) { c.shadow.remove(o); delete o.userData.shadow; } rid(o.geometry); for (const m of [o.material].flat()) if (m) { for (const u of Object.values(m.uniforms || {})) if (u.value?.isTexture && u.value.userData.own) rid(u.value); rid(m); } if (o.skeleton) rid(o.skeleton); }); c.G.remove(g); delete props[a.id]; delete groups[a.id]; };
  /* what he sees when no story is playing: untouched, or the way the last ending left it */
  const rest = a => props[a.id]?.set(peek(a).n > 0 ? a.after : a.before);
  /* one small thing each finished story leaves in the valley for good */
  const trace = () => { for (const a of list) { const o = traces[a.id]; if (o) { c.G.remove(o); o.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); delete traces[a.id]; } if (a.trace && peek(a).n > 0 && out.on !== a) { const q = a.trace(peek(a), c); if (q) { traces[a.id] = q; c.G.add(q); } } } };
  out.restore = () => { for (const a of list) rest(a); trace(); }; out.half = a => peek(a).s > 0; out.anyHalf = () => list.some(out.half); out.list = list; out.props = props; out.free = free; out.traces = traces;
  /* the shelf: the first story, and every one whose neighbour he has finished */
  out.reached = () => list.filter((a, i) => !i || peek(list[i - 1]).n > 0 || peek(a).n > 0 || peek(a).s > 0); out.done = a => peek(a).n > 0;
  /* for the tests: the things of one adventure in place, without the script */
  out.stage = async (id, set, shot, at) => { const a = list.find(a => a.id === id); await build(a); for (const b of list) if (groups[b.id]) groups[b.id].visible = b === a; props[id].set(set); out.shot = shot ? a.shots[shot] : null; S.seq = 'adv'; S.adv = true; const h = at || a.rexie || c.home; R.g.position.x = h[0]; R.g.position.z = h[1]; return props[id]; };
  out.settle = () => { for (const a of list) if (a.stay) build(a).then(() => { if (out.on && out.on !== a && groups[a.id]) groups[a.id].visible = false; }).catch(() => { }); };
  const sleep = s => new Promise(ok => after(s, ok)), until = (f, max = 14) => new Promise(ok => { const t = () => f() || (max -= .05) < 0 ? ok() : after(.05, t); t(); });
  const say = async (n, o) => { A.say(n, null, o); await until(() => !A.has(n)); }; /* a cut-off line never blocks the story */
  /* the small language of the script */
  const DO = {
    say: n => say(n), also: n => { A.say(n, null, { cut: false }); }, wait: s => sleep(s), rexie: (n, s) => { if (s) { R.pointFor = s; } R.do(n); },
    walk: (x, z) => new Promise(ok => { R.act = null; const p = x === 'home' ? out.home : [x, z]; let done = false; const f = () => { if (!done) { done = true; R.wantYaw = .26; ok(); } }; R.go(...p, f); after(9, f); }), turn: y => { R.wantYaw = y; },
    shot: n => { out.shot = n ? out.on.shots[n] : null; }, look: n => { const p = props[out.on.id].at?.(n); if (p) c.lookAt(p, 4); },
    do: async (n, ...a) => { const s = props[out.on.id].do[n](...a); if (s) await sleep(s); },
    /* he hears, picks, slides and writes a word ('all'), slides and writes it ('slide'), or only writes it ('write') */
    word: (w, how = 'all') => new Promise(ok => { out.word = w; out.done1 = ok; S.seq = null; S.asked = true; c.unhelp(); story.close = 0; story.shrink = 1; c.clearFly(); story.start(w, 0, how === 'all' ? 'pick' : how); if (how === 'all') c.askPick(); else if (how === 'slide') A.say('slide'); else { A.say('now'); A.say('l_' + w[0], null, { cut: false }); } c.ui(); }),
    /* he reads a word nobody else can read */
    read: w => new Promise(ok => { out.word = w; out.reading = true; out.done1 = ok; S.seq = null; S.asked = true; c.unhelp(); story.close = 0; story.shrink = 1; c.clearFly(); story.start(w, 0, 'slide'); A.say('slide'); c.ui(); }),
    /* he reads a whole sentence; the next step of the script makes it happen */
    line: async (text, clips, whole) => { S.seq = null; S.asked = true; c.unhelp(); await say('h_line'); await new Promise(ok => { line.onWord = n => A.say(n, null, { cut: false }); line.onDone = ok; line.start(text, clips); c.ui(); }); S.seq = 'adv'; A.chime(1); R.do('clap'); await until(() => !A.busy(), 3); await say(whole); await sleep(.5); line.stop(); },
    /* something he does with his finger that is neither writing nor reading: the things decide what. clip = what is said, and said again when he is stuck */
    hand: (n, clip) => new Promise(ok => { const H = props[out.on.id].hands[n]; S.seq = null; S.asked = true; c.unhelp(); Object.assign(H, { on: true, busy: false, touching: false, held: false, say: clip, t: 0 }); H.done = () => { if (!H.on) return; H.on = false; out.hand = null; S.seq = 'adv'; c.ui(); ok(); }; out.hand = H; H.start?.(); if (clip) A.say(clip, null, { cut: !A.rexie() }); c.ui(); }),
    book: async n => { const me = run, a = out.on; A.say(a.bookLine); await until(() => !A.busy(), 6); if (me !== run) return; const m = mem(a); m.n++; m.s = 0; c.keep(); await sleep(.5); JOIN.go('books', { book: n }); await new Promise(() => { }); /* this page ends here */ }
  };
  async function go(a) { const me = ++run, m = mem(a), P = play(a); out.on = a; out.log = []; S.seq = 'adv'; S.adv = true; R.act = null; R.goal = null; if (m.s >= P.length) m.s = 0; c.ui();
    try { await build(a); if (me !== run) return free0(a); } catch (e) { if (me === run) { end(); c.tell('This story is not on the tablet yet. Please open the valley once with internet.'); } return; }
    for (const b of list) if (b !== a && groups[b.id]) groups[b.id].visible = false; groups[a.id].visible = true; trace(); A.prep(clipsOf(a));
    try { props[a.id].set(P[m.s].set); for (; m.s < P.length; m.s++) { const sc = P[m.s]; out.scene = sc.id; out.home = sc.rexie || a.rexie || c.home; if (sc.shot) out.shot = a.shots[sc.shot]; c.keep(); if (Math.hypot(R.g.position.x - out.home[0], R.g.position.z - out.home[1]) > .6) { await DO.walk('home'); if (me !== run) throw GONE; } for (const [verb, ...arg] of sc.steps) { out.log.push([verb, ...arg].join(' ')); await DO[verb](...arg); if (me !== run) throw GONE; if (verb === 'word' || verb === 'read' || verb === 'hand') S.seq = 'adv'; } }
      m.n++; m.s = 0; c.keep(); end(); leave(a); } catch (e) { if (e !== GONE) { console.error(e); if (me === run) out.stop(); } } }
  const free0 = a => { if (!a.stay && out.on !== a) free(a); };
  /* the things of a finished story go away; the ones that live in the valley come back */
  const leave = a => { if (a.stay) rest(a); else free(a); for (const b of list) if (groups[b.id]) { groups[b.id].visible = true; if (b !== a) rest(b); } trace(); c.goHome(); };
  const end = () => { out.on = null; out.word = null; out.hand = null; out.reading = false; out.shot = null; out.home = c.home; S.seq = null; S.adv = false; R.danceFor = 0; c.ui(); };
  out.start = id => { const a = list.find(a => a.id === id) || list[0]; if (out.on) return; c.reset(); go(a); };
  /* leave it for later: the world goes back to rest, the scene is remembered */
  out.stop = () => { const a = out.on; if (!a) return; run++; if (out.hand) { out.hand.on = false; out.hand.cancel?.(); } c.reset(); story.stop(); line.stop(); A.hush(); R.act = null; R.goal = null; R.then = null; end(); if (groups[a.id]) leave(a); else c.goHome(); };
  /* the word is written, or read */
  out.wrote = () => { const f = out.done1; out.word = null; out.reading = false; out.done1 = null; f?.(); };
  const live = () => list.filter(a => props[a.id] && groups[a.id].visible);
  out.update = (dt, t) => { if (out.hand) { out.hand.t += dt; out.hand.update?.(dt, t); } for (const a of live()) props[a.id].update(dt, t); }; out.tap = (x, y) => live().some(a => (!out.on || out.on === a) && props[a.id].tap?.(x, y, !!out.on)); out.at = w => props[out.on.id].at(w); out.faces = () => out.on && props[out.on.id]?.faces?.() || [];
  return out; }
