import * as React from 'react';
export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  count?: React.ReactNode;
  /** Renders a chevron and calls onMenu instead of selecting. */
  menu?: boolean;
  /** Before the label (L-91): a flag (<Flag size={12}>) or a 14px icon. Decorative — the option is named by its label. */
  icon?: React.ReactNode;
}
export interface SegmentedControlProps { options: SegmentedOption[]; value: string; onChange: (v: string) => void; onMenu?: (v: string, el: HTMLButtonElement) => void; 'aria-label': string; className?: string; /** Control scale (L-78): sm 32px (default) · md 40px, to line up with md Select / Combobox / DateRangePicker. */ size?: 'sm' | 'md'; }
/** One choice among a few, in a row; count and menu segments. */
export declare const SegmentedControl: React.FC<SegmentedControlProps>;
export default SegmentedControl;
