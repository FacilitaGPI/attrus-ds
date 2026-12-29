import * as React from 'react';

/** ATTRUS SpendLimit — spend against a limit, with an alert mark. Markup and classes:
    src/components/spend-limit.css and preview/spend-limit.html. */
export type SpendLimitState = 'none' | 'below' | 'alert' | 'over';

export interface SpendLimitLabels {
  none: string;
  below: string;
  alert: string;
  reached: string;
  over: string;
  summary: (spent: string, limit: string, percent: number) => string;
  alertAt: (percent: number) => string;
  noLimit: (spent: string) => string;
}

export interface SpendLimitProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  spent: number;
  limit?: number | null;
  alertAt?: number | null;
  formatAmount?: (amount: number) => string;
  labels?: Partial<SpendLimitLabels>;
  children?: React.ReactNode;
}

const DEFAULT_LABELS: SpendLimitLabels = {
  none: 'No limit set',
  below: 'Within the limit',
  alert: 'Alert threshold passed',
  reached: 'Limit reached',
  over: 'Above the limit',
  summary: (spent, limit, percent) => `Spent ${spent} of ${limit} (${percent}%).`,
  alertAt: (percent) => `Alert at ${percent}%.`,
  noLimit: (spent) => `Spent ${spent}. There is no limit.`,
};

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const TONE: Record<SpendLimitState, string> = { none: 'neutral', below: 'success', alert: 'warning', over: 'danger' };

export const SpendLimit: React.FC<SpendLimitProps> = ({
  title,
  spent,
  limit,
  alertAt,
  formatAmount = (amount) => usd.format(amount),
  labels,
  children,
  className,
  ...rest
}) => {
  const titleId = React.useId();
  const text = { ...DEFAULT_LABELS, ...labels };
  const amount = Number.isFinite(spent) && spent > 0 ? spent : 0;
  const cap = typeof limit === 'number' && Number.isFinite(limit) && limit > 0 ? limit : null;
  const alert = typeof alertAt === 'number' && alertAt > 0 && alertAt <= 100 ? alertAt : null;
  // Six decimals absorb float noise (0.29 of 1 is 29%, not 28.999999999999996%).
  const pct = cap === null ? 0 : Math.round((amount / cap) * 1e8) / 1e6;
  const state: SpendLimitState =
    cap === null ? 'none' : pct >= 100 ? 'over' : alert !== null && pct >= alert ? 'alert' : 'below';
  const status = state === 'over' ? (amount > (cap as number) ? text.over : text.reached) : text[state];
  // Floor, never round: 99.6% must not read as the limit reached.
  const shown = Math.floor(pct);
  const summary = cap === null ? text.noLimit(formatAmount(amount)) : text.summary(formatAmount(amount), formatAmount(cap), shown);

  return (
    <section
      {...rest}
      className={['card', 'spend-limit', 'is-' + state, className || ''].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
    >
      <div className="spend-limit-head">
        <h3 id={titleId}>{title}</h3>
        <span className={['pill', TONE[state]].filter(Boolean).join(' ')}>{status}</span>
      </div>
      {cap === null ? null : (
        <div
          className="spend-limit-bar"
          role="progressbar"
          aria-labelledby={titleId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(shown, 100)}
          aria-valuetext={`${status}. ${summary}`}
          style={{ '--spend-pct': pct, '--alert-pct': alert ?? 0 } as React.CSSProperties}
        >
          <span className="spend-limit-fill" />
          {alert === null ? null : <span className="spend-limit-mark is-alert" aria-hidden="true" />}
          <span className="spend-limit-mark is-limit" aria-hidden="true" />
        </div>
      )}
      <p className="spend-limit-text">
        {summary}
        {cap !== null && alert !== null ? ' ' + text.alertAt(alert) : null}
      </p>
      {children ? <div className="spend-limit-fields">{children}</div> : null}
    </section>
  );
};

export default SpendLimit;
