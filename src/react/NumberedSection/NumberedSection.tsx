import * as React from 'react';

/**
 * ATTRUS numbered section and disclosure — typed wrappers over
 * `.num-section` and `.disclosure` (src/components/numbered-sections.css).
 */

export interface NumberedSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Position shown in the round marker. */
  number: number;
  title: React.ReactNode;
  /** Optional header slot, e.g. a Pill. */
  badge?: React.ReactNode;
  /** Error summary, e.g. "2 errors". Shown as a danger pill; marks the section. */
  error?: string;
}

export interface DisclosureProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, 'title' | 'open'> {
  title: React.ReactNode;
  /** Optional header slot, e.g. a Pill. */
  badge?: React.ReactNode;
  /** Error summary. Shown as a danger pill and opens the panel when it appears. */
  error?: string;
  /** Initial state. The panel keeps its own state afterwards. */
  defaultOpen?: boolean;
  /** Cannot be focused or toggled. */
  disabled?: boolean;
}

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(' ');

const Badges: React.FC<{ badge?: React.ReactNode; error?: string }> = ({ badge, error }) => (
  <React.Fragment>
    {badge}
    {error ? <span className="pill danger">{error}</span> : null}
  </React.Fragment>
);

export const NumberedSection: React.FC<NumberedSectionProps> = ({
  number,
  title,
  badge,
  error,
  className,
  children,
  ...rest
}) => {
  const titleId = React.useId();
  return (
    <section className={cx('num-section', !!error && 'has-error', className)} aria-labelledby={titleId} {...rest}>
      <header className="num-section-head">
        <span className="num-section-num">{number}</span>
        <h3 className="num-section-title" id={titleId}>{title}</h3>
        <Badges badge={badge} error={error} />
      </header>
      <div className="num-section-body">{children}</div>
    </section>
  );
};

export const Disclosure: React.FC<DisclosureProps> = ({
  title,
  badge,
  error,
  defaultOpen = false,
  disabled = false,
  className,
  children,
  onToggle,
  ...rest
}) => {
  const hasError = !!error;
  const [open, setOpen] = React.useState(defaultOpen || hasError);
  React.useEffect(() => {
    if (hasError) setOpen(true);
  }, [hasError]);

  return (
    <details
      className={cx('disclosure', hasError && 'has-error', disabled && 'is-disabled', className)}
      open={open}
      onToggle={(event) => {
        /* React bubbles toggle: a nested disclosure must not drive this one. */
        if (event.target === event.currentTarget) setOpen(event.currentTarget.open);
        onToggle?.(event);
      }}
      {...rest}
    >
      <summary
        tabIndex={disabled ? -1 : undefined}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (event) => event.preventDefault() : undefined}
      >
        <span className="disclosure-title">{title}</span>
        <Badges badge={badge} error={error} />
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
};

export default NumberedSection;
