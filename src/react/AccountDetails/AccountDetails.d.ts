import * as React from 'react';

/** L-459 · one identifier of the account (account number, routing, SWIFT, Pix key…). */
export interface AccountDetailItem {
  /** Stable key; defaults to the index. */
  key?: string;
  label: string;
  /** What is shown (e.g. masked "••••4821"). Empty = pending ("——", nothing to copy). */
  value?: React.ReactNode;
  /** What is copied (e.g. the full number). Defaults to `value` when it is a string. */
  copyValue?: string;
}

/** L-459 · `.account-details` — the account's identifiers, each with a copy button, and "Copy all details". */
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

export declare const AccountDetails: React.FC<AccountDetailsProps>;
export default AccountDetails;
