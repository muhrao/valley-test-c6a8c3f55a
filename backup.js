// Everything the children made and learned, as one file, and back again. Eight databases, read and written whole.
// The parts check every record themselves when they load it, so a damaged file cannot stop them.
const BASES = { 'rexie-valley-2': 'world', 'rexie-racer-1': 'world', 'rexie-books-1': 'world', 'azp-dollhouse': 'kv', 'azp-toycam': 'kv', 'azp-stomp': 'kv', 'azp-playground': 'kv', 'azp-album': 'kv' };
// Files made before these two existed say nothing about them: then they stay as they are.
const LATER = ['azp-playground', 'azp-album'];
const KIND = 'playground-save', MOST = 4e8;

const done = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const exists = async name => !indexedDB.databases || (await indexedDB.databases()).some(d => d.name === name);
function open(name) {
  return new Promise((ok, no) => {
    const q = indexedDB.open(name, 1);
    q.onupgradeneeded = () => q.result.createObjectStore(BASES[name]);
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
    q.onblocked = () => no(new Error('blocked'));
  });
}

// all records of one database: [[key, value], ...]
export async function readBase(name) {
  if (!await exists(name)) return [];
  const db = await open(name);
  try {
    const s = db.transaction(BASES[name]).objectStore(BASES[name]);
    const [keys, values] = await Promise.all([done(s.getAllKeys()), done(s.getAll())]);
    return keys.map((k, i) => [k, values[i]]);
  } finally { db.close(); }
}

// replaces all records of one database: all or nothing
async function writeBase(name, rows) {
  if (!rows.length && !await exists(name)) return;
  const db = await open(name);
  try {
    await new Promise((ok, no) => {
      const t = db.transaction(BASES[name], 'readwrite'), s = t.objectStore(BASES[name]);
      t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('not written'));
      s.clear();
      for (const [k, v] of rows) s.put(v, k);
    });
  } finally { db.close(); }
}

/* ---- pictures and numbers inside JSON ---- */
function toText(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
}
const toBytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));

function pack(v) {
  if (v instanceof ArrayBuffer) return { $buffer: toText(new Uint8Array(v)) };
  if (v instanceof Uint8Array) return { $bytes: toText(v) };
  if (Array.isArray(v)) return v.map(pack);
  if (v && typeof v === 'object') {
    // never leave something out silently: better no file than half a file
    if (Object.getPrototypeOf(v) !== Object.prototype) throw new Error('cannot be put in a file: ' + Object.prototype.toString.call(v));
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x)]));
  }
  return v;
}
function unpack(v, depth = 0) {
  if (depth > 40) throw new Error('too deep');
  if (Array.isArray(v)) return v.map(x => unpack(x, depth + 1));
  if (v && typeof v === 'object') {
    if (typeof v.$buffer === 'string') return toBytes(v.$buffer).buffer;
    if (typeof v.$bytes === 'string') return toBytes(v.$bytes);
    return Object.fromEntries(Object.entries(v).filter(([k]) => k !== '__proto__').map(([k, x]) => [k, unpack(x, depth + 1)]));
  }
  return v;
}

export async function makeFile() {
  const bases = {};
  for (const name in BASES) bases[name] = (await readBase(name)).map(([k, v]) => [k, pack(v)]);
  return new Blob([JSON.stringify({ kind: KIND, v: 1, made: new Date().toISOString(), bases })], { type: 'application/json' });
}

// Reads and checks the whole file before anything is touched.
export async function readFile(file) {
  if (file.size > MOST) throw new Error('too big');
  const d = JSON.parse(await file.text());
  if (!d || d.kind !== KIND || d.v !== 1 || !d.bases || typeof d.bases !== 'object') throw new Error('another kind of file');
  const out = {};
  for (const name in BASES) {
    if (LATER.includes(name) && !Object.hasOwn(d.bases, name)) continue;
    const rows = Object.hasOwn(d.bases, name) ? d.bases[name] : [];
    if (!Array.isArray(rows) || !rows.every(r => Array.isArray(r) && r.length === 2 && typeof r[0] === 'string' && r[0].length > 0 && r[0].length <= 100)) throw new Error('damaged: ' + name);
    out[name] = rows.map(([k, v]) => [k, unpack(v)]);
  }
  if (!Object.values(out).some(r => r.length)) throw new Error('empty');
  return { made: Date.parse(d.made) || 0, bases: out };
}

// Puts it back in place of what is there. If one database fails, all of them return to what they were.
export async function bringBack(bases) {
  const before = {};
  for (const name in BASES) before[name] = await readBase(name);
  const touched = [];
  try {
    for (const name in BASES) { if (!bases[name]) continue; touched.push(name); await writeBase(name, bases[name]); }
  } catch (e) {
    for (const name of touched) await writeBase(name, before[name]).catch(() => { });
    throw e;
  }
}
