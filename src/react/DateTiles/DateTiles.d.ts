import * as React from 'react';
export interface DateTilesProps {
  /** The dates offered, in order (e.g. the next 5 business days). */
  days: Date[];
  /** Selected day (controlled). Compared by calendar day, not time. */
  value?: Date | null;
  onChange?: (day: Date) => void;
  /** Days that cannot be picked (no slots left). */
  isDisabled?: (day: Date) => boolean;
  /** Locale for weekday and month, via Intl. Default "pt-BR". */
  locale?: string;
  /** Accessible name of the group. Default "Day". */
  label?: string;
  className?: string;
}
/** Single choice of a day as 64×72 tiles (L-99): weekday · number · month via Intl; radiogroup with ←/→. */
export declare const DateTiles: React.FC<DateTilesProps>;
export default DateTiles;
