import * as React from 'react';

export interface CalendarRange { from: string; to: string; }

export interface CalendarProps {
  /** Selected day, "YYYY-MM-DD" ("" = none). Single-date mode. */
  value?: string;
  onChange?: (value: string) => void;
  /** Selected period. Setting it switches to range mode (first click starts, second ends). */
  range?: CalendarRange;
  onRangeChange?: (from: string, to: string) => void;
  /** First/last day that can be picked, "YYYY-MM-DD". */
  min?: string;
  max?: string;
  /** Gets a ring. Default: the browser's local date. */
  today?: string;
  /** Month names, weekdays and first day of the week (Sunday for en-US, else Monday). Default "en-US". */
  locale?: string;
  /** Months side by side. Default 1. */
  months?: 1 | 2;
  /** Accessible names of the month arrows. Default "Previous month" / "Next month". */
  prevLabel?: string;
  nextLabel?: string;
  /** Attached to the tabbable day, so a dialog can focus it on open. */
  dayRef?: React.Ref<HTMLButtonElement>;
  className?: string;
}

/** Month grid of days (L-425): UTC date strings, min/max, today ring, roving keyboard (arrows, PageUp/Down, Home/End). */
export declare const Calendar: React.FC<CalendarProps>;
export default Calendar;
