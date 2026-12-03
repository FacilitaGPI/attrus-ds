import * as React from 'react';

export interface ComboOption {
  value: string;
  label: React.ReactNode;
  /** Secondary line under the label. */
  meta?: React.ReactNode;
  /** Right-aligned mono hint (e.g. a code). */
  trailing?: React.ReactNode;
  /** Optional group header this option sits under. */
  group?: string;
  /** Non-selectable (`.is-disabled`). */
  disabled?: boolean;
  /** Text used by the search filter when label isn't a plain string. */
  searchText?: string;
  icon?: React.ReactNode;
}

export type ComboboxStatus = 'default' | 'error';

export interface ComboboxProps {
  options: ComboOption[];
  /** Selected value. With `multiple`, an array of values. */
  value?: string | string[] | null;
  /** Single: the chosen value. With `multiple`: the whole new array of values. */
  onChange?(value: string | string[]): void;
  /** Several values (L-120): checkbox per option, the list stays open after a pick, the
      picks show as removable chips in the trigger. Backspace with an empty search removes
      the last one. `value` and `onChange` work with string[]. */
  multiple?: boolean;
  /** multiple: above this many picks the trigger shows selectedLabel(n) instead of chips. */
  maxChips?: number;
  /** multiple: "N selected" text (trigger summary and list footer). Default n + " selected". */
  selectedLabel?: (n: number) => React.ReactNode;
  /** multiple: text of the clear-all action in the list footer. Default "Clear". */
  clearLabel?: string;
  /** multiple: accessible name of a chip's × button. Default "Remove " + the option text. */
  removeLabel?: (optionText: string) => string;
  placeholder?: string;
  /** Shows the search header inside the popover. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Fires on every keystroke with the raw search text ('' when cleared, an option is committed, or the popover is dismissed). */
  onSearchChange?: (query: string) => void;
  /** Trigger leading icon (`.combobox-trigger-icon`). */
  icon?: React.ReactNode;
  /** Validation state — error ring on the trigger (`.combobox.is-invalid` on the wrapper). */
  status?: ComboboxStatus;
  /** Filter-chip row inside the popover (`.combobox-filters`). */
  filters?: React.ReactNode;
  /** Results meta line above the list (`.combobox-meta`). */
  meta?: React.ReactNode;
  /** Muted meta line below the list (`.combobox-foot-meta`). */
  footMeta?: React.ReactNode;
  /** Popover starts open (galleries/docs). */
  defaultOpen?: boolean;
  /** Footer action (e.g. "Create new counterparty"). */
  footer?: React.ReactNode;
  onFooterClick?: () => void;
  emptyTitle?: React.ReactNode;
  emptySub?: React.ReactNode;
  disabled?: boolean;
  /** Gallery/doc rendering: popover stays inline (not portaled). */
  static?: boolean;
  /** Which trigger edge the portaled popover is pinned to. The popover treats
      the trigger's width as a MINIMUM and grows with its content, so the growth
      needs a direction: 'start' grows right (default), 'end' grows left. Use
      'end' for a compact control near the right edge. */
  align?: 'start' | 'end';
  size?: 'sm' | 'md';
  iconOnly?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Field label (L-130): wraps the control in .field; the trigger is named by label + value. */
  label?: React.ReactNode;
  /** Helper line under the control; error tone with status="error", tied to the trigger (aria-describedby). */
  help?: React.ReactNode;
  /** Required mark (*) after the label, as in Input. */
  required?: boolean;
  /** The trigger shows the chosen option's icon (e.g. the country's Flag) before the value. */
  valueIcon?: boolean;
  'aria-label'?: string;
}

export declare const Combobox: React.FC<ComboboxProps>;
export default Combobox;
