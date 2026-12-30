import * as React from 'react';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputStatus = 'default' | 'error' | 'success' | 'warning';

export type InputAddonVariant =
  | 'primary' | 'secondary' | 'tertiary' | 'ghost'
  | 'danger' | 'danger-outline' | 'success';

export type InputAddon =
  | { type: 'select'; options: Array<string | { value: string; label: React.ReactNode }>; value?: string; onChange?: (value: string) => void; 'aria-label': string }
  | { type: 'button'; label: React.ReactNode; icon?: React.ReactNode; onClick?: () => void; variant?: InputAddonVariant;
      /** @deprecated use variant: 'primary' */
      primary?: boolean; disabled?: boolean; 'aria-label'?: string };

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  /** Field label (renders the .field wrapper). */
  label?: React.ReactNode;
  /** Helper line under the control; takes the status tone. */
  help?: React.ReactNode;
  /** Validation state: error/success border + focus ring + help tone. */
  status?: InputStatus;
  /** sm=32px, md=40px (default), lg=48px. */
  size?: InputSize;
  /** Leading icon (decorative) — .affix.lead-pad. */
  leadIcon?: React.ReactNode;
  /** Size of the leading slot. 'icon' (default) is a 14px box for a Lucide icon;
      'lg' is a 20px box for a flag or an avatar (.affix.lead-pad-lg). */
  leadSize?: 'icon' | 'lg';
  /** Trailing icon (decorative) — .affix.trail-pad. */
  trailIcon?: React.ReactNode;
  /** Makes the trailing slot a clickable .trail-btn (clear, reveal…). */
  onTrailClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Trailing button accessible label (required with onTrailClick). */
  trailLabel?: string;
  /** Attached prefix cell — .group .fix.l (e.g. "USD"). */
  prefix?: React.ReactNode;
  /** Attached suffix cell — .group .fix.r (e.g. ".00"). */
  suffix?: React.ReactNode;
  /** Interactive segment before the field — selector or button (combo input). */
  before?: InputAddon;
  /** Interactive segment after the field — selector or button (combo input). */
  after?: InputAddon;
  /** Shape of an attached group: rectangle, rounded ends, or bottom rule only. */
  groupShape?: 'default' | 'pill' | 'underline';
  /** Dark-surface treatment (.on-inverse). */
  onInverse?: boolean;
  /** Quiet read-only: value only, no border (.is-readonly). */
  readOnlyQuiet?: boolean;
  /** Quiet / ghost input — bottom hairline only (`.input.underline`). */
  underline?: boolean;
  /** Native required + aria-required; with `label`, the `.req` mark (*) after it (L-441c). */
  required?: boolean;
}

export declare const Input: React.FC<InputProps>;

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  help?: React.ReactNode;
  status?: InputStatus;
  /** sm / md (default) / lg — maps to textarea.input.input-{size}. */
  inputSize?: InputSize;
  /** Dark-surface treatment — box, label and help (.on-inverse). */
  onInverse?: boolean;
}
export declare const Textarea: React.FC<TextareaProps>;

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: React.ReactNode;
  help?: React.ReactNode;
  status?: InputStatus;
  inputSize?: InputSize;
  /** Dark-surface treatment — box, label and help (.on-inverse). */
  onInverse?: boolean;
  /** Badge, icon or flag before the value (.select-lead). The native <select> takes no markup in its options, so the lead shows the chosen item; the option text stays the accessible name. */
  lead?: React.ReactNode;
  /** Native required + aria-required; with `label`, the `.req` mark (*) after it (L-441c). */
  required?: boolean;
}
export declare const Select: React.FC<SelectProps>;

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children?: React.ReactNode;
}
export declare const Switch: React.FC<SwitchProps>;

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children?: React.ReactNode;
  /** Mixed state — sets input.indeterminate. */
  indeterminate?: boolean;
  /** Error ring on the box (`.check.is-error`). */
  error?: boolean;
}
export declare const Checkbox: React.FC<CheckboxProps>;

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children?: React.ReactNode;
}
export declare const Radio: React.FC<RadioProps>;

/* ---------- Specialised inputs (inputs.html §8–13) ---------- */

export interface DateTriggerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Filled label (e.g. "April 17, 2026" or a range). Empty → placeholder. */
  value?: React.ReactNode;
  placeholder?: React.ReactNode;
  /** Leading icon (calendar / calendar-range / clock). */
  icon?: React.ReactNode;
  /** Error ring (`.is-error`). */
  error?: boolean;
}
export declare const DateTrigger: React.FC<DateTriggerProps>;

/** Renders `.chips-input` (`.chips` is a deprecated alias, removed in 2.0). */
export interface ChipsInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Current chips (controlled). */
  values: string[];
  /** Enter/comma in the embedded input adds a chip. */
  onAdd?: (value: string) => void;
  /** × on a chip (or Backspace on empty input) removes. */
  onRemove?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}
export declare const ChipsInput: React.FC<ChipsInputProps>;

export interface OtpProps {
  /** Number of digit cells. Default 6. */
  length?: number;
  /** Current code (controlled). */
  value: string;
  onChange?: (code: string) => void;
  /** Error ring on every cell. */
  error?: boolean;
  disabled?: boolean;
  /** md (default) = 40×48 cells. lg (L-430) = `.otp-lg`: bigger cells and gap, border-strong while empty; six cells fit in 310px. */
  size?: 'md' | 'lg';
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}
export declare const Otp: React.FC<OtpProps>;

export interface FileDropProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  onFiles?: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  title?: React.ReactNode;
  /** Sub line — `.anchor` span = click-to-browse affordance. */
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** One-line dropzone (L-107) for "Add more files" under a file list. `sub` goes to the right. */
  compact?: boolean;
  /** Per-file limit in bytes. Larger files are not passed to onFiles; they go to onReject. */
  maxSize?: number;
  /** Limit for the whole batch in bytes, counting `usedBytes`. Files past it go to onReject. */
  maxTotal?: number;
  /** Bytes already in the list (counted against maxTotal). */
  usedBytes?: number;
  /** Files refused by maxSize ('size') or maxTotal ('total'), so the product can show the error. */
  onReject?: (rejected: { file: File; reason: 'size' | 'total' }[]) => void;
}
export declare const FileDrop: React.FC<FileDropProps>;

export type FileRowStatus = 'ok' | 'pending' | 'err';
export interface FileRowProps extends React.HTMLAttributes<HTMLLIElement> {
  /** Icon tile tint via `data-kind` (img / sheet / doc / pdf…). */
  kind?: string;
  icon?: React.ReactNode;
  /** Corner tag text on the tile (e.g. "PDF"). */
  tag?: React.ReactNode;
  name: React.ReactNode;
  /** Mono sub line (size · date); err status tints it. */
  sub?: React.ReactNode;
  /** ok · pending · err. */
  status?: FileRowStatus;
  statusLabel?: React.ReactNode;
  /** 0–100 — uploading hairline. */
  progress?: number;
  onRemove?: () => void;
  /** Accessible name of the remove button. Default "Remove file". */
  removeLabel?: string;
  /** Right side instead of the built-in status chip (L-107): a Pill (Sent · In review · Approved · Fix requested) or a Button ("Replace file" — the filled single-file state). */
  trailing?: React.ReactNode;
  /** Error line under the sub line, in danger ink (e.g. "Over 10 MB"). */
  error?: React.ReactNode;
  /** Actions at the end of the row (L-158) — `.file-actions` (e.g. ghost xs iconOnly Buttons). Replaces the built-in × (`onRemove` is ignored). */
  actions?: React.ReactNode;
  /** In-row confirmation (L-158) — `.file-confirm`, full-width danger strip: message first, button group last (right-aligned, wraps on narrow screens). */
  confirm?: React.ReactNode;
}
/** Uploaded-file row. Without kind/tag, both come from the name's extension (PDF · XLSX · DOCX · images); without icon, a file glyph. */
export declare const FileRow: React.FC<FileRowProps>;
/** kind + tag from a file name's extension. */
export declare function fileKind(name: string): { kind?: string; tag?: string };
/** 2400000 → "2,4 MB" (locale-aware). */
export declare function formatFileSize(bytes: number, locale?: string): string;

export interface FileListBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  head?: React.ReactNode;
  /** Head-right action (e.g. "Clear all"). */
  action?: React.ReactNode;
  onActionClick?: () => void;
}
export declare const FileListBox: React.FC<FileListBoxProps>;

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {}
export declare const Slider: React.FC<SliderProps>;

export default Input;
