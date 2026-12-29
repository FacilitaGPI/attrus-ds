import * as React from 'react';
import { Drawer } from '../Drawer/Drawer';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { layoutFlowGraph } from './flow-graph-layout.js';

/** ATTRUS FlowGraph — typed wrapper over `.flow-graph`
    (src/components/flow-graph.css). Nodes are native buttons inside the SVG;
    links are focusable and describe themselves; Escape closes the tooltip.
    Phones start on the list, which says the same as the graph. */

export interface FlowGraphNode {
  id: string;
  name: string;
  /** One line under the name: kind, action, duration. */
  detail?: string;
  status?: 'done' | 'running' | 'error';
  /** Text of the status; defaults to labels.done / running / error. */
  statusLabel?: string;
  /** Runs outside the platform: dashed border, said in text (labels.external). */
  external?: boolean;
}
export interface FlowGraphLink {
  from: string;
  to: string;
  /** Short text on the link (delegations). The execution variant shows the step number. */
  label?: string;
  /** Said by screen readers, the tooltip and the list. */
  description?: string;
  /** Relative volume; sets the thickness. */
  weight?: number;
  error?: boolean;
}
export interface FlowGraphLabels {
  view: string; list: string; graph: string;
  zoom: string; zoomIn: string; zoomOut: string; fit: string;
  current: string; external: string;
  done: string; running: string; error: string;
  weight: string; to: string; step: string; empty: string;
}
export interface FlowGraphProps {
  nodes: FlowGraphNode[];
  links: FlowGraphLink[];
  /** delegations (default): columns by distance from `current`, callers left, callees right. execution: left to right, numbered links. */
  variant?: 'delegations' | 'execution';
  current?: string;
  /** Selected node, to keep a timeline in step. */
  selected?: string;
  /** Enter, Space or click on a node, in the graph or the list. */
  onSelect?: (id: string) => void;
  /** Content of the side panel (a Drawer) opened by a node. Without it no panel opens. */
  renderPanel?: (node: FlowGraphNode) => React.ReactNode;
  /** Visible texts; English by default. */
  labels?: Partial<FlowGraphLabels>;
  'aria-label': string;
  className?: string;
}
const LABELS: FlowGraphLabels = {
  view: 'View', list: 'List', graph: 'Graph',
  zoom: 'Zoom', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit',
  current: 'Current', external: 'Own runtime',
  done: 'Done', running: 'In progress', error: 'Error',
  weight: 'Thicker line means more volume', to: 'to', step: 'Step', empty: 'Nothing to show in the graph.',
};

const PHONE = '(max-width: 760px)';
const ZOOM_STEP = 1.4;
const WHEEL_STEP = 1.15;

/** Centred above the link's label, inside the stage; below when there is no room. */
const placeTip = (tip: HTMLElement, link: Element) => {
  const stage = tip.parentElement!.getBoundingClientRect();
  const at = (link.querySelector('.flow-graph-label') || link).getBoundingClientRect();
  const x = at.left - stage.left + at.width / 2 - tip.offsetWidth / 2;
  const y = at.top - stage.top - tip.offsetHeight - 8;
  tip.style.left = `${Math.max(8, Math.min(stage.width - tip.offsetWidth - 8, x))}px`;
  tip.style.top = `${y < 8 ? at.bottom - stage.top + 8 : y}px`;
};

export const FlowGraph: React.FC<FlowGraphProps> = ({
  nodes, links, variant = 'delegations', current, selected, onSelect, renderPanel, labels, className, ...rest
}) => {
  const text = { ...LABELS, ...labels };
  const name = rest['aria-label'];
  const uid = 'fg' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const [view, setView] = React.useState<'list' | 'graph'>();
  const [phone, setPhone] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  const [tip, setTip] = React.useState<{ text: string; link: Element } | null>(null);
  const tipRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const pointers = React.useRef(new Map<number, { x: number; y: number }>());
  const drag = React.useRef<{ x: number; y: number; left: number; top: number } | undefined>(undefined);
  const pinch = React.useRef<{ distance: number; zoom: number } | undefined>(undefined);
  const [panel, setPanel] = React.useState<{ id: string; open: boolean }>({ id: '', open: false });

  React.useEffect(() => {
    const query = window.matchMedia?.(PHONE);
    if (!query) return undefined;
    const read = () => setPhone(query.matches);
    read();
    query.addEventListener?.('change', read);
    return () => query.removeEventListener?.('change', read);
  }, []);

  const layout = layoutFlowGraph(nodes, links, { variant, current });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const z = Math.min(zoom, layout.maxZoom);
  /** Zooms around the centre of the view. */
  const zoomTo = (next: number) => {
    const canvas = canvasRef.current!;
    const before = Number(canvas.style.getPropertyValue('--flow-graph-zoom')) || 1;
    const after = Math.max(1, Math.min(layout.maxZoom, next));
    const x = canvas.scrollLeft + canvas.clientWidth / 2;
    const y = canvas.scrollTop + canvas.clientHeight / 2;
    canvas.style.setProperty('--flow-graph-zoom', String(after));
    canvas.scrollLeft = (x * after) / before - canvas.clientWidth / 2;
    canvas.scrollTop = (y * after) / before - canvas.clientHeight / 2;
    setZoom(after);
    setTip(null);
  };
  const latestZoomTo = React.useRef(zoomTo);
  latestZoomTo.current = zoomTo;
  const drawn = nodes.length > 0;
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    // not onWheel: React's wheel listener is passive and cannot stop the browser zoom
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const now = Number(canvas.style.getPropertyValue('--flow-graph-zoom')) || 1;
      latestZoomTo.current(e.deltaY < 0 ? now * WHEEL_STEP : now / WHEEL_STEP);
    };
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => canvas.removeEventListener('wheel', wheel);
  }, [drawn]);
  React.useLayoutEffect(() => {
    if (!tip) return;
    // new data can take the described link, or the whole graph, away
    if (!tipRef.current || !tip.link.isConnected) { setTip(null); return; }
    // links are keyed by position: the same element can now be another link
    const said = tip.link.getAttribute('aria-label')!;
    if (said !== tip.text) setTip({ ...tip, text: said });
    placeTip(tipRef.current, tip.link);
  });

  const spread = () => {
    const [p, q] = [...pointers.current.values()];
    return Math.hypot(p.x - q.x, p.y - q.y);
  };
  const press = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest('.flow-graph-node, .flow-graph-link')) return;
    const canvas = e.currentTarget;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture?.(e.pointerId);
    pinch.current = pointers.current.size === 2 ? { distance: spread(), zoom: z } : undefined;
    drag.current = pointers.current.size === 1
      ? { x: e.clientX, y: e.clientY, left: canvas.scrollLeft, top: canvas.scrollTop }
      : undefined;
    setTip(null);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current?.distance && pointers.current.size === 2) {
      zoomTo((pinch.current.zoom * spread()) / pinch.current.distance);
    } else if (drag.current && z > 1) {
      e.currentTarget.classList.add('is-dragging');
      e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
      e.currentTarget.scrollTop = drag.current.top - (e.clientY - drag.current.y);
    }
  };
  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    drag.current = undefined;
    pinch.current = undefined;
    e.currentTarget.classList.remove('is-dragging');
  };

  const state = (n: FlowGraphNode) => (n.status ? n.statusLabel ?? text[n.status] : '');
  const detail = (n: FlowGraphNode) =>
    [variant === 'delegations' && n.id === current ? text.current : '', n.external ? text.external : '', n.detail]
      .filter(Boolean).join(' · ');
  const describe = (l: FlowGraphLink, step: string) =>
    (variant === 'execution' ? `${text.step} ${step}: ` : '') +
    `${byId.get(l.from)!.name} ${text.to} ${byId.get(l.to)!.name}` +
    (l.error ? `, ${text.error}` : '') +
    (l.description || l.label ? `, ${l.description || l.label}` : '');

  const select = (id: string) => {
    onSelect?.(id);
    if (renderPanel) setPanel({ id, open: true });
  };
  const closePanel = () => setPanel((p) => ({ ...p, open: false }));
  const panelNode = byId.get(panel.id);
  const popup = renderPanel ? 'dialog' : undefined;

  const root = ['flow-graph', className || ''].filter(Boolean).join(' ');
  if (!nodes.length) {
    return <section className={root} aria-label={name}><div className="empty empty-compact">{text.empty}</div></section>;
  }

  const legend: Array<[string, string]> = [];
  if (variant === 'delegations' && current) legend.push(['is-current', text.current]);
  if (nodes.some((n) => n.external)) legend.push(['is-external', text.external]);
  (['done', 'running', 'error'] as const).forEach((s) => {
    if (nodes.some((n) => n.status === s)) legend.push([`is-${s}`, text[s]]);
  });

  return (
    <section className={root} data-variant={variant} data-view={view} aria-label={name}>
      <div className="flow-graph-bar">
        <SegmentedControl
          aria-label={text.view}
          value={view ?? (phone ? 'list' : 'graph')}
          onChange={(v) => { setView(v as 'list' | 'graph'); setTip(null); }}
          options={[{ value: 'list', label: text.list }, { value: 'graph', label: text.graph }]}
        />
        <div className="flow-graph-zoom" role="group" aria-label={text.zoom}>
          <button type="button" className="btn btn-secondary btn-sm" aria-label={text.zoomOut} disabled={z <= 1}
            onClick={() => zoomTo(z / ZOOM_STEP)}>−</button>
          <button type="button" className="btn btn-secondary btn-sm" aria-label={text.zoomIn} disabled={z >= layout.maxZoom}
            onClick={() => zoomTo(z * ZOOM_STEP)}>+</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => zoomTo(1)}>{text.fit}</button>
        </div>
      </div>

      <div className="flow-graph-stage" onKeyDown={(e) => { if (e.key === 'Escape' && tip !== null) { e.stopPropagation(); setTip(null); } }}>
        <div className="flow-graph-canvas" ref={canvasRef} style={{ '--flow-graph-zoom': z } as React.CSSProperties}
          onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
          onScroll={() => { if (tip) placeTip(tipRef.current!, tip.link); }}>
          <svg className="flow-graph-svg" viewBox={`0 0 ${layout.width} ${layout.height}`} role="group" aria-label={name}>
            <defs>
              <marker id={uid} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
                <path className="flow-graph-arrow" d="M0 0 L10 5 L0 10 Z" />
              </marker>
              {/* lines stop under every label, so a later line never crosses an earlier one */}
              <mask id={`${uid}-cut`} maskUnits="userSpaceOnUse" x={0} y={0} width={layout.width} height={layout.height}>
                <rect width={layout.width} height={layout.height} fill="white" />
                {layout.links.filter((r) => r.label).map((r) => (
                  <rect key={r.index} x={r.x - r.labelWidth / 2} y={r.y - 10} width={r.labelWidth} height={20} rx={10} fill="black" />
                ))}
              </mask>
            </defs>
            {layout.links.map((r) => {
              const link = links[r.index];
              const said = describe(link, r.label);
              const cls = ['flow-graph-link', link.error ? 'is-error' : '', selected === r.from || selected === r.to ? 'is-active' : ''].filter(Boolean).join(' ');
              return (
                <g key={r.index} className={cls} tabIndex={0} role="img" aria-label={said}
                  onFocus={(e) => setTip({ text: said, link: e.currentTarget })} onBlur={() => setTip(null)}
                  onMouseEnter={(e) => setTip({ text: said, link: e.currentTarget })} onMouseLeave={() => setTip(null)}>
                  <path className="flow-graph-line" d={r.d} style={{ strokeWidth: r.strokeWidth }} markerEnd={`url(#${uid})`} mask={`url(#${uid}-cut)`} />
                  <path className="flow-graph-flow" d={r.d} />
                  <path className="flow-graph-hit" d={r.d} />
                  {r.label ? (
                    <g className="flow-graph-label" transform={`translate(${r.x} ${r.y})`}>
                      <rect x={-r.labelWidth / 2} y={-10} width={r.labelWidth} height={20} rx={10} />
                      <text>{r.label}</text>
                    </g>
                  ) : null}
                </g>
              );
            })}
            {layout.nodes.map((box) => {
              const n = byId.get(box.id)!;
              const cls = ['flow-graph-node', n.id === current && variant === 'delegations' ? 'is-current' : '', n.external ? 'is-external' : '', n.status ? `is-${n.status}` : ''].filter(Boolean).join(' ');
              return (
                <foreignObject key={box.id} x={box.x} y={box.y} width={box.width} height={box.height}>
                  <button type="button" className={cls} title={n.name} aria-haspopup={popup}
                    aria-current={n.id === current ? 'true' : undefined}
                    aria-pressed={selected === undefined ? undefined : selected === n.id}
                    onClick={() => select(n.id)}>
                    <span className="flow-graph-name">{n.name}</span>
                    {detail(n) ? <span className="flow-graph-detail">{detail(n)}</span> : null}
                    {state(n) ? <span className="flow-graph-state">{state(n)}</span> : null}
                  </button>
                </foreignObject>
              );
            })}
          </svg>
        </div>
        <div className="flow-graph-tip" ref={tipRef} role="tooltip" hidden={tip === null}>{tip?.text}</div>
      </div>

      {legend.length || links.some((l) => l.weight) ? (
        <ul className="flow-graph-legend">
          {legend.map(([cls, label]) => <li key={cls}><span className={`flow-graph-key ${cls}`} aria-hidden="true" />{label}</li>)}
          {links.some((l) => l.weight) ? <li>{text.weight}</li> : null}
        </ul>
      ) : null}

      <ul className="flow-graph-list">
        {layout.nodes.map((box) => {
          const n = byId.get(box.id)!;
          const out = layout.links.filter((r) => r.from === n.id);
          return (
            <li key={n.id}>
              <button type="button" className="flow-graph-item" aria-haspopup={popup}
                aria-pressed={selected === undefined ? undefined : selected === n.id}
                onClick={() => select(n.id)}>{n.name}</button>
              {detail(n) ? <span className="flow-graph-detail">{detail(n)}</span> : null}
              {state(n) ? <span className={`flow-graph-state is-${n.status}`}>{state(n)}</span> : null}
              {out.length ? (
                <ul className="flow-graph-links">
                  {out.map((r) => <li key={r.index}>{describe(links[r.index], r.label)}</li>)}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>

      {renderPanel ? (
        <Drawer open={panel.open && !!panelNode} onClose={closePanel} title={panelNode?.name}>
          {panelNode ? renderPanel(panelNode) : null}
        </Drawer>
      ) : null}
    </section>
  );
};
export default FlowGraph;
