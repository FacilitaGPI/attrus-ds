import * as React from 'react';

export interface DatePickerPreset { label: string; /** "YYYY-MM-DD" */ value: string; }

export interface DatePickerLabels {
  cancel: string;
  confirm: string;
  prevMonth: string;
  nextMonth: string;
  /** Names the preset group. */
  presets: string;
  /** Sheet title when the field has no label nor title. */
  date: string;
}

export interface DatePickerProps {
  /** "YYYY-MM-DD"; "" = empty. */
  value: string;
  /** Fires on every pick; Cancel calls it again with the value the panel opened with. */
  onChange: (value: string) => void;
  label?: React.ReactNode;
  /** Names the panel/sheet when there is no label. */
  title?: string;
  /** Id of a heading that names the field when there is no label. */
  labelledBy?: string;
  help?: React.ReactNode;
  /** Error ring; a string also replaces the help with that message. */
  error?: boolean | string;
  min?: string;
  max?: string;
  /** "YYYY-MM-DD" in the caller's zone; gets a ring. Default: browser's local date. */
  today?: string;
  presets?: DatePickerPreset[];
  /** Default "en-US". */
  locale?: string;
  placeholder?: string;
  /** How the trigger shows the value. Default: medium date in `locale`. */
  displayValue?: string;
  /** Footer line while choosing. Default: displayValue. */
  summary?: string;
  labels?: Partial<DatePickerLabels>;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/** One date in a form field (L-423): DateTrigger + panel (presets · Calendar · Cancel/Confirm); Sheet on phones. */
export declare const DatePicker: React.FC<DatePickerProps>;
export declare function formatDate(value: string, locale?: string): string;
export default DatePicker;
