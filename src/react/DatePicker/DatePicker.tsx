import * as React from 'react';
import { createPortal } from 'react-dom';
import { DateTrigger } from '../Input/Input';
import { Sheet } from '../Sheet/Sheet';
import { Calendar } from '../Calendar/Calendar';

/**
 * ATTRUS DatePicker — one date in a form field (L-423). `.date-picker`
 *
 * The single-date sibling of DateRangePicker: the same `.date-trigger`, the same
 * preset rail, and a `Calendar` grid instead of the browser's date input. Label
 * and help use the `.field` anatomy. Values are "YYYY-MM-DD" ("" = none).
 *
 * `onChange` fires on every pick (day or preset); Cancel puts back the value the
 * panel opened with, Confirm closes. Esc and a click outside also close, keeping
 * the value.
 *
 * Where it opens: a panel in <body> with fixed coordinates, so no scrolling or
 * clipping container cuts it. Below the field if it fits in the visible area
 * (clipping ancestors ∩ viewport — e.g. above a sticky wizard footer), above if
 * it fits there, else on the roomier side with the body scrolling and the footer
 * always visible. Start-aligned, shifted left at the right edge. Follows scroll
 * and resize; closes when the field leaves the visible area. On phones
 * (≤640px) it opens the bottom `Sheet` instead.
 */
export interface DatePickerPreset { label: string; /** "YYYY-MM-DD" */ value: string; }

export interface DatePickerLabels {
  cancel: string;
  confirm: string;
  prevMonth: string;
  nextMonth: string;
  /** Names the preset group. */
  presets: string;
  /** Sheet title when the field has no label nor title. */
  date: string;
}

export interface DatePickerProps {
  /** "YYYY-MM-DD"; "" = empty. */
  value: string;
  onChange: (value: string) => void;
  /** Field label (`.field > label`). */
  label?: React.ReactNode;
  /** Names the panel/sheet when there is no label (e.g. a section heading). */
  title?: string;
  /** Id of a heading that names the field when there is no label. */
  labelledBy?: string;
  /** Helper text under the field. */
  help?: React.ReactNode;
  /** Error ring; a string also replaces the help with that message. */
  error?: boolean | string;
  min?: string;
  max?: string;
  /** "YYYY-MM-DD" in the caller's zone; gets a ring. Default: browser's local date. */
  today?: string;
  /** Shortcuts beside the grid (a row above it on phones). */
  presets?: DatePickerPreset[];
  /** Month/weekday names and date format. Default "en-US". */
  locale?: string;
  placeholder?: string;
  /** How the trigger shows the value. Default: medium date in `locale`. */
  displayValue?: string;
  /** Footer line while choosing, e.g. "Dec 17, 2026 · in 3 days". Default: displayValue. */
  summary?: string;
  labels?: Partial<DatePickerLabels>;
  disabled?: boolean;
  id?: string;
  className?: string;
}

const DEFAULT_LABELS: DatePickerLabels = {
  cancel: 'Cancel', confirm: 'Confirm', prevMonth: 'Previous month', nextMonth: 'Next month', presets: 'Shortcuts', date: 'Date',
};

const PHONE = '(max-width: 640px)';
const GAP = 8;

const usePhone = () => {
  const get = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(PHONE).matches;
  const [phone, setPhone] = React.useState(get);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
    return () => { mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on); };
  }, []);
  return phone;
};

/** The visible band of the field: clipping/scrolling ancestors ∩ viewport. */
function clippingRect(el: HTMLElement | null) {
  let top = 0;
  let bottom = window.innerHeight;
  for (let n = el ? el.parentElement : null; n && n !== document.body; n = n.parentElement) {
    if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(n).overflowY)) {
      const r = n.getBoundingClientRect();
      top = Math.max(top, r.top);
      bottom = Math.min(bottom, r.bottom);
    }
  }
  return { top, bottom };
}

export function formatDate(value: string, locale = 'en-US'): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const [y, m, d] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

const CalendarGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="date-picker-icon">
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

let seq = 0;

export const DatePicker: React.FC<DatePickerProps> = ({
  value, onChange, label, title, labelledBy, help, error = false, min, max, today, presets = [],
  locale = 'en-US', placeholder = 'Select a date…', displayValue, summary, labels, disabled = false,
  id: idProp, className,
}) => {
  const L = { ...DEFAULT_LABELS, ...labels };
  const [autoId] = React.useState(() => 'date-picker-' + (++seq));
  const id = idProp || autoId;
  const phone = usePhone();
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState<{ top: number; left: number; maxHeight?: number; side: 'below' | 'above' } | null>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const dayRef = React.useRef<HTMLButtonElement>(null);
  const snapshot = React.useRef(value);
  const naturalHeight = React.useRef(0);
  const focusTrigger = () => wrapRef.current?.querySelector<HTMLButtonElement>('.date-trigger')?.focus();
  const name = typeof label === 'string' ? label : title;
  const shown = value ? (displayValue ?? formatDate(value, locale)) : '';
  const summaryLine = value ? (summary ?? shown) : null;
  const errorText = typeof error === 'string' && error ? error : null;
  const helpText = errorText ?? help;
  const isError = !!error;

  // Outside click and Esc close (the Sheet handles its own on phones).
  React.useEffect(() => {
    if (!open || phone) return undefined;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (wrapRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); focusTrigger(); }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open, phone]);

  // Placement: below → above → roomier side with an inner scroll.
  React.useLayoutEffect(() => {
    if (!open || phone) return undefined;
    const place = () => {
      const trigger = wrapRef.current?.getBoundingClientRect();
      const panel = panelRef.current;
      if (!trigger || !panel) return;
      const area = clippingRect(wrapRef.current);
      if (trigger.bottom < area.top || trigger.top > area.bottom) { setOpen(false); return; }
      // The panel's own height before any cap (a capped panel would measure short).
      if (!panel.style.maxHeight) naturalHeight.current = panel.offsetHeight;
      const height = naturalHeight.current;
      const width = panel.offsetWidth;
      const below = area.bottom - trigger.bottom - GAP * 2;
      const above = trigger.top - area.top - GAP * 2;
      const left = Math.max(GAP, Math.min(trigger.left, window.innerWidth - width - GAP));
      if (height <= below) setPos({ top: trigger.bottom + GAP, left, side: 'below' });
      else if (height <= above) setPos({ top: trigger.top - GAP - height, left, side: 'above' });
      else if (below >= above) setPos({ top: trigger.bottom + GAP, left, maxHeight: below, side: 'below' });
      else setPos({ top: area.top + GAP, left, maxHeight: above, side: 'above' });
    };
    place();
    const raf = requestAnimationFrame(place);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, phone]);

  // Keyboard users land on the chosen day once the panel is placed.
  const placed = pos !== null;
  React.useEffect(() => {
    if (open && !phone && placed) dayRef.current?.focus({ preventScroll: true });
  }, [open, phone, placed]);

  const toggle = () => {
    if (!open) { snapshot.current = value; setPos(null); }
    setOpen((o) => !o);
  };
  const close = () => { setOpen(false); if (!phone) focusTrigger(); };
  const cancel = () => { if (value !== snapshot.current) onChange(snapshot.current); close(); };

  const presetButtons = presets.length > 0 ? (
    <div className={['date-range-presets', 'date-picker-presets', phone ? 'is-row' : ''].filter(Boolean).join(' ')} role="group" aria-label={L.presets}>
      {presets.map((p) => (
        <button key={p.value + p.label} type="button"
          className={['date-range-preset', p.value === value ? 'is-active' : ''].filter(Boolean).join(' ')}
          aria-pressed={p.value === value}
          onClick={() => onChange(p.value)}>{p.label}</button>
      ))}
    </div>
  ) : null;

  const calendar = (
    <Calendar value={value} onChange={onChange} min={min} max={max} today={today} locale={locale}
      prevLabel={L.prevMonth} nextLabel={L.nextMonth} dayRef={dayRef} />
  );

  const actions = (
    <>
      <button type="button" className="btn btn-secondary btn-sm" onClick={cancel}>{L.cancel}</button>
      <button type="button" className="btn btn-primary btn-sm" onClick={close}>{L.confirm}</button>
    </>
  );

  const panel = (
    <div ref={panelRef} className="date-range-panel date-picker-panel" data-side={pos ? pos.side : undefined}
      role="dialog" aria-label={name || L.date}
      style={pos ? { position: 'fixed', top: pos.top, left: pos.left, maxHeight: pos.maxHeight } : { position: 'fixed', top: 0, left: 0, visibility: 'hidden' }}>
      <div className="date-picker-scroll">
        <div className="date-picker-body">
          {presetButtons}
          {calendar}
        </div>
      </div>
      <div className="date-picker-footer">
        {summaryLine ? <span className="date-picker-summary">{summaryLine}</span> : null}
        {actions}
      </div>
    </div>
  );

  const describedBy = helpText ? id + '-help' : undefined;

  return (
    <div className={['field', 'date-picker', className || ''].filter(Boolean).join(' ')}>
      {label ? <label htmlFor={id}>{label}</label> : null}
      <div className="date-picker-wrap" ref={wrapRef}>
        <DateTrigger
          id={id}
          icon={<CalendarGlyph />}
          value={shown || undefined}
          placeholder={placeholder}
          error={isError}
          disabled={disabled}
          aria-labelledby={labelledBy ? labelledBy + ' ' + id : undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={isError || undefined}
          aria-describedby={describedBy}
          onClick={toggle}
        />
        {open && !phone && typeof document !== 'undefined' ? createPortal(panel, document.body) : null}
      </div>
      {phone ? (
        <Sheet open={open} onClose={cancel} title={name || L.date} sub={summaryLine ?? undefined} footer={actions}
          initialFocus={dayRef as React.RefObject<HTMLElement>} className="date-picker-sheet">
          <div className="date-picker-sheet-body">
            {presetButtons}
            {calendar}
          </div>
        </Sheet>
      ) : null}
      {helpText ? <div className={['help', isError ? 'is-error' : ''].filter(Boolean).join(' ')} id={describedBy}>{helpText}</div> : null}
    </div>
  );
};

export default DatePicker;
