import * as React from 'react';

/** ATTRUS SegmentedControl (L-27) — one choice among a few, in a row
    (preview/components/segmented.css). Segments are sized by their label, may
    carry a count, and one may open a menu (pass `menu`). role="radiogroup";
    ←/→ move the choice. The checked background slides to the new segment (L-136,
    --duration-base / --ease-standard; instant with prefers-reduced-motion). */
export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  count?: React.ReactNode;
  /** Renders a chevron and calls onMenu instead of selecting. */
  menu?: boolean;
  /** Before the label (L-91): a flag (<Flag size={12}>) or a 14px icon. Decorative — the option is named by its label. */
  icon?: React.ReactNode;
}
export interface SegmentedControlProps { options: SegmentedOption[]; value: string; onChange: (v: string) => void; onMenu?: (v: string, el: HTMLButtonElement) => void; 'aria-label': string; className?: string; /** Control scale (L-78): sm 32px (default) · md 40px, to line up with md Select / Combobox / DateRangePicker. */ size?: 'sm' | 'md'; }

export const SegmentedControl: React.FC<SegmentedControlProps> = ({ options, value, onChange, onMenu, size = 'sm', className, ...rest }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const ind = React.useRef<HTMLSpanElement>(null);
  const placed = React.useRef(false);
  // Sliding background (L-136): the indicator follows the checked segment's box. The first
  // placement is instant (no slide from 0); later ones animate in CSS. Re-measured when any
  // segment resizes (font load, a new count, the viewport).
  React.useLayoutEffect(() => {
    const g = ref.current, bar = ind.current;
    if (!g || !bar) return undefined;
    const place = () => {
      const i = options.findIndex((o) => o.value === value);
      const b = g.querySelectorAll<HTMLButtonElement>('.seg-item')[i];
      if (!b) { bar.style.opacity = '0'; return; }
      if (!placed.current) bar.style.transition = 'none';
      bar.style.opacity = '1';
      bar.style.width = b.offsetWidth + 'px';
      bar.style.transform = 'translateX(' + b.offsetLeft + 'px)';
      if (!placed.current) { void bar.offsetWidth; bar.style.transition = ''; placed.current = true; }
    };
    place();
    const RO = (window as any).ResizeObserver;
    if (!RO) return undefined;
    const ro = new RO(place);
    g.querySelectorAll('.seg-item').forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [value, options]);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const i = options.findIndex((o) => o.value === value);
    const n = options[(i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length];
    onChange(n.value);
    const b = ref.current && ref.current.querySelectorAll<HTMLButtonElement>('.seg-item')[options.indexOf(n)]; b && b.focus();
  };
  return (
    <div ref={ref} className={['seg', 'has-indicator', size === 'md' ? 'seg-md' : '', className || ''].filter(Boolean).join(' ')} role="radiogroup" aria-label={rest['aria-label']} onKeyDown={onKey}>
      <span ref={ind} className="seg-indicator" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.value} type="button" className="seg-item" role="radio" aria-checked={o.value === value} tabIndex={o.value === value ? 0 : -1}
          aria-haspopup={o.menu ? 'menu' : undefined}
          onClick={(e) => (o.menu && onMenu ? onMenu(o.value, e.currentTarget) : onChange(o.value))}>
          {o.icon != null ? <span className="seg-icon" aria-hidden="true">{o.icon}</span> : null}
          <span className="seg-text">{o.label}{o.count != null ? <span className="seg-count">{o.count}</span> : null}</span>
          {o.menu ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg> : null}
        </button>
      ))}
    </div>
  );
};
export default SegmentedControl;
