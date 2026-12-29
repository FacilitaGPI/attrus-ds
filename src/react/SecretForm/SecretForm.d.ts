import * as React from 'react';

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

export declare const SecretForm: React.FC<SecretFormProps>;
export default SecretForm;
