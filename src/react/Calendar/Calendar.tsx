import * as React from 'react';

/**
 * ATTRUS Calendar — a month grid of days (L-425). `.calendar`
 *
 * Dates are plain "YYYY-MM-DD" strings and all arithmetic is done in UTC, so
 * the grid never shifts with the browser's timezone. "today" and the bounds
 * come from the caller (e.g. the zone of the account); `today` defaults to the
 * browser's local date.
 *
 * Single date: `value` + `onChange`. Period: `range` + `onRangeChange` — the
 * first click starts a new period, the second ends it (either order).
 * `months={2}` shows two months side by side (one on phones).
 *
 * Keyboard (roving tabindex, one day is tabbable): arrows move by day/week,
 * PageUp/PageDown by month, Home/End to the start/end of the week, Enter/Space
 * picks. Days outside min/max are disabled; the month arrows stop at them.
 */
export interface CalendarRange { from: string; to: string; }

export interface CalendarProps {
  /** Selected day, "YYYY-MM-DD" ("" = none). Single-date mode. */
  value?: string;
  onChange?: (value: string) => void;
  /** Selected period. Setting it switches to range mode. */
  range?: CalendarRange;
  onRangeChange?: (from: string, to: string) => void;
  /** First/last day that can be picked, "YYYY-MM-DD". */
  min?: string;
  max?: string;
  /** Gets a ring. Default: the browser's local date. */
  today?: string;
  /** Month names, weekdays and the first day of the week (Sunday for en-US, else Monday). Default "en-US". */
  locale?: string;
  /** Months side by side. Default 1. */
  months?: 1 | 2;
  /** Accessible names of the month arrows. */
  prevLabel?: string;
  nextLabel?: string;
  /** Attached to the tabbable day, so a dialog can focus it on open. */
  dayRef?: React.Ref<HTMLButtonElement>;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (d: Date) => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const addDays = (s: string, n: number) => {
  const d = fromIso(s);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
};
/** Same day of another month, clamped to that month's length (Jan 31 → Feb 28). */
const addMonthsDay = (s: string, n: number) => {
  const d = fromIso(s);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), last));
  return toIso(target);
};
const monthOf = (s: string) => s.slice(0, 7);
const addMonths = (ym: string, n: number) => monthOf(addMonthsDay(ym + '-01', n));
const clamp = (s: string, min?: string, max?: string) => (min && s < min ? min : max && s > max ? max : s);
const localToday = () => {
  const d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
};
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** First day of the week: Sunday for en-US, Monday elsewhere (pt-BR, es-ES). */
const weekStart = (locale: string) => (locale.toLowerCase().startsWith('en-us') ? 0 : 1);

const Chevron: React.FC<{ dir: 'left' | 'right' }> = ({ dir }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
  </svg>
);

export const Calendar: React.FC<CalendarProps> = ({
  value = '', onChange, range, onRangeChange, min, max, today, locale = 'en-US', months = 1,
  prevLabel = 'Previous month', nextLabel = 'Next month', dayRef, className,
}) => {
  const isRange = range !== undefined;
  const from = range && ISO.test(range.from) ? range.from : '';
  const to = range && ISO.test(range.to) ? range.to : '';
  const picked = isRange ? (to || from) : (ISO.test(value) ? value : '');
  const now = today && ISO.test(today) ? today : localToday();
  const start = clamp(picked || now, min, max);
  const count = months === 2 ? 2 : 1;

  const [view, setView] = React.useState(monthOf(isRange && from ? from : start));
  const [focus, setFocus] = React.useState(start);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(false);

  // A new value from outside (e.g. a preset in another month) brings the view
  // to it — adjusted during render, not in an effect.
  const [seen, setSeen] = React.useState(picked);
  if (picked !== seen) {
    setSeen(picked);
    if (picked) {
      setFocus(picked);
      const lastShown = addMonths(view, count - 1);
      if (monthOf(picked) < view || monthOf(picked) > lastShown) setView(monthOf(isRange && from ? from : picked));
    }
  }

  // Keyboard moves keep DOM focus on the focused day.
  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('[data-day="' + focus + '"]')?.focus();
  }, [focus, view]);

  const ws = weekStart(locale);
  const monthFmt = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const dayFmt = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
  const wdFmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
  const wdLongFmt = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  // 2023-01-01 was a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2023, 0, 1 + ((i + ws) % 7))));

  const shown = Array.from({ length: count }, (_, i) => addMonths(view, i));
  const lastShown = shown[shown.length - 1];
  const disabled = (d: string) => (!!min && d < min) || (!!max && d > max);
  const canPrev = !min || addMonths(view, -1) >= monthOf(min);
  const canNext = !max || addMonths(lastShown, 1) <= monthOf(max);
  const inView = (d: string) => monthOf(d) >= view && monthOf(d) <= lastShown;

  const firstEnabled = () => {
    for (const ym of shown) {
      const n = new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0)).getUTCDate();
      for (let i = 1; i <= n; i++) { const d = ym + '-' + pad(i); if (!disabled(d)) return d; }
    }
    return null;
  };
  const tabbable = inView(focus) && !disabled(focus) ? focus : firstEnabled();

  const go = (d: string) => {
    const next = clamp(d, min, max);
    moved.current = true;
    setFocus(next);
    if (monthOf(next) < view) setView(monthOf(next));
    else if (monthOf(next) > lastShown) setView(addMonths(monthOf(next), -(count - 1)));
  };

  const onKey = (e: React.KeyboardEvent, d: string) => {
    const dow = (fromIso(d).getUTCDay() - ws + 7) % 7;
    const map: Record<string, () => string> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -dow),
      End: () => addDays(d, 6 - dow),
      PageUp: () => addMonthsDay(d, -1),
      PageDown: () => addMonthsDay(d, 1),
    };
    const fn = map[e.key];
    if (!fn) return;
    e.preventDefault();
    go(fn());
  };

  const pick = (d: string) => {
    setFocus(d);
    if (!isRange) { onChange && onChange(d); return; }
    if (!onRangeChange) return;
    if (!from || to) onRangeChange(d, '');
    else if (d < from) onRangeChange(d, from);
    else onRangeChange(from, d);
  };

  const dayClass = (d: string) => {
    const c = ['calendar-day'];
    if (d === now) c.push('is-today');
    if (isRange) {
      if (d === from || d === to) c.push('is-selected');
      if (from && to && d >= from && d <= to) c.push('is-in-range');
      if (from && to && d === from) c.push('is-range-start');
      if (from && to && d === to) c.push('is-range-end');
    } else if (d === picked) c.push('is-selected');
    return c.join(' ');
  };
  const isSel = (d: string) => (isRange ? d === from || d === to : d === picked);

  const renderMonth = (ym: string, i: number) => {
    const first = fromIso(ym + '-01');
    const lead = (first.getUTCDay() - ws + 7) % 7;
    const daysIn = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    const cells: (string | null)[] = [
      ...Array<null>(lead).fill(null),
      ...Array.from({ length: daysIn }, (_, k) => ym + '-' + pad(k + 1)),
    ];
    while (cells.length % 7) cells.push(null);
    const weeks = Array.from({ length: cells.length / 7 }, (_, k) => cells.slice(k * 7, k * 7 + 7));
    const raw = monthFmt.format(first);
    // Capitalise the first letter only ("dezembro de 2026" → "Dezembro de 2026").
    const title = raw.charAt(0).toLocaleUpperCase(locale) + raw.slice(1);
    const isFirst = i === 0;
    const isLast = i === count - 1;
    return (
      <div className="calendar-month" key={ym}>
        <div className="calendar-head">
          {isFirst ? (
            <button type="button" className="calendar-nav" aria-label={prevLabel} disabled={!canPrev} onClick={() => setView(addMonths(view, -1))}>
              <Chevron dir="left" />
            </button>
          ) : <span className="calendar-nav-spacer" aria-hidden="true" />}
          <span className="calendar-title" aria-live="polite">{title}</span>
          {isLast ? (
            <button type="button" className="calendar-nav" aria-label={nextLabel} disabled={!canNext} onClick={() => setView(addMonths(view, 1))}>
              <Chevron dir="right" />
            </button>
          ) : <span className="calendar-nav-spacer" aria-hidden="true" />}
        </div>
        <div className="calendar-grid" role="grid" aria-label={title}>
          <div className="calendar-row" role="row">
            {weekdays.map((w, k) => (
              <span key={k} className="calendar-wd" role="columnheader" aria-label={wdLongFmt.format(w)}>{wdFmt.format(w)}</span>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} className="calendar-row" role="row">
              {week.map((d, di) => d === null ? (
                <span key={di} className="calendar-empty" role="gridcell" />
              ) : (
                <span key={d} role="gridcell" aria-selected={isSel(d)}
                  className={isRange && from && to && d >= from && d <= to ? 'calendar-cell is-in-range' : 'calendar-cell'}>
                  <button
                    type="button"
                    data-day={d}
                    className={dayClass(d)}
                    disabled={disabled(d)}
                    tabIndex={d === tabbable ? 0 : -1}
                    ref={d === tabbable ? dayRef : undefined}
                    aria-label={dayFmt.format(fromIso(d))}
                    aria-current={d === now ? 'date' : undefined}
                    aria-pressed={isSel(d)}
                    onClick={() => pick(d)}
                    onKeyDown={(e) => onKey(e, d)}
                  >
                    {Number(d.slice(8))}
                  </button>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div ref={gridRef} className={['calendar', count === 2 ? 'calendar-2' : '', isRange ? 'is-range' : '', className || ''].filter(Boolean).join(' ')}>
      {shown.map(renderMonth)}
    </div>
  );
};

export default Calendar;
