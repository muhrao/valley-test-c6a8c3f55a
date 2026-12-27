// The start page: two doors and four small pictures. Touch one, or anywhere near it, and it opens.
import A from './sound.js';
import { begin as beginKids } from './kids.js';
import { begin as beginAlbum } from './album.js';

const doors = () => [...document.querySelectorAll('[data-go],#album')].filter(b => b.offsetWidth);
const distance = (b, x, y) => { const r = b.getBoundingClientRect(); return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); };
const nearest = (x, y, within) => {
  let best = null, d = within;
  for (const b of doors()) { const e = distance(b, x, y); if (e < d) { d = e; best = b; } }
  return best;
};

/* Fingers: where he lifts counts most, then the last door he was on, then where he landed. Beside a door is as good as on it. */
const fingers = new Map();
let gone = false;
const show = () => { const on = new Set([...fingers.values()].map(f => f.door)); for (const b of doors()) b.classList.toggle('down', on.has(b)); };

addEventListener('pointerdown', e => {
  if (e.target.closest('.own')) return; // things that handle their own touches
  fingers.set(e.pointerId, { door: nearest(e.clientX, e.clientY, 100) });
  show();
});
addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  f.door = nearest(e.clientX, e.clientY, 40) || f.door;
  show();
});
addEventListener('pointerup', e => {
  const f = fingers.get(e.pointerId);
  fingers.delete(e.pointerId); show();
  if (!f || gone) return;
  const door = nearest(e.clientX, e.clientY, 100) || f.door;
  if (door) open(door, e.clientX, e.clientY); else JOIN.painted().then(() => { A.wake(); A.pop(); });
});
addEventListener('pointercancel', e => { fingers.delete(e.pointerId); show(); });
addEventListener('contextmenu', e => e.preventDefault());
for (const b of document.querySelectorAll('[data-go],#album')) b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') open(b); });

function open(door, x, y) {
  if (gone) return;
  if (door.id === 'album') { door.dispatchEvent(new Event('open')); return; }
  gone = true;
  door.classList.add('yes');
  // The picture comes first: starting the sound can hold the page up for a quarter of a second, so it waits until the picture is on the screen.
  // The name is heard while the picture grows; the page changes when it has been said
  JOIN.beforeLeaving.push(() => JOIN.painted().then(async () => {
    A.wake(); A.door(); await A.say(door.dataset.go);
    await new Promise(done => setTimeout(done, A.left() * 1000));
  }));
  JOIN.go(door.dataset.go, {}, x, y);
}

document.addEventListener('visibilitychange', () => A.sleep(document.hidden));
let greeted = false;
A.onwake = () => {
  if (greeted) return;
  greeted = true;
  setTimeout(() => { if (!gone && !A.busy()) A.say(A.first || 'hello'); }, 500);
};
// the big pictures of the doors, read ahead, but not in the first moments: a touch right after opening must not wait for them
setTimeout(async () => { for (const b of document.querySelectorAll('[data-go]')) { const i = new Image(); i.src = `pics/${b.dataset.go}.webp`; await i.decode().catch(() => { }); } }, 1500);
document.body.classList.add('ready');
// who plays, and the old drawings: whatever goes wrong there, the doors work
JOIN.painted().then(beginKids).catch(e => console.info('who', e));
setTimeout(() => beginAlbum().catch(e => console.info('album', e)), 900);
window.START = { A, nearest, open }; // for the tests
