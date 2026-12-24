// Reasons to come back tomorrow: one parcel a day with a dress nobody has seen yet. Missing a day loses nothing.
// cut, cloth picture, cloth, trim, sash, size of the picture
export const GIFTS = [
  ['fairy', 'hearts', '#ff8fb4', '#fff6b0', '#e8437f', 1], ['party', 'stars', '#8f7bf0', '#fff0c8', '#ffc83d', 1], ['princess', 'leaf', '#8fdcc0', '#ffd873', '#ff9fc0', 1], ['rainbow', 'dots', '#7cc4f7', '#fff4f8', '#ff6f9f', 1], ['white', 'hearts', '#ffc24d', '#fff6ea', '#ff6f9f', 1],
  ['party', 'leaf', '#fff0b8', '#8fd99a', '#5dbb7c', 1], ['princess', 'hearts', '#ff7f9f', '#fff0c8', '#ffd873', 1], ['fairy', 'swirl', '#b99af5', '#efe6ff', '#8f5fe0', 1], ['white', 'rainbow', '#ffffff', '#ff9fc0', '#7cc4f7', 1], ['rainbow', 'stars', '#ff8f6b', '#ffe9b4', '#ffc83d', 1],
  ['princess', 'stars', '#5f7fe0', '#ffe07a', '#ffe07a', 1], ['party', 'hearts', '#7fd8d8', '#fff2f6', '#ff6f9f', 1], ['fairy', 'dots', '#ffb35c', '#fff6ea', '#f2703f', 1], ['white', 'swirl', '#ff9fc0', '#fff0f6', '#b99af5', 1], ['rainbow', 'leaf', '#d8b8ff', '#e6f9c9', '#5dbb7c', 1],
  ['party', 'swirl', '#ff7f7a', '#ffe9b4', '#ffc83d', 1], ['princess', 'dots', '#c39bf2', '#fff4f8', '#ff9fc0', 1], ['fairy', 'stars', '#6fc3f0', '#ffffff', '#ffe07a', 1], ['white', 'leaf', '#a9e3b5', '#fff6b0', '#ff9fc0', 1], ['rainbow', 'hearts', '#ffe066', '#ff9fc0', '#ff6f9f', 1],
];
const wheel = h => { const n = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return n; }, turn = (h, k) => { const c = wheel(h), r = k % 3; return '#' + [c[r], c[(r + 1) % 3], c[(r + 2) % 3]].map(v => v.toString(16).padStart(2, '0')).join(''); };
/* after the first twenty the same cuts come round again in other colours */
export const gift = i => { const [n, pat, a, b, c, k] = GIFTS[i % GIFTS.length], r = Math.floor(i / GIFTS.length); return { gift: i, n, pat, bg: turn(a, r), trim: turn(b, r), sash: turn(c, r), k }; };
export const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
