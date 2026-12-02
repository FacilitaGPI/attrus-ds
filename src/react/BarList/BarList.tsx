import * as React from 'react';

/** ATTRUS BarList (L-58) — one horizontal bar per row: label (and lead) on the left, value
    and % on the right, a common scale. A row is stacked (segments) or simple (value).
    Hovering a segment shows its label and value; rows can be clickable. A sr-only table
    repeats every number (preview/components/charts.css .chart-barlist). */
export interface BarListSegment { value: number; /** CSS colour; default dataviz-cat-N by position. */ color?: string; label: string; }
export interface BarListRow {
  key: string;
  label: React.ReactNode;
  /** Before the label: a Flag, TrackBadge, Icon… */
  lead?: React.ReactNode;
  /** Stacked bar. Use either segments or value. */
  segments?: BarListSegment[];
  /** Simple bar (one colour, `color` prop). */
  value?: number;
  /** Replaces the value + % on the right. */
  aside?: React.ReactNode;
}
export interface BarListProps {
  rows: BarListRow[];
  /** Accessible name; also the caption of the sr-only table. */
  label: string;
  /** Legend under the list. true = built from the first stacked row's segment labels; or pass items. */
  legend?: boolean | { label: string; color?: string }[];
  /** Common scale: a row of this total fills the track. Default = the largest row total. */
  max?: number;
  /** Rows become buttons. */
  onRowClick?: (key: string) => void;
  /** Value formatter. Default toLocaleString(). */
  format?: (v: number) => string;
  /** Show each row's share of the sum of all rows. Default true. */
  percent?: boolean;
  /** Colour of simple bars. Default var(--dataviz-cat-1). */
  color?: string;
  /** Width of the label column (any CSS length). Default 32%. */
  labelWidth?: string;
  className?: string;
}

export const BarList: React.FC<BarListProps> = ({ rows, label, legend = false, max, onRowClick, format = (v) => v.toLocaleString(), percent = true, color = 'var(--dataviz-cat-1)', labelWidth, className }) => {
  const [tip, setTip] = React.useState<{ r: number; s: number } | null>(null);
  const segs = (r: BarListRow): BarListSegment[] => r.segments || [{ value: r.value || 0, color, label: typeof r.label === 'string' ? r.label : r.key }];
  const col = (s: BarListSegment, j: number, stacked: boolean) => s.color || (stacked ? 'var(--dataviz-cat-' + ((j % 8) + 1) + ')' : color);
  const totals = rows.map((r) => segs(r).reduce((a, s) => a + Math.max(0, s.value), 0));
  const scale = max || Math.max(1, ...totals);
  const sum = totals.reduce((a, b) => a + b, 0) || 1;
  const pct = (v: number) => { const p = (v / sum) * 100; return v > 0 && p < 1 ? '<1%' : Math.round(p) + '%'; };
  const legendItems = legend === true ? ((rows.find((r) => r.segments) || { segments: [] as BarListSegment[] }).segments || []).map((s, j) => ({ label: s.label, color: col(s, j, true) })) : Array.isArray(legend) ? legend.map((l, j) => ({ label: l.label, color: l.color || 'var(--dataviz-cat-' + ((j % 8) + 1) + ')' })) : [];
  const stackedAny = rows.some((r) => r.segments);
  return (
    <figure className={['chart-barlist', onRowClick ? 'is-clickable' : '', className || ''].filter(Boolean).join(' ')} style={labelWidth ? ({ ['--bl-label' as any]: labelWidth } as React.CSSProperties) : undefined}>
      <div className="chart-barlist-rows" aria-hidden={onRowClick ? undefined : true}>
        {rows.map((r, i) => {
          const ss = segs(r), stacked = !!r.segments;
          const inner = (
            <React.Fragment>
              <span className="chart-barlist-lbl">{r.lead}<span className="chart-barlist-name">{r.label}</span></span>
              <span className="chart-barlist-track">
                <span className="chart-barlist-bar" style={{ width: (totals[i] / scale) * 100 + '%' }}>
                  {ss.map((s, j) => s.value <= 0 ? null : (
                    <span key={j} className="chart-seg" style={{ ['--seg' as any]: col(s, j, stacked), flexGrow: Math.max(0, s.value) }}
                      onMouseEnter={() => setTip({ r: i, s: j })} onMouseLeave={() => setTip(null)} />
                  ))}
                </span>
                {tip && tip.r === i ? (
                  <span className="chart-barlist-tip" role="presentation"><i className="chart-seg" style={{ ['--seg' as any]: col(ss[tip.s], tip.s, stacked) }} />{ss[tip.s].label}<b className="chart-num">{format(ss[tip.s].value)}</b></span>
                ) : null}
              </span>
              {r.aside != null ? <span className="chart-barlist-aside">{r.aside}</span> : (
                <React.Fragment>
                  <span className="chart-barlist-val chart-num">{format(totals[i])}</span>
                  {percent ? <span className="chart-barlist-pct chart-num">{pct(totals[i])}</span> : null}
                </React.Fragment>
              )}
            </React.Fragment>
          );
          return onRowClick ? (
            <button key={r.key} type="button" className={'chart-barlist-row' + (percent ? '' : ' no-pct')} onClick={() => onRowClick(r.key)}>{inner}</button>
          ) : (
            <div key={r.key} className={'chart-barlist-row' + (percent ? '' : ' no-pct')}>{inner}</div>
          );
        })}
      </div>
      {legendItems.length ? <ul className="chart-legend" aria-hidden="true">{legendItems.map((l, j) => <li key={j}><i className="chart-seg" style={{ ['--seg' as any]: l.color }} />{l.label}</li>)}</ul> : null}
      <table className="sr-only">
        <caption>{label}</caption>
        <thead><tr><th scope="col"></th>{stackedAny ? (rows.find((r) => r.segments)!.segments || []).map((s, j) => <th key={j} scope="col">{s.label}</th>) : null}<th scope="col">Total</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={r.key}><th scope="row">{r.label}</th>{stackedAny ? (r.segments || []).map((s, j) => <td key={j}>{format(s.value)}</td>) : null}<td>{format(totals[i])}{percent ? ' (' + pct(totals[i]) + ')' : ''}</td></tr>)}</tbody>
      </table>
    </figure>
  );
};
export default BarList;
