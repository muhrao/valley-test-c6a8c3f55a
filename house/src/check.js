// Checks what comes back from the tablet before the house uses it: type, length and range of every piece. A bad piece is left out, the rest stays.
import { DRESS, CROWNS, SHOES } from './clothes.js'; import { STYLES } from './hair.js';
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, num = (v, a, b) => typeof v === 'number' && v >= a && v <= b, colour = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const drawnId = v => typeof v === 'string' && /^d:\w{1,30}$/.test(v), paintedId = v => typeof v === 'string' && /^u:\w{1,30}$/.test(v); export { paintedId };
const strokes = L => Array.isArray(L) && L.length > 0 && L.length <= 20000 && L.every(s => isObject(s) && colour(s.c) && num(s.w, .001, 2) && Array.isArray(s.p) && s.p.length > 0 && s.p.length <= 2000 && s.p.every(p => Array.isArray(p) && p.length === 2 && num(p[0], -50, 50) && num(p[1], -50, 50)));
/* one drawn dress. key: the name it is stored under; a record that says it is another one could overwrite that one */
export const drawing = (r, key) => isObject(r) && r.id === key && drawnId(key) && has(DRESS, r.n) && strokes(r.strokes) ? { id: r.id, n: r.n, strokes: r.strokes, bg: colour(r.bg) ? r.bg : '#fffaf2', k: num(r.k, .05, 10) ? r.k : .5, t: num(r.t, 0, 1e14) ? r.t : 0 } : null;
/* one painted unicorn. size: how many numbers her coat has, hairs: how many locks */
export const painting = (o, size, hairs) => isObject(o) && o.d instanceof Uint8Array && o.d.length === size ? { d: o.d, h: Array.isArray(o.h) && o.h.length <= hairs ? o.h.map(c => colour(c) ? c : null) : [], horn: colour(o.horn) ? o.horn : null, awake: o.awake === true, t: num(o.t, 0, 1e14) ? o.t : 0 } : null;
/* 'house': who is where, wearing what. bad: the pieces that were left out */
export function house(o) {
  const bad = []; if (o === undefined || o === null) return { data: null, bad }; if (!isObject(o)) return { data: null, bad: ['house'] };
  const no = (w, v) => { bad.push(w); return v; }, or = (v, ok, other, w) => v === undefined || v === null ? other : ok(v) ? v : no(w, other), day = v => whole(v, 0, 99999999), count = v => whole(v, 0, 100000), flag = v => typeof v === 'boolean' || v === 0 || v === 1;
  const one = (q, w) => { if (!isObject(q)) return no(w, undefined); const e = isObject(q.wear) ? q.wear : q.wear === undefined ? {} : no(w + '.wear', {}), h = e.hair, a = q.art;
    const art = a === null || a === undefined ? null : isObject(a) && whole(a.gift, 0, 100000) ? { gift: a.gift } : isObject(a) && drawnId(a.id) ? { id: a.id } : isObject(a) && strokes(a.strokes) ? { strokes: a.strokes } : no(w + '.art', null);
    return { room: or(q.room, v => typeof v === 'string' && /^[a-z]{1,12}$/.test(v) && v !== 'constructor', null, w + '.room'), slot: or(q.slot, v => whole(v, 0, 20), -1, w + '.slot'), dirty: or(q.dirty, v => num(v, 0, 10), 0, w + '.dirty'), art,
      wear: { dress: or(e.dress, v => v === 'pyjama' || has(DRESS, v), null, w + '.dress'), crown: or(e.crown, v => has(CROWNS, v), null, w + '.crown'), shoes: or(e.shoes, v => has(SHOES, v), null, w + '.shoes'), hair: or(h, v => isObject(v) && has(STYLES, v.style) && colour(v.h1) && colour(v.h2) && (v.rib === undefined || colour(v.rib)) && (v.i === undefined || whole(v.i, 0, 50)), null, w + '.hair') } }; };
  const dolls = {}; if (o.dolls !== undefined && !isObject(o.dolls)) no('dolls'); if (isObject(o.dolls)) for (const id of ['mimi', 'sasa', 'tut', 'bibi']) if (Object.hasOwn(o.dolls, id)) { const d = one(o.dolls[id], id); if (d) dolls[id] = d; }
  const M = isObject(o.more) ? o.more : o.more === undefined ? {} : no('more', {}), room = n => { const v = Object.hasOwn(M, n) ? M[n] : undefined; return v === undefined || v === null ? null : isObject(v) ? v : no(n, null); }, more = {}; let r;
  if (r = room('dress')) more.dress = { day: or(r.day, day, 0, 'dress.day'), n: or(r.n, v => whole(v, 0, 1500), 0, 'dress.n'), wait: or(r.wait, flag, false, 'dress.wait') };
  if (r = room('garden')) more.garden = { id: or(r.id, paintedId, null, 'garden.id'), day: or(r.day, day, 0, 'garden.day'), n: or(r.n, count, 0, 'garden.n'), shut: or(r.shut, flag, false, 'garden.shut'), ...(r.d ? { d: r.d, h: r.h, horn: r.horn, awake: r.awake } : {}) };
  if (r = room('bed')) more.bed = { q: or(r.q, v => Array.isArray(v) && v.length <= 8 && v.every(x => flag(x) || num(x, 0, 1)), [], 'bed.q') };
  if (r = room('tea')) more.tea = { N: or(r.N, v => v === 3 || v === 5, 3, 'tea.N'), rex: or(r.rex, flag, 0, 'tea.rex'), full: or(r.full, v => Array.isArray(v) && v.length <= 8 && v.every(flag), [], 'tea.full') };
  return { data: { v: 2, last: or(o.last, v => typeof v === 'string' && has(dolls, v), undefined, 'last'), dolls, more }, bad };
}
