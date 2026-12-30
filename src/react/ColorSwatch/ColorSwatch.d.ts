import * as React from 'react';

export interface ColorSwatchOption {
  /** Any CSS colour; hex also picks the check colour by contrast. */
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

/** White or ink check colour for a hex swatch, by contrast. */
export declare function swatchCheckColor(color: string): string;

/** Selectable colour swatches as a native radio group. */
export declare const ColorSwatchGroup: React.FC<ColorSwatchGroupProps>;
export default ColorSwatchGroup;
