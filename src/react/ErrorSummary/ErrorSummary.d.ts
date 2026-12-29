import * as React from 'react';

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

/** Focuses the field, or the first control inside it that accepts focus, opening
    any closed <details> around it. Returns false when nothing could take focus. */
export declare function focusErrorField(fieldId: string): boolean;

export declare const ErrorSummary: React.FC<ErrorSummaryProps>;
export default ErrorSummary;
