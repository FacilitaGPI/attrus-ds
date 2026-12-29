import * as React from 'react';

/**
 * ATTRUS ErrorSummary — typed wrapper over `.error-summary`
 * (src/components/error-summary.css). Renders nothing with no errors.
 * The consumer owns validation: pass the current errors on each render and,
 * after a failed submit, call focusErrorField(errors[0].fieldId).
 */

export interface FieldError {
  /** `id` of the control itself; of the wrapper only for a radio or checkbox group. */
  fieldId: string;
  message: React.ReactNode;
}

export interface ErrorSummaryProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  errors: FieldError[];
  /** Heading text. Default 'Fix N field(s) before continuing'. */
  title?: React.ReactNode;
}

const FOCUSABLE =
  'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]';

/** Focuses the field, or the first control inside it that accepts focus, opening
    any closed <details> around it. Returns false when nothing could take focus. */
export function focusErrorField(fieldId: string): boolean {
  const field = document.getElementById(fieldId);
  if (!field) return false;
  const controls = field.matches(FOCUSABLE) ? [] : Array.from(field.querySelectorAll<HTMLElement>(FOCUSABLE));
  // focus() fails silently on a hidden or disabled element, so check that focus moved.
  for (const target of [...controls, field]) {
    if (target.matches(':disabled')) continue;
    for (let node = target.parentElement; node; node = node.parentElement) {
      if (node instanceof HTMLDetailsElement) node.open = true;
    }
    if (!target.matches(FOCUSABLE)) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (document.activeElement === target) {
      target.scrollIntoView?.({ block: 'center' });
      return true;
    }
  }
  return false;
}

export const ErrorSummary: React.FC<ErrorSummaryProps> = ({ errors, title, className, ...rest }) => {
  const titleId = React.useId();
  if (errors.length === 0) return null;
  const fields = new Set(errors.map((error) => error.fieldId)).size;

  return (
    <div
      {...rest}
      className={['error-summary', className].filter(Boolean).join(' ')}
      role="alert"
      aria-labelledby={titleId}
    >
      <p className="error-summary-title" id={titleId}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <span>{title ?? `Fix ${fields} ${fields === 1 ? 'field' : 'fields'} before continuing`}</span>
      </p>
      <ul>
        {errors.map(({ fieldId, message }, index) => (
          <li key={`${fieldId}-${index}`}>
            <a
              href={`#${fieldId}`}
              onClick={(event) => {
                if (focusErrorField(fieldId)) event.preventDefault();
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ErrorSummary;
