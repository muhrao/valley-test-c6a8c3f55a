// What the joined app itself remembers, in one small database of its own: 'azp-playground', store 'kv'.
// Keys: 'kids' (which pictures play here, and who plays now), 'know:<picture>' (what that child knows), 'know:open' (learned before
// anyone had chosen a picture), 'seen' (how much of the games' own records has been given to someone), 'visit:valley' and 'visit:house'
// (who is on a visit there), 'damaged:<key>:1' to ':5' (untouched copies of records that could not be read).
// Reading or writing that fails never stops anything: the reader gets nothing, the writer gets false.
const NAME = 'azp-playground', STORE = 'kv';
const done = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);

// Opens another part's (or another app's) database only when it is there. Looking never makes one, and never changes its version.
export async function look(name) {
  if (indexedDB.databases && !(await indexedDB.databases()).some(d => d.name === name)) return null;
  return late(new Promise((ok, no) => {
    const q = indexedDB.open(name);
    let isNew = false;
    q.onupgradeneeded = () => { isNew = true; q.transaction.abort(); };
    q.onsuccess = () => { const db = q.result; db.onversionchange = () => db.close(); ok(db); };
    q.onerror = () => isNew ? ok(null) : no(q.error);
    q.onblocked = () => no(new Error('blocked'));
  }), 5000);
}
// one record of such a database, or undefined
export async function peek(name, store, key) {
  const db = await look(name);
  if (!db) return undefined;
  try { return db.objectStoreNames.contains(store) ? await late(done(db.transaction(store).objectStore(store).get(key)), 5000) : undefined; } finally { db.close(); }
}

const open = name => late(new Promise((ok, no) => {
  const q = indexedDB.open(name, 1);
  q.onupgradeneeded = () => q.result.createObjectStore(STORE);
  q.onsuccess = () => { const db = q.result; db.onversionchange = () => db.close(); ok(db); };
  q.onerror = () => no(q.error);
  q.onblocked = () => no(new Error('blocked'));
}), 5000);

// all records: { key: value }. Throws when it cannot be read, so nobody mistakes "not readable" for "empty".
export async function readAll(name = NAME) {
  const db = await look(name);
  if (!db) return {};
  try {
    const s = db.transaction(STORE).objectStore(STORE), [K, V] = await late(Promise.all([done(s.getAllKeys()), done(s.getAll())]), 8000);
    return Object.fromEntries(K.map((k, i) => [String(k), V[i]]));
  } finally { db.close(); }
}
// writes several records: all of them or none. true when they are really there
export async function write(rows, name = NAME) {
  try {
    const db = await open(name);
    try {
      await late(new Promise((ok, no) => {
        const t = db.transaction(STORE, 'readwrite'), s = t.objectStore(STORE);
        t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('not written'));
        for (const [k, v] of Object.entries(rows)) v === undefined ? s.delete(k) : s.put(v, k);
      }), 8000);
      return true;
    } finally { db.close(); }
  } catch (e) { console.info('not written', e); return false; }
}
// the untouched copy of a damaged record gets a free name; { name: record } to be written together with the mended one
export function aside(all, key) {
  const text = v => { try { return JSON.stringify(v); } catch { return ''; } };
  for (let i = 1; i <= 5; i++) { const n = `damaged:${key}:${i}`; if (!(n in all)) return { [n]: all[key] }; if (text(all[n]) === text(all[key])) return {}; }
  return {};
}
