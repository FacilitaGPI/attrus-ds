import * as React from 'react';

export interface ConversationProps extends React.HTMLAttributes<HTMLElement> {
  /** Accessible name of the message list. Default "Conversation". */
  label?: string;
  /** An answer is arriving: sets aria-busy on the message list. */
  busy?: boolean;
  /** Authors are for screen readers only, for a chat of one person and one agent. Default false. */
  hideAuthors?: boolean;
  /** Shown when there are no children. */
  empty?: React.ReactNode;
  /** A ConversationComposer: the list is then role=log. Leave it out to show history only (role=region). */
  composer?: React.ReactNode;
}
export declare const Conversation: React.FC<ConversationProps>;

export interface ConversationMessageProps extends React.HTMLAttributes<HTMLElement> {
  from: 'user' | 'agent' | 'specialist';
  /** Name of who wrote the message. */
  author: React.ReactNode;
  time?: React.ReactNode;
  /** Status of the message, in its header, for example a pill. */
  badge?: React.ReactNode;
  /**
   * The answer is still arriving. Its end is announced only if Conversation renders in that change:
   * keep this state, concealed and the message list in the component that renders Conversation.
   */
  streaming?: boolean;
  /**
   * Why the message failed. Set it in the same change that ends streaming: set later, or together
   * with concealed, the failure is not announced.
   */
  error?: React.ReactNode;
  /**
   * Withholds the text: children are not rendered. When it turns false the message takes focus and is announced.
   * Always withhold with this prop: replacing the children of a finished message (for example with
   * redacted text) leaves the old text announced until the next answer.
   */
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

export interface ConversationGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Accessible name of the indented group: who answered. */
  title: string;
}
export declare const ConversationGroup: React.FC<ConversationGroupProps>;

export interface ConversationComposerProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  /** Called by the button and by Enter (Shift+Enter adds a line). Never with a blank value, while sending or disabled. */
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
