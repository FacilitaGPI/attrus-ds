import * as React from 'react';

/**
 * ATTRUS ErrorSummary — typed wrapper over `.error-summary`
 * (src/components/error-summary.css). Renders nothing with no errors.
 * The consumer owns validation: pass the current errors on each render and,
 * after a failed submit, call focusErrorField(errors[0].fieldId).
 */

export interface FieldError {
  /** `id` of the field, or of the element wrapping a group of controls. */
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

/** Opens any closed <details> around the field, then focuses it (or the first
    control inside it). Returns false when no element has that id. */
export function focusErrorField(fieldId: string): boolean {
  const field = document.getElementById(fieldId);
  if (!field) return false;
  const target = field.matches(FOCUSABLE) ? field : field.querySelector<HTMLElement>(FOCUSABLE) ?? field;
  for (let node = target.parentElement; node; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement) node.open = true;
  }
  if (!target.matches(FOCUSABLE)) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  target.scrollIntoView?.({ block: 'center' });
  return true;
}

export const ErrorSummary: React.FC<ErrorSummaryProps> = ({ errors, title, className, ...rest }) => {
  const titleId = React.useId();
  if (errors.length === 0) return null;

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
        {title ?? `Fix ${errors.length} ${errors.length === 1 ? 'field' : 'fields'} before continuing`}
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
