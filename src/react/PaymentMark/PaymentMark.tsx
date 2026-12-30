import * as React from 'react';

/**
 * ATTRUS PaymentMark — the tile that names a payment method or card scheme
 * (src/components/payment-mark.css, preview/payment-mark.html). L-199.
 *
 * The DS ships no third-party artwork: the tile is the method name set in the
 * system type. Pass `logo` (an <img> or <svg> from the scheme's own brand kit)
 * when the product has the official file; the name stays as the accessible label.
 */
export type PaymentMethod =
  | 'pix' | 'boleto' | 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard'
  | 'spei' | 'bre-b' | 'pse' | 'ach' | 'wire' | 'swift' | 'sepa';

export const PAYMENT_METHOD_NAMES: Record<PaymentMethod, string> = {
  pix: 'Pix',
  boleto: 'Boleto',
  visa: 'VISA',
  mastercard: 'Mastercard',
  elo: 'Elo',
  amex: 'Amex',
  hipercard: 'Hipercard',
  spei: 'SPEI',
  'bre-b': 'Bre-B',
  pse: 'PSE',
  ach: 'ACH',
  wire: 'Wire',
  swift: 'SWIFT',
  sepa: 'SEPA',
};

/** Accessible names — "VISA" is set in caps on the tile but read as "Visa". */
const SPOKEN: Partial<Record<PaymentMethod, string>> = { visa: 'Visa', amex: 'American Express' };

export interface PaymentMarkProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** A known method, or any string for one the list does not have yet. */
  method: PaymentMethod | (string & {});
  /** Text on the tile and accessible name. Default: the known name, or `method`. */
  label?: string;
  /** sm 20px · md 24px (default) · lg 32px high. */
  size?: 'sm' | 'md' | 'lg';
  /** The official logo (img/svg) — replaces the text on the tile. */
  logo?: React.ReactNode;
  /** The method name is already written next to the tile: hide it from screen readers. */
  decorative?: boolean;
}

export const PaymentMark: React.FC<PaymentMarkProps> = ({ method, label, size = 'md', logo, decorative = false, className, ...rest }) => {
  const known = method as PaymentMethod;
  const text = label ?? PAYMENT_METHOD_NAMES[known] ?? method;
  const spoken = label ?? SPOKEN[known] ?? text;
  const a11y = decorative ? { 'aria-hidden': true as const } : { role: 'img', 'aria-label': spoken };
  return (
    <span
      className={['pay-mark', size !== 'md' ? 'pay-mark-' + size : '', className || ''].filter(Boolean).join(' ')}
      data-method={method}
      {...a11y}
      {...rest}
    >
      {logo ? <span className="pay-mark-logo" aria-hidden="true">{logo}</span> : <span aria-hidden="true">{text}</span>}
    </span>
  );
};

export interface PaymentMarkGroupProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Names the list, e.g. "Accepted payment methods". */
  label?: string;
}

/** A row of marks, as a list. */
export const PaymentMarkGroup: React.FC<PaymentMarkGroupProps> = ({ label, className, children, ...rest }) => (
  <ul className={['pay-mark-group', className || ''].filter(Boolean).join(' ')} aria-label={label} {...rest}>
    {React.Children.map(children, (child) => (child == null || child === false ? null : <li>{child}</li>))}
  </ul>
);

export default PaymentMark;
