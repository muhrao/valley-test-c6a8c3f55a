// Checks what comes back from the tablet before the toy camera uses it: type, length and range. Only a bad piece is left out.
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, a, b) => typeof v === 'number' && v >= a && v <= b, id = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
/* a stored picture: a real PNG of a sensible size, read from its own first bytes */
export const png = b => { if (!(b instanceof ArrayBuffer) || b.byteLength < 45 || b.byteLength > 4e7) return false; const v = new DataView(b), w = v.getUint32(16), h = v.getUint32(20); return v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a && v.getUint32(12) === 0x49484452 && w > 0 && h > 0 && w <= 4096 && h <= 4096; };
const eye = e => isObject(e) && num(e.x, -20, 20) && num(e.y, -20, 20);
/* one toy. key: the name it is stored under; a record that says it is another toy could overwrite that one. bad: something was left out */
export function toy(r, key) { if (!isObject(r) || !id(r.id) || 't:' + r.id !== key || !png(r.png)) return { data: null, bad: true }; const eyes = Array.isArray(r.eyes) ? r.eyes.filter(eye).slice(0, 6) : []; return { data: { ...r, made: num(r.made, 0, 1e14) ? r.made : 0, eyes }, bad: r.eyes !== undefined && (!Array.isArray(r.eyes) || eyes.length !== r.eyes.length) }; }
/* 'home': which toy was last out */
export function home(o) { if (o === undefined || o === null) return { data: null, bad: false }; if (!isObject(o)) return { data: null, bad: true }; const ok = o.out === null || o.out === undefined || id(o.out); return { data: { out: ok ? o.out ?? null : null }, bad: !ok }; }
