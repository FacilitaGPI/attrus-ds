import * as React from 'react';

/**
 * ATTRUS Input — typed wrapper over the canonical input system
 * (preview/components/inputs.css). CSS stays the visual source of truth.
 *
 * Composes the canonical anatomy automatically:
 *   .field > label + control + .help        (when label/help given)
 *   .affix.lead-pad/.trail-pad              (when leadIcon/trailIcon given)
 *   .group > .fix.l + input + .fix.r        (when prefix/suffix given)
 *   .group > .fix-select|.fix-btn + input   (when before/after given — combo input)
 *
 * Note: prefix/suffix (.group) and leadIcon/trailIcon (.affix) are
 * mutually exclusive — group wins if both are passed. Sizes apply to
 * the plain/affix input and the group row (.group-sm / .group-lg, L-90).
 */

export type InputSize = 'sm' | 'md' | 'lg';
export type InputStatus = 'default' | 'error' | 'success' | 'warning';

/** An interactive segment attached to the field (`.group > .fix-select` /
    `.fix-btn`). Static text belongs in `prefix`/`suffix`; use an addon only
    when the cell is a CONTROL — a qualifier the user picks, or an action that
    consumes this field. */
/** Button emphasis available to an addon. Same names and tokens as Button;
    'link' and 'inverse' are left out — a link inside a field reads as a label,
    and dark surfaces are the field's own on-inverse job. */
export type InputAddonVariant =
  | 'primary' | 'secondary' | 'tertiary' | 'ghost'
  | 'danger' | 'danger-outline' | 'success';

export type InputAddon =
  | {
      type: 'select';
      options: Array<string | { value: string; label: React.ReactNode }>;
      value?: string;
      onChange?: (value: string) => void;
      /** Required: the select has no visible label of its own. */
      'aria-label': string;
    }
  | {
      type: 'button';
      label: React.ReactNode;
      icon?: React.ReactNode;
      onClick?: () => void;
      /** Emphasis — the Button ladder, minus link/inverse. Default 'secondary'.
          'primary' only when this is THE action of the field. */
      variant?: InputAddonVariant;
      /** @deprecated use variant: 'primary' */
      primary?: boolean;
      disabled?: boolean;
      'aria-label'?: string;
    };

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
      'lg' is a 20px box for a flag or an avatar, and the text recedes with it
      (.affix.lead-pad-lg). The content is centred in either box. */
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
  /** Interactive segment BEFORE the field — selector or button (combo input).
      Takes the slot prefix would use; pass one or the other, not both. */
  before?: InputAddon;
  /** Interactive segment AFTER the field — selector or button (combo input). */
  after?: InputAddon;
  /** Shape of an attached group (prefix/suffix/before/after): the rectangular
      field, rounded ends (.group.is-pill) or bottom-rule only (.group.underline). */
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

function renderAddon(a: InputAddon, side: 'l' | 'r'): React.ReactNode {
  if (a.type === 'select') {
    return (
      <span className={'fix-select ' + side}>
        <select
          aria-label={a['aria-label']}
          value={a.value}
          onChange={a.onChange ? (e) => a.onChange!(e.target.value) : undefined}
        >
          {a.options.map((o) =>
            typeof o === 'string'
              ? <option key={o} value={o}>{o}</option>
              : <option key={o.value} value={o.value}>{o.label}</option>
          )}
        </select>
        <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    );
  }
  return (
    <button
      type="button"
      className={['fix-btn', side, (() => { const v = a.variant || (a.primary ? 'primary' : 'secondary'); return v === 'secondary' ? '' : 'is-' + v; })()].filter(Boolean).join(' ')}
      onClick={a.onClick}
      disabled={a.disabled}
      aria-label={a['aria-label']}
    >
      {a.icon}
      {a.label}
    </button>
  );
}

export const Input: React.FC<InputProps> = ({
  label,
  help,
  status = 'default',
  size = 'md',
  leadIcon,
  leadSize = 'icon',
  trailIcon,
  onTrailClick,
  trailLabel,
  prefix,
  suffix,
  before,
  after,
  groupShape = 'default',
  onInverse = false,
  readOnlyQuiet = false,
  underline = false,
  className,
  id,
  ...rest
}) => {
  const autoId = React.useId();
  const inputId = id || (label || help != null ? autoId : undefined);
  /* The doc promises that status drives border, help tone AND aria-invalid
     together, and that help is announced with the field. Neither was wired: a
     screen reader heard "Amount, edit text" with no error and no hint. */
  const helpId = help != null ? (inputId || autoId) + '-help' : undefined;
  const a11y = {
    'aria-invalid': status === 'error' ? true : undefined,
    'aria-required': rest.required ? true : rest['aria-required'],
    'aria-describedby': [rest['aria-describedby'], helpId].filter(Boolean).join(' ') || undefined,
  } as const;

  const inputCls = [
    'input',
    size !== 'md' ? `input-${size}` : '',
    status === 'error' ? 'is-error' : '',
    status === 'success' ? 'is-success' : '',
    status === 'warning' ? 'is-warning' : '',
    onInverse ? 'on-inverse' : '',
    readOnlyQuiet ? 'is-readonly' : '',
    underline ? 'underline' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  let control: React.ReactNode;

  if (prefix != null || suffix != null || before != null || after != null) {
    // Attached group — the inner input is styled by `.group > input`. An addon
    // wins over static text on the same side: a cell is either a label or a
    // control, never both.
    control = (
      <div className={['group', size === 'sm' ? 'group-sm' : size === 'lg' ? 'group-lg' : '', groupShape === 'pill' ? 'is-pill' : '', groupShape === 'underline' ? 'underline' : '', status === 'error' ? 'is-error' : '', status === 'success' ? 'is-success' : '', status === 'warning' ? 'is-warning' : '', onInverse ? 'on-inverse' : ''].filter(Boolean).join(' ')}>
        {before != null ? renderAddon(before, 'l') : prefix != null ? <span className="fix l">{prefix}</span> : null}
        <input id={inputId} readOnly={readOnlyQuiet || rest.readOnly} {...rest} {...a11y} />
        {after != null ? renderAddon(after, 'r') : suffix != null ? <span className="fix r">{suffix}</span> : null}
      </div>
    );
  } else if (leadIcon != null || trailIcon != null || onTrailClick) {
    const affixCls = [
      'affix',
      leadIcon != null ? (leadSize === 'lg' ? 'lead-pad-lg' : 'lead-pad') : '',
      trailIcon != null || onTrailClick ? 'trail-pad' : '',
    ]
      .filter(Boolean)
      .join(' ');
    control = (
      <div className={affixCls}>
        {leadIcon != null ? <span className="lead">{leadIcon}</span> : null}
        <input id={inputId} className={inputCls} readOnly={readOnlyQuiet || rest.readOnly} {...rest} {...a11y} />
        {onTrailClick ? (
          <button type="button" className="trail-btn" aria-label={trailLabel || 'Action'} onClick={onTrailClick}>
            {trailIcon}
          </button>
        ) : trailIcon != null ? (
          <span className="trail">{trailIcon}</span>
        ) : null}
      </div>
    );
  } else {
    control = <input id={inputId} className={inputCls} readOnly={readOnlyQuiet || rest.readOnly} {...rest} {...a11y} />;
  }

  if (label == null && help == null) return <React.Fragment>{control}</React.Fragment>;

  const helpCls = [
    'help',
    status === 'error' ? 'is-error' : '',
    status === 'success' ? 'is-success' : '',
    status === 'warning' ? 'is-warning' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={onInverse ? 'field on-inverse' : 'field'}>
      {label != null ? <label htmlFor={inputId}>{label}{rest.required ? REQ : null}</label> : null}
      {control}
      {help != null ? <div className={helpCls} id={helpId}>{help}</div> : null}
    </div>
  );
};

export default Input;

/* ----------------------------------------------------------------
   Companion form controls — same inputs.css, same .field anatomy.
   ---------------------------------------------------------------- */

/* L-441c — the same required mark as Combobox (L-130). The native `required` attribute
   (already passed through) plus aria-required carry it to assistive tech; the * is visual. */
const REQ = <span className="req" aria-hidden="true">*</span>;

const fieldWrap = (
  label: React.ReactNode,
  help: React.ReactNode,
  status: InputStatus,
  id: string | undefined,
  control: React.ReactNode,
  helpId?: string,
  onInverse?: boolean,
  required?: boolean,
) => {
  if (label == null && help == null) return <React.Fragment>{control}</React.Fragment>;
  const helpCls = ['help', status === 'error' ? 'is-error' : '', status === 'success' ? 'is-success' : '', status === 'warning' ? 'is-warning' : ''].filter(Boolean).join(' ');
  return (
    <div className={onInverse ? 'field on-inverse' : 'field'}>
      {label != null ? <label htmlFor={id}>{label}{required ? REQ : null}</label> : null}
      {control}
      {help != null ? <div className={helpCls} id={helpId}>{help}</div> : null}
    </div>
  );
};

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  help?: React.ReactNode;
  status?: InputStatus;
  /** sm / md (default) / lg — maps to textarea.input.input-{size}. */
  inputSize?: InputSize;
  /** Dark-surface treatment — box, label and help (.on-inverse). */
  onInverse?: boolean;
}
/** Multi-line text — `textarea.input` (auto height, min-height per size). */
export const Textarea: React.FC<TextareaProps> = ({ label, help, status = 'default', inputSize = 'md', onInverse = false, className, id, ...rest }) => {
  const autoId = React.useId();
  const tid = id || (label || help != null ? autoId : undefined);
  const helpId = help != null ? tid + '-help' : undefined;
  const cls = ['input', inputSize !== 'md' ? `input-${inputSize}` : '', status === 'error' ? 'is-error' : '', status === 'success' ? 'is-success' : '', status === 'warning' ? 'is-warning' : '', onInverse ? 'on-inverse' : '', className || ''].filter(Boolean).join(' ');
  return fieldWrap(label, help, status, tid, <textarea id={tid} className={cls} aria-invalid={status === 'error' || undefined} aria-required={rest.required || undefined} aria-describedby={helpId} {...rest} />, helpId, onInverse, rest.required);
};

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
/** Native select — `.select` wrapper + chevron glyph. Children = <option>s. */
export const Select: React.FC<SelectProps> = ({ label, help, status = 'default', inputSize = 'md', onInverse = false, lead, className, id, children, ...rest }) => {
  const autoId = React.useId();
  const sid = id || (label || help != null ? autoId : undefined);
  const helpId = help != null ? sid + '-help' : undefined;
  const cls = ['input', inputSize !== 'md' ? `input-${inputSize}` : '', status === 'error' ? 'is-error' : '', status === 'success' ? 'is-success' : '', status === 'warning' ? 'is-warning' : '', onInverse ? 'on-inverse' : '', className || ''].filter(Boolean).join(' ');
  const control = (
    <div className="select">
      {lead != null ? <span className="select-lead" aria-hidden="true">{lead}</span> : null}
      <select id={sid} className={cls} aria-invalid={status === 'error' || undefined} aria-required={rest.required || undefined} aria-describedby={helpId} {...rest}>{children}</select>
      <span className="chev" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </span>
    </div>
  );
  return fieldWrap(label, help, status, sid, control, helpId, onInverse, rest.required);
};

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Visible label to the right of the track. */
  children?: React.ReactNode;
}
/** Toggle — `.switch` (hidden input + track + thumb; royal when checked). */
export const Switch: React.FC<SwitchProps> = ({ children, className, ...rest }) => (
  <label className={['switch', className || ''].filter(Boolean).join(' ')}>
    <input type="checkbox" {...rest} />
    <span className="switch-track"><span className="switch-thumb" /></span>
    {children != null ? <span className="switch-label">{children}</span> : null}
  </label>
);

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children?: React.ReactNode;
  /** Mixed state — sets input.indeterminate (bar instead of check). */
  indeterminate?: boolean;
  /** Error ring on the box (`.check.is-error`). */
  error?: boolean;
}
/** Custom checkbox — `.check` (hidden input + box + check glyph). */
export const Checkbox: React.FC<CheckboxProps> = ({ children, indeterminate = false, error = false, className, ...rest }) => {
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate; }, [indeterminate]);
  return (
    <label className={['check', error ? 'is-error' : '', className || ''].filter(Boolean).join(' ')}>
      <input ref={ref} type="checkbox" {...rest} />
      <span className="check-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </span>
      {children != null ? <span>{children}</span> : null}
    </label>
  );
};

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children?: React.ReactNode;
}
/** Custom radio — `.radio` (hidden input + dot). Group via shared `name`. */
export const Radio: React.FC<RadioProps> = ({ children, className, ...rest }) => (
  <label className={['radio', className || ''].filter(Boolean).join(' ')}>
    <input type="radio" {...rest} />
    <span className="radio-dot" />
    {children != null ? <span>{children}</span> : null}
  </label>
);

/* ---------- Specialised inputs (inputs.html §8–13) ---------- */

const ChevronGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export interface DateTriggerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Filled label (e.g. "April 17, 2026" or "Apr 1 – Apr 30"). Empty → placeholder. */
  value?: React.ReactNode;
  placeholder?: React.ReactNode;
  /** Leading icon (calendar / calendar-range / clock) — caller's <Icon/>. */
  icon?: React.ReactNode;
  /** Error ring (`.is-error`). */
  error?: boolean;
}
/** Trigger button for calendar/time pickers — `.date-trigger`. The picker itself is not part of the input system. */
export const DateTrigger: React.FC<DateTriggerProps> = ({ value, placeholder = 'Select a date…', icon, error = false, className, ...rest }) => (
  <button type="button" className={['date-trigger', error ? 'is-error' : '', className || ''].filter(Boolean).join(' ')} {...rest}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
      {icon}
      {value != null ? value : <span className="placeholder">{placeholder}</span>}
    </span>
    <ChevronGlyph />
  </button>
);

export interface ChipsInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Current chips (controlled). */
  values: string[];
  /** Enter/comma in the embedded input adds a chip. */
  onAdd?: (value: string) => void;
  /** × on a chip removes it (also Backspace on empty input removes the last). */
  onRemove?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}
/** Token input — `.chips` shell with removable `.chip`s + embedded text input. */
export const ChipsInput: React.FC<ChipsInputProps> = ({ values, onAdd, onRemove, placeholder = 'Add…', disabled = false, className, ...rest }) => {
  const [draft, setDraft] = React.useState('');
  const commit = () => {
    const v = draft.trim();
    if (v && onAdd) onAdd(v);
    setDraft('');
  };
  return (
    <div className={['chips-input', className || ''].filter(Boolean).join(' ')} {...rest}>
      {values.map((v) => (
        <span key={v} className="chip">
          {v}
          {onRemove ? (
            <button type="button" className="chip-x" aria-label={`Remove ${v}`} disabled={disabled} onClick={() => onRemove(v)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ) : null}
        </span>
      ))}
      <input
        value={draft}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
          if (e.key === 'Backspace' && !draft && values.length && onRemove) onRemove(values[values.length - 1]);
        }}
        onBlur={commit}
      />
    </div>
  );
};

export interface OtpProps {
  /** Number of digit cells. Default 6. */
  length?: number;
  /** Current code (controlled) — up to `length` chars. */
  value: string;
  onChange?: (code: string) => void;
  /** Error ring on every cell (`.is-error`). */
  error?: boolean;
  disabled?: boolean;
  /** md (default) = 40×48 cells. lg (L-430) = `.otp-lg`, for when the code IS the screen's
      action (e-mail confirmation, 2FA): bigger cells and gap, border-strong while empty;
      six cells still fit in 310px. */
  size?: 'md' | 'lg';
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}
/** One-time-password cells — `.otp`. Auto-advances focus; paste fills all cells. */
export const Otp: React.FC<OtpProps> = ({ length = 6, value, onChange, error = false, disabled = false, size = 'md', className, style, ...rest }) => {
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);
  const set = (code: string) => { if (onChange) onChange(code.slice(0, length)); };
  return (
    <div className={['otp', size === 'lg' ? 'otp-lg' : '', className || ''].filter(Boolean).join(' ')} style={style} role="group" aria-label={rest['aria-label'] || 'Verification code'}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          maxLength={1}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          className={[error ? 'is-error' : '', value[i] ? 'is-filled' : ''].filter(Boolean).join(' ') || undefined}
          value={value[i] || ''}
          disabled={disabled}
          onChange={(e) => {
            const ch = e.target.value.replace(/\D/g, '').slice(-1);
            const next = value.slice(0, i) + (ch || '') + value.slice(i + 1);
            set(next);
            if (ch && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const digits = e.clipboardData.getData('text').replace(/\D/g, '');
            if (digits) { e.preventDefault(); set(digits); refs.current[Math.min(digits.length, length) - 1]?.focus(); }
          }}
        />
      ))}
    </div>
  );
};

export interface FileDropProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Called with the dropped/browsed files. */
  onFiles?: (files: File[]) => void;
  multiple?: boolean;
  /** input[type=file] accept. */
  accept?: string;
  title?: React.ReactNode;
  /** Sub line — the `.anchor` span is the click-to-browse affordance. */
  sub?: React.ReactNode;
  /** Leading glyph (e.g. upload-cloud icon). */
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
/** Dashed dropzone — `.file-drop` with drag (`.is-dragging`) + click-to-browse. */
export const FileDrop: React.FC<FileDropProps> = ({ onFiles, multiple = true, accept, title = 'Drop files here', sub, icon, disabled = false, compact = false, maxSize, maxTotal, usedBytes = 0, onReject, className, ...rest }) => {
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const emit = (list: FileList | null) => {
    if (!list || !list.length) return;
    const ok: File[] = [], bad: { file: File; reason: 'size' | 'total' }[] = [];
    let total = usedBytes;
    Array.from(list).forEach((f) => {
      if (maxSize != null && f.size > maxSize) bad.push({ file: f, reason: 'size' });
      else if (maxTotal != null && total + f.size > maxTotal) bad.push({ file: f, reason: 'total' });
      else { ok.push(f); total += f.size; }
    });
    if (ok.length && onFiles) onFiles(ok);
    if (bad.length && onReject) onReject(bad);
  };
  return (
    <div
      className={['file-drop', compact ? 'is-compact' : '', dragging ? 'is-dragging' : '', className || ''].filter(Boolean).join(' ')}
      role="button"
      tabIndex={disabled ? undefined : 0}
      aria-disabled={disabled || undefined}
      onClick={() => { if (!disabled) inputRef.current?.click(); }}
      onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); inputRef.current?.click(); } }}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (!disabled) emit(e.dataTransfer.files); }}
      {...rest}
    >
      {icon}
      <span className="ttl">{dragging ? 'Release to upload' : title}</span>
      <span className="sub">{sub != null ? sub : <React.Fragment>or <span className="anchor">browse files</span></React.Fragment>}</span>
      <input ref={inputRef} type="file" hidden multiple={multiple} accept={accept} disabled={disabled} onChange={(e) => { emit(e.target.files); e.target.value = ''; }} />
    </div>
  );
};

export type FileRowStatus = 'ok' | 'pending' | 'err';

export interface FileRowProps extends React.HTMLAttributes<HTMLLIElement> {
  /** Icon tile kind — tints via `data-kind` (img / sheet / doc / pdf…). */
  kind?: string;
  /** Tile glyph (caller's <Icon/>) + optional corner tag text (e.g. "PDF"). */
  icon?: React.ReactNode;
  tag?: React.ReactNode;
  name: React.ReactNode;
  /** Mono sub line (size · date). Status err tints it. */
  sub?: React.ReactNode;
  /** ok (done) · pending (uploading) · err (failed — clickable to retry). */
  status?: FileRowStatus;
  statusLabel?: React.ReactNode;
  /** 0–100 — renders the `.file-progress` hairline while uploading. */
  progress?: number;
  onRemove?: () => void;
  /** Accessible name of the remove button. Default "Remove file". */
  removeLabel?: string;
  /** Right side instead of the built-in status chip (L-107): a Pill (Sent · In review ·
      Approved · Fix requested) or a Button ("Replace file" — the filled single-file state). */
  trailing?: React.ReactNode;
  /** Error line under the sub line, in danger ink (e.g. "Over 10 MB"). */
  error?: React.ReactNode;
  /** Actions at the end of the row (L-158) — `.file-actions`, e.g. download and delete as
      `Button variant="ghost" size="xs" iconOnly`. Replaces the built-in × (`onRemove` is ignored). */
  actions?: React.ReactNode;
  /** In-row confirmation (L-158) — `.file-confirm`, a full-width danger strip under the row:
      the message first, a group of buttons last (pushed right; wraps under the text on narrow
      screens), e.g. <><span>Delete photo.png?</span><span>…Cancel · Delete</span></>. */
  confirm?: React.ReactNode;
}
const FILE_KINDS: Record<string, [string, string]> = { pdf: ['pdf', 'PDF'], xls: ['csv', 'XLS'], xlsx: ['csv', 'XLSX'], csv: ['csv', 'CSV'], doc: ['doc', 'DOC'], docx: ['doc', 'DOCX'], png: ['img', 'PNG'], jpg: ['img', 'JPG'], jpeg: ['img', 'JPG'], webp: ['img', 'IMG'], heic: ['img', 'IMG'] };
/** kind + tag from a file name's extension; used by FileRow when kind/tag are not given. */
export function fileKind(name: string): { kind?: string; tag?: string } {
  const ext = (String(name).split('.').pop() || '').toLowerCase();
  const k = FILE_KINDS[ext];
  return k ? { kind: k[0], tag: k[1] } : {};
}
/** 2400000 → "2,4 MB" (locale-aware, 1 decimal for MB, none for KB). */
export function formatFileSize(bytes: number, locale = 'pt-BR'): string {
  if (bytes >= 1e6) return (bytes / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 }) + ' MB';
  return Math.max(1, Math.round(bytes / 1e3)).toLocaleString(locale) + ' KB';
}
const FILE_GLYPH = <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>;
/** Uploaded-file row — `.file-row` (icon tile · meta · status · remove). Wrap rows in <FileListBox>. */
export const FileRow: React.FC<FileRowProps> = ({ kind, icon, tag, name, sub, status, statusLabel, progress, onRemove, removeLabel = 'Remove file', trailing, error, actions, confirm, className, ...rest }) => {
  const auto = typeof name === 'string' ? fileKind(name) : {};
  const k = kind ?? auto.kind, tg = tag ?? auto.tag;
  return (
  <li className={['file-row', className || ''].filter(Boolean).join(' ')} {...rest}>
    <span className="file-icon" data-kind={k}>
      {icon ?? FILE_GLYPH}
      {tg != null ? <span className="file-icon-tag">{tg}</span> : null}
    </span>
    <span className="file-meta">
      <span className="file-name">{name}</span>
      {sub != null ? <span className={['file-sub', status === 'err' ? 'err' : ''].filter(Boolean).join(' ')}>{sub}</span> : null}
      {error != null ? <span className="file-error" role="alert">{error}</span> : null}
      {progress != null ? (
        <span className="file-progress"><span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} /></span>
      ) : null}
    </span>
    {trailing != null ? <span className="file-trailing">{trailing}</span>
      : status != null ? <span className={`file-status ${status}`}>{statusLabel != null ? statusLabel : status === 'ok' ? 'Uploaded' : status === 'pending' ? 'Uploading…' : 'Retry'}</span> : <span />}
    {actions != null ? <span className="file-actions">{actions}</span> : onRemove ? (
      <button type="button" className="file-remove" aria-label={removeLabel} onClick={onRemove}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    ) : null}
    {confirm != null ? <div className="file-confirm" role="group">{confirm}</div> : null}
  </li>
  );
};

export interface FileListBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Uppercase head label (e.g. "3 files · 4.2 MB"). */
  head?: React.ReactNode;
  /** Head-right action (e.g. "Clear all") — `.file-list-action`. */
  action?: React.ReactNode;
  onActionClick?: () => void;
}
/** Post-upload list shell — `.file-list` with head + `.file-rows`. Children: <FileRow/>s. */
export const FileListBox: React.FC<FileListBoxProps> = ({ head, action, onActionClick, className, children, ...rest }) => (
  <div className={['file-list', className || ''].filter(Boolean).join(' ')} {...rest}>
    {head != null || action != null ? (
      <div className="file-list-head">
        <span>{head}</span>
        {action != null ? (
          <button type="button" className="file-list-action" onClick={onActionClick}>{action}</button>
        ) : null}
      </div>
    ) : null}
    <ul className="file-rows">{children}</ul>
  </div>
);

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {}
/** Range input — `.slider` (canonical track + thumb). Pair with a label that reflects the value. */
export const Slider: React.FC<SliderProps> = ({ className, ...rest }) => (
  <input type="range" className={['slider', className || ''].filter(Boolean).join(' ')} {...rest} />
);
