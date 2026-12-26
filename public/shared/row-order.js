/**
 * Row order with fewer crossings for pages whose x is the year (TODO #122).
 * The page keeps x; this file only chooses each node's y. It runs the vendored dagre 3.1.5 with
 * `ranker: 'none'`, so dagre keeps the layer we give each node (its year, or its year bucket) and does
 * only its crossing reduction and row placement.
 * A plain global, `RowOrder`; no bundler. Load /shared/vendor/dagre.min.js first.
 * Holds no data and fetches nothing. The order is layout, not meaning: a row says nothing about a polity.
 */
(function (root) {
  'use strict';

  /**
   * y for each node, chosen to cross fewer edges while x stays fixed.
   *   nodes: [{ id, x }]   x a number (a year); nodes with the same layer share a column
   *   edges: [{ source, target, weight? }]   direction does not matter; an edge inside one layer is ignored
   *   opts.bucket: years per layer (default: every distinct x is its own layer)
   * Returns Map id → y in row units (nodes in one layer at least 1 apart; values may be fractional), 0 at the top.
   */
  function layout(nodes, edges, opts) {
    const dagre = root.dagre;
    if (!dagre || !dagre.layout) throw new Error('RowOrder: load /shared/vendor/dagre.min.js first');
    const bucket = opts && opts.bucket > 0 ? opts.bucket : 0;
    const xs = nodes.map(n => n.x);
    const lo = Math.min(...xs);
    const distinct = [...new Set(xs)].sort((a, b) => a - b);
    const index = new Map(distinct.map((x, i) => [x, i]));
    const rankOf = x => (bucket ? Math.floor((x - lo) / bucket) : index.get(x));

    const g = new dagre.graphlib.Graph({ multigraph: true });
    g.setGraph({ rankdir: 'LR', ranker: 'none', nodesep: 0, ranksep: 1, edgesep: 0 });
    const rank = new Map();
    for (const n of nodes) {
      const r = rankOf(n.x);
      rank.set(n.id, r);
      g.setNode(n.id, { width: 1, height: 1, rank: 2 * r });
    }
    // dagre 3.1.5 with ranker 'none' throws in translateGraph on any edge that gets no dummy node: one
    // inside a layer, one pointing to a lower layer, or one spanning a single rank. So each edge runs
    // from the lower layer to the higher, edges inside a layer are left out, and every layer is given
    // rank 2r, as dagre's own rankers do when they leave room for edge labels.
    let k = 0;
    for (const e of edges) {
      const a = rank.get(e.source), b = rank.get(e.target);
      if (a == null || b == null || a === b) continue;
      const [v, w] = a < b ? [e.source, e.target] : [e.target, e.source];
      g.setEdge(v, w, { weight: e.weight > 0 ? e.weight : 1, minlen: 1 }, 'e' + k++);
    }
    dagre.layout(g);
    // LR swaps axes; dagre's y is the row. Shift so the top row is 0.
    const out = new Map();
    let top = Infinity;
    for (const n of nodes) top = Math.min(top, g.node(n.id).y);
    for (const n of nodes) out.set(n.id, g.node(n.id).y - top);
    return out;
  }

  /**
   * Straight-line crossings: pairs of edges whose segments meet at a point that is not a shared end.
   *   pos: Map id → { x, y }
   * O(E²); for comparing two orders, not for every frame.
   */
  function crossings(edges, pos) {
    const seg = [];
    for (const e of edges) {
      const p = pos.get(e.source), q = pos.get(e.target);
      if (p && q && e.source !== e.target) seg.push([e.source, e.target, p, q]);
    }
    const side = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    let n = 0;
    for (let i = 0; i < seg.length; i++) {
      for (let j = i + 1; j < seg.length; j++) {
        const [s1, t1, a, b] = seg[i], [s2, t2, c, d] = seg[j];
        if (s1 === s2 || s1 === t2 || t1 === s2 || t1 === t2) continue;
        const d1 = side(a, b, c), d2 = side(a, b, d), d3 = side(c, d, a), d4 = side(c, d, b);
        if (d1 * d2 < 0 && d3 * d4 < 0) n++;
      }
    }
    return n;
  }

  root.RowOrder = Object.freeze({ layout, crossings });
})(typeof self !== 'undefined' ? self : globalThis);
