// "Who is playing?" on the start page: the child touches his or her animal. No names. Nobody has to choose: every door opens without it.
import { KIDS, settle, choose } from './know.js';
import { animal, nobody, WORD } from './animals.js';
import A from './sound.js';
const button = document.getElementById('who'), panel = document.getElementById('whos'), row = panel.querySelector('div');
let kids = { list: [], now: null };

const paint = () => { button.innerHTML = (kids.now ? animal(kids.now) : nobody) + `<span>${kids.now ? WORD[kids.now] : 'Who?'}</span>`; };
const show = () => {
  // one or no child yet: all animals. From two on, only theirs; a grown-up can add one more
  const L = kids.list.length >= 2 ? kids.list : KIDS;
  row.replaceChildren(...L.map(id => { const b = document.createElement('button'); b.dataset.kid = id; b.className = id === kids.now ? 'on' : ''; b.innerHTML = animal(id) + `<span>${WORD[id]}</span>`; return b; }));
  row.dataset.n = L.length;
  panel.hidden = false; opened = performance.now();
};
let opened = 0;
const hide = () => { panel.hidden = true; };

button.addEventListener('click', () => { A.wake(true); show(); A.say(kids.list.length ? 'who' : 'pick'); });
// Beside an animal is as good as on it; far away from all of them closes it.
panel.addEventListener('pointerup', e => {
  if (performance.now() - opened < 350) return;
  let best = null, d = 90;
  for (const b of row.children) { const r = b.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (q < d) { d = q; best = b; } }
  A.wake(true);
  if (best) take(best.dataset.kid); else hide();
});
panel.addEventListener('keydown', e => { const id = e.target.dataset?.kid; if (id && (e.key === 'Enter' || e.key === ' ')) take(id); });

let busy = false;
async function take(id) {
  if (busy) return;
  busy = true;
  for (const b of row.children) b.classList.toggle('on', b.dataset.kid === id);
  A.door(); A.say(id);
  try {
    // what was learned until now still belongs to the child before
    const s = await choose(id);
    if (s.ok) kids = s.kids; else kids = { ...kids, now: id }; // not written: the picture still shows who plays, until the page changes
  } catch (e) { console.info('who', e); kids = { ...kids, now: id }; }
  paint();
  setTimeout(() => { hide(); busy = false; }, 650);
}

export async function begin() {
  paint();
  try { kids = (await settle()).kids; } catch (e) { console.info('who', e); }
  paint();
  // two or more children: ask once each time the app is opened, not when coming home from a game; and once more after a pause of a
  // quarter of an hour with the screen off or the app out of sight (JOIN.paused forgets the mark), for the tablet may have changed hands
  let asked = true;
  try { asked = !!sessionStorage.getItem('dwmjoin:asked'); sessionStorage.setItem('dwmjoin:asked', '1'); } catch { /* not allowed: then it does not ask */ }
  if (kids.list.length >= 2 && !asked) { show(); A.first = 'who'; }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || kids.list.length < 2 || !JOIN.paused()) return;
    if (!panel.hidden || ['corner', 'pages'].some(id => !document.getElementById(id).hidden)) return; // something else is open: not now
    try { sessionStorage.setItem('dwmjoin:asked', '1'); } catch { /* cannot happen: paused() has just read it */ }
    show(); setTimeout(() => A.say('who'), 400);
  });
}
export const again = async () => { try { kids = (await settle()).kids; } catch { /* as it was */ } paint(); };
