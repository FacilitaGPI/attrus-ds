import * as React from 'react';
import type {
  ConversationComposerProps,
  ConversationGroupProps,
  ConversationMessageProps,
  ConversationProps,
} from './Conversation.d';

export type { ConversationComposerProps, ConversationGroupProps, ConversationMessageProps, ConversationProps };

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(' ');

const BLOCKS = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|CAPTION|DD|DETAILS|DIV|DL|DT|FIGURE|FIGCAPTION|FOOTER|H[1-6]|HEADER|HR|LI|MAIN|NAV|OL|P|PRE|SECTION|SUMMARY|TABLE|TD|TH|TR|UL)$/;

// textContent glues blocks together ("onetwo"); only blocks get a space, so inline markup never splits a word.
const textOf = (node: Node): string => {
  // React puts comments between server-rendered text nodes
  if (node.nodeType === Node.COMMENT_NODE) return '';
  if (!(node instanceof Element)) return node.textContent ?? '';
  const text = Array.from(node.childNodes, textOf).join('');
  return BLOCKS.test(node.nodeName) ? ` ${text} ` : text;
};

const spokenText = (msg: Element) => {
  // Two queries: a selector list would return the text, which comes before the error.
  const source = msg.querySelector('.msg-error') ?? msg.querySelector('.msg-text');
  return source ? textOf(source).replace(/\s+/g, ' ').trim() : '';
};

export const Conversation: React.FC<ConversationProps> = ({
  label = 'Conversation', busy = false, hideAuthors = false, empty, composer, className, children, ...rest
}) => {
  // Only a conversation with a composer receives new messages; history must not be announced.
  const live = composer != null;
  const log = React.useRef<HTMLDivElement>(null);
  const streaming = React.useRef<Element[]>([]);
  const spoken = React.useRef<Element[]>([]);
  const [announcement, setAnnouncement] = React.useState('');

  // A streaming message is aria-live=off: speak it once, when it stops streaming.
  // The status must not keep text that was concealed or removed afterwards.
  React.useEffect(() => {
    const gone = (msg: Element) => !msg.isConnected || msg.classList.contains('is-concealed');
    const now = Array.from(log.current!.querySelectorAll('.msg.is-streaming'));
    const done = streaming.current.filter((msg) => !now.includes(msg) && !gone(msg));
    const started = now.some((msg) => !streaming.current.includes(msg));
    streaming.current = now;
    if (done.length) {
      spoken.current = done;
      setAnnouncement(done.map(spokenText).join(' '));
    } else if (started || spoken.current.some(gone)) {
      spoken.current = [];
      setAnnouncement('');
    }
  });

  return (
    <section {...rest} className={cx('conversation', hideAuthors && 'is-authors-hidden', className)}>
      <div ref={log} className="conversation-log" role={live ? 'log' : 'region'} aria-label={label} aria-busy={busy || undefined} tabIndex={0}>
        {React.Children.toArray(children).length ? children : empty != null && <p className="conversation-empty">{empty}</p>}
      </div>
      {live && <span className="sr-only" role="status">{announcement}</span>}
      {composer}
    </section>
  );
};

export const ConversationMessage: React.FC<ConversationMessageProps> = ({
  from, author, time, badge, streaming = false, error, concealed = false, onReveal,
  concealedLabel = 'Text hidden', revealLabel = 'Show text', revealedAnnouncement = 'Text shown',
  footer, className, children, ...rest
}) => {
  const ref = React.useRef<HTMLElement>(null);
  const wasConcealed = React.useRef(concealed);
  const [revealed, setRevealed] = React.useState(false);
  // The status region has to exist before its text changes, only where a reveal can happen.
  const announces = React.useRef(concealed);
  announces.current ||= concealed;
  // Stays true after the answer ends, so the log does not repeat what the status says.
  const streamed = React.useRef(streaming);
  streamed.current ||= streaming;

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
      aria-live={announces.current || streamed.current ? 'off' : undefined}
      className={cx('msg', `msg-${from}`, streaming && 'is-streaming', concealed && 'is-concealed', error != null && 'is-error', className)}
    >
      <header className="msg-head">
        <span className="msg-author">{author}</span>
        {time != null && <span className="msg-time">{time}</span>}
        {badge}
        {announces.current && <span className="sr-only" role="status">{revealed && !concealed ? revealedAnnouncement : ''}</span>}
      </header>
      <div className="msg-body">
        {concealed ? (
          <React.Fragment>
            <span>{concealedLabel}</span>
            {onReveal && <button type="button" className="btn btn-secondary btn-sm" onClick={onReveal}>{revealLabel}</button>}
          </React.Fragment>
        ) : (
          <div className="msg-text">{children}</div>
        )}
      </div>
      {error != null && <div className="msg-error">{error}</div>}
      {footer != null && <div className="msg-foot" aria-live="off">{footer}</div>}
    </article>
  );
};

export const ConversationGroup: React.FC<ConversationGroupProps> = ({ title, className, children, ...rest }) => (
  <div {...rest} role="group" aria-label={title} aria-live="off" className={cx('conversation-group', className)}>
    {children}
  </div>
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
          // keyCode 229: Safari ends the composition before this keydown.
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) send(event);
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
