import * as React from 'react';

/** ATTRUS LineChart (L-73) — a daily series across the card: monotone curve (passes every
    point, never overshoots), tone gradient under it, end dot with a surface ring, dotted
    grid with the scale on the right, a 5-label date axis and a hover guide + tooltip.
    Drawn at the measured width, so stroke and dots never distort. A sr-only table repeats
    every value. preview/components/charts.css .chart-line */
export interface LineChartProps {
  /** One value per point, in order (e.g. per day). */
  values: number[];
  /** One label per point (dates): used in the tooltip, the axis and the sr-only table. */
  labels?: string[];
  /** Accessible name of the chart; also the caption of the sr-only table. */
  label: string;
  /** Line colour. brand = --color-accent-solid (as Sparkline). Default 'brand'. */
  tone?: 'brand' | 'success' | 'warning' | 'danger';
  /** Plot height in px (axis below it is extra). Default 104. */
  height?: number;
  /** Value formatter for the tooltip, scale and table. Default toLocaleString(). */
  format?: (v: number) => string;
  /** Date axis under the plot (5 evenly spaced labels). Default true when labels are given. */
  axis?: boolean;
  /** Dotted grid with the scale on the right (max and half). Default true. */
  scale?: boolean;
  className?: string;
}

function monotone(pts: Array<[number, number]>): string {
  const n = pts.length;
  if (n < 2) return n ? 'M' + pts[0][0] + ',' + pts[0][1] : '';
  const dx: number[] = [], m: number[] = [], t: number[] = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += 'C' + (pts[i][0] + h) + ',' + (pts[i][1] + t[i] * h) + ' ' + (pts[i + 1][0] - h) + ',' + (pts[i + 1][1] - t[i + 1] * h) + ' ' + pts[i + 1][0] + ',' + pts[i + 1][1]; }
  return d;
}

export const LineChart: React.FC<LineChartProps> = ({ values, labels, label, tone = 'brand', height = 104, format = (v) => v.toLocaleString(), axis, scale = true, className }) => {
  const box = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(0);
  const [hot, setHot] = React.useState<number | null>(null);
  const gid = React.useId().replace(/:/g, '');
  React.useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const showAxis = axis ?? !!(labels && labels.length);
  const top = Math.max(...values, 0) * 1.1 || 1;
  const step = Math.pow(10, Math.floor(Math.log10(top)));
  const max = Math.ceil(top / step) * step;
  // The scale gutter is sized from the real width of the formatted labels (mono 10px),
  // measured once per format/max; the plot (and the end dot's halo) stops 14px before it.
  const [labW, setLabW] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!scale) { setLabW(0); return; }
    const c = document.createElement('canvas').getContext('2d');
    if (!c) return;
    const fam = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'monospace';
    c.font = '10px ' + fam;
    setLabW(Math.ceil(Math.max(c.measureText(format(max)).width, c.measureText(format(max / 2)).width)));
  }, [scale, max, format]);
  const padR = scale ? labW + 14 : 6, padT = 8, ih = height - padT - 2, iw = Math.max(0, w - padR);
  const X = (i: number) => (values.length < 2 ? iw / 2 : (i / (values.length - 1)) * (iw - 6) + 3);
  const Y = (v: number) => padT + ih - (v / max) * ih;
  const pts = values.map((v, i) => [X(i), Y(v)] as [number, number]);
  const line = w ? monotone(pts) : '';
  const last = pts[pts.length - 1];
  const ticks = showAxis && labels ? [0, 0.25, 0.5, 0.75, 1].map((f) => labels[Math.round(f * (labels.length - 1))]) : [];
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - 3) / (iw - 6)) * (values.length - 1));
    setHot(Math.max(0, Math.min(values.length - 1, i)));
  };
  return (
    <figure className={['chart-line', 'tone-' + tone, hot != null ? 'is-hover' : '', className || ''].filter(Boolean).join(' ')} style={{ margin: 0 }}>
      <div ref={box} className="chart-line-plot" style={{ height }}>
        {w > 0 && values.length ? (
          <svg viewBox={'0 0 ' + w + ' ' + height} width={w} height={height} aria-hidden="true" onMouseMove={onMove} onMouseLeave={() => setHot(null)} onTouchStart={(e) => { const t = e.touches[0]; onMove({ clientX: t.clientX, currentTarget: e.currentTarget } as any); }}>
            <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--chart-line-tone)" stopOpacity={0.22} /><stop offset="100%" stopColor="var(--chart-line-tone)" stopOpacity={0} /></linearGradient></defs>
            {scale ? [max, max / 2].map((v) => { const y = Math.round(Y(v)) + 0.5; return (
              <g key={v}><line className="chart-line-grid" x1={0} x2={iw} y1={y} y2={y} /><text className="chart-line-ylab" x={w} y={y + 3} textAnchor="end">{format(v)}</text></g>
            ); }) : null}
            <line className="chart-line-base" x1={0} x2={iw} y1={Math.round(Y(0)) - 0.5} y2={Math.round(Y(0)) - 0.5} />
            <path d={line + 'L' + last[0] + ',' + (padT + ih) + 'L' + pts[0][0] + ',' + (padT + ih) + 'Z'} fill={'url(#' + gid + ')'} />
            <path className="chart-line-path" d={line} />
            <circle className="chart-line-halo" cx={last[0]} cy={last[1]} r={9} />
            <circle className="chart-line-end" cx={last[0]} cy={last[1]} r={4.5} />
            {hot != null ? (
              <g>
                <line className="chart-line-cross" x1={pts[hot][0]} x2={pts[hot][0]} y1={padT} y2={padT + ih} />
                <circle className="chart-line-hot" cx={pts[hot][0]} cy={pts[hot][1]} r={4.5} />
              </g>
            ) : null}
          </svg>
        ) : null}
        {hot != null && w > 0 ? (
          <div className="chart-line-tip" style={{ left: pts[hot][0], top: pts[hot][1] }} aria-hidden="true">
            {labels && labels[hot] != null ? <span>{labels[hot]}</span> : null}
            <b>{format(values[hot])}</b>
          </div>
        ) : null}
      </div>
      {ticks.length ? <div className="chart-line-axis" style={{ paddingRight: padR }} aria-hidden="true">{ticks.map((t, i) => <span key={i}>{t}</span>)}</div> : null}
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>{values.map((v, i) => <tr key={i}><th scope="row">{labels ? labels[i] : i + 1}</th><td>{format(v)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
};
export default LineChart;
