// Voice and small sounds of the start page. Every clip is a file in audio/; the small sounds are made here.
const CLIPS = ['hello', 'valley', 'house', 'race', 'books', 'stomp', 'camera', 'who', 'pick', 'album', 'fox', 'bunny', 'whale', 'lion', 'duck', 'owl'];
const loaded = {};
let ac = null, playing = null, until = 0;

const load = name => loaded[name] ||= JOIN.bytes(`audio/${name}.m4a`)
  .then(bytes => new Promise((ok, no) => ac.decodeAudioData(bytes, ok, no)))
  .catch(() => { delete loaded[name]; return null; });

function note(from, seconds, loud, shape = 'sine', wait = 0, to = from) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wait;
  o.type = shape;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + seconds);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(loud * A.level, t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + seconds);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + seconds + .02);
}

const A = {
  level: 1,
  said: [],
  onwake: null,
  // sound may only begin after a touch
  wake(quiet) { // quiet: no greeting
    if (!ac) { ac = new AudioContext(); for (const n of CLIPS.slice(0, 7)) load(n); }
    if (ac.state !== 'running') ac.resume();
    if (!quiet) A.onwake?.();
  },
  sleep(hidden) { if (ac) hidden ? ac.suspend() : ac.resume(); },
  busy: () => !!ac && ac.currentTime < until,
  left: () => ac && ac.state === 'running' ? Math.max(0, until - ac.currentTime) : 0, // seconds of voice still to come
  async say(name) {
    A.said.push(name);
    if (!ac || !CLIPS.includes(name)) return;
    const clip = await load(name);
    if (!clip) return;
    try { playing?.stop(); } catch { /* it had already ended */ }
    const s = ac.createBufferSource(), g = ac.createGain();
    g.gain.value = A.level;
    s.buffer = clip; s.connect(g).connect(ac.destination); s.start();
    playing = s; until = ac.currentTime + clip.duration;
  },
  pop() { note(520, .12, .10, 'sine', 0, 780); },
  door() { [523, 659, 784, 1047].forEach((f, i) => note(f, .35, .07, 'triangle', i * .06)); },
};
export default A;
