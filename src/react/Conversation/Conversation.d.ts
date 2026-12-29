import * as React from 'react';

export interface ConversationProps extends React.HTMLAttributes<HTMLElement> {
  /** Accessible name of the log. Default "Conversation". */
  label?: string;
  /** An answer is arriving: sets aria-busy on the log. */
  busy?: boolean;
  /** Shown when there are no children. */
  empty?: React.ReactNode;
  /** A ConversationComposer. Leave it out to show history only. */
  composer?: React.ReactNode;
}
export declare const Conversation: React.FC<ConversationProps>;

export interface ConversationMessageProps extends React.HTMLAttributes<HTMLElement> {
  from: 'user' | 'agent' | 'specialist';
  /** Name of who wrote the message. */
  author: React.ReactNode;
  time?: React.ReactNode;
  /** The answer is still arriving. */
  streaming?: boolean;
  /** Why the message failed. */
  error?: React.ReactNode;
  /** Withholds the text: children are not rendered. When it turns false the message takes focus and is announced. */
  concealed?: boolean;
  /** Renders the reveal button. Leave it out when the reader may not reveal. */
  onReveal?: () => void;
  concealedLabel?: string;
  revealLabel?: string;
  revealedAnnouncement?: string;
  /** Below the bubble: turn details, a retry button, a note that the reveal was recorded. */
  footer?: React.ReactNode;
}
export declare const ConversationMessage: React.FC<ConversationMessageProps>;

export interface ConversationGroupProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, 'title'> {
  /** Text of the summary: who was asked. */
  title: React.ReactNode;
  defaultOpen?: boolean;
}
export declare const ConversationGroup: React.FC<ConversationGroupProps>;

export interface ConversationComposerProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  /** Called by the button and by Ctrl/Cmd+Enter. Never with a blank value, while sending or disabled. */
  onSubmit: (value: string) => void;
  /** Accessible name of the field. Default "Message". */
  label?: string;
  placeholder?: string;
  sendLabel?: string;
  sending?: boolean;
  disabled?: boolean;
  /** Line under the field, for example why sending is disabled. */
  note?: React.ReactNode;
  /** Send failure. Replaces note and is announced. */
  error?: React.ReactNode;
}
export declare const ConversationComposer: React.FC<ConversationComposerProps>;

export default Conversation;
