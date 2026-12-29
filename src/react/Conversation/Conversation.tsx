import * as React from 'react';
import type {
  ConversationComposerProps,
  ConversationGroupProps,
  ConversationMessageProps,
  ConversationProps,
} from './Conversation.d';

export type { ConversationComposerProps, ConversationGroupProps, ConversationMessageProps, ConversationProps };

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(' ');

export const Conversation: React.FC<ConversationProps> = ({
  label = 'Conversation', busy = false, empty, composer, className, children, ...rest
}) => (
  <section {...rest} className={cx('conversation', className)}>
    <div className="conversation-log" role="log" aria-label={label} aria-busy={busy || undefined} tabIndex={0}>
      {React.Children.toArray(children).length ? children : empty != null && <p className="conversation-empty">{empty}</p>}
    </div>
    {composer}
  </section>
);

export const ConversationMessage: React.FC<ConversationMessageProps> = ({
  from, author, time, streaming = false, error, concealed = false, onReveal,
  concealedLabel = 'Text hidden', revealLabel = 'Show text', revealedAnnouncement = 'Text shown',
  footer, className, children, ...rest
}) => {
  const ref = React.useRef<HTMLElement>(null);
  const wasConcealed = React.useRef(concealed);
  const [revealed, setRevealed] = React.useState(false);
  // The status region has to exist before its text changes, only where a reveal can happen.
  const announces = React.useRef(concealed);
  announces.current ||= concealed;

  React.useEffect(() => {
    const justRevealed = wasConcealed.current && !concealed;
    wasConcealed.current = concealed;
    setRevealed((before) => !concealed && (before || justRevealed));
    // The reveal button is gone; keep the keyboard on this message.
    if (justRevealed) ref.current?.focus();
  }, [concealed]);

  return (
    <article
      tabIndex={-1}
      {...rest}
      ref={ref}
      className={cx('msg', `msg-${from}`, streaming && 'is-streaming', concealed && 'is-concealed', error != null && 'is-error', className)}
    >
      <header className="msg-head">
        <span className="msg-author">{author}</span>
        {time != null && <span className="msg-time">{time}</span>}
        {announces.current && <span className="sr-only" role="status">{revealed && !concealed ? revealedAnnouncement : ''}</span>}
      </header>
      <div className="msg-body">
        {concealed ? (
          <React.Fragment>
            <span>{concealedLabel}</span>
            {onReveal && <button type="button" className="btn btn-secondary btn-sm" onClick={onReveal}>{revealLabel}</button>}
          </React.Fragment>
        ) : (
          <p className="msg-text">{children}</p>
        )}
      </div>
      {error != null && <div className="msg-error">{error}</div>}
      {footer != null && <div className="msg-foot">{footer}</div>}
    </article>
  );
};

export const ConversationGroup: React.FC<ConversationGroupProps> = ({ title, defaultOpen = false, className, children, ...rest }) => (
  <details {...rest} open={defaultOpen || undefined} className={cx('conversation-group', className)}>
    <summary>{title}</summary>
    <div className="conversation-group-body">{children}</div>
  </details>
);

export const ConversationComposer: React.FC<ConversationComposerProps> = ({
  value, onChange, onSubmit, label = 'Message', placeholder, sendLabel = 'Send',
  sending = false, disabled = false, note, error, className, ...rest
}) => {
  const id = React.useId();
  const blocked = disabled || sending || !value.trim();
  const message = error ?? note;
  const send = (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (!blocked) onSubmit(value);
  };

  return (
    <form {...rest} className={cx('composer', className)} onSubmit={send}>
      <label className="sr-only" htmlFor={id}>{label}</label>
      <textarea
        id={id}
        className="input"
        rows={1}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={sending}
        aria-describedby={message != null ? `${id}-note` : undefined}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) send(event);
        }}
      />
      <button type="submit" className={cx('btn btn-primary', sending && 'is-loading')} disabled={disabled || sending}>
        {sendLabel}
      </button>
      {message != null && (
        <p id={`${id}-note`} className={cx('composer-note', error != null && 'is-error')} role={error != null ? 'alert' : undefined}>{message}</p>
      )}
    </form>
  );
};

export default Conversation;
