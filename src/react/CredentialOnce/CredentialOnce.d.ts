import * as React from 'react';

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

/**
 * Once closed, the instance never shows a value again. Give it a `key` per
 * credential, or a second credential after Close is never shown.
 */
export declare const CredentialOnce: React.FC<CredentialOnceProps>;
export default CredentialOnce;
