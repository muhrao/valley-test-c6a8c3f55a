// A record for each child of what he or she knows: letters written, letter sounds, words, numbers.
// The games keep one record for the whole tablet. Here is counted what is new in them since the last look, and that is
// given to the child who was playing. The games' own records are only read. What was learned while nobody had chosen a
// picture waits under 'open'; a grown-up can give it to a child.
import { peek, readAll, write, aside } from './own.js';
import { mendValley, mendBooks } from './mend.js';

export const KIDS = ['fox', 'bunny', 'lion', 'duck', 'whale', 'owl'];
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), isKid = k => KIDS.includes(k);
const NAME = /^(letter|sound|word|number):[a-z0-9']{1,20}$/, isCount = n => Number.isInteger(n) && n > 0 && n <= 1e6;
const sum = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };

// what the games' records say right now: { 'sound:s': 4, ... }
export async function games() {
  const o = {}, add = (k, n) => { if (NAME.test(k) && isCount(n)) o[k] = (o[k] || 0) + n; };
  const valley = mendValley(await peek('rexie-valley-2', 'world', 'now')).data, books = mendBooks(await peek('rexie-books-1', 'world', 'now')).data, stomp = await peek('azp-stomp', 'kv', 'home');
  if (valley) {
    [...'sun'].slice(0, valley.day ? 3 : valley.letters).forEach(c => add('letter:' + c, 1));
    if (valley.day) add('word:sun', 1);
    for (const [w, n] of Object.entries(valley.words)) { add('word:' + w, n); for (const c of w) add('letter:' + c, n); }
  }
  for (const [w, q] of Object.entries(books?.words || {})) add('word:' + w.toLowerCase(), q.slid);
  for (const n of Object.keys(books?.nums?.known || {})) add('number:' + n, 1);
  if (isObject(stomp?.know)) for (const [k, n] of Object.entries(stomp.know)) add((k.length <= 2 ? 'sound:' : 'word:') + k, n);
  return o;
}

/* ---- the stored records, looked at piece by piece ---- */
function counts(v, bad) { if (v === undefined) return {}; if (!isObject(v)) { bad.push(1); return {}; } const o = {}; for (const k of Object.keys(v)) if (NAME.test(k) && isCount(v[k])) o[k] = v[k]; else bad.push(k); return o; }
async function load() {
  const all = await readAll(), extra = {}, know = {}, look = (key, f) => { const bad = [], r = f(all[key], bad); if (bad.length) { Object.assign(extra, aside(all, key), { [key]: r }); console.info('left out of', key, bad.slice(0, 5).join()); } return r; };
  const kids = look('kids', (v, bad) => {
    if (v === undefined) return { list: [], now: null };
    if (!isObject(v)) { bad.push('all'); return { list: [], now: null }; }
    const list = Array.isArray(v.list) ? [...new Set(v.list.filter(isKid))] : []; if (!Array.isArray(v.list) || list.length !== v.list.length) bad.push('list');
    const now = list.includes(v.now) ? v.now : null; if (now === null && v.now !== null && v.now !== undefined) bad.push('now');
    return { list, now };
  });
  for (const id of ['open', ...KIDS]) know[id] = look('know:' + id, counts);
  // a child whose picture was lost from the list, but who has a record, is put back
  for (const id of KIDS) if (Object.keys(know[id]).length && !kids.list.includes(id)) kids.list.push(id);
  let seen = look('seen', counts);
  if (all.seen === undefined || extra.seen) { seen = Object.values(know).reduce(sum, {}); if (extra.seen) extra.seen = seen; }
  return { kids, know, seen, extra };
}

// gives what is new to the child who was playing. { kids, know } as they are afterwards; what cannot be written now is new again next time
let line = Promise.resolve();
const inTurn = f => line = line.then(f, f);
export const settle = (change) => inTurn(async () => {
  const s = await load(), rows = s.extra, who = s.kids.now || 'open';
  let now = null;
  try { now = await games(); } catch (e) { console.info('the games cannot be read now', e); }
  if (now) {
    const more = {};
    for (const k in now) { const n = now[k] - (s.seen[k] || 0); if (n > 0) more[k] = n; }
    if (Object.keys(more).length) rows['know:' + who] = s.know[who] = sum(s.know[who], more);
    if (JSON.stringify(now) !== JSON.stringify(s.seen)) rows.seen = now;
  }
  if (change) change(s, rows);
  s.ok = Object.keys(rows).length ? await write(rows) : true;
  return s;
});
const keepKids = (s, rows) => { rows.kids = { list: s.kids.list, now: s.kids.now }; };
export const choose = id => settle((s, rows) => { if (!isKid(id)) return; if (!s.kids.list.includes(id)) s.kids.list.push(id); s.kids.now = id; keepKids(s, rows); });
// the grown-up: one more picture; the waiting progress belongs to this child; a child whose record is empty is taken off the list
export const addKid = id => settle((s, rows) => { if (isKid(id) && !s.kids.list.includes(id)) { s.kids.list.push(id); keepKids(s, rows); } });
export const giveOpen = id => settle((s, rows) => { if (!s.kids.list.includes(id)) return; rows['know:' + id] = s.know[id] = sum(s.know[id], s.know.open); rows['know:open'] = s.know.open = {}; });
export const removeKid = id => settle((s, rows) => { rows['know:open'] = s.know.open = sum(s.know.open, s.know[id] || {}); rows['know:' + id] = s.know[id] = {}; s.kids.list = s.kids.list.filter(k => k !== id); if (s.kids.now === id) s.kids.now = null; keepKids(s, rows); });

// [[title, text], ...] for the grown-up corner
export function inWords(c) {
  const of = kind => Object.entries(c).filter(([k]) => k.startsWith(kind + ':')).map(([k, n]) => [k.slice(kind.length + 1), n]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const list = (kind, most = 40) => { const L = of(kind); return L.slice(0, most).map(x => x[0]).join(', ') + (L.length > most ? ' and ' + (L.length - most) + ' more' : ''); };
  return [['Letters written', list('letter')], ['Letter sounds found', list('sound')], ['Words read or written', list('word')], ['Numbers known', of('number').map(x => +x[0]).sort((a, b) => a - b).join(', ')]].map(([t, x]) => [t, x || 'none yet']);
}
export const some = c => Object.keys(c).length > 0;
