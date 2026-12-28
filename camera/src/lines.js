// Calm areas and calm lines for the coloring page: no slivers, no combs, no doubled edges, no lone dots.
import { pieces, shrink } from './cut.js';
const { min, max, sqrt, exp, hypot, round, floor } = Math, F32 = Float32Array;
/* the same distances as in cut.js, written for the big page: about three times as fast */
export function dist(m, W, H, v = 1) { const n = W * H, d = new Float32Array(n), D = 1.414; for (let i = 0; i < n; i++) d[i] = m[i] === v ? 0 : 1e6; down(d, W, H, D); up(d, W, H, D); return d; }
function down(d, W, H, D) { for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { let q = d[i], a; if (q === 0) continue; if (x && (a = d[i - 1] + 1) < q) q = a; if (y) { if ((a = d[i - W] + 1) < q) q = a; if (x && (a = d[i - W - 1] + D) < q) q = a; if (x < W - 1 && (a = d[i - W + 1] + D) < q) q = a; } d[i] = q; } }
function up(d, W, H, D) { for (let y = H - 1, i = W * H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--, i--) { let q = d[i], a; if (q === 0) continue; if (x < W - 1 && (a = d[i + 1] + 1) < q) q = a; if (y < H - 1) { if ((a = d[i + W] + 1) < q) q = a; if (x < W - 1 && (a = d[i + W + 1] + D) < q) q = a; if (x && (a = d[i + W - 1] + D) < q) q = a; } d[i] = q; } }

/* Areas too small or too thin to color join the neighbour they touch most. lab is changed in place and numbered again; returns the sizes */
export function calmAreas(lab, W, H, least, deep) {
  const N = W * H;
  for (let t = 0; t < 4; t++) {
    let n = 0; for (let i = 0; i < N; i++) if (lab[i] > n) n = lab[i];
    const area = new Float64Array(n + 1), depth = new F32(n + 1), E = new Uint8Array(N), side = new Map();
    const meet = (a, b) => { const k = a * 256 + b; side.set(k, (side.get(k) || 0) + 1); };
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const a = lab[i]; area[a]++; if (x < W - 1 && lab[i + 1] !== a) { E[i] = E[i + 1] = 1; meet(a, lab[i + 1]); meet(lab[i + 1], a); } if (y < H - 1 && lab[i + W] !== a) { E[i] = E[i + W] = 1; meet(a, lab[i + W]); meet(lab[i + W], a); } }
    const d = dist(E, W, H); for (let i = 0; i < N; i++) if (d[i] > depth[lab[i]]) depth[lab[i]] = d[i];
    const to = Array.from({ length: n + 1 }, (_, i) => i), root = a => { while (to[a] !== a) a = to[a]; return a; };
    let moved = 0; for (const l of [...area.keys()].filter(l => l && area[l] && (area[l] < least || depth[l] < deep)).sort((a, b) => area[a] - area[b])) {
      let b = 0, bv = 0; for (let q = 1; q <= n; q++) { const v = side.get(l * 256 + q) || 0; if (v > bv && root(q) !== l) { bv = v; b = q; } }
      if (b) { to[l] = root(b); moved++; } }
    if (!moved) break; for (let i = 0; i < N; i++) if (lab[i]) lab[i] = root(lab[i]);
  }
  const num = new Uint8Array(256), size = []; for (let i = 0; i < N; i++) { const a = lab[i]; if (!a) continue; if (!num[a]) { size.push(0); num[a] = size.length; } lab[i] = num[a]; size[num[a] - 1]++; } return size;
}

const grow = (a, w, h, w2, h2) => { const o = new F32(w2 * h2); for (let y = 0; y < h2; y++) { const v = min(h - 1.001, max(0, (y + .5) * h / h2 - .5)), j = floor(v), g = v - j, j1 = min(h - 1, j + 1); for (let x = 0; x < w2; x++) { const u = min(w - 1.001, max(0, (x + .5) * w / w2 - .5)), i = floor(u), e = u - i, i1 = min(w - 1, i + 1); o[y * w2 + x] = (a[j * w + i] * (1 - e) + a[j * w + i1] * e) * (1 - g) + (a[j1 * w + i] * (1 - e) + a[j1 * w + i1] * e) * g; } } return o; };
/* a soft blur: three running means */
export function soften(a, W, H, sg) { const q = max(1, round((sqrt(4 * sg * sg + 1) - 1) / 2)), d = 2 * q + 1; let c = a; for (let t = 0; t < 3; t++) { const b = new F32(a.length), e = new F32(a.length); for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let u = -q; u <= q; u++) s += c[o + min(W - 1, max(0, u))]; for (let x = 0; x < W; x++) { b[o + x] = s / d; s += c[o + min(W - 1, x + q + 1)] - c[o + max(0, x - q)]; } } for (let x = 0; x < W; x++) { let s = 0; for (let u = -q; u <= q; u++) s += b[min(H - 1, max(0, u)) * W + x]; for (let y = 0; y < H; y++) { e[y * W + x] = s / d; s += b[min(H - 1, y + q + 1) * W + x] - b[max(0, y - q) * W + x]; } } c = e; } return c; }

/* The toy's own folds, mouth and seams as a few even lines. They never stop a color. E: the borders already drawn.
   A line is kept only when it is long, on its own (not beside a border, not one of a row) and among the strongest */
export function fineLines({ pre, al, w, h, PW, PH, at, lab, E, most = 12 }) {
  const z = .5, gw = round(at.w * z), gh = round(at.h * z), k = min(1, max(gw, gh) / max(w, h)), sw = max(8, round(w * k)), sh = max(8, round(h * k)), sp = shrink(pre, w, h, sw, sh), sa = shrink(al, w, h, sw, sh), Y = new F32(sw * sh), A = new F32(sw * sh);
  for (let i = 0; i < Y.length; i++) { Y[i] = .3 * sp[i * 3] + .59 * sp[i * 3 + 1] + .11 * sp[i * 3 + 2]; A[i] = sa[i * 3] / 255; }
  let rough = 0, seen = 0; for (let y = 2; y < sh - 2; y++) for (let x = 2; x < sw - 2; x++) { const i = y * sw + x; if (A[i] < .99 || A[i - 2] < .99 || A[i + 2] < .99 || A[i - 2 * sw] < .99 || A[i + 2 * sw] < .99) continue; seen++; if (max(Math.abs(Y[i + 1] - Y[i - 1]), Math.abs(Y[i + sw] - Y[i - sw])) > 9) rough++; } if (rough > seen * .5) return new Uint8Array(PW * PH); /* fur: hairs are no folds */
  const y2 = grow(Y, sw, sh, gw, gh), a2 = grow(A, sw, sh, gw, gh), far = dist(E, PW, PH), out = new Uint8Array(PW * PH), G = gw * gh, page = (x, y) => { const X = round(x / z + at.x), Q = round(y / z + at.y); return X < 0 || Q < 0 || X >= PW || Q >= PH ? -1 : Q * PW + X; };
  for (const f of [2, 3]) {
    const [a, b] = [2.1 * f, 5.2 * f].map(v => { const p = soften(y2, gw, gh, v), q = soften(a2, gw, gh, v); for (let i = 0; i < G; i++) p[i] /= max(.02, q[i]); return p; });
    const D = new F32(G), vals = []; for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) { const j = page(x, y); if (j < 0 || !lab[j] || far[j] < 20) continue; D[i] = (b[i] - a[i]) / (18 + .42 * b[i]); if (i % 5 === 0) vals.push(D[i]); }
    vals.sort((p, q) => q - p); const th = max(.05, vals[floor(vals.length * .05)] || 9), mid = new Uint8Array(G), r = 2;
    for (let y = r; y < gh - r; y++) for (let x = r; x < gw - r; x++) { const i = y * gw + x, v = D[i]; if (v <= th * .7) continue; let bend = 0, o = 0; for (const [u, q] of [[1, 1], [gw, 1], [gw + 1, .5], [gw - 1, .5]]) { const c = (2 * v - D[i + u * r] - D[i - u * r]) * q; if (c > bend) { bend = c; o = u; } } if (o && v >= D[i + o] && v >= D[i - o] && bend > .004) mid[i] = 1; }
    const near = dist(mid, gw, gh), on = new Uint8Array(G); for (let i = 0; i < G; i++) on[i] = near[i] < 1.6 && D[i] ? 1 : 0;
    const q = pieces(on, gw, gh), I = Array.from({ length: q.n + 1 }, () => ({ x0: 1e9, x1: 0, y0: 1e9, y1: 0, top: 0, n: 0, s: 0, ss: 0 }));
    for (let i = 0; i < G; i++) { const l = q.L[i]; if (!l) continue; const o = I[l], x = i % gw, y = i / gw | 0, d = far[page(x, y)]; o.x0 = min(o.x0, x); o.x1 = max(o.x1, x); o.y0 = min(o.y0, y); o.y1 = max(o.y1, y); o.top = max(o.top, D[i]); o.n++; o.s += d; o.ss += d * d; }
    const long = o => hypot(o.x1 - o.x0, o.y1 - o.y0), L = []; for (let l = 1; l <= q.n; l++) { const o = I[l], m = o.s / o.n, dev = sqrt(max(0, o.ss / o.n - m * m)); if (o.top < th * 1.25 || long(o) < 52) continue; if (m < 50 && dev < 17) continue; /* runs along a border: the same edge twice */ if (o.n > long(o) * 5.5) continue; /* a tangle */ L.push([l, o.top * sqrt(long(o)), o]); }
    /* a row of alike short lines is a comb (keys, ribs, fur): out */ const comb = L.filter(([, , o]) => L.filter(([, , p]) => p !== o && hypot((o.x0 + o.x1 - p.x0 - p.x1) / 2, (o.y0 + o.y1 - p.y0 - p.y1) / 2) < min(52, max(long(o), long(p)) * .7) && long(p) < long(o) * 2).length >= 2); const good = L.filter(e => !comb.includes(e)).sort((p, q) => q[1] - p[1]);
    if (good.length > most && f < 3) continue; const keep = new Uint8Array(q.n + 1); for (const [l] of good.slice(0, most)) keep[l] = 1; if (good.length > most * 2.5) break;
    const m = new Uint8Array(G); for (let i = 0; i < G; i++) if (mid[i] && keep[q.L[i]]) m[i] = 1; const s = soften(Float32Array.from(dist(m, gw, gh), d => max(0, 1 - d / 5)), gw, gh, 1);
    const big = grow(s, gw, gh, round(at.w), round(at.h)), bw = round(at.w), bh = round(at.h), X0 = round(at.x), Y0 = round(at.y); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const X = X0 + x, Q = Y0 + y; if (X < 0 || Q < 0 || X >= PW || Q >= PH || !lab[Q * PW + X]) continue; out[Q * PW + X] = 255 * max(0, min(1, (big[y * bw + x] - .36) * 6)); }
    break; }
  return out;
}
