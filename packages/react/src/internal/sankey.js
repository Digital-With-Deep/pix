// Layout for SankeyChart, without React, so the smoke test can check it.

/**
 * Places nodes in columns and links between them. A node's column is its longest path from a
 * source, unless it names one. Heights share one scale, so a link is as thick at both ends.
 */
export function layoutSankey({ nodes, links, width, height, nodeWidth = 12, gap = 14 }) {
  const byId = new Map(nodes.map((n) => [n.id, { ...n, in: [], out: [] }]));
  const used = links.filter((l) => l.value > 0 && byId.has(l.source) && byId.has(l.target) && l.source !== l.target).map((l) => ({ ...l }));
  for (const l of used) { byId.get(l.source).out.push(l); byId.get(l.target).in.push(l); }
  const list = [...byId.values()].filter((n) => n.in.length || n.out.length);
  const depth = (n, seen = new Set()) => { // longest path back to a source; a loop stops the walk
    if (n.column != null) return n.column;
    if (seen.has(n.id)) return 0;
    seen.add(n.id);
    const d = n.in.length ? 1 + Math.max(...n.in.map((l) => depth(byId.get(l.source), seen))) : 0;
    seen.delete(n.id);
    return d;
  };
  for (const n of list) { n.col = depth(n); n.value = Math.max(n.in.reduce((s, l) => s + l.value, 0), n.out.reduce((s, l) => s + l.value, 0)); }
  const cols = [];
  for (const n of list) (cols[n.col] = cols[n.col] || []).push(n);
  const columns = cols.filter(Boolean);
  const scale = Math.min(...columns.map((c) => Math.max(20, height - gap * (c.length - 1)) / (c.reduce((s, n) => s + n.value, 0) || 1)));
  columns.forEach((c, i) => {
    const tall = c.reduce((s, n) => s + Math.max(2, n.value * scale), 0) + gap * (c.length - 1);
    let y = Math.max(0, (height - tall) / 2);
    for (const n of c) {
      n.x = columns.length > 1 ? (i / (columns.length - 1)) * (width - nodeWidth) : 0;
      n.y = y; n.h = Math.max(2, n.value * scale); n.last = i === columns.length - 1; n.first = i === 0;
      y += n.h + gap;
    }
  });
  for (const n of list) { // links leave and arrive in the order of the nodes they join, so they cross as little as possible
    let a = n.y, b = n.y;
    for (const l of n.out.sort((p, q) => byId.get(p.target).y - byId.get(q.target).y)) { l.h = l.value * scale; l.y0 = a + l.h / 2; a += l.h; }
    for (const l of n.in.sort((p, q) => byId.get(p.source).y - byId.get(q.source).y)) { l.y1 = b + (l.value * scale) / 2; b += l.value * scale; }
  }
  for (const l of used) {
    const s = byId.get(l.source), t = byId.get(l.target), x0 = s.x + nodeWidth, x1 = t.x, m = (x0 + x1) / 2;
    l.path = `M${x0.toFixed(1)} ${l.y0.toFixed(1)}C${m.toFixed(1)} ${l.y0.toFixed(1)} ${m.toFixed(1)} ${l.y1.toFixed(1)} ${x1.toFixed(1)} ${l.y1.toFixed(1)}`;
  }
  return { nodes: list, links: used, columns: columns.length };
}
