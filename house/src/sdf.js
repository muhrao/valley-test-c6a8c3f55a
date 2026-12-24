// Small sculpting kit: distance shapes, smooth joins, and "surface nets" to turn them into a mesh.
// Used at build time (Rexie, bunny, tree...) and at run time (the child's drawings).
export const len = Math.hypot, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const px = x - cx, py = y - cy, pz = z - cz, k0 = len(px / rx, py / ry, pz / rz), k1 = len(px / (rx * rx), py / (ry * ry), pz / (rz * rz)); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
export const sph = (x, y, z, cx, cy, cz, r) => len(x - cx, y - cy, z - cz) - r;
// capsule with two radii
export const cone = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return len(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t); };
export function chain(x, y, z, pts, k = .05) { let d = 1e9; for (let i = 1; i < pts.length; i++) d = smin(d, cone(x, y, z, pts[i - 1], pts[i], pts[i - 1][3], pts[i][3]), k); return d; }

export function surfaceNets(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const F = new Float32Array(nx * ny * nz); let n = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[n++] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], sx = 1, sy = nx, sz = nx * ny;
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz; let m = 0;
    for (let q = 0; q < 8; q++) { c[q] = F[o + (q & 1) * sx + (q >> 1 & 1) * sy + (q >> 2) * sz]; if (c[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, w = 0;
    for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const t = c[a] / (c[a] - c[b]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); w++; }
    id[o] = pos.length / 3; pos.push(lo[0] + (i + x / w) * h, lo[1] + (j + y / w) * h, lo[2] + (k + z / w) * h);
  }
  const quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; flip ? idx.push(a, c2, b, b, c2, d) : idx.push(a, b, c2, b, d, c2); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + j * sy + k * sz, s = F[o] < 0;
    if (s !== F[o + sx] < 0) quad(id[o - sy - sz], id[o - sz], id[o - sy], id[o], !s);
    if (s !== F[o + sy] < 0) quad(id[o - sx - sz], id[o - sx], id[o - sz], id[o], !s);
    if (s !== F[o + sz] < 0) quad(id[o - sx - sy], id[o - sy], id[o - sx], id[o], !s);
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}
export function gradient(f, x, y, z, e = .004) { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = len(a, b, c) || 1; return [a / l, b / l, c / l]; }
