import * as React from 'react';

export interface NumberedSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Position shown in the round marker. */
  number: number;
  title: React.ReactNode;
  /** Optional header slot, e.g. a Pill. */
  badge?: React.ReactNode;
  /** Error summary, e.g. "2 errors". Shown as a danger pill; marks the section. */
  error?: string;
}

export declare const NumberedSection: React.FC<NumberedSectionProps>;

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

export declare const Disclosure: React.FC<DisclosureProps>;
export default NumberedSection;
