// The same few things in every page: the moving picture between pages, one way home, starting a part, and the offline copy.
// Loaded first. The parts call it by the name JOIN.
(function () {
  'use strict';
  const body = document.body;
  const part = document.currentScript.dataset.part || ''; // '' on the start page
  const base = part ? '../' : '';
  const beforeLeaving = []; // functions that save something; leaving waits for them
  let leaving = false;

  const HOUSE = '<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M8 30 32 8l24 22v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#ffd257"/><path d="M4 32 32 5l28 27" fill="none" stroke="#f2645a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 58V42a7 7 0 0 1 14 0v16z" fill="#a8643a"/><circle cx="36" cy="49" r="1.8" fill="#ffd257"/></svg>';
  const args = new URLSearchParams(location.search);
  const JOIN = window.JOIN = { part, args, from: args.get('from') || '', beforeLeaving, inner: null, models: {} };

  // when what was just changed is really on the screen (or after 300 ms, for a page nobody sees)
  JOIN.painted = () => new Promise(r => { setTimeout(r, 300); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))); });

  /* ---- small settings of this tablet: sound level and the speed readout ---- */
  const recall = name => { try { return JSON.parse(localStorage.getItem('dwmjoin:' + name)); } catch { return null; } };
  const remember = (name, v) => { try { localStorage.setItem('dwmjoin:' + name, JSON.stringify(v)); } catch { /* full or not allowed: the app works without */ } };

  // Sound level, 0 to 1, the same in every part. Every part sends its sound to the loudspeaker of its AudioContext;
  // here one volume control is put in between.
  const LEVELS = [0, .3, .6, 1], saved = recall('loud'), volumes = new Map();
  let level = LEVELS.includes(saved) ? saved : 1;
  JOIN.loud = v => {
    if (LEVELS.includes(v)) { level = v; remember('loud', v); for (const g of volumes.values()) g.gain.value = v; }
    return level;
  };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...more) {
    if (!(to instanceof AudioDestinationNode) || !(to.context instanceof AudioContext)) return connect.call(this, to, ...more);
    let g = volumes.get(to.context);
    if (!g) { g = to.context.createGain(); g.gain.value = level; connect.call(g, to); volumes.set(to.context, g); }
    return connect.call(this, g, ...more);
  };

  // Speed: how long this part took to open, and the usual number of pictures a second while it was played.
  JOIN.speeds = () => { const v = recall('speed'); return v && typeof v === 'object' ? v : {}; };
  const watchSpeed = () => {
    if (!part) return;
    const steps = [];
    let last = 0;
    const note = () => { const s = steps.slice().sort((a, b) => a - b), usual = s[s.length >> 1]; remember('speed', { ...JOIN.speeds(), [part]: { open: Math.round(JOIN.readyAt), fps: s.length >= 30 ? Math.round(1000 / usual) : 0 } }); };
    const tick = t => { if (last && t - last < 1000) steps.push(t - last); last = t; if (steps.length < 900) requestAnimationFrame(tick); else note(); };
    note(); requestAnimationFrame(tick);
    beforeLeaving.push(note);
  };

  /* ---- reading this app's own files ---- */

  // One more try after a short wait: a tablet on weak wifi often drops a single file.
  const get = async url => {
    for (let tries = 0; ; tries++) {
      try { const r = await fetch(url); if (r.ok) return r; throw new Error(r.status + ' ' + url); }
      catch (e) { if (tries) throw e; await new Promise(r => setTimeout(r, 400)); }
    }
  };
  JOIN.bytes = async url => (await get(url)).arrayBuffer();
  JOIN.json = async url => (await get(url)).json();
  JOIN.model = file => { if (!(file in JOIN.models)) throw new Error('model not read: ' + file); return JOIN.models[file]; };

  // An adventure of the valley: a list of voice files, and its models.
  JOIN.pack = async id => {
    const list = await JOIN.json(`packs/${id}.json`), models = {};
    await Promise.all(Object.entries(list.models).map(async ([name, file]) => { models[name] = JOIN.models[file] || await JOIN.json(file); }));
    return { clips: list.clips, models };
  };

  // Start a part: its models side by side, then its code.
  JOIN.start = async ({ main, models }) => {
    try {
      if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl2');
      // the moving picture first, before any code or model of the part is read
      await JOIN.painted();
      performance.mark('start');
      await Promise.all(models.map(async file => { JOIN.models[file] = await JOIN.json(file); }));
      await import(new URL(main, document.baseURI).href);
    } catch (e) { console.error(e); stuck(); }
  };

  /* ---- leaving: a picture grows from the finger, everything is saved, then the next page ---- */

  const showCover = (to, x, y) => {
    document.getElementById('jc')?.remove();
    const c = document.createElement('div');
    c.id = 'jc'; c.className = 'go';
    c.innerHTML = `<i style="background-image:url(${base}pics/${to || 'back'}.webp)"></i><p><b></b><b></b><b></b></p>`;
    c.style.setProperty('--x', (x ?? innerWidth / 2) + 'px');
    c.style.setProperty('--y', (y ?? innerHeight / 2) + 'px');
    body.append(c);
  };
  // location.replace: the old page is dropped with all its memory. A normal link would keep it alive for the back button.
  JOIN.go = async (to, args = {}, x, y) => {
    if (leaving) return;
    leaving = true;
    showCover(to, x, y);
    const query = new URLSearchParams(args);
    if (part) query.set('from', part);
    const saved = Promise.all(beforeLeaving.map(async f => { try { await f(); } catch (e) { console.warn('saving', e); } }));
    await Promise.all([new Promise(r => setTimeout(r, 420)), Promise.race([saved, new Promise(r => setTimeout(r, 1500))])]);
    const next = base + (to ? to + '/' : './') + (query.toString() ? '?' + query : '');
    location.replace(next);
    // normally this page is gone within a moment. If it is still here, the browser lost the request: ask again,
    // each time after a longer wait, so that a slow connection is not cut off again and again.
    const again = wait => setTimeout(() => { location.replace(next); again(wait * 2); }, wait);
    again(8000);
  };
  // the grown-up corner, open in another tab, deleted the toy photos: forget them here too
  if (part === 'camera' && 'BroadcastChannel' in window) new BroadcastChannel('dwmjoin').onmessage = e => { if (e.data === 'toys deleted') location.reload(); };
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  /* ---- one way home: same picture, same corner, same size ----
     While a part shows its own way back in that corner (a room, an open book), that one comes first. */
  if (part) {
    const home = document.createElement('button');
    home.id = 'jhome'; home.type = 'button';
    home.innerHTML = HOUSE + '<span>Home</span>';
    body.append(home);
    const cornerButton = () => [...document.querySelectorAll('.tl')].some(e => e.offsetWidth > 0);
    const inside = {
      house: () => { const h = document.getElementById('home'); return !!h && !h.hidden; },
      books: () => body.classList.contains('ready') && !body.classList.contains('shelf'),
      stomp: cornerButton,
      camera: cornerButton,
    };
    let since = performance.now(), finger = null;
    const look = () => { const hide = !!(JOIN.inner ? JOIN.inner() : inside[part]?.()); if (hide !== home.hidden) { home.hidden = hide; since = performance.now(); } };
    setInterval(look, 120); look();

    // A finger that lands beside it and slides on counts; so does one that lands on it and slips a little.
    const away = e => { const r = home.getBoundingClientRect(); return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); };
    addEventListener('pointerdown', e => { if (!home.hidden && away(e) < 130) finger = { id: e.pointerId, on: away(e) === 0 }; }, true);
    addEventListener('pointerup', e => {
      if (finger?.id !== e.pointerId) return;
      const near = finger.on ? 40 : 0; finger = null;
      // the button has only just appeared under the finger: that touch was meant for something else
      if (home.hidden || away(e) > near || performance.now() - since < 500 && body.classList.contains('ready')) return;
      JOIN.go('', {}, e.clientX, e.clientY);
    }, true);
    home.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') JOIN.go(''); });
  }

  /* ---- arriving: the picture fades when the part is ready ---- */
  const cover = document.getElementById('jc');
  const stuck = () => {
    if (body.classList.contains('ready')) return;
    const m = document.createElement('div');
    m.id = 'jstuck'; m.textContent = 'This did not open. Please ask a grown-up to try again.';
    (cover || body).append(m);
  };
  const waiting = setInterval(() => {
    if (!body.classList.contains('ready')) return;
    clearInterval(waiting);
    JOIN.readyAt = performance.now();
    if (cover) requestAnimationFrame(() => requestAnimationFrame(() => { cover.classList.add('off'); setTimeout(() => cover.remove(), 650); }));
    watchSpeed();
    // reading the list of files and their marks is work: not in the first moments, when a child touches a door
    setTimeout(keepCopy, 2500);
  }, 50);

  /* ---- a long pause: the tablet may be in other hands now, so the start page may ask once more who is playing (kids.js) ---- */
  const PAUSE = 15 * 60e3;
  JOIN.paused = () => { try { const t = +sessionStorage.getItem('dwmjoin:left'); if (t && Date.now() - t > PAUSE) sessionStorage.removeItem('dwmjoin:asked'); sessionStorage.removeItem('dwmjoin:left'); return !sessionStorage.getItem('dwmjoin:asked'); } catch { return false; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { try { sessionStorage.setItem('dwmjoin:left', String(Date.now())); } catch { /* not allowed: then it does not ask again */ } } else JOIN.paused(); });
  JOIN.paused();

  /* ---- the offline copy ----
     A newer copy takes over when nobody sees the app: home button, screen off, or closed (why: see changeUnseen in sw.js). The other parts are fetched quietly once this one is up. */
  async function keepCopy() {
    if (!('serviceWorker' in navigator)) return;
    try {
      const worker = navigator.serviceWorker;
      const reg = await worker.register(base + 'sw.js', { updateViaCache: 'none' });
      document.addEventListener('visibilitychange', () => { if (document.hidden) reg?.waiting?.postMessage({ unseen: true }); });
      await worker.ready;
      setTimeout(() => reg.active?.postMessage({ fill: part }), part ? 4000 : 9000);
      // An older separate copy of one of our own parts, in the very folder that part has here, must not serve old pages.
      // Only these exact folders: other apps on this web address, beside, above or inside this one, are never touched.
      const ours = ['valley/', 'house/', 'books/', 'race/', 'stomp/', 'camera/'].map(folder => reg.scope + folder);
      for (const r of await worker.getRegistrations()) if (ours.includes(r.scope)) r.unregister();
    } catch (e) { console.info('no offline copy yet', e); }
  }
})();
