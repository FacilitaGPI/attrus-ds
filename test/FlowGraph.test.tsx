/** FlowGraph: layout invariants over generated graphs, then the React contract. */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { layoutFlowGraph } from '../src/react/FlowGraph/flow-graph-layout.js';
import { FlowGraph, FlowGraphLink, FlowGraphNode } from '../src/react/FlowGraph/FlowGraph';

type Box = { x: number; y: number; width: number; height: number };

let seed = 1;
const random = (n: number) => {
  seed = (seed * 48271) % 2147483647;
  return seed % n;
};
const graph = (size: number, edges: number) => {
  const nodes = Array.from({ length: size }, (_, i) => ({ id: `n${i}` }));
  const links = Array.from({ length: size ? edges : 0 }, () => ({
    from: `n${random(size)}`,
    to: `n${random(size)}`,
    weight: random(5) - 1,
    label: 'x'.repeat(random(40)),
  }));
  return { nodes, links };
};

const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Points along the M/C/H/V paths the layout emits. */
const points = (d: string) => {
  const out: Array<[number, number]> = [];
  let [x, y] = [0, 0];
  for (const [, cmd, args] of d.matchAll(/([MCHV])([^MCHV]*)/g)) {
    const v = args.trim().split(/\s+/).map(Number);
    const to: [number, number] = cmd === 'H' ? [v[0], y] : cmd === 'V' ? [x, v[0]] : [v[v.length - 2], v[v.length - 1]];
    if (cmd !== 'M') {
      for (let t = 0; t <= 1; t += 0.02) {
        const u = 1 - t;
        out.push(cmd === 'C'
          ? [u ** 3 * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t ** 3 * to[0],
             u ** 3 * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t ** 3 * to[1]]
          : [x + (to[0] - x) * t, y + (to[1] - y) * t]);
      }
    }
    [x, y] = to;
  }
  return out;
};

const check = (nodes: { id: string }[], links: { from: string; to: string }[], variant: 'delegations' | 'execution') => {
  const layout = layoutFlowGraph(nodes, links, { variant, current: nodes[0]?.id });
  expect(JSON.stringify(layout)).not.toMatch(/NaN|null|Infinity|undefined/);
  expect(layout.nodes).toHaveLength(nodes.length);
  expect(layout.links).toHaveLength(links.length);
  layout.nodes.forEach((a, i) => {
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.y).toBeGreaterThanOrEqual(0);
    expect(a.x + a.width).toBeLessThanOrEqual(layout.width);
    expect(a.y + a.height).toBeLessThanOrEqual(layout.height);
    layout.nodes.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false));
  });
  for (const link of layout.links) {
    expect(link.d).not.toMatch(/NaN|undefined/);
    expect(link.strokeWidth).toBeGreaterThanOrEqual(1.5);
    expect(link.strokeWidth).toBeLessThanOrEqual(6);
    expect(link.label.length).toBeLessThanOrEqual(12);
    // collected, not asserted per point: a million expect() calls take minutes
    const bad = points(link.d).find(([x, y]) =>
      !(x >= 0 && x <= layout.width && y >= 0 && y <= layout.height) ||
      layout.nodes.some((n) => x > n.x + 0.5 && x < n.x + n.width - 0.5 && y > n.y + 0.5 && y < n.y + n.height - 0.5));
    expect(bad && `${link.from}>${link.to} leaves the canvas or crosses a node at ${bad}`).toBeUndefined();
  }
  return layout;
};

describe.each(['delegations', 'execution'] as const)('layoutFlowGraph %s', (variant) => {
  it('keeps boxes apart and lines outside them on generated graphs', () => {
    seed = 7;
    for (let run = 0; run < 150; run += 1) {
      const size = 1 + random(12);
      const { nodes, links } = graph(size, random(20));
      check(nodes, links, variant);
    }
  });

  it('holds with 30 nodes, one node, no links, self links and cycles', () => {
    const big = graph(30, 60);
    check(big.nodes, big.links, variant);
    check(graph(30, 0).nodes, [], variant);
    check([{ id: 'a' }], [], variant);
    check([{ id: 'a' }], [{ from: 'a', to: 'a' }], variant);
    check([{ id: 'a' }, { id: 'b' }, { id: 'c' }], [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'a' }], variant);
  });

  it('ignores links to unknown ids, keeping the original index', () => {
    const out = layoutFlowGraph([{ id: 'a' }, { id: 'b' }], [{ from: 'a', to: 'zz' }, { from: 'a', to: 'b' }], { variant });
    expect(out.links.map((l) => l.index)).toEqual([1]);
  });

  it('is empty, not broken, without nodes', () => {
    expect(layoutFlowGraph([], [{ from: 'a', to: 'b' }], { variant })).toMatchObject({ nodes: [], links: [] });
  });
});

describe('layoutFlowGraph columns', () => {
  const nodes = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  const columns = (links: { from: string; to: string }[], options: object) =>
    layoutFlowGraph(nodes, links, options).nodes.map((n) => n.column);

  it('puts callers left of the current node and callees right, by distance', () => {
    expect(columns([{ from: 'a', to: 'b' }, { from: 'c', to: 'a' }], { current: 'a' })).toEqual([1, 2, 0, 3]);
    expect(columns([{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }], { current: 'c' })).toEqual([0, 1, 2, 3]);
    const calls = [{ from: 'a', to: 'c' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }];
    expect(columns(calls, { current: 'c' })).toEqual([0, 0, 1, 2]);
    // adjacent columns: three direct curves, no lane under the nodes
    layoutFlowGraph(nodes, calls, { current: 'c' }).links.forEach((l) => expect(l.d).not.toMatch(/[HV]/));
  });

  it('draws a thicker line for more volume', () => {
    const out = layoutFlowGraph(nodes, [{ from: 'a', to: 'b', weight: 9 }, { from: 'a', to: 'c', weight: 3 }, { from: 'a', to: 'd' }]);
    expect(out.links.map((l) => l.strokeWidth)).toEqual([6, 3, 1.5]);
  });

  it('moves the labels of crossing links apart and grows the canvas to keep them', () => {
    const many = Array.from({ length: 14 }, () => ({ from: 'a', to: 'b', label: 'x' }));
    const out = layoutFlowGraph(nodes.slice(0, 2), many);
    const ys = out.links.map((l) => l.y);
    expect(new Set(ys).size).toBe(14);
    expect(Math.max(...ys) + 10).toBeLessThanOrEqual(out.height);
    const pair = layoutFlowGraph(nodes, [{ from: 'a', to: 'c', label: '1' }, { from: 'a', to: 'c', label: '2' }]).links;
    expect(Math.abs(pair[0].y - pair[1].y)).toBeGreaterThanOrEqual(22);
  });

  it('runs an execution left to right by the longest path, even with a cycle', () => {
    const links = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'c' }, { from: 'c', to: 'a' }, { from: 'c', to: 'd' }];
    expect(columns(links, { variant: 'execution' })).toEqual([0, 1, 2, 3]);
    const out = layoutFlowGraph(nodes, links, { variant: 'execution' });
    expect(out.links.map((l) => l.label)).toEqual(['1', '2', '3', '4', '5']);
    const unknown = [{ from: 'a', to: 'zz' }, { from: 'a', to: 'b' }, { from: 'zz', to: 'b' }, { from: 'b', to: 'c' }];
    expect(layoutFlowGraph(nodes, unknown, { variant: 'execution' }).links.map((l) => l.label)).toEqual(['1', '2']);
  });

  it('allows enough zoom for a phone to read a large graph', () => {
    const chain = graph(30, 0).nodes;
    const links = chain.slice(1).map((n, i) => ({ from: chain[i].id, to: n.id }));
    const out = layoutFlowGraph(chain, links, { variant: 'execution' });
    expect(out.width / out.maxZoom).toBeLessThanOrEqual(320);
  });
});

const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

/** jsdom has no layout: a 600px stage, a label at its middle and a 200 x 40 tooltip. */
const place = (stage: Element, label: Element, tip: HTMLElement) => {
  stage.getBoundingClientRect = () => box(0, 0, 600, 390);
  label.getBoundingClientRect = () => box(320, 200, 40, 20);
  Object.defineProperties(tip, { offsetWidth: { value: 200 }, offsetHeight: { value: 40 } });
};

/** A 400 x 200 canvas. */
const view = (root: Element) => {
  const canvas = root.querySelector<HTMLElement>('.flow-graph-canvas')!;
  Object.defineProperties(canvas, { clientWidth: { value: 400 }, clientHeight: { value: 200 } });
  return canvas;
};

const pointer = (el: Element, type: string, pointerId: number, clientX: number, clientY: number, button = 0) => {
  const event = new MouseEvent(type, { bubbles: true, clientX, clientY, button });
  Object.defineProperty(event, 'pointerId', { value: pointerId });
  fireEvent(el, event);
};

/** Every line is masked, with one hole per label, where the label is; the moving dashes are not. */
const holes = (root: Element) => {
  const mask = root.querySelector('mask')!;
  const strokes = [...root.querySelectorAll('.flow-graph-line')];
  root.querySelectorAll('.flow-graph-flow').forEach((p) => expect(p.hasAttribute('mask')).toBe(false));
  // user space of the whole canvas, or a straight horizontal line disappears
  const size = root.querySelector('.flow-graph-svg')!.getAttribute('viewBox')!.split(' ').slice(2);
  const all = mask.querySelector('rect')!;
  expect(mask.getAttribute('maskUnits')).toBe('userSpaceOnUse');
  expect(all.getAttribute('fill')).toBe('white');
  [mask, all].forEach((el) => expect([el.getAttribute('width'), el.getAttribute('height')]).toEqual(size));
  expect(strokes.length).toBeGreaterThan(0);
  strokes.forEach((p) => expect(p.getAttribute('mask')).toBe(`url(#${mask.id})`));
  const labels = [...root.querySelectorAll('.flow-graph-label')].map((label) => {
    const [x, y] = label.getAttribute('transform')!.match(/-?[\d.]+/g)!.map(Number);
    const r = label.querySelector('rect')!;
    return [x + Number(r.getAttribute('x')), y - 10, Number(r.getAttribute('width'))];
  });
  expect(labels.length).toBeGreaterThan(0);
  expect([...mask.querySelectorAll('rect[fill="black"]')].map((r) => ['x', 'y', 'width'].map((a) => Number(r.getAttribute(a))))).toEqual(labels);
};

/** The same gestures for the React component and the markup hook. */
const gestures = (canvas: HTMLElement) => {
  const zoom = () => Number(canvas.style.getPropertyValue('--flow-graph-zoom'));
  const svg = canvas.querySelector('.flow-graph-svg')!;
  const wheel = (init: object) => fireEvent.wheel(svg, { deltaY: -1, ...init });
  expect(wheel({})).toBe(true); // a plain wheel is left to the page
  expect(zoom()).toBe(1);
  expect(wheel({ ctrlKey: true })).toBe(false);
  expect(zoom()).toBeCloseTo(1.15);
  wheel({ metaKey: true, deltaY: 1 });
  expect(zoom()).toBeCloseTo(1);
  wheel({ ctrlKey: true });

  canvas.scrollLeft = 100;
  canvas.scrollTop = 50;
  pointer(svg, 'pointerdown', 1, 200, 100);
  pointer(svg, 'pointermove', 1, 170, 90);
  expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([130, 60]);
  expect(canvas.classList.contains('is-dragging')).toBe(true);
  pointer(svg, 'pointerup', 1, 170, 90);
  pointer(svg, 'pointermove', 1, 0, 0);
  expect(canvas.scrollLeft).toBe(130);
  expect(canvas.classList.contains('is-dragging')).toBe(false);

  // only the main button pans
  [1, 2].forEach((button) => {
    pointer(svg, 'pointerdown', 9, 200, 100, button);
    pointer(svg, 'pointermove', 9, 150, 60);
    pointer(svg, 'pointerup', 9, 150, 60, button);
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([130, 60]);
  });

  // a press on a node is a click, not a drag
  pointer(svg.querySelector('.flow-graph-node')!, 'pointerdown', 2, 0, 0);
  pointer(svg, 'pointermove', 2, 50, 50);
  expect(canvas.scrollLeft).toBe(130);

  const before = zoom();
  pointer(svg, 'pointerdown', 3, 100, 100);
  pointer(svg, 'pointerdown', 4, 200, 100);
  pointer(svg, 'pointermove', 4, 300, 100);
  expect(zoom()).toBeCloseTo(before * 2);
  pointer(svg, 'pointercancel', 3, 100, 100);
  pointer(svg, 'pointercancel', 4, 300, 100);
};

const nodes: FlowGraphNode[] = [
  { id: 'a', name: 'Intake', detail: '12 s', status: 'done' },
  { id: 'b', name: 'Lookup', status: 'error', external: true },
  { id: 'c', name: 'A'.repeat(200), status: 'running' },
];
const links: FlowGraphLink[] = [
  { from: 'a', to: 'b', label: '36', description: '36 requests', weight: 36, error: true },
  { from: 'a', to: 'c' },
  { from: 'a', to: 'gone' },
];
const draw = (props: Partial<React.ComponentProps<typeof FlowGraph>> = {}) =>
  render(<FlowGraph aria-label="Relations" nodes={nodes} links={links} current="a" {...props} />);
const svg = () => screen.getByRole('group', { name: 'Relations' });
const node = (name: string) => within(svg() as unknown as HTMLElement).getByText(name).closest('button')!;

describe('FlowGraph', () => {
  it('draws one button per node with type and state as text', () => {
    draw();
    expect(svg().querySelectorAll('foreignObject button')).toHaveLength(3);
    expect(node('Intake').textContent).toBe('IntakeCurrent · 12 sDone');
    expect(node('Lookup').textContent).toBe('LookupOwn runtimeError');
    expect(node('Lookup').className).toBe('flow-graph-node is-external is-error');
    expect(node('Intake').getAttribute('aria-current')).toBe('true');
    expect(node('A'.repeat(200)).title).toHaveLength(200);
  });

  it('gives every link focus and a description, and the list says the same', () => {
    const { container } = draw();
    const drawn = [...container.querySelectorAll('.flow-graph-link')];
    const said = drawn.map((l) => l.getAttribute('aria-label')!);
    expect(said).toEqual(['Intake to Lookup, Error, 36 requests', `Intake to ${'A'.repeat(200)}`]);
    drawn.forEach((l) => expect(l.getAttribute('tabindex')).toBe('0'));
    expect([...container.querySelectorAll('.flow-graph-links li')].map((li) => li.textContent)).toEqual(said);
    expect(container.querySelectorAll('.flow-graph-list > li')).toHaveLength(3);
  });

  it('shows the tooltip on focus and on hover, and closes it with Escape', () => {
    const { container } = draw();
    const link = container.querySelector('.flow-graph-link')!;
    const tip = container.querySelector<HTMLElement>('.flow-graph-tip')!;
    expect(tip.hidden).toBe(true);
    fireEvent.focus(link);
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toBe('Intake to Lookup, Error, 36 requests');
    fireEvent.keyDown(link, { key: 'Escape' });
    expect(tip.hidden).toBe(true);
    fireEvent.mouseEnter(link);
    expect(tip.hidden).toBe(false);
    fireEvent.mouseLeave(link);
    expect(tip.hidden).toBe(true);
    fireEvent.focus(link);
    fireEvent.blur(link);
    expect(tip.hidden).toBe(true);
  });

  it('puts the tooltip above the label, inside the stage, below when there is no room', () => {
    const { container } = draw();
    const link = container.querySelector('.flow-graph-link')!;
    const tip = container.querySelector<HTMLElement>('.flow-graph-tip')!;
    place(container.querySelector('.flow-graph-stage')!, link.querySelector('.flow-graph-label')!, tip);
    fireEvent.focus(link);
    expect([tip.style.left, tip.style.top]).toEqual(['240px', '152px']);
    fireEvent.blur(link);
    link.querySelector('.flow-graph-label')!.getBoundingClientRect = () => box(580, 20, 40, 20);
    fireEvent.focus(link);
    expect([tip.style.left, tip.style.top]).toEqual(['392px', '48px']);
  });

  it('drops the tooltip when its link or the whole graph goes away', () => {
    const { container, rerender } = draw();
    const tip = () => container.querySelector<HTMLElement>('.flow-graph-tip')!;
    const show = () => fireEvent.focus(container.querySelector('.flow-graph-link')!);
    const redraw = (n: FlowGraphNode[], l: FlowGraphLink[]) =>
      rerender(<FlowGraph aria-label="Relations" nodes={n} links={l} current="a" />);
    show();
    redraw(nodes, []);
    expect(tip().hidden).toBe(true);
    redraw(nodes, links);
    show();
    redraw([], []);
    expect(screen.getByText('Nothing to show in the graph.')).toBeTruthy();
    redraw(nodes, links);
    expect(tip().hidden).toBe(true);
  });

  it('says the new text when another link takes the place of the described one', () => {
    const { container, rerender } = draw();
    const redraw = (l: FlowGraphLink[]) => rerender(<FlowGraph aria-label="Relations" nodes={nodes} links={l} current="a" />);
    const link = () => container.querySelector('.flow-graph-link')!;
    const tip = () => container.querySelector('.flow-graph-tip')!.textContent;
    fireEvent.focus(link());
    redraw(links.slice(1));
    expect(tip()).toBe(link().getAttribute('aria-label'));
    redraw([{ ...links[1], label: '99', description: undefined }, ...links.slice(2)]);
    expect(tip()).toContain('99');
  });

  it('keeps the tooltip by its label while the canvas scrolls', () => {
    const { container } = draw();
    const link = container.querySelector('.flow-graph-link')!;
    const tip = container.querySelector<HTMLElement>('.flow-graph-tip')!;
    const label = link.querySelector('.flow-graph-label')!;
    place(container.querySelector('.flow-graph-stage')!, label, tip);
    fireEvent.focus(link);
    label.getBoundingClientRect = () => box(300, 150, 40, 20);
    fireEvent.scroll(container.querySelector('.flow-graph-canvas')!);
    expect([tip.style.left, tip.style.top]).toEqual(['220px', '102px']);
  });

  it('removes its wheel listener on unmount', () => {
    const { container, unmount } = draw();
    const canvas = container.querySelector('.flow-graph-canvas')!;
    unmount();
    expect(fireEvent.wheel(canvas, { ctrlKey: true, deltaY: -1 })).toBe(true);
  });

  it('cuts the lines under every label, so no later line crosses one', () => {
    holes(draw().container);
  });

  it('draws an arrow at the end of every link', () => {
    const { container } = draw();
    const id = container.querySelector('marker')!.id;
    container.querySelectorAll('.flow-graph-line').forEach((l) => expect(l.getAttribute('marker-end')).toBe(`url(#${id})`));
  });

  it('keeps the centre of the view when zooming', () => {
    const { container } = draw();
    const canvas = view(container);
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([80, 40].map((v) => expect.closeTo(v)));
    fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([0, 0].map((v) => expect.closeTo(v)));
  });

  it('pans by drag, zooms by Ctrl + wheel and pinch', () => {
    const { container } = draw();
    gestures(view(container));
  });

  it('zooms between fit and the maximum of the layout', () => {
    const { container } = draw();
    const canvas = container.querySelector<HTMLElement>('.flow-graph-canvas')!;
    const zoom = () => Number(canvas.style.getPropertyValue('--flow-graph-zoom'));
    const out = screen.getByRole('button', { name: 'Zoom out' });
    const into = screen.getByRole('button', { name: 'Zoom in' });
    expect(out).toHaveProperty('disabled', true);
    fireEvent.click(into);
    expect(zoom()).toBeCloseTo(1.4);
    fireEvent.click(out);
    expect(zoom()).toBe(1);
    for (let i = 0; i < 20; i += 1) fireEvent.click(into);
    expect(zoom()).toBe(4);
    expect(into).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Fit' }));
    expect(zoom()).toBe(1);
  });

  it('leaves the view to CSS until the person chooses one', () => {
    const { container } = draw();
    const root = container.firstElementChild!;
    expect(root.hasAttribute('data-view')).toBe(false);
    expect(screen.getByRole('radio', { name: 'Graph' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('radio', { name: 'List' }));
    expect(root.getAttribute('data-view')).toBe('list');
  });

  it('starts on the list on a phone', () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    draw();
    expect(screen.getByRole('radio', { name: 'List' }).getAttribute('aria-checked')).toBe('true');
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it('selects from the graph or the list and marks the selection and its links', () => {
    const onSelect = jest.fn();
    const { container } = draw({ onSelect, selected: 'b' });
    fireEvent.click(node('Lookup'));
    fireEvent.click(container.querySelectorAll('.flow-graph-item')[0]);
    expect(onSelect.mock.calls).toEqual([['b'], ['a']]);
    expect(node('Lookup').getAttribute('aria-pressed')).toBe('true');
    expect(node('Intake').getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelectorAll('.flow-graph-link.is-active')).toHaveLength(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(node('Lookup').hasAttribute('aria-haspopup')).toBe(false);
  });

  it('opens the panel, moves focus into it and returns it to the node on Escape', () => {
    jest.useFakeTimers();
    draw({ renderPanel: (n) => <p>About {n.name}</p> });
    const trigger = node('Lookup');
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain('About Lookup');
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(trigger);
    jest.useRealTimers();
  });

  it('numbers execution links', () => {
    const { container } = draw({ variant: 'execution' });
    expect([...container.querySelectorAll('.flow-graph-label text')].map((t) => t.textContent)).toEqual(['1', '2']);
    expect(container.querySelector('.flow-graph-link')!.getAttribute('aria-label')).toMatch(/^Step 1: /);
    expect(container.querySelector('.flow-graph-node.is-current')).toBeNull();
  });

  it('says so when there is nothing to draw', () => {
    draw({ nodes: [], links: [] });
    expect(screen.getByText('Nothing to show in the graph.')).toBeTruthy();
    expect(screen.queryByRole('radiogroup')).toBeNull();
  });

  it('keeps ids apart between two graphs on a page', () => {
    const { container } = render(<><FlowGraph aria-label="x" nodes={nodes} links={links} /><FlowGraph aria-label="y" nodes={nodes} links={links} /></>);
    const ids = [...container.querySelectorAll('marker')].map((m) => m.id);
    expect(new Set(ids).size).toBe(2);
  });
});

describe('flow-graph.css', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/components/flow-graph.css'), 'utf8');

  it('shows the list on a phone before any choice', () => {
    const phone = css.split('@media (max-width: 760px)')[1];
    expect(phone).toContain('.flow-graph:not([data-view]) > .flow-graph-list { display: block; }');
    expect(phone).toMatch(/:not\(\[data-view\]\) > \.flow-graph-stage,[^{]*\{ display: none; \}/);
  });

  it('leaves a vertical swipe on the graph to the page, on every width', () => {
    expect(css.match(/touch-action: [^;]+;/g)).toEqual(['touch-action: pan-y;']);
  });

  it('keeps the node border visible, and a dashed node takes the colour of its state', () => {
    expect(css).toMatch(/\.flow-graph-node \{[^}]*border: 2px solid var\(--color-foreground-muted\)/);
    const at = (rule: string) => css.indexOf(rule);
    expect(at('.flow-graph-node.is-external')).toBeLessThan(at('.flow-graph-node.is-current'));
    expect(at('.flow-graph-node.is-external')).toBeLessThan(at('.flow-graph-node.is-error'));
  });
});

/** The plain-markup contract: the hook printed on the preview page, run on that page. */
describe('preview/flow-graph.html hook', () => {
  const html = fs.readFileSync(path.join(__dirname, '../preview/flow-graph.html'), 'utf8');
  const source = html.split('<script id="flow-graph-hook">')[1].split('</script>')[0];
  const mount = new Function(`${source}; return mountFlowGraph;`)() as (el: Element, layout?: typeof layoutFlowGraph) => void;
  const load = (id: string) => {
    document.body.innerHTML = new DOMParser().parseFromString(html, 'text/html').getElementById(id)!.outerHTML;
    return document.getElementById(id)!;
  };
  const geometry = (el: Element) =>
    [...el.querySelectorAll('svg, svg foreignObject, svg path, .flow-graph-label, mask, mask rect')].map((n) =>
      ['viewBox', 'x', 'y', 'width', 'height', 'd', 'transform'].map((a) => n.getAttribute(a)).join('|'));

  it.each(['demo-delegations', 'demo-execution', 'demo-edge', 'demo-list'])(
    'rebuilds the coordinates of %s from markup without any', (id) => {
      const root = load(id);
      const baked = geometry(root);
      root.querySelectorAll('mask rect[fill="black"]').forEach((n) => n.remove());
      root.querySelectorAll('svg, foreignObject, path:not(.flow-graph-arrow), .flow-graph-label, mask, mask rect').forEach((n) =>
        ['viewBox', 'x', 'y', 'width', 'height', 'd', 'transform'].forEach((a) => n.matches('marker path') || n.removeAttribute(a)));
      expect(geometry(root)).not.toEqual(baked);
      mount(root, layoutFlowGraph);
      mount(root, layoutFlowGraph); // a LiveView patch mounts again: no second set of holes
      expect(geometry(root)).toEqual(baked);
    });

  it.each(['demo-delegations', 'demo-execution'])('cuts the lines under the labels of %s', (id) => {
    holes(load(id));
  });

  it('keeps the centre when zooming, disables zoom at its limits, pans and pinches', () => {
    const root = load('demo-delegations');
    mount(root);
    const canvas = view(root);
    const button = (way: string) => root.querySelector<HTMLButtonElement>(`[data-flow-zoom="${way}"]`)!;
    expect([button('out').disabled, button('in').disabled]).toEqual([true, false]);
    fireEvent.click(button('in'));
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([80, 40].map((v) => expect.closeTo(v)));
    for (let i = 0; i < 20; i += 1) fireEvent.click(button('in'));
    expect([button('out').disabled, button('in').disabled]).toEqual([false, true]);
    fireEvent.click(button('fit'));
    expect([button('out').disabled, button('in').disabled]).toEqual([true, false]);
    canvas.scrollLeft = 0;
    canvas.scrollTop = 0;
    gestures(canvas);
  });

  it('places the tooltip by the label and keeps it through a patch while the link has it', () => {
    const root = load('demo-delegations');
    mount(root);
    const link = root.querySelector('.flow-graph-link')!;
    const tip = root.querySelector<HTMLElement>('.flow-graph-tip')!;
    place(root.querySelector('.flow-graph-stage')!, link.querySelector('.flow-graph-label')!, tip);
    fireEvent.focusIn(link);
    expect([tip.style.left, tip.style.top]).toEqual(['240px', '152px']);
    tip.hidden = true;
    tip.removeAttribute('style');
    mount(root);
    expect([tip.hidden, tip.style.top]).toEqual([false, '152px']);
    fireEvent.keyDown(link, { key: 'Escape' });
    mount(root);
    expect(tip.hidden).toBe(true);
  });

  it('switches view by click and arrow key, and keeps it after a patch', () => {
    const root = load('demo-delegations');
    mount(root);
    const [list, graphRadio] = [...root.querySelectorAll<HTMLButtonElement>('[data-flow-view]')];
    fireEvent.click(list);
    expect(root.getAttribute('data-view')).toBe('list');
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(root.getAttribute('data-view')).toBe('graph');
    expect(document.activeElement).toBe(graphRadio);
    root.removeAttribute('data-view');
    mount(root);
    expect(root.getAttribute('data-view')).toBe('graph');
  });

  it('zooms within bounds and binds once', () => {
    const root = load('demo-delegations');
    mount(root);
    mount(root);
    const canvas = root.querySelector<HTMLElement>('.flow-graph-canvas')!;
    const press = (way: string) => fireEvent.click(root.querySelector(`[data-flow-zoom="${way}"]`)!);
    const zoom = () => Number(canvas.style.getPropertyValue('--flow-graph-zoom'));
    press('in');
    expect(zoom()).toBeCloseTo(1.4);
    for (let i = 0; i < 20; i += 1) press('in');
    expect(zoom()).toBe(4);
    press('fit');
    press('out');
    expect(zoom()).toBe(1);
  });

  it('shows the link tooltip on focus and closes it with Escape', () => {
    const root = load('demo-delegations');
    mount(root);
    const link = root.querySelector('.flow-graph-link')!;
    const tip = root.querySelector<HTMLElement>('.flow-graph-tip')!;
    fireEvent.focusIn(link);
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toBe(link.getAttribute('aria-label'));
    fireEvent.keyDown(link, { key: 'Escape' });
    expect(tip.hidden).toBe(true);
  });

  it('opens the dialog from the node and from the list', () => {
    const root = load('demo-delegations');
    const dialog = root.querySelector('dialog')!;
    dialog.showModal = jest.fn();
    mount(root);
    root.querySelectorAll('[data-flow-open]').forEach((b) => fireEvent.click(b));
    expect(dialog.showModal).toHaveBeenCalledTimes(2);
  });
});
