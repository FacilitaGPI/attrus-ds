import * as React from 'react';
import { createPortal } from 'react-dom';

/**
 * ATTRUS Combobox — typed wrapper over the canonical `.combobox`
 * (preview/components/combobox.css): trigger + popover listbox with
 * filterable options, groups, metas, selected check and footer action.
 */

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
  /** Leading glyph in the list — and the WHOLE trigger when the combobox is
      `iconOnly` (the icon is the value in use, e.g. a sort order). */
  icon?: React.ReactNode;
}

export type ComboboxStatus = 'default' | 'error';

export interface ComboboxBaseProps {
  options: ComboOption[];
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
  /** Validation state — error ring on the trigger (`.is-invalid`). */
  status?: ComboboxStatus;
  /** Filter-chip row inside the popover (`.combobox-filters`) — use `.combobox-filter-chip` buttons. */
  filters?: React.ReactNode;
  /** Results meta line above the list (`.combobox-meta`), e.g. "Results (21)". */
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
  /** Gallery/doc rendering: popover stays inline (absolute under the trigger),
      not portaled. Use inside relative frames for side-by-side examples. */
  static?: boolean;
  /** Which trigger edge the portaled popover is pinned to. It matches the
      trigger's width as a MINIMUM and grows with its content, so the growth has
      to have a direction: 'start' grows right (default), 'end' grows left. Use
      'end' for a compact control near the right edge, where growing right would
      run off the viewport. */
  align?: 'start' | 'end';
  /** sm = 32px trigger (--control-h-sm), for a table toolbar beside sm buttons. */
  size?: 'sm' | 'md';
  /** Trigger shows only the selected option's icon + chevron; the label stays in
      the DOM as sr-only, so the trigger is still announced by value. The list
      keeps icon + text. Give every option an `icon`. */
  iconOnly?: boolean;
  /** Without `label`/`help`: on the `.combobox` wrapper. With them (L-442c): on the
      `.field` that wraps label + control + help, like Input, so a grid class such as
      `grid-column: 1 / -1` sizes the whole field. The portaled popover keeps both. */
  className?: string;
  style?: React.CSSProperties;
  /** Field label (L-130): wraps the control in .field; the trigger is named by label + value.
      As a form field the trigger text is --fs-md, like Input and Select (L-440); size="sm" keeps --fs-sm. */
  label?: React.ReactNode;
  /** Helper line under the control; error tone with status="error", tied to the trigger (aria-describedby). */
  help?: React.ReactNode;
  /** Required mark (*) after the label, as in Input. */
  required?: boolean;
  /** The trigger shows the chosen option's icon (e.g. the country's Flag) before the value. */
  valueIcon?: boolean;
  'aria-label'?: string;
}

/** Single value (default). `onChange` receives the chosen value as a string (L-201). */
export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  /** Selected value. */
  value?: string | null;
  /** The chosen value. */
  onChange?(value: string): void;
}

/** Several values (L-120): checkbox per option, the list stays open after a pick, the
    picks show as removable chips in the trigger. Backspace with an empty search removes
    the last one. `value` and `onChange` work with string[] (L-201). */
export interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true;
  /** Selected values. */
  value?: string[] | null;
  /** The whole new array of values. */
  onChange?(value: string[]): void;
}

/** Discriminated by `multiple` (L-201): single-select handlers get a string, multi-select a string[]. */
export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

/* Implementation view of the props — both modes at once. */
type ComboboxImplProps = ComboboxBaseProps & {
  multiple?: boolean;
  value?: string | string[] | null;
  onChange?(value: string | string[]): void;
};

const Chevron: React.FC = () => (
  <svg className="combobox-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const Check: React.FC = () => (
  <svg className="combobox-option-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

function optionText(o: ComboOption): string {
  if (o.searchText) return o.searchText;
  return typeof o.label === 'string' ? o.label : String(o.value);
}

/* Case/punctuation/accent-insensitive comparison so masked documents
   ("12.345.678/0001-90") match raw values ("12345678000190") and accented
   names match unaccented keyboards. */
function normalizeSearchText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export const Combobox: React.FC<ComboboxProps> = (props) => {
  const {
  options,
  value = null,
  onChange,
  placeholder = 'Select…',
  searchable = false,
  searchPlaceholder = 'Search…',
  onSearchChange,
  icon,
  status = 'default',
  size = 'md',
  iconOnly = false,
  filters,
  meta,
  footMeta,
  defaultOpen = false,
  footer,
  onFooterClick,
  emptyTitle = 'No matches',
  emptySub,
  disabled = false,
  static: isStatic = false,
  align = 'start',
  label,
  help,
  required = false,
  valueIcon = false,
  multiple = false,
  maxChips,
  selectedLabel = (n: number) => n + ' selected',
  clearLabel = 'Clear',
  removeLabel = (s: string) => 'Remove ' + s,
  className,
  style,
  ...rest
  } = props as ComboboxImplProps;
  const [open, setOpen] = React.useState(defaultOpen);
  const uid = React.useId();
  const labelId = uid + '-l', valueId = uid + '-v', helpId = uid + '-h';
  const [q, setQ] = React.useState('');
  const [active, setActive] = React.useState<string | null>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const popRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<{ left: number; right: number; top: number; width: number } | null>(null);

  // Position the portaled popover under the trigger (fixed coords from rect).
  // Both edges are captured because `align` decides which one anchors.
  React.useLayoutEffect(() => {
    if (!open || isStatic) return undefined;
    const place = () => {
      const r = wrapRef.current?.getBoundingClientRect();
      if (r) setPos({ left: r.left, right: window.innerWidth - r.right, top: r.bottom + 8, width: r.width });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, isStatic]);

  const closePopover = () => {
    setOpen(false);
    setQ('');
    if (onSearchChange) onSearchChange('');
  };

  React.useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (wrapRef.current && wrapRef.current.contains(t)) return;
      if (popRef.current && popRef.current.contains(t)) return;
      closePopover();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePopover();
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const vals: string[] = multiple ? (Array.isArray(value) ? value : value != null ? [value as string] : []) : [];
  const selected = multiple ? null : options.find((o) => o.value === value) || null;
  const isOn = (v: string) => (multiple ? vals.indexOf(v) !== -1 : v === value);
  // Single: pick and close. Multiple: toggle, keep the list open, clear the search.
  const pick = (v: string) => {
    if (multiple) {
      const next = vals.indexOf(v) !== -1 ? vals.filter((x) => x !== v) : [...vals, v];
      if (onChange) onChange(next);
      setQ('');
      if (onSearchChange) onSearchChange('');
      return;
    }
    if (onChange) onChange(v);
    closePopover();
  };
  const removeVal = (v: string) => { if (onChange) onChange(vals.filter((x) => x !== v)); };
  const normalizedQ = normalizeSearchText(q);
  const filtered = q
    ? normalizedQ
      ? options.filter((o) => normalizeSearchText(optionText(o)).indexOf(normalizedQ) !== -1)
      : []
    : options;
  const selectable = filtered.filter((o) => !o.disabled);

  // Keyboard nav — wrapper-level so it works from the trigger AND the search
  // input. Arrow keys move `.is-active`; Enter commits the active option.
  const onWrapKeyDown = (e: React.KeyboardEvent) => {
    if (multiple && e.key === 'Backspace' && q === '' && vals.length && !disabled) {
      const tg = e.target as HTMLElement;
      if (tg.tagName === 'INPUT' || tg.classList.contains('combobox-multi-toggle')) { e.preventDefault(); removeVal(vals[vals.length - 1]); return; }
    }
    if (!open || !selectable.length) return;
    const idx = selectable.findIndex((o) => o.value === active);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown'
        ? selectable[Math.min(idx + 1, selectable.length - 1)]
        : selectable[Math.max(idx - 1, 0)];
      setActive(next.value);
      const list = popRef.current?.querySelector('.combobox-list') || wrapRef.current?.querySelector('.combobox-list');
      const el = list?.querySelector(`[data-value="${next.value}"]`) as HTMLElement | null;
      if (list && el) {
        const lt = (list as HTMLElement).scrollTop;
        const lb = lt + (list as HTMLElement).clientHeight;
        if (el.offsetTop < lt) (list as HTMLElement).scrollTop = el.offsetTop;
        else if (el.offsetTop + el.offsetHeight > lb) (list as HTMLElement).scrollTop = el.offsetTop + el.offsetHeight - (list as HTMLElement).clientHeight;
      }
    } else if (e.key === 'Enter') {
      const hit = selectable.find((o) => o.value === active);
      if (hit) {
        e.preventDefault();
        pick(hit.value);
      }
    }
  };

  // group-preserving render order
  const rendered: React.ReactNode[] = [];
  let lastGroup: string | undefined;
  filtered.forEach((o) => {
    if (o.group && o.group !== lastGroup) {
      rendered.push(
        <li key={`g-${o.group}`} className="combobox-group-label">
          {o.group}
        </li>
      );
      lastGroup = o.group;
    }
    const isSel = isOn(o.value);
    rendered.push(
      <li
        key={o.value}
        data-value={o.value}
        className={['combobox-option', isSel ? 'is-selected' : '', o.value === active ? 'is-active' : '', o.disabled ? 'is-disabled' : ''].filter(Boolean).join(' ')}
        role="option"
        aria-selected={isSel}
        aria-disabled={o.disabled || undefined}
        onMouseEnter={() => { if (!o.disabled) setActive(o.value); }}
        onClick={() => {
          if (o.disabled) return;
          pick(o.value);
        }}
      >
        {multiple ? <span className="combobox-option-box" aria-hidden="true">{isSel ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg> : null}</span> : null}
        {o.icon != null ? <span className="combobox-option-icon" aria-hidden="true">{o.icon}</span> : null}
        <span className="combobox-option-content">
          <span className="combobox-option-label">{o.label}</span>
          {o.meta != null ? <span className="combobox-option-meta">{o.meta}</span> : null}
        </span>
        {o.trailing != null ? <span className="combobox-option-trailing">{o.trailing}</span> : null}
        <Check />
      </li>
    );
  });

  const popoverInner = (
    <React.Fragment>
      {searchable ? (
        <div className="combobox-search">
          <svg className="combobox-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input autoFocus placeholder={searchPlaceholder} value={q} onChange={(e) => { setQ(e.target.value); if (onSearchChange) onSearchChange(e.target.value); }} />
        </div>
      ) : null}
      {filters != null ? <div className="combobox-filters">{filters}</div> : null}
      {meta != null ? <div className="combobox-meta">{meta}</div> : null}
      {filtered.length === 0 ? (
        <div className="combobox-empty">
          <strong>{emptyTitle}</strong>
          {emptySub}
        </div>
      ) : (
        <ul className="combobox-list" role="listbox" aria-multiselectable={multiple || undefined}>
          {rendered}
        </ul>
      )}
      {multiple && vals.length ? (
        <div className="combobox-multi-foot">
          <span>{selectedLabel(vals.length)}</span>
          <button type="button" className="combobox-multi-clear" onClick={() => { if (onChange) onChange([]); }}>{clearLabel}</button>
        </div>
      ) : null}
      {footMeta != null ? <div className="combobox-foot-meta">{footMeta}</div> : null}
      {footer ? (
        <div className="combobox-footer">
          <button type="button" className="combobox-footer-action" onClick={onFooterClick}>
            {footer}
          </button>
        </div>
      ) : null}
    </React.Fragment>
  );

  // L-442c: as a form field (label/help), className + style size the .field, like Input.
  const asField = label != null || help != null;
  const tree = (
    <div
      ref={wrapRef}
      className={['combobox', open ? 'is-open' : '', status === 'error' ? 'is-invalid' : '', disabled ? 'is-disabled' : '', size === 'sm' ? 'combobox-sm' : '', iconOnly ? 'is-icon-only' : '', asField ? '' : className || ''].filter(Boolean).join(' ')}
      style={asField ? undefined : style}
      onKeyDown={onWrapKeyDown}
    >
      {multiple ? (
        <div
          className={['combobox-trigger', 'is-multi', vals.length ? 'has-values' : ''].filter(Boolean).join(' ')}
          onMouseDown={(e) => { if (e.target === e.currentTarget && !disabled) { e.preventDefault(); setOpen((o) => !o); setActive(vals[0] || null); } }}
        >
          {icon != null ? <span className="combobox-trigger-icon">{icon}</span> : null}
          {maxChips != null && vals.length > maxChips ? (
            <span className="combobox-chip is-summary">{selectedLabel(vals.length)}</span>
          ) : vals.map((v) => {
            const o = options.find((x) => x.value === v);
            const txt = o ? optionText(o) : v;
            return (
              <span key={v} className="combobox-chip">
                <span className="combobox-chip-label">{o ? o.label : v}</span>
                <button type="button" className="combobox-chip-remove" aria-label={removeLabel(txt)} disabled={disabled} onClick={(e) => { e.stopPropagation(); removeVal(v); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                </button>
              </span>
            );
          })}
          <button
            type="button"
            className="combobox-multi-toggle"
            aria-haspopup="listbox"
            aria-expanded={open}
            disabled={disabled}
            aria-disabled={disabled || undefined}
            onClick={() => { setOpen((o) => !o); setActive(vals[0] || null); }}
            aria-labelledby={label != null ? labelId : undefined}
            aria-describedby={help != null ? helpId : undefined}
            aria-invalid={status === 'error' || undefined}
            {...rest}
          >
            <span className="combobox-value">{vals.length ? <span className="sr-only">{selectedLabel(vals.length)}</span> : <span className="combobox-placeholder">{placeholder}</span>}</span>
            <Chevron />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="combobox-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          aria-disabled={disabled || undefined}
          aria-labelledby={label != null ? labelId + ' ' + valueId : undefined}
          aria-describedby={help != null ? helpId : undefined}
          aria-invalid={status === 'error' || undefined}
          onClick={() => { setOpen((o) => !o); setActive(vals[0] || null); }}
          {...rest}
        >
          {iconOnly || (valueIcon && selected && selected.icon != null)
            ? <span className="combobox-trigger-icon">{(selected && selected.icon) != null ? selected!.icon : icon}</span>
            : icon != null ? <span className="combobox-trigger-icon">{icon}</span> : null}
          <span id={valueId} className={iconOnly ? 'combobox-value sr-only' : 'combobox-value'}>
            {selected ? selected.label : <span className="combobox-placeholder">{placeholder}</span>}
          </span>
          <Chevron />
        </button>
      )}
      {open && isStatic ? (
        <div className="combobox-popover" ref={popRef}>{popoverInner}</div>
      ) : null}
    </div>
  );

  // Portal the popover to <body> (fixed coords) so it escapes any overflow /
  // stacking ancestor. Static (gallery/doc) keeps it inline under the trigger.
  const field = asField ? (
    <div className={['field', 'combobox-field', className || ''].filter(Boolean).join(' ')} style={style}>
      {label != null ? <label id={labelId} onClick={() => { const b = wrapRef.current && wrapRef.current.querySelector<HTMLButtonElement>('button'); b && b.focus(); }}>{label}{required ? <span className="req" aria-hidden="true">*</span> : null}</label> : null}
      {tree}
      {help != null ? <div id={helpId} className={['help', status === 'error' ? 'is-error' : ''].filter(Boolean).join(' ')}>{help}</div> : null}
    </div>
  ) : tree;
  if (isStatic || typeof document === 'undefined') return field;
  return (
    <React.Fragment>
      {field}
      {open && pos
        ? createPortal(
            <div
              className={['combobox', 'is-open', status === 'error' ? 'is-invalid' : '', size === 'sm' ? 'combobox-sm' : '', className || ''].filter(Boolean).join(' ')}
              style={{
                /* MIN-width, not width: matching the trigger is right for a form
                   field, but as a fixed width it traps the list — a 50px chip
                   crushes its own options with no floor to rescue them. The
                   trigger sets the floor; content sets the rest. */
                position: 'fixed',
                top: pos.top,
                ...(align === 'end' ? { right: pos.right } : { left: pos.left }),
                minWidth: pos.width,
                margin: 0,
                zIndex: 'var(--z-popover)' as any,
                /* The consumer's own style comes last so it can override the
                   floor when the content still needs more room. */
                ...style,
              }}
              onKeyDown={onWrapKeyDown}
            >
              <div className="combobox-popover" ref={popRef} style={{ position: 'static' }}>{popoverInner}</div>
            </div>,
            document.body
          )
        : null}
    </React.Fragment>
  );
};

export default Combobox;
