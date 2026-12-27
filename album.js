// The album: the drawings made in the drawing app before this one ("Draw With Me", database 'dwm' on the same web address).
// That database is only ever read: opened without a version, read-only, and never made when it is not there.
// Each picture's preview is copied into a database of this app, 'azp-album' (store 'kv', keys 'a:<id of the picture>'), so it stays
// when the old app is taken away. Without old drawings the album has no door.
import { look, readAll, write } from './own.js';
import A from './sound.js';
const OLD = 'dwm', NAME = 'azp-album', ROOM = 60e6; // copying stops while less than this is free on the tablet
const $ = id => document.getElementById(id), door = $('album'), panel = $('pages');
const isJpeg = b => b instanceof ArrayBuffer && b.byteLength > 100 && b.byteLength < 5e6 && new DataView(b).getUint16(0) === 0xffd8;
const isTime = v => typeof v === 'number' && v > 0 && v < 1e14;
const page = r => r && typeof r === 'object' && typeof r.id === 'string' && r.id.length > 0 && r.id.length < 200 && isJpeg(r.thumb ?? r.jpg) ? { id: r.id, t: isTime(r.updated) ? r.updated : isTime(r.created) ? r.created : isTime(r.t) ? r.t : 0, jpg: r.thumb ?? r.jpg } : null;

async function old() {
  const db = await look(OLD);
  if (!db) return [];
  try {
    if (!db.objectStoreNames.contains('art')) return [];
    const out = [];
    // one after the other, so a damaged one does not cost the others
    await new Promise((ok, no) => { const q = db.transaction('art', 'readonly').objectStore('art').openCursor(); q.onerror = () => no(q.error); q.onsuccess = () => { const c = q.result; if (!c) return ok(); try { const p = page(c.value); if (p) out.push(p); } catch { /* this one cannot be read */ } c.continue(); }; });
    return out;
  } finally { db.close(); }
}

let all = [], at = 0, urls = [];
export async function begin() {
  const had = new Map(); let there = [];
  try { for (const [k, v] of Object.entries(await readAll(NAME))) { const p = page(v); if (p && k === 'a:' + p.id) had.set(p.id, p); } } catch (e) { console.info('album', e); }
  try { there = await old(); } catch (e) { console.info('old drawings', e); }
  const now = new Map(had);
  for (const p of there) if (!had.has(p.id) || had.get(p.id).t < p.t) now.set(p.id, p);
  all = [...now.values()].sort((a, b) => b.t - a.t);
  if (!all.length) return;
  door.hidden = false; document.getElementById('more').classList.add('five');
  for (const p of there) {
    if (had.get(p.id)?.t >= p.t) continue;
    try { const e = await navigator.storage.estimate(); if (e.quota - e.usage < ROOM) { console.info('album: the tablet is nearly full, nothing more is copied'); return; } } catch { /* unknown: try */ }
    if (!await write({ ['a:' + p.id]: p }, NAME)) return; // full: the pictures are still shown from where they are
    await new Promise(r => setTimeout(r, 30));
  }
}

/* ---- looking at it: six at a time, one big ---- */
const clear = () => { for (const u of urls) URL.revokeObjectURL(u); urls = []; };
const picture = p => { const i = new Image(), u = URL.createObjectURL(new Blob([p.jpg], { type: 'image/jpeg' })); urls.push(u); i.src = u; i.alt = 'a drawing'; i.draggable = false; return i; };
const many = () => innerWidth < 600 || innerHeight < 480 ? 4 : 6;
let big = -1, opened = 0;
function paint() {
  clear();
  const grid = $('sheet'), n = many(); grid.className = big >= 0 ? 'one' : '';
  const L = big >= 0 ? [all[big]] : all.slice(at, at + n);
  grid.replaceChildren(...L.map((p, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'drawing'); b.append(picture(p)); b.onclick = () => { if (big >= 0 || performance.now() - opened < 350) return; big = at + i; A.pop(); paint(); }; return b; }));
  $('earlier').style.visibility = big >= 0 || at + n < all.length ? '' : 'hidden'; if (big >= all.length - 1) $('earlier').style.visibility = 'hidden';
  $('later').style.visibility = big > 0 || big < 0 && at > 0 ? '' : 'hidden';
}
const turn = d => { A.pop(); if (big >= 0) big = Math.min(all.length - 1, Math.max(0, big + d)); else at = Math.min(Math.max(0, at + d * many()), all.length - 1); paint(); };
door.addEventListener('open', () => { if (!all.length) return; A.wake(true); at = 0; big = -1; paint(); panel.hidden = false; opened = performance.now(); A.say('album'); });
$('earlier').onclick = () => turn(1); $('later').onclick = () => turn(-1);
$('shut').onclick = () => { if (performance.now() - opened < 350) return; A.pop(); if (big >= 0) { at = Math.floor(big / many()) * many(); big = -1; paint(); } else { panel.hidden = true; clear(); $('sheet').replaceChildren(); } };
addEventListener('resize', () => { if (!panel.hidden) paint(); });
