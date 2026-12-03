import * as React from 'react';

/** ATTRUS DateTiles (L-99, 1.6.x) — single choice of a day among a few, as 64×72 tiles:
    weekday (mono caps) · day number · month, formatted with Intl in the given locale.
    role="radiogroup"; ←/→ move the choice, only the selected tile is in the tab order
    (as SegmentedControl). Times beside it stay ToggleChips. preview/components/date-tiles.css */
export interface DateTilesProps {
  /** The dates offered, in order (e.g. the next 5 business days). */
  days: Date[];
  /** Selected day (controlled). Compared by calendar day, not time. */
  value?: Date | null;
  onChange?: (day: Date) => void;
  /** Days that cannot be picked (no slots left). */
  isDisabled?: (day: Date) => boolean;
  /** Locale for weekday and month, via Intl. Default "pt-BR". */
  locale?: string;
  /** Accessible name of the group. Default "Day". */
  label?: string;
  className?: string;
}

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const clean = (s: string) => s.replace(/\.$/, '');

export const DateTiles: React.FC<DateTilesProps> = ({ days, value, onChange, isDisabled, locale = 'pt-BR', label = 'Day', className }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const wd = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'short' }), [locale]);
  const mo = React.useMemo(() => new Intl.DateTimeFormat(locale, { month: 'short' }), [locale]);
  const full = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }), [locale]);
  const enabled = days.map((d) => !(isDisabled && isDisabled(d)));
  const sel = value ? days.findIndex((d) => sameDay(d, value)) : -1;
  const tabIdx = sel >= 0 ? sel : enabled.indexOf(true);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 1 : -1;
    let i = tabIdx;
    for (let n = 0; n < days.length; n++) { i = (i + step + days.length) % days.length; if (enabled[i]) break; }
    if (!enabled[i]) return;
    onChange && onChange(days[i]);
    const b = ref.current && ref.current.querySelectorAll<HTMLButtonElement>('.date-tile')[i]; b && b.focus();
  };
  return (
    <div ref={ref} className={['date-tiles', className || ''].filter(Boolean).join(' ')} role="radiogroup" aria-label={label} onKeyDown={onKey}>
      {days.map((d, i) => (
        <button key={d.toISOString()} type="button" className="date-tile" role="radio" aria-checked={i === sel}
          aria-label={full.format(d)} disabled={!enabled[i]} tabIndex={i === tabIdx ? 0 : -1}
          onClick={() => onChange && onChange(d)}>
          <span className="date-tile-wd" aria-hidden="true">{clean(wd.format(d))}</span>
          <span className="date-tile-d" aria-hidden="true">{d.getDate()}</span>
          <span className="date-tile-m" aria-hidden="true">{clean(mo.format(d))}</span>
        </button>
      ))}
    </div>
  );
};
export default DateTiles;
