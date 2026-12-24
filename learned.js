// What was learned on this tablet, in plain words. It only reads, and says no more than the records say.
import { readBase } from './backup.js';
import { mendValley, mendBooks } from './mend.js';

const record = async (base, key) => { try { return (await readBase(base)).find(r => r[0] === key)?.[1]; } catch { return undefined; } };
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
const count = (o, n, more) => { if (n > 0) o.set(more, (o.get(more) || 0) + n); };

// [[title, text], ...]
export async function learned() {
  const valley = mendValley(await record('rexie-valley-2', 'now')).data, books = mendBooks(await record('rexie-books-1', 'now')).data, stomp = await record('azp-stomp', 'home');
  const out = [];

  const sounds = Object.entries(stomp?.know || {}).filter(([k, n]) => /^[a-z]{1,2}$/.test(k) && Number.isInteger(n) && n > 0).sort((a, b) => b[1] - a[1]);
  out.push(['Letter sounds', sounds.length ? 'Found at the first try in Stomp: ' + sounds.map(([k, n]) => `${k} (${times(n)})`).join(', ') + '.' : 'None found at the first try yet.']);

  const words = new Map(), helped = [];
  for (const [w, n] of Object.entries(valley?.words || {})) count(words, n, w);
  for (const [w, q] of Object.entries(books?.words || {})) { count(words, q.slid, w); if (q.help > q.slid) helped.push(w); }
  const read = [...words].sort((a, b) => b[1] - a[1]);
  out.push(['Words', read.length ? `${read.length} ${read.length === 1 ? 'word' : 'words'} read by sliding a finger under the letters: ` + read.slice(0, 40).map(([w]) => w).join(', ') + (read.length > 40 ? ' and more' : '') + '.' + (helped.length ? ' Often read with help: ' + helped.slice(0, 20).join(', ') + '.' : '') : 'No words read yet.']);

  const ended = Object.entries(books?.books || {}).filter(([, b]) => b.finished > 0);
  let titles = {};
  if (ended.length) { try { titles = Object.fromEntries((await JOIN.json('books/src/found-books.json')).books.map(b => [b.week, b.title])); } catch { /* the numbers will do */ } }
  out.push(['Books', ended.length ? 'Read to the end: ' + ended.map(([n, b]) => `${titles[n] ? '\u201c' + titles[n] + '\u201d' : 'book ' + n} (${times(b.finished)})`).join(', ') + '.' : 'No book read to the end yet.']);

  const numbers = Object.keys(books?.nums?.known || {}).map(Number).sort((a, b) => a - b);
  out.push(['Numbers', numbers.length ? 'Known (right answers on three different days): ' + numbers.join(', ') + '.' : 'No number is known yet. That takes right answers on three different days.']);
  return out;
}
