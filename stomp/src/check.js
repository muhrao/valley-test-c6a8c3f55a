// Checks what comes back from the tablet before the game uses it. Only a bad piece is left out.
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
/* 'home': how often he finished, which sounds and words he heard ('s', 'w_sun') and which he knew. bad: the pieces that were left out */
export function home(o) {
  const bad = []; if (o === undefined || o === null) return { data: null, bad }; if (!isObject(o)) return { data: null, bad: ['home'] };
  const list = k => { const out = {}; if (o[k] === undefined) return out; if (!isObject(o[k])) { bad.push(k); return out; } for (const n of Object.keys(o[k])) if (/^(w_)?[a-z]{1,8}$/.test(n) && whole(o[k][n], 0, 1e6)) out[n] = o[k][n]; else bad.push(k + '.' + n.slice(0, 20)); return out; };
  const plays = o.plays === undefined ? 0 : whole(o.plays, 0, 1e6) ? o.plays : (bad.push('plays'), 0);
  return { data: { plays, seen: list('seen'), know: list('know') }, bad };
}
