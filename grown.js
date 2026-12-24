// The grown-up corner. It opens after holding its button for three seconds, so a child does not get in by accident.
import { countToys, deleteAllToys, listToys, deleteToy } from './photos.js';
import { makeFile, readFile, bringBack } from './backup.js';
import { learned } from './learned.js';
import A from './sound.js';
const $ = id => document.getElementById(id);
const HOLD = 3000;
const make = (tag, text, inside) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; inside?.append(e); return e; };

/* ---- opening ---- */
const button = $('grown'), panel = $('corner');
let timer = 0;
const stop = () => { clearTimeout(timer); button.classList.remove('hold'); };
button.addEventListener('pointerdown', () => { stop(); button.classList.add('hold'); timer = setTimeout(() => { stop(); open(); }, HOLD); });
for (const e of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(e, stop);
button.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });

// The finger that held the button is still down when the corner opens, and "Back" may lie right under it:
// a click counts only when its touch also began inside the corner. (The keyboard gives clicks with detail 0.)
let landed = false;
panel.addEventListener('pointerdown', () => { landed = true; }, true);
panel.addEventListener('click', e => { if (!landed && e.detail > 0) { e.stopPropagation(); e.preventDefault(); } }, true);

async function open() {
  landed = false;
  panel.hidden = false; panel.scrollTop = 0;
  $('sure').hidden = $('swap').hidden = true; $('said').textContent = '';
  showLevel(); showSpeed();
  await Promise.all([showCount(), showLearned()]);
  $('close').focus({ preventScroll: true });
}
$('close').addEventListener('click', () => { panel.hidden = true; forgetPictures(); });

/* ---- what was learned ---- */
async function showLearned() {
  const box = $('learned');
  let list;
  try { list = await learned(); } catch (e) { console.warn('learned', e); list = [['', 'This cannot be read right now.']]; }
  box.replaceChildren();
  for (const [title, text] of list) { if (title) make('h3', title, box); make('p', text, box); }
}

/* ---- sound ---- */
const showLevel = () => { for (const b of $('levels').children) b.classList.toggle('on', +b.dataset.level === JOIN.loud()); };
$('levels').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  JOIN.loud(+b.dataset.level); showLevel();
  A.wake(true); A.say('hello');
});

/* ---- speed: measured by join.js in each part, the last time it was open ---- */
function showSpeed() {
  const NAMES = { valley: "Rexie's valley", house: 'Dollhouse', race: 'Race', books: 'Books', stomp: 'Stomp', camera: 'Camera' }, t = $('speed'), all = JOIN.speeds();
  t.replaceChildren();
  const head = make('tr', undefined, t);
  for (const h of ['Part', 'Opened in', 'Pictures a second']) make('th', h, head);
  for (const p in NAMES) {
    const s = all[p], r = make('tr', undefined, t);
    make('td', NAMES[p], r);
    make('td', s ? (s.open / 1000).toFixed(1) + ' seconds' : 'not opened yet', r);
    make('td', s?.fps ? s.fps + (s.fps >= 50 ? ' (smooth)' : s.fps >= 28 ? ' (good)' : ' (slow)') : '\u2013', r);
  }
}

/* ---- one file ---- */
const say = text => { $('said').textContent = text; };
$('save').addEventListener('click', async () => {
  say('Making the file\u2026');
  try {
    const file = await makeFile(), a = document.createElement('a'), url = URL.createObjectURL(file);
    a.href = url; a.download = 'playground-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    say(`The file is made (${(file.size / 1048576).toFixed(1)} MB). It holds the toy photos too, so keep it private.`);
  } catch (e) { console.warn('saving', e); say('The file could not be made. Nothing on this tablet was changed.'); }
});
let waiting = null;
$('load').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  waiting = null; $('swap').hidden = true; say('Reading the file\u2026');
  try {
    waiting = await readFile(file);
    say('');
    $('when').textContent = `This file was made ${waiting.made ? 'on ' + new Date(waiting.made).toLocaleDateString() : 'on an unknown day'}. It takes the place of everything on this tablet now: drawings, dolls, toys and learning.`;
    $('swap').hidden = false;
  } catch (e) { console.info('file', e); say('This is not a whole Playground file. Nothing was changed.'); }
});
$('leave').addEventListener('click', () => { waiting = null; $('swap').hidden = true; say('Nothing was changed.'); });
$('put').addEventListener('click', async () => {
  if (!waiting) return;
  const w = waiting;
  waiting = null; $('swap').hidden = true; say('Bringing everything back\u2026');
  try { await bringBack(w.bases); say('Everything from the file is back on this tablet.'); }
  catch (e) { console.warn('bringing back', e); say('It did not work. This tablet is as it was before.'); }
  showCount(); showLearned();
});

/* ---- toy photos ---- */
const BIN = '<svg viewBox="0 0 32 32"><path d="M7 10h18l-2 19H9zM4 7h24M12 7V3h8v4" fill="none" stroke="#a03325" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
let urls = [];
function forgetPictures() { for (const u of urls) URL.revokeObjectURL(u); urls = []; $('toys').replaceChildren(); }
async function showCount(said = '') {
  let n = null, toys = [];
  try { n = await countToys(); toys = await listToys(); } catch { /* cannot be read right now */ }
  $('count').textContent = said || (n === null ? 'The photos cannot be read right now.' : n === 0 ? 'No toy photos are stored now.' : n === 1 ? '1 toy photo is stored now.' : n + ' toy photos are stored now.');
  $('delete').hidden = n === 0;
  forgetPictures();
  for (const t of toys) {
    const box = make('div', undefined, $('toys')), img = make('img', undefined, box), b = make('button', undefined, box);
    if (t.png) { img.src = URL.createObjectURL(t.png); urls.push(img.src); }
    img.alt = t.png ? 'toy' : 'damaged picture';
    b.className = 'red'; b.innerHTML = BIN; const word = make('span', 'Delete', b);
    // the first touch asks, the second one deletes
    b.addEventListener('click', async () => {
      if (!b.dataset.asked) { b.dataset.asked = '1'; word.textContent = 'Really delete?'; setTimeout(() => { delete b.dataset.asked; word.textContent = 'Delete'; }, 5000); return; }
      let gone = false;
      try { gone = await deleteToy(t.id); } catch (e) { console.warn('deleting', e); }
      showCount(gone ? '' : 'It could not be deleted. Please try again.');
    });
  }
}
$('delete').addEventListener('click', () => { $('sure').hidden = false; $('delete').hidden = true; });
$('keep').addEventListener('click', () => { $('sure').hidden = true; showCount(); });
$('really').addEventListener('click', async () => {
  $('sure').hidden = true;
  let gone = false;
  try { gone = await deleteAllToys(); } catch (e) { console.warn('deleting', e); }
  showCount(gone ? 'All toy photos are deleted from this tablet.' : 'They could not be deleted. Please close the app on this tablet and try again.');
});
