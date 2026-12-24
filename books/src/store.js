// His world remembers. One IndexedDB record in a database of its own; a failed load never leads to an overwrite.
const NAME = 'rexie-books-1', ST = 'world'; const wait = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('slow')), ms))]);
const good = d => d && typeof d === 'object' && d.v === 1 && d.books && typeof d.books === 'object' && d.words && d.nums; let db = null, locked = true, first = true, chain = Promise.resolve(); const S = { recovered: null };
const open = () => db ? Promise.resolve(db) : wait(new Promise((ok, no) => { const q = indexedDB.open(NAME, 1); q.onupgradeneeded = () => q.result.createObjectStore(ST); q.onsuccess = () => { db = q.result; db.onversionchange = () => { db.close(); db = null; }; db.onclose = () => { db = null; }; ok(db); }; q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); }), 4000);
const get = (d, k) => wait(new Promise((ok, no) => { const q = d.transaction(ST).objectStore(ST).get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }), 4000);
/* state: ok | empty | failed. After 'failed' nothing is written until a later read succeeds */
import { readSave, mendRace, mendBooks as mend } from '../../mend.js';
S.load = async () => { try { const r = await readSave(await open(), ST, get, mend); locked = false; return r; } catch (e) { return { state: 'failed', why: String(e) }; } };
S.save = make => chain = chain.then(async () => { try { if (locked) { const r = await S.load(); if (r.state === 'failed') return false; if (r.data) S.recovered?.(r.data); } const data = make(), d = await open(); await wait(new Promise((ok, no) => { const t = d.transaction(ST, 'readwrite'), s = t.objectStore(ST); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('abort')); if (first) { const q = s.get('now'); q.onsuccess = () => { if (good(q.result)) s.put(q.result, 'before'); s.put(data, 'now'); }; } else s.put(data, 'now'); }), 5000); first = false; return true; } catch { return false; } });
S.locked = () => locked;
export default S;
