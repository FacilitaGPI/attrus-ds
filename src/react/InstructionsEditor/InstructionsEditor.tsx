import * as React from 'react';

/**
 * ATTRUS instructions editor — typed wrapper over `.instr-editor`
 * (src/components/instructions-editor.css). The preview follows the textarea.
 */

export interface InstructionsEditorProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'value' | 'defaultValue'> {
  /** Heading of the read-only card. */
  fixedTitle: string;
  /** The fixed instruction. */
  fixedText: string;
  /** Note under the fixed instruction. */
  fixedHelp?: React.ReactNode;
  /** Action of the read-only card, e.g. a tertiary Button. */
  fixedAction?: React.ReactNode;
  /** Label of the editable field. */
  label: string;
  value?: string;
  defaultValue?: string;
  help?: React.ReactNode;
  /** Error message. Replaces the help and marks the field invalid. */
  error?: string;
  /** Summary of the collapsible preview. */
  previewTitle: string;
  /** Optional last part of the preview, added by the system. */
  context?: { title: string; text: string };
  /** Shown in place of a blank instruction. */
  emptyText?: string;
}

const Text: React.FC<{ value: string; emptyText: string }> = ({ value, emptyText }) =>
  value.trim()
    ? <div className="instr-text">{value}</div>
    : <div className="instr-text is-empty">{emptyText}</div>;

export const InstructionsEditor: React.FC<InstructionsEditorProps> = ({
  fixedTitle,
  fixedText,
  fixedHelp,
  fixedAction,
  label,
  value,
  defaultValue = '',
  help,
  error,
  previewTitle,
  context,
  emptyText = '(empty)',
  className,
  id,
  onChange,
  'aria-describedby': describedBy,
  ...rest
}) => {
  const autoId = React.useId();
  const fieldId = id ?? autoId;
  const titleId = `${autoId}-fixed`;
  const noteId = `${autoId}-note`;
  const note = error || help;
  const [typed, setTyped] = React.useState(defaultValue);
  const current = value ?? typed;

  const parts = [
    { title: fixedTitle, text: fixedText, kind: '' },
    { title: label, text: current, kind: ' is-request' },
    ...(context ? [{ ...context, kind: ' is-context' }] : []),
  ];

  return (
    <div className={['instr-editor', className].filter(Boolean).join(' ')}>
      <div className="instr-split">
        <section className="card subtle instr-card" aria-labelledby={titleId}>
          <h4 className="instr-title" id={titleId}>{fixedTitle}</h4>
          <Text value={fixedText} emptyText={emptyText} />
          {fixedHelp ? <p className="help">{fixedHelp}</p> : null}
          {fixedAction}
        </section>
        <div className={`card instr-card is-editable field${error ? ' has-error' : ''}`}>
          <label className="instr-title" htmlFor={fieldId}>{label}</label>
          <textarea
            rows={6}
            {...rest}
            id={fieldId}
            className={`input${error ? ' is-error' : ''}`}
            value={current}
            onChange={(event) => {
              setTyped(event.target.value);
              onChange?.(event);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={[describedBy, note ? noteId : null].filter(Boolean).join(' ') || undefined}
          />
          {note ? <p className={`help${error ? ' is-error' : ''}`} id={noteId}>{note}</p> : null}
        </div>
      </div>
      <details className="disclosure">
        <summary><span className="disclosure-title">{previewTitle}</span></summary>
        <div className="disclosure-body">
          <ol className="instr-parts">
            {parts.map((part, index) => (
              <li className={`instr-part${part.kind}`} key={part.kind}>
                <span className="instr-part-label">{`${index + 1}. ${part.title}`}</span>
                <Text value={part.text} emptyText={emptyText} />
              </li>
            ))}
          </ol>
        </div>
      </details>
    </div>
  );
};

export default InstructionsEditor;
