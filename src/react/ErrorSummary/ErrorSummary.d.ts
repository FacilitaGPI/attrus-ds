import * as React from 'react';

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

/** Opens any closed <details> around the field, then focuses it (or the first
    control inside it). Returns false when no element has that id. */
export declare function focusErrorField(fieldId: string): boolean;

export declare const ErrorSummary: React.FC<ErrorSummaryProps>;
export default ErrorSummary;
