// Checks a saved world before the page uses it. Only the damaged pieces are left out; everything else loads as usual.
// The damaged original itself is put aside by store.aside() and is never changed.

const isNumber = (v, low, high) => typeof v === 'number' && Number.isFinite(v) && v >= low && v <= high;
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
const KINDS = ['walk', 'swim', 'fly'];
const MAX_PICTURES = 5000; // the album itself keeps the newest 300
const MAX_LINES = 1000;
const MAX_POINTS = 60000;
const FAR = 1000; // no drawing is ever this many steps wide

/* one drawing: what kind it is, a colour for each line, and the lines as lists of [x, y] */
export function goodPicture(r, inks) {
  if (!isObject(r) || !KINDS.includes(r.k)) return false;
  if (!(r.id === undefined || typeof r.id === 'number' && Number.isFinite(r.id) || typeof r.id === 'string' && r.id.length < 80)) return false;
  if (!Array.isArray(r.i) || !r.i.length || r.i.length > MAX_LINES || !r.i.every(i => Number.isInteger(i) && i >= 0 && i < inks)) return false;
  if (!Array.isArray(r.S) || !r.S.length || r.S.length > MAX_LINES) return false;
  let points = 0;
  for (const line of r.S) {
    if (!Array.isArray(line) || !line.length || (points += line.length) > MAX_POINTS) return false;
    for (const p of line) if (!Array.isArray(p) || p.length !== 2 || !isNumber(p[0], -FAR, FAR) || !isNumber(p[1], -FAR, FAR)) return false;
  }
  return true;
}

/* the drawings of the very first version: a list of [kind, colour, lines]. A damaged one is skipped, the others are kept */
export function oldPictures(list, inks) {
  if (!Array.isArray(list)) return [];
  return list.slice(-MAX_PICTURES).flatMap((o, n) => {
    if (!Array.isArray(o) || !Array.isArray(o[2])) return [];
    const [k, i, S] = o, r = { id: n + 1, k, i: S.map(() => i), S };
    return goodPicture(r, inks) ? [r] : [];
  });
}

/* what an adventure remembers besides its place (the river he led, the haircut he drew): only plain lists, numbers and short words */
export function goodKeepsake(v, depth = 0, count = { n: 0 }) {
  if (++count.n > 20000 || depth > 6) return false;
  if (v === null || typeof v === 'boolean') return true;
  if (typeof v === 'number') return isNumber(v, -1e6, 1e6);
  if (typeof v === 'string') return v.length < 200;
  if (Array.isArray(v)) return v.every(a => goodKeepsake(a, depth + 1, count));
  if (typeof v !== 'object') return false;
  return Object.keys(v).every(k => /^[a-zA-Z]\w{0,20}$/.test(k) && !(k in Object.prototype) && goodKeepsake(v[k], depth + 1, count));
}

/* returns { data, bad }: data is safe to use, bad names each piece that was left out */
export function clean(d, { inks, words }) {
  const bad = [], data = { v: 2, day: false, letters: 0, met: 0, words: {}, adv: Object.create(null), album: [] };
  if (!isObject(d)) return { data, bad: ['everything'] };

  if (typeof d.day === 'boolean' || d.day === undefined) data.day = !!d.day; else bad.push('day');
  if (d.letters === undefined || isNumber(d.letters, 0, 3)) data.letters = d.letters | 0; else bad.push('letters');
  if (d.met === undefined || isNumber(d.met, 0, 1e9)) data.met = d.met | 0; else bad.push('met');

  if (isObject(d.words)) {
    for (const w of words) if (Object.hasOwn(d.words, w)) { if (isNumber(d.words[w], 0, 999)) data.words[w] = d.words[w] | 0; else bad.push('word ' + w); }
  } else if (d.words !== undefined) bad.push('words');

  /* a story: s = the scene he is in, n = how often he finished it. A story this version does not know yet is kept as it is, if its name is a plain word */
  if (isObject(d.adv)) {
    for (const id of Object.keys(d.adv)) {
      const a = d.adv[id];
      if (!/^[a-z]{2,16}$/.test(id) || id in Object.prototype || !isObject(a) || !isNumber(a.s ?? 0, 0, 50) || !isNumber(a.n ?? 0, 0, 1e6)) { bad.push('story ' + id.slice(0, 20)); continue; }
      const one = data.adv[id] = { s: a.s | 0, n: a.n | 0 };
      if (a.x !== undefined) { if (a.x && typeof a.x === 'object' && goodKeepsake(a.x)) one.x = a.x; else bad.push('keepsake ' + id); }
    }
  } else if (d.adv !== undefined) bad.push('stories');

  if (Array.isArray(d.album)) {
    if (d.album.length > MAX_PICTURES) bad.push('too many pictures');
    const seen = new Set();
    d.album.slice(-MAX_PICTURES).forEach((r, i) => {
      if (!goodPicture(r, inks)) { bad.push('picture ' + i); return; }
      const id = r.id ?? 'old' + i;
      if (seen.has(id)) { bad.push('picture twice ' + i); return; }
      seen.add(id); data.album.push(r.id === undefined ? { ...r, id } : r);
    });
  } else bad.push('album');
  return { data, bad };
}
