// Toy photos: how many are kept on this tablet, and deleting them all. The camera's own database (toycam/src/save.js); nothing else is touched.
const NAME = 'azp-toycam', STORE = 'kv';

// Opens it only if it is already there; looking must not make an empty one.
async function open() {
  if (indexedDB.databases && !(await indexedDB.databases()).some(d => d.name === NAME)) return null;
  return new Promise((ok, no) => {
    const q = indexedDB.open(NAME);
    let isNew = false;
    q.onupgradeneeded = () => { isNew = true; q.transaction.abort(); };
    q.onsuccess = () => ok(q.result);
    q.onerror = () => isNew ? ok(null) : no(q.error);
    q.onblocked = () => no(new Error('blocked'));
  });
}
const names = db => new Promise((ok, no) => { const q = db.transaction(STORE).objectStore(STORE).getAllKeys(); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const isPicture = k => k !== 'home'; // toys, their coloring pages, and copies of damaged ones

export async function countToys() {
  const db = await open();
  if (!db) return 0;
  try { return (await names(db)).filter(k => String(k).startsWith('t:')).length; } finally { db.close(); }
}

// the pictures themselves, newest first; png is null when the stored one is damaged
export async function listToys() {
  const db = await open();
  if (!db) return [];
  try {
    const get = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    const range = IDBKeyRange.bound('t:', 't:\uffff'), s = db.transaction(STORE).objectStore(STORE);
    const [K, V] = await Promise.all([get(s.getAllKeys(range)), get(s.getAll(range))]);
    const isPng = b => b instanceof ArrayBuffer && b.byteLength > 45 && new DataView(b).getUint32(0) === 0x89504e47;
    return K.map((k, i) => ({ id: k.slice(2), made: +V[i]?.made || 0, png: isPng(V[i]?.png) ? new Blob([V[i].png], { type: 'image/png' }) : null })).sort((a, b) => b.made - a.made);
  } finally { db.close(); }
}

const tellCamera = () => { if ('BroadcastChannel' in window) { const c = new BroadcastChannel('dwmjoin'); c.postMessage('toys deleted'); c.close(); } };

// One toy: its picture, its coloring page and copies of damaged ones.
export async function deleteToy(id) {
  const db = await open();
  if (!db) return true;
  const its = k => k === 't:' + id || k === 'p:' + id || [1, 2, 3, 4, 5].some(i => k === `damaged:t:${id}:${i}` || k === `damaged:p:${id}:${i}`);
  try {
    const list = (await names(db)).filter(its);
    await new Promise((ok, no) => {
      const t = db.transaction(STORE, 'readwrite'), s = t.objectStore(STORE), q = s.get('home');
      for (const k of list) s.delete(k);
      q.onsuccess = () => { if (q.result?.out === id) s.put({ ...q.result, out: null }, 'home'); };
      t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('not deleted'));
    });
    tellCamera();
    return !(await names(db)).some(its);
  } finally { db.close(); }
}

// All or nothing: one transaction. Afterwards it looks again, so "deleted" is only said when it is true.
export async function deleteAllToys() {
  const db = await open();
  if (!db) return true;
  try {
    const list = (await names(db)).filter(isPicture);
    await new Promise((ok, no) => {
      const t = db.transaction(STORE, 'readwrite'), s = t.objectStore(STORE);
      for (const k of list) s.delete(k);
      s.put({ out: null }, 'home');
      t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('not deleted'));
    });
    // a camera page still open in another tab must forget them too
    tellCamera();
    return !(await names(db)).some(isPicture);
  } finally { db.close(); }
}
