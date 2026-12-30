import * as React from 'react';
import { Button } from '../Button/Button';

/**
 * ATTRUS AccountDetails — L-459 · typed wrapper over `.account-details`
 * (components/account-details.css): the account's identifiers, each with a
 * copy button, and "Copy all details". It is the body of an account card;
 * the card's state band is Card `tone` + CardBand (L-183).
 */

export interface AccountDetailItem {
  /** Stable key; defaults to the index. */
  key?: string;
  label: string;
  /** What is shown (e.g. masked "••••4821"). Empty = pending ("——", nothing to copy). */
  value?: React.ReactNode;
  /** What is copied (e.g. the full number). Defaults to `value` when it is a string. */
  copyValue?: string;
}

export interface AccountDetailsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onCopy'> {
  items: AccountDetailItem[];
  /** Shown for a pending value. Default "——". */
  pendingText?: React.ReactNode;
  /** Prefix of each copy button's name ("Copy Account number"). Default "Copy". */
  copyLabel?: string;
  /** Announced after a copy. Default "Copied". */
  copiedLabel?: string;
  /** "Copy all details": the text it copies, and its label. Disabled while any value is pending. */
  copyAll?: { text: string; label?: React.ReactNode; disabled?: boolean };
  /** After a successful copy — e.g. raise a toast. `key` is the item's key, or 'all'. */
  onCopy?: (text: string, key: string) => void;
}

const CopyGlyph: React.FC<{ done?: boolean }> = ({ done }) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {done ? (
      <path d="M20 6 9 17l-5-5" />
    ) : (
      <React.Fragment>
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      </React.Fragment>
    )}
  </svg>
);

const isEmpty = (v: React.ReactNode) => v == null || v === '' || v === false;

export const AccountDetails: React.FC<AccountDetailsProps> = ({
  items,
  pendingText = '——',
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  copyAll,
  onCopy,
  className,
  ...rest
}) => {
  const [copied, setCopied] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = (text: string, key: string) => {
    const clip = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
    if (!clip) return;
    clip.writeText(text).then(
      () => {
        setCopied(key);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(null), 1600);
        onCopy?.(text, key);
      },
      () => undefined,
    );
  };

  const anyPending = items.some((i) => isEmpty(i.value));

  return (
    <div className={['account-details', className || ''].filter(Boolean).join(' ')} {...rest}>
      {items.map((item, i) => {
        const key = item.key ?? String(i);
        const pending = isEmpty(item.value);
        const text = item.copyValue ?? (typeof item.value === 'string' ? item.value : undefined);
        return (
          <div key={key} className="desc-term account-detail">
            <span className="desc-term-label">{item.label}</span>
            <span className={['desc-term-value', 'account-detail-value', pending ? 'is-pending' : ''].filter(Boolean).join(' ')}>
              {pending ? (
                pendingText
              ) : (
                <React.Fragment>
                  <span className="mono">{item.value}</span>
                  {text ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      iconOnly
                      className={['account-detail-copy', copied === key ? 'is-copied' : ''].filter(Boolean).join(' ')}
                      aria-label={`${copyLabel} ${item.label}`}
                      onClick={() => copy(text, key)}
                    >
                      <CopyGlyph done={copied === key} />
                    </Button>
                  ) : null}
                </React.Fragment>
              )}
            </span>
          </div>
        );
      })}
      {copyAll ? (
        <React.Fragment>
          <span className="divider divider-vertical account-details-rule" aria-hidden="true" />
          <Button
            variant="secondary"
            size="sm"
            className="account-details-all"
            icon={<CopyGlyph done={copied === 'all'} />}
            disabled={copyAll.disabled ?? anyPending}
            onClick={() => copy(copyAll.text, 'all')}
          >
            {copyAll.label ?? 'Copy all details'}
          </Button>
        </React.Fragment>
      ) : null}
      <span className="sr-only" role="status">{copied ? copiedLabel : ''}</span>
    </div>
  );
};

export default AccountDetails;
