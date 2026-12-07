import * as React from 'react';

export type ToastTone = 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'inverse';
export type ToastStackPosition = 'tr' | 'tl' | 'tc' | 'br' | 'bl' | 'bc';

export interface ToastProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: ToastTone;
  /** Leading icon slot (.toast-icon). Omitted → the tone's own icon
      (success, warning, danger, info); `null` → no icon column. */
  icon?: React.ReactNode;
  /** Bold first line: what happened. */
  title?: React.ReactNode;
  /** Next step — a secondary sm Button (.toast-action), below the text. */
  action?: React.ReactNode;
  onActionClick?: () => void;
  /** Renders the × and calls back. */
  onClose?: () => void;
  /** Auto-dismiss countdown hairline (.toast-progress). */
  progress?: boolean;
  /** Exit animation hook (.is-leaving) — set just before removal. */
  leaving?: boolean;
}

export interface ToastStackProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Corner: tr (default) · tl · tc · br · bl · bc. */
  position?: ToastStackPosition;
}

export declare const Toast: React.FC<ToastProps>;
export declare const ToastStack: React.FC<ToastStackProps>;
export default Toast;
