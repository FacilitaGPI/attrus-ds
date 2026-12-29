import * as React from 'react';
import { ActionBar } from '../ActionBar/ActionBar';
import { Button } from '../Button/Button';
import { Callout } from '../Callout/Callout';
import { Stepper, StepItem } from '../Stepper/Stepper';

/**
 * ATTRUS Wizard — typed wrapper over `.wizard` (components/wizard.css):
 * Stepper on top, one step in a card, side summary, ActionBar at the foot.
 */

export interface WizardSummaryItem {
  label: string;
  /** Empty (null, undefined or '') shows the placeholder, muted. */
  value?: React.ReactNode;
  placeholder?: React.ReactNode;
}

export interface WizardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** One step has state 'current'. With `error` set it renders as the error step. */
  steps: StepItem[];
  stepsLabel?: string;
  /** Called for visited (done) steps. */
  onStepClick?: (key: string) => void;
  /** Step heading. Receives focus when the current step changes and on sent. */
  title: React.ReactNode;
  summary?: WizardSummaryItem[];
  summaryTitle?: string;
  summaryNote?: React.ReactNode;
  /** Error of the current step. Focus goes to the first [aria-invalid="true"] field. */
  error?: React.ReactNode;
  /** Locks Back, Continue and the steps. */
  sending?: boolean;
  /** Final state: only the card with title and children. */
  sent?: boolean;
  onContinue: () => void;
  /** No onBack, no Back button. */
  onBack?: () => void;
  backLabel?: string;
  continueLabel?: string;
}

export const Wizard: React.FC<WizardProps> = ({
  steps,
  stepsLabel = 'Steps',
  onStepClick,
  title,
  summary,
  summaryTitle = 'Summary',
  summaryNote,
  error,
  sending = false,
  sent = false,
  onContinue,
  onBack,
  backLabel = 'Back',
  continueLabel = 'Continue',
  className,
  children,
  ...rest
}) => {
  const id = React.useId();
  const titleRef = React.useRef<HTMLHeadingElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const hasError = !sent && Boolean(error);
  const position = `${sent}:${steps.find((s) => s.state === 'current')?.key}`;
  const shown = React.useRef(position);
  // Counts submits, so a failed retry focuses again while the error stays shown.
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    if (shown.current === position) return;
    shown.current = position;
    titleRef.current?.focus();
  }, [position]);

  // After the title effect, so an invalid field wins when both change.
  React.useEffect(() => {
    if (hasError && !sending) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [hasError, sending, attempt]);

  return (
    <div className={['wizard', className || ''].filter(Boolean).join(' ')} {...rest}>
      {sent ? null : (
        <Stepper
          className="is-wrap"
          aria-label={stepsLabel}
          onStepClick={sending ? undefined : onStepClick}
          steps={steps.map((s) =>
            hasError && s.state === 'current' ? { ...s, state: 'error' as const, current: true } : s,
          )}
        />
      )}
      <form
        ref={formRef}
        className="wizard-main card"
        aria-labelledby={id + 'title'}
        aria-busy={sending || undefined}
        onSubmit={(e) => {
          e.preventDefault();
          if (sending || sent) return;
          onContinue();
          setAttempt((n) => n + 1);
        }}
      >
        <div className="wizard-body card-body">
          <h2 ref={titleRef} className="wizard-title" id={id + 'title'} tabIndex={-1}>{title}</h2>
          {hasError ? <Callout tone="danger">{error}</Callout> : null}
          {children}
        </div>
        {sent ? null : (
          <ActionBar
            lead={onBack ? <Button variant="tertiary" disabled={sending} onClick={onBack}>{backLabel}</Button> : undefined}
            actions={<Button type="submit" loading={sending}>{continueLabel}</Button>}
          />
        )}
      </form>
      {sent || !summary ? null : (
        <aside className="wizard-summary card" aria-labelledby={id + 'summary'}>
          <h2 className="wizard-summary-title" id={id + 'summary'}>{summaryTitle}</h2>
          <dl className="wizard-summary-list">
            {summary.map((item) => {
              const empty = item.value == null || item.value === '';
              return (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd className={empty ? 'is-empty' : undefined}>{empty ? item.placeholder ?? '—' : item.value}</dd>
                </div>
              );
            })}
          </dl>
          {summaryNote != null ? <p className="wizard-summary-note">{summaryNote}</p> : null}
        </aside>
      )}
    </div>
  );
};

export default Wizard;
