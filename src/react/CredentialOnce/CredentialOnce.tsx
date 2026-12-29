import * as React from 'react';
import { Modal } from '../Modal/Modal';

/**
 * ATTRUS CredentialOnce — a generated credential, shown a single time
 * (secret.css), with copy, close and a confirmed revoke.
 *
 * Once closed, the instance never shows a value again: drop it in onClose too,
 * and give the component a `key` per credential.
 */

export interface CredentialOnceProps {
  /** What was generated, e.g. "API key". */
  label: string;
  /** Omit it when the credential was already shown. */
  value?: string;
  /** Drop the value here: the component hides it, but you still hold it. */
  onClose?: () => void;
  /** Shows the revoke button; called only after the confirmation. */
  onRevoke?: () => void;
  className?: string;
}

export const CredentialOnce: React.FC<CredentialOnceProps> = ({ label, value, onClose, onRevoke, className }) => {
  const [closed, setClosed] = React.useState(false);
  const [copy, setCopy] = React.useState('');
  const [confirming, setConfirming] = React.useState(false);
  const done = React.useRef<HTMLParagraphElement>(null);
  const shown = !closed && Boolean(value);

  React.useEffect(() => {
    if (closed) done.current?.focus();
  }, [closed]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value as string);
      setCopy('Copied.');
    } catch {
      setCopy('Could not copy. Select the value and copy it by hand.');
    }
  };

  const close = () => {
    setClosed(true);
    onClose?.();
  };

  const revoke = () => {
    if (!confirming) return;
    setConfirming(false);
    onRevoke?.();
  };

  return (
    <section className={['card', 'secret', className || ''].filter(Boolean).join(' ')} aria-label={label}>
      <h3 className="secret-title">{label}</h3>
      {shown ? (
        <React.Fragment>
          <div className="callout callout-warn" role="status">
            <div className="callout-body">Copy it now. It will not be shown again.</div>
          </div>
          <code className="secret-value">{value}</code>
        </React.Fragment>
      ) : (
        <p ref={done} className="secret-instruction secret-done" role="status" tabIndex={-1}>
          This value was shown once and cannot be seen again.
        </p>
      )}
      {shown || onRevoke ? (
        <div className="secret-actions">
          <span className="secret-status" role="status">{shown ? copy : ''}</span>
          {onRevoke ? (
            <button type="button" className="btn btn-danger-outline" onClick={() => setConfirming(true)}>Revoke</button>
          ) : null}
          {shown ? (
            <React.Fragment>
              <button type="button" className="btn btn-secondary" onClick={close}>Close</button>
              <button type="button" className="btn btn-primary" onClick={onCopy}>Copy</button>
            </React.Fragment>
          ) : null}
        </div>
      ) : null}
      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        size="sm"
        destructive
        className="secret-dialog"
        title={`Revoke ${label}?`}
        footer={
          <React.Fragment>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={revoke}>Revoke</button>
          </React.Fragment>
        }
      >
        <p>Anything that uses it stops working right away. This cannot be undone.</p>
      </Modal>
    </section>
  );
};

export default CredentialOnce;
