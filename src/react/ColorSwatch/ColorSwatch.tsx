import * as React from 'react';

/**
 * ATTRUS ColorSwatchGroup — pick one colour from a short set
 * (src/components/swatch.css, preview/swatch.html). L-199.
 *
 * A native radio group: arrows move, Space selects, `name` posts the value.
 * Selected = outer ring + check; the check is white or ink, whichever reads
 * better on the colour. `allowCustom` adds a last swatch with the native
 * colour picker; a custom value shows as a selected swatch of its own.
 */
export interface ColorSwatchOption {
  /** Any CSS colour; hex (#RGB/#RRGGBB) also picks the check colour by contrast. */
  value: string;
  /** Accessible name, e.g. "Navy". */
  label: string;
  disabled?: boolean;
}

export interface ColorSwatchGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: ColorSwatchOption[];
  /** Names the group (aria-label). */
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Radio name, for forms. Default: a generated id. */
  name?: string;
  /** 'sm' = 24px swatches. Default 32px. */
  size?: 'sm' | 'md';
  /** Adds a last swatch with the native colour picker. */
  allowCustom?: boolean;
  /** Accessible name of the custom swatch. Default "Custom colour". */
  customLabel?: string;
  disabled?: boolean;
}

/** White or ink check, by relative luminance of a hex colour. */
export function swatchCheckColor(color: string): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return 'var(--color-foreground-on-solid)';
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // contrast vs white (1.05) against vs ink (#191B22, L≈0.011)
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.061) ? 'var(--color-foreground-on-solid)' : 'var(--color-ink-base)';
}

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);

export const ColorSwatchGroup: React.FC<ColorSwatchGroupProps> = ({
  options,
  label,
  value,
  defaultValue,
  onChange,
  name,
  size = 'md',
  allowCustom = false,
  customLabel = 'Custom colour',
  disabled = false,
  className,
  ...rest
}) => {
  const autoName = React.useId();
  const groupName = name ?? autoName;
  const [inner, setInner] = React.useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const same = (a?: string, b?: string) => a != null && b != null && a.toLowerCase() === b.toLowerCase();
  const isCustom = current != null && !options.some((o) => same(o.value, current));
  const list = isCustom && current ? [...options, { value: current, label: customLabel }] : options;

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={['swatch-group', size === 'sm' ? 'swatch-sm' : '', className || ''].filter(Boolean).join(' ')}
      {...rest}
    >
      {list.map((o) => (
        <label key={o.value} className="swatch" title={o.label}>
          <input
            type="radio"
            name={groupName}
            value={o.value}
            checked={same(o.value, current)}
            disabled={disabled || o.disabled}
            aria-label={o.label}
            onChange={() => select(o.value)}
          />
          <span
            className="swatch-chip"
            style={{ ['--swatch' as string]: o.value, ['--swatch-on' as string]: swatchCheckColor(o.value) } as React.CSSProperties}
          >
            <Check />
          </span>
        </label>
      ))}
      {allowCustom && (
        <label className="swatch is-custom" title={customLabel}>
          <input
            type="color"
            aria-label={customLabel}
            disabled={disabled}
            value={/^#[0-9a-f]{6}$/i.test(current ?? '') ? current : '#000000'}
            onChange={(e) => select(e.target.value)}
          />
          <span className="swatch-chip"><Plus /></span>
        </label>
      )}
    </div>
  );
};

export default ColorSwatchGroup;
