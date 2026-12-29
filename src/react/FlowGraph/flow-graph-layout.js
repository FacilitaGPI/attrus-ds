/**
 * Layered layout of a small directed graph. Plain ES module, no dependency and no
 * DOM, so the React wrapper and a non-React consumer (a LiveView hook) share it:
 * `@attrus-ds/core/react/FlowGraph/flow-graph-layout.js`.
 *
 * delegations: columns by distance from the current node, callers to its left and
 *              callees to its right.
 * execution:   columns by longest path, left to right; links numbered in order.
 *
 * Links to the next column are curves in the gap. Every other link (backwards,
 * same column, skipping a column) runs in its own lane under the nodes, and a
 * self link loops over its node, so no line crosses a node box.
 */

const NODE_W = 200;
const NODE_H = 104;
const GAP_X = 96;
const GAP_Y = 48;
const MARGIN = 48;
const LANE = 26;
const MIN_W = 720;
const MIN_H = 320;
const LABEL_CHARS = 12;

function distances(ids, links, start) {
  const column = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i += 1) {
    const id = queue[i];
    for (const link of links) {
      const other = link.from === id ? link.to : link.to === id ? link.from : null;
      if (other === null || column.has(other)) continue;
      column.set(other, column.get(id) + (link.from === id ? 1 : -1));
      queue.push(other);
    }
  }
  const first = Math.min(...column.values());
  for (const [id, c] of column) column.set(id, c - first);
  const apart = Math.max(...column.values()) + 1;
  for (const id of ids) if (!column.has(id)) column.set(id, apart);
  return column;
}

function longestPaths(ids, links) {
  // Depth-first order; a link back to an open node closes a cycle and is ignored.
  const state = new Map();
  const forward = new Map(ids.map((id) => [id, []]));
  const order = [];
  const visit = (id) => {
    state.set(id, 'open');
    for (const { from, to } of links) {
      if (from !== id || state.get(to) === 'open') continue;
      forward.get(id).push(to);
      if (!state.has(to)) visit(to);
    }
    state.set(id, 'done');
    order.unshift(id);
  };
  for (const id of ids) if (!state.has(id)) visit(id);

  const column = new Map(ids.map((id) => [id, 0]));
  for (const id of order) {
    for (const to of forward.get(id)) column.set(to, Math.max(column.get(to), column.get(id) + 1));
  }
  return column;
}

/**
 * @param {Array<{id: string}>} nodes
 * @param {Array<{from: string, to: string, label?: string, weight?: number}>} links
 * @param {{variant?: 'delegations'|'execution', current?: string}} [options]
 */
export function layoutFlowGraph(nodes, links, { variant = 'delegations', current } = {}) {
  const ids = [...new Set(nodes.map((n) => n.id))];
  if (!ids.length) return { width: MIN_W, height: MIN_H, maxZoom: 4, nodes: [], links: [] };

  const known = new Set(ids);
  const valid = links
    .map((link, index) => ({ ...link, index }))
    .filter((link) => known.has(link.from) && known.has(link.to));

  const column = variant === 'execution'
    ? longestPaths(ids, valid)
    : distances(ids, valid, known.has(current) ? current : ids[0]);

  const columns = [];
  for (const id of ids) (columns[column.get(id)] ||= []).push(id);

  const span = (count) => count * NODE_H + (count - 1) * GAP_Y;
  const tallest = span(Math.max(...columns.map((c) => c.length)));
  const lanes = valid.filter((l) => l.from !== l.to && column.get(l.to) !== column.get(l.from) + 1).length;
  const usedW = MARGIN * 2 + columns.length * NODE_W + (columns.length - 1) * GAP_X;
  const usedH = MARGIN * 2 + tallest + lanes * LANE;
  const width = Math.max(MIN_W, usedW);
  let height = Math.max(MIN_H, usedH);
  const left = (width - usedW) / 2 + MARGIN;
  const top = (height - usedH) / 2 + MARGIN;

  const boxes = new Map();
  columns.forEach((members, c) => {
    members.forEach((id, row) => {
      boxes.set(id, {
        id,
        column: c,
        x: left + c * (NODE_W + GAP_X),
        y: top + (tallest - span(members.length)) / 2 + row * (NODE_H + GAP_Y),
        width: NODE_W,
        height: NODE_H,
      });
    });
  });

  const heaviest = Math.max(1, ...valid.map((l) => (l.weight > 0 ? l.weight : 0)).filter(Number.isFinite));
  const placed = [];
  let lane = 0;

  const routed = valid.map((link, step) => {
    const a = boxes.get(link.from);
    const b = boxes.get(link.to);
    const full = variant === 'execution' ? String(step + 1) : String(link.label ?? '');
    const label = full.length > LABEL_CHARS ? `${full.slice(0, LABEL_CHARS - 1)}…` : full;
    const labelWidth = label ? Math.max(24, label.length * 7 + 10) : 0;
    const y1 = a.y + NODE_H / 2;
    const y2 = b.y + NODE_H / 2;
    let d;
    let x;
    let y;

    if (link.from === link.to) {
      const from = a.x + NODE_W * 0.65;
      const to = a.x + NODE_W * 0.35;
      d = `M${from} ${a.y} C${from} ${a.y - 34} ${to} ${a.y - 34} ${to} ${a.y}`;
      x = a.x + NODE_W / 2;
      y = a.y - 25;
    } else if (b.column === a.column + 1) {
      const x1 = a.x + NODE_W;
      x = (x1 + b.x) / 2;
      y = (y1 + y2) / 2;
      d = `M${x1} ${y1} C${x} ${y1} ${x} ${y2} ${b.x} ${y2}`;
      // ponytail: labels of crossing links are pushed down one by one; a dense
      // graph may detach one from its curve. Route per port if that happens.
      while (placed.some((p) => Math.abs(p.x - x) < 90 && Math.abs(p.y - y) < 22)) y += 24;
    } else {
      const under = top + tallest + LANE * (lane + 0.75);
      const out = a.x + NODE_W + 16 + (lane % 4) * 8;
      const into = b.x - 16 - (lane % 4) * 8;
      lane += 1;
      d = `M${a.x + NODE_W} ${y1} H${out} V${under} H${into} V${y2} H${b.x}`;
      x = (out + into) / 2;
      y = under;
    }
    if (label) placed.push({ x, y });

    const weight = Number.isFinite(link.weight) && link.weight > 0 ? link.weight : 0;
    return {
      index: link.index,
      from: link.from,
      to: link.to,
      d,
      x,
      y,
      label,
      labelWidth,
      strokeWidth: 1.5 + (4.5 * weight) / heaviest,
    };
  });

  // labels pushed down in a dense graph must stay on the canvas
  height = Math.max(height, ...placed.map((p) => p.y + MARGIN / 2));

  // At the largest zoom a phone shows the drawing at about its natural size.
  const maxZoom = Math.max(4, Math.ceil(Math.max(width, height) / 320));
  return { width, height, maxZoom, nodes: ids.map((id) => boxes.get(id)), links: routed };
}
