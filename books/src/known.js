// When is a number truly known? NUMBERS-PLAN.md part 8. Each list holds first tries only, without help: [1 or 0, 'YYYY-MM-DD'], newest last.
export const NEED = { finds: [5, 6], makes: [2, 3], writes: [3, 4] };
export const today = (d = new Date()) => `${d.getFullYear()}-${('0' + (d.getMonth() + 1)).slice(-2)}-${('0' + d.getDate()).slice(-2)}`;
const apart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), jobs = n => +n === 0 ? ['finds', 'writes'] : ['finds', 'makes', 'writes'];
export const passes = (L, [k, m]) => (L || []).slice(-m).filter(t => t[0]).length >= k;
export const job = (nums, j, n) => passes(nums[j]?.[n], NEED[j]);
/* all jobs right often enough, and right answers on 3 different days */
export const ready = (nums, n) => jobs(n).every(j => job(nums, j, n)) && new Set(jobs(n).flatMap(j => nums[j][n].slice(-NEED[j][1]).filter(t => t[0]).map(t => t[1]))).size >= 3;
export const due = (nums, n, day) => { const k = nums.known?.[n]; return !!k && !k.back && apart(k.day, day) >= 7; };
/* call after every first try. 'new' = known now, 'kept' = still knew it a week later, 'lost' = quietly back to practising */
export function judge(nums, n, ok, day) { const K = nums.known ||= {}; if (K[n]) { if (!due(nums, n, day)) return null; if (ok) { K[n].back = day; return 'kept'; } delete K[n]; for (const j of jobs(n)) if (nums[j]?.[n]) nums[j][n] = nums[j][n].slice(-1); return 'lost'; } if (ready(nums, n)) { K[n] = { day }; return 'new'; } return null; }
/* taking away: 4 of the last 5 with real things, on two days, with two different pairs. [ok, day, '5-2'] */
export const takesKnown = L => { const g = (L || []).slice(-5).filter(t => t[0]); return g.length >= 4 && new Set(g.map(t => t[1])).size >= 2 && new Set(g.map(t => t[2])).size >= 2; };
