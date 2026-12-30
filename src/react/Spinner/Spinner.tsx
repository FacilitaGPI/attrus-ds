import * as React from 'react';

/**
 * ATTRUS Spinner — an indeterminate wait (src/components/spinner.css, preview/spinner.html).
 * L-199, L-467.
 *
 * With children, the wait is written next to the ring inside a role="status"
 * region ("Generating your CLABE…"). Without children, `label` is read to
 * screen readers only. The ring itself is always aria-hidden.
 * Inside a button use <Button loading>; when the layout of the coming content
 * is known use <Skeleton>.
 */
export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** sm 14 · md 16 (default) · lg 20 · xl 32 */
  size?: SpinnerSize;
  /** Screen-reader text when there are no children. Default "Loading". */
  label?: string;
  /** The wait in words, shown next to the ring. */
  children?: React.ReactNode;
  /** Ring above the text, centred in its box — for a panel or a page that waits. */
  block?: boolean;
  /** On a dark surface. */
  inverse?: boolean;
  /** Take the colour of the surrounding text instead of the accent. */
  currentColor?: boolean;
}

const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ');

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  label = 'Loading',
  children,
  block = false,
  inverse = false,
  currentColor = false,
  className,
  ...rest
}) => {
  const ring = (
    <span
      className={cx('spinner', size !== 'md' && 'spinner-' + size, currentColor && 'is-current', inverse && 'on-inverse')}
      aria-hidden="true"
    />
  );
  const hasText = children != null && children !== false && children !== '';
  return (
    <span
      role="status"
      className={cx('spinner-status', hasText && block && 'is-block', inverse && 'on-inverse', className)}
      {...rest}
    >
      {ring}
      {hasText ? <span className="spinner-status-text">{children}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
};

export default Spinner;
