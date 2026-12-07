import * as React from 'react';

/**
 * ATTRUS Toast — typed wrapper over the canonical `.toast` system
 * (preview/components/toast.css). Ephemeral feedback: glassy surface,
 * tone accent rule, optional action button, close button and auto-dismiss
 * progress hairline. Compose inside a <ToastStack/> for positioning.
 *
 * Hierarchy (L-175/L-176): the tone icon anchors the toast; the title (bold)
 * says what happened; the description (secondary) gives the context; the
 * action is a secondary sm Button, set apart from the text.
 */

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

/* Default tone icons (Lucide geometry: circle-check, triangle-alert,
   circle-x, info). Brand and inverse have no default. */
const TONE_GLYPH: Partial<Record<ToastTone, React.ReactNode>> = {
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  ),
  danger: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  ),
};

const XGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const Toast: React.FC<ToastProps> = ({
  tone,
  icon,
  title,
  action,
  onActionClick,
  onClose,
  progress = false,
  leaving = false,
  className,
  children,
  ...rest
}) => {
  const glyph = icon === undefined ? (tone ? TONE_GLYPH[tone] : undefined) : icon;
  const cls = [
    'toast',
    tone ? `toast-${tone}` : '',
    glyph == null ? 'toast-no-icon' : '',
    leaving ? 'is-leaving' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={cls} role={tone === 'danger' ? 'alert' : 'status'} {...rest}>
      {glyph != null ? <span className="toast-icon">{glyph}</span> : null}
      <div className="toast-body">
        {title != null ? <div className="toast-title">{title}</div> : null}
        {children != null ? <div className="toast-desc">{children}</div> : null}
        {action != null ? (
          <button
            type="button"
            className={['toast-action btn btn-secondary btn-sm', tone === 'inverse' ? 'on-inverse' : '']
              .filter(Boolean)
              .join(' ')}
            onClick={onActionClick}
          >
            {action}
          </button>
        ) : null}
      </div>
      {onClose ? (
        <button type="button" className="toast-close" aria-label="Dismiss" onClick={onClose}>
          <XGlyph />
        </button>
      ) : (
        <span />
      )}
      {progress ? <span className="toast-progress" /> : null}
    </div>
  );
};

export interface ToastStackProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Corner: tr (default) · tl · tc · br · bl · bc. */
  position?: ToastStackPosition;
}

export const ToastStack: React.FC<ToastStackProps> = ({ position = 'tr', className, children, ...rest }) => (
  <div className={['toast-stack', `toast-stack-${position}`, className || ''].filter(Boolean).join(' ')} {...rest}>
    {children}
  </div>
);

export default Toast;
