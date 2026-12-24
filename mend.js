// Reads a saved record piece by piece: every piece must have the right type, length and range. Only a bad piece is left out.
// Before anything is written again, an untouched copy of a damaged record is put aside in the same database under 'damaged-1' to 'damaged-5'.
// Used by the valley, the race and the books, whose saves are one record each.

/* ---- small tests ---- */
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
const isNumber = (v, low, high) => typeof v === 'number' && v >= low && v <= high; // false for NaN and Infinity
const isWhole = (v, low, high) => Number.isInteger(v) && v >= low && v <= high;
const isDay = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v));
const isId = v => isWhole(v, 0, 1e15) || typeof v === 'string' && /^[\w-]{1,40}$/.test(v);

/* ---- a list of what was left out, and helpers that write to it ---- */
class Mender {
  bad = [];
  no(where) { this.bad.push(where); }
  // a number, or what to use instead. A value that was never saved is not damage.
  whole(v, low, high, instead, where) { if (v === undefined) return instead; if (isWhole(v, low, high)) return v; this.no(where); return instead; }
  // a list: the good items stay, in order; at most 'most' of them
  list(v, most, good, where) {
    if (v === undefined) return [];
    if (!Array.isArray(v)) { this.no(where); return []; }
    const out = [];
    for (let i = 0; i < v.length && out.length < most; i++) { const item = good(v[i], where + '[' + i + ']'); if (item === undefined) this.no(where + '[' + i + ']'); else out.push(item); }
    return out;
  }
  // names and values: only names of the right kind, so '__proto__' and its like can never get in
  map(v, name, good, where) {
    const out = {};
    if (v === undefined) return out;
    if (!isObject(v)) { this.no(where); return out; }
    for (const k of Object.keys(v)) {
      const item = name.test(k) ? good(v[k], where + '.' + k) : undefined;
      if (item === undefined) this.no(where + '.' + k.slice(0, 30)); else out[k] = item;
    }
    return out;
  }
}

/* ---- drawings made of strokes: [[ [x, y], ... ], ... ] ---- */
const isStrokes = S => Array.isArray(S) && S.length > 0 && S.length <= 600 && S.every(s => Array.isArray(s) && s.length > 0 && s.length <= 6000 && s.every(p => Array.isArray(p) && p.length === 2 && isNumber(p[0], -100, 100) && isNumber(p[1], -100, 100)));
const isInks = (L, S) => Array.isArray(L) && L.length === S.length && L.every(i => isWhole(i, 0, 5));

// What an adventure left half done: small plain values only.
function plain(v, depth = 0) {
  if (typeof v === 'boolean' || isNumber(v, -1e6, 1e6) || typeof v === 'string' && v.length <= 40) return true;
  if (depth > 4 || !v || typeof v !== 'object') return false;
  if (Array.isArray(v)) return v.length <= 1000 && v.every(x => plain(x, depth + 1));
  return Object.keys(v).length <= 30 && Object.keys(v).every(k => /^[a-z]\w{0,20}$/i.test(k) && k !== 'constructor' && plain(v[k], depth + 1));
}

/* ---- the valley ---- */
export function mendValley(d) {
  const m = new Mender();
  if (!isObject(d) || d.v !== 2) return { data: null, bad: ['all'] };
  const data = {
    v: 2,
    day: d.day === true,
    letters: m.whole(d.letters, 0, 3, 0, 'letters'),
    met: m.whole(d.met, 0, 1e6, 0, 'met'),
    words: m.map(d.words, /^(nut|mud|hut)$/, v => isWhole(v, 0, 1e6) ? v : undefined, 'words'),
    adv: m.map(d.adv, /^[a-z]{2,12}$/, (v, where) => {
      if (!isObject(v)) return undefined;
      const a = { s: m.whole(v.s, 0, 20, 0, where + '.s'), n: m.whole(v.n, 0, 1e6, 0, where + '.n') };
      if (v.x !== undefined && v.x !== null) { if (isObject(v.x) && plain(v.x)) a.x = v.x; else m.no(where + '.x'); }
      return a;
    }, 'adv'),
    album: m.list(d.album, 300, r => isObject(r) && isId(r.id) && ['walk', 'swim', 'fly'].includes(r.k) && isStrokes(r.S) && isInks(r.i, r.S) ? r : undefined, 'album'),
  };
  if (d.day !== undefined && typeof d.day !== 'boolean') m.no('day');
  return { data, bad: m.bad };
}

/* ---- the race ---- */
export function mendRace(d) {
  const m = new Mender();
  if (!isObject(d) || d.v !== 1) return { data: null, bad: ['all'] };
  return { data: { v: 1, album: m.list(d.album, 300, r => isObject(r) && isId(r.id) && isStrokes(r.S) && isInks(r.inks, r.S) && (r.size === undefined || isNumber(r.size, 0, 100)) ? r : undefined, 'album') }, bad: m.bad };
}

/* ---- the books ---- */
export function mendBooks(d) {
  const m = new Mender();
  if (!isObject(d) || d.v !== 1) return { data: null, bad: ['all'] };
  const NUMBER = /^(\d|1\d|20)$/;
  const tries = (v, where) => Array.isArray(v) ? m.list(v, 20, t => Array.isArray(t) && t.length === 2 && isWhole(t[0], 0, 1) && isDay(t[1]) ? t : undefined, where) : undefined;
  const data = {
    v: 1,
    books: m.map(d.books, /^\d{1,2}$/, (v, where) => isObject(v) ? {
      page: m.whole(v.page, 0, 99, 0, where + '.page'),
      done: m.map(v.done, /^\d{1,2}$/, x => x === 1 || x === true ? 1 : undefined, where + '.done'),
      finished: m.whole(v.finished, 0, 1e6, 0, where + '.finished'),
    } : undefined, 'books'),
    words: m.map(d.words, /^[a-z']{1,20}$/i, (v, where) => isObject(v) ? { slid: m.whole(v.slid, 0, 1e6, 0, where + '.slid'), help: m.whole(v.help, 0, 1e6, 0, where + '.help') } : undefined, 'words'),
    nums: {},
    art: m.list(d.art, 600, s => isObject(s) && isWhole(s.c, 0, 4) && Array.isArray(s.p) && s.p.length >= 2 && s.p.length <= 2000 && s.p.length % 2 === 0 && s.p.every(v => isNumber(v, 0, 1000)) ? s : undefined, 'art'),
  };
  /* what is missing here is filled in by numbers.js itself */
  const n = d.nums, N = data.nums;
  if (n !== undefined && !isObject(n)) m.no('nums');
  if (isObject(n)) {
    for (const k of ['finds', 'makes', 'writes', 'counts', 'hops']) if (n[k] !== undefined) N[k] = m.map(n[k], NUMBER, tries, 'nums.' + k);
    if (n.known !== undefined) N.known = m.map(n.known, NUMBER, v => isObject(v) && isDay(v.day) && (v.back === undefined || isDay(v.back)) ? v : undefined, 'nums.known');
    if (n.step !== undefined) N.step = m.map(n.step, NUMBER, v => isObject(v) && isWhole(v.s, 0, 9) && isWhole(v.ok, 0, 1e6) && isWhole(v.bad, 0, 1e6) ? v : undefined, 'nums.step');
    if (n.takes !== undefined) N.takes = m.list(n.takes, 10, t => Array.isArray(t) && t.length === 3 && isWhole(t[0], 0, 1) && isDay(t[1]) && /^\d{1,2}-\d{1,2}$/.test(t[2]) ? t : undefined, 'nums.takes');
    if (n.rounds !== undefined) N.rounds = m.whole(n.rounds, 0, 1e6, 0, 'nums.rounds');
    // a small group of numbers: all right, or left out as a whole
    const group = (k, ranges, more = () => true) => { const v = n[k]; if (v === undefined) return; if (isObject(v) && Object.entries(ranges).every(([x, [low, high]]) => isWhole(v[x], low, high)) && more(v)) N[k] = v; else m.no('nums.' + k); };
    group('duck', { level: [0, 20] });
    group('feed', { level: [0, 20], hard: [-1e6, 1e6], fed: [0, 1e6], probe: [0, 1] });
    group('hop', { len: [5, 20], ends: [0, 1e6], at: [0, 20] });
    group('share', { total: [1, 20], adds: [0, 1e6], level: [0, 20] }, v => isObject(v.ways) && Object.keys(v.ways).every(k => NUMBER.test(k) && Array.isArray(v.ways[k]) && v.ways[k].length <= 40 && v.ways[k].every(a => isWhole(a, 0, 20))));
  }
  return { data, bad: m.bad };
}

/* ---- reading, with the untouched copy put aside first ---- */
const same = (a, b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; } };

async function putAside(db, store, read, record) {
  for (let i = 1; i <= 5; i++) {
    const there = await read(db, 'damaged-' + i);
    if (there !== undefined) { if (same(there, record)) return; continue; }
    await new Promise((ok, no) => { const t = db.transaction(store, 'readwrite'); t.objectStore(store).add(record, 'damaged-' + i); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('not put aside')); });
    return;
  }
}

// { state: 'ok', data, bad } or { state: 'empty' }. If the copy cannot be put aside this throws, and then nothing is written in this visit.
export async function readSave(db, store, read, mend) {
  for (const name of ['now', 'before']) {
    const record = await read(db, name);
    if (record === undefined) continue;
    const { data, bad } = mend(record);
    if (bad.length) { console.info('left out of the save:', bad.slice(0, 8).join(', ')); await putAside(db, store, read, record); }
    if (data) return { state: 'ok', data, bad };
  }
  return { state: 'empty' };
}
