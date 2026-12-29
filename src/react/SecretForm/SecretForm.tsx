import * as React from 'react';

/**
 * ATTRUS SecretForm — a secret goes in and never comes back (secret.css).
 *
 * The textarea is uncontrolled: the value never enters React state or props and
 * is only handed to onSubmit. On 'sent' and 'unavailable' the field leaves the
 * DOM and focus moves to the message. Give the component a `key` per request so
 * a half-typed value is not carried over to another one.
 */

export type SecretFormStatus = 'fill' | 'sending' | 'sent' | 'unavailable';

export interface SecretFormProps {
  signedInAs: React.ReactNode;
  resource: React.ReactNode;
  requester: React.ReactNode;
  instruction?: React.ReactNode;
  status?: SecretFormStatus;
  /** Server-side error for the field. */
  error?: React.ReactNode;
  disabled?: boolean;
  /**
   * Set status="sending" (or disabled) synchronously in here: until you do,
   * a second submit calls it again.
   */
  onSubmit: (value: string) => void;
  className?: string;
}

export const SecretForm: React.FC<SecretFormProps> = ({
  signedInAs,
  resource,
  requester,
  instruction,
  status = 'fill',
  error,
  disabled = false,
  onSubmit,
  className,
}) => {
  const id = React.useId();
  const field = React.useRef<HTMLTextAreaElement>(null);
  const done = React.useRef<HTMLDivElement>(null);
  const previous = React.useRef(status);
  const awaiting = React.useRef(false);
  const [blank, setBlank] = React.useState(false);

  React.useEffect(() => {
    if (previous.current !== status) done.current?.focus();
    previous.current = status;
  }, [status]);

  // A server error that answers a send puts the person back on the field,
  // unless they have moved on to something outside the form.
  React.useEffect(() => {
    if (status === 'sending') {
      awaiting.current = true;
    } else if (status === 'fill' && !disabled && error && awaiting.current) {
      awaiting.current = false;
      const at = document.activeElement;
      if (!at || at === document.body || field.current?.form?.contains(at)) field.current?.focus();
    }
  }, [status, error, disabled]);

  const message = blank ? 'Paste the secret before sending.' : error;
  const sending = status === 'sending';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || disabled) return;
    const value = field.current?.value ?? '';
    if (!value.trim()) {
      setBlank(true);
      field.current?.focus();
      return;
    }
    // also covers a parent that reports the send with `disabled` only
    awaiting.current = true;
    onSubmit(value);
  };

  let body: React.ReactNode;

  if (status === 'sent' || status === 'unavailable') {
    body = (
      <div ref={done} className="secret-done" tabIndex={-1}>
        <div className={`callout callout-${status === 'sent' ? 'success' : 'warn'}`} role="status">
          <div className="callout-content">
            <div className="callout-title">{status === 'sent' ? 'Secret sent' : 'Request unavailable'}</div>
            <div className="callout-body">
              {status === 'sent'
                ? 'The value was stored and will not be shown again, not even to you.'
                : 'This request has expired or you do not have access to it. Ask for a new one.'}
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    body = (
      <React.Fragment>
        <dl className="secret-context">
          <dt>Resource</dt>
          <dd>{resource}</dd>
          <dt>Requested by</dt>
          <dd>{requester}</dd>
        </dl>
        {instruction != null ? <p className="secret-instruction">{instruction}</p> : null}
        <form className="secret-form" method="post" noValidate onSubmit={submit}>
          <div className="field">
            <label htmlFor={id}>Secret</label>
            <textarea
              ref={field}
              id={id}
              className={message ? 'input is-error' : 'input'}
              rows={3}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              required
              readOnly={sending}
              disabled={disabled}
              aria-invalid={message ? true : undefined}
              aria-describedby={message ? `${id}-error` : undefined}
              onInput={() => setBlank(false)}
            />
            {message ? (
              <span className="help is-error" id={`${id}-error`} role="alert">{message}</span>
            ) : null}
          </div>
          <div className="secret-actions">
            <button type="submit" className="btn btn-primary" disabled={disabled || sending}>
              {sending ? 'Sending…' : 'Send secret'}
            </button>
          </div>
        </form>
      </React.Fragment>
    );
  }

  return (
    <section className={['card', 'secret', className || ''].filter(Boolean).join(' ')} aria-busy={sending || undefined}>
      <p className="secret-signed">Signed in as <strong>{signedInAs}</strong></p>
      {body}
    </section>
  );
};

export default SecretForm;
