// The outside view of the dollhouse, lighter: grass, flowers and trees that stand outside the picture are not sent to the
// graphics chip. Nothing that can be seen changes: everything is left where it is, in the same order; the parts' own
// geometry is put back after each picture. A generous edge is kept for the wind and the slow sway of the camera.
const KIND = { grass0: ['iP', 0, 1.6, .3], grass1: ['iP', 0, 1.6, .3], flowers: ['iP', .4, 1.4, .3], treesA: ['iT', 2.4, 4.2, .6], treesB: ['iT', 2.4, 4.6, .6], treesC: ['iT', 2.4, 4.2, .6], treesD: ['iT', 2.4, 4.6, .6], bushes: ['iT', .8, 2.6, .6] };
export function lighter(T, parts, cam) {
  const F = new T.Frustum(), M = new T.Matrix4(), S = new T.Sphere(), own = {}, less = {}; let key = '';
  for (const n in KIND) own[n] = parts[n].geometry;
  const sort = () => {
    cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const n in KIND) {
      const g = own[n], [name, up, big, edge] = KIND[n], at = g.attributes[name].array, keep = [];
      for (let i = 0; i < at.length / 4; i++) { const s = at[i * 4 + 3]; S.center.set(at[i * 4], at[i * 4 + 1] + up * s, at[i * 4 + 2]); S.radius = big * s + edge; if (F.intersectsSphere(S)) keep.push(i); }
      less[n]?.g.dispose(); const c = new T.InstancedBufferGeometry(); c.index = g.index; c.userData = g.userData;
      for (const k in g.attributes) { const a = g.attributes[k]; if (!a.isInstancedBufferAttribute) { c.setAttribute(k, a); continue; } const z = a.itemSize, b = new Float32Array(keep.length * z); keep.forEach((i, j) => { for (let q = 0; q < z; q++) b[j * z + q] = a.array[i * z + q]; }); c.setAttribute(k, new T.InstancedBufferAttribute(b, z)); }
      less[n] = { g: c, keep };
    }
  };
  let on = false;
  return {
    /* still: the camera has come to rest outside */
    before(still) {
      if (!still) return;
      const k = innerWidth + 'x' + innerHeight; if (k !== key) { key = k; sort(); }
      on = true;
      for (const n in KIND) { const g = own[n], { g: c, keep } = less[n]; let a = 0, b = keep.length; while (a < b) { const m = (a + b) >> 1; if (keep[m] < g.instanceCount) a = m + 1; else b = m; } c.instanceCount = a; c.setDrawRange(g.drawRange.start, g.drawRange.count); parts[n].geometry = c; }
    },
    after() { if (!on) return; on = false; for (const n in KIND) parts[n].geometry = own[n]; },
    count: () => Object.fromEntries(Object.keys(KIND).map(n => [n, [less[n]?.keep.length, own[n].attributes[KIND[n][0]].count, less[n]?.g.instanceCount, own[n].instanceCount]])),
  };
}
