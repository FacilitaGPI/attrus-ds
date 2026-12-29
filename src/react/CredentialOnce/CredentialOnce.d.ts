import * as React from 'react';

export interface CredentialOnceProps {
  /** What was generated, e.g. "API key". */
  label: string;
  /** Omit it when the credential was already shown. */
  value?: string;
  onClose?: () => void;
  /** Shows the revoke button; called only after the confirmation. */
  onRevoke?: () => void;
  className?: string;
}

export declare const CredentialOnce: React.FC<CredentialOnceProps>;
export default CredentialOnce;
