import * as React from 'react';

export type PaymentMethod =
  | 'pix' | 'boleto' | 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard'
  | 'spei' | 'bre-b' | 'pse' | 'ach' | 'wire' | 'swift' | 'sepa';

export declare const PAYMENT_METHOD_NAMES: Record<PaymentMethod, string>;

export interface PaymentMarkProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** A known method, or any string for one the list does not have yet. */
  method: PaymentMethod | (string & {});
  /** Text on the tile and accessible name. Default: the known name, or `method`. */
  label?: string;
  /** sm 20px · md 24px (default) · lg 32px high. */
  size?: 'sm' | 'md' | 'lg';
  /** The official logo (img/svg) — replaces the text on the tile. */
  logo?: React.ReactNode;
  /** The name is already written next to the tile: aria-hidden. */
  decorative?: boolean;
}

/** Neutral wordmark tile for a payment method or card scheme; role=img. */
export declare const PaymentMark: React.FC<PaymentMarkProps>;

export interface PaymentMarkGroupProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Names the list, e.g. "Accepted payment methods". */
  label?: string;
}

/** A row of marks, as a list. */
export declare const PaymentMarkGroup: React.FC<PaymentMarkGroupProps>;
export default PaymentMark;
