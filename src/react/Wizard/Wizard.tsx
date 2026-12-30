import * as React from 'react';
import { ActionBar } from '../ActionBar/ActionBar';
import { ProgressBar } from '../Atoms/Atoms';
import { Button } from '../Button/Button';
import { Callout } from '../Callout/Callout';
import { Stepper, StepItem } from '../Stepper/Stepper';

/**
 * ATTRUS Wizard — typed wrapper over `.wizard` (components/wizard.css):
 * Stepper on top, one step in a card, side summary, ActionBar at the foot.
 * L-452 · flow pieces: the side summary is also exported on its own
 * (WizardSummary: progress, step list, actions, phone dock), and
 * DraftStatus is the "Draft · saved automatically" line.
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
  /** L-452 · on a phone (≤760px) the built-in summary folds into a floating button that opens it as a sheet. */
  summaryDock?: boolean;
  /** L-452 · replaces the built-in summary with your own, e.g. `<WizardSummary steps progress dock />`. */
  aside?: React.ReactNode;
  /** L-452 · a line above the step title, e.g. `<DraftStatus />`. */
  status?: React.ReactNode;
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
  summaryDock = false,
  aside,
  status,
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
          {status}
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
      {sent
        ? null
        : aside !== undefined
          ? aside
          : summary
            ? <WizardSummary title={summaryTitle} items={summary} note={summaryNote} dock={summaryDock} />
            : null}
    </div>
  );
};

/* ---------- L-452 · WizardSummary — the side summary, on its own ---------- */

export interface WizardSummaryProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode;
  /** Beside the title, muted — e.g. "Step 2 of 4". */
  meta?: React.ReactNode;
  /** 0–100: a progress bar under the title. */
  progress?: number;
  /** Under the bar — e.g. "25% complete". */
  progressLabel?: React.ReactNode;
  /** The flow's steps as a vertical list (Stepper vertical compact). */
  steps?: StepItem[];
  stepsLabel?: string;
  /** Called for done steps, as in the Stepper. */
  onStepClick?: (key: string) => void;
  /** Label / value pairs; an empty value shows the placeholder, muted. */
  items?: WizardSummaryItem[];
  note?: React.ReactNode;
  /** At the foot, e.g. a ghost "Save and finish later". */
  actions?: React.ReactNode;
  /** ≤760px: hidden behind a floating button that opens it as a sheet over the form. Esc, the scrim or the button close it. */
  dock?: boolean;
  dockOpenLabel?: string;
  dockCloseLabel?: string;
}

const ReceiptGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
    <path d="M14 8H8" /><path d="M16 12H8" /><path d="M13 16H8" />
  </svg>
);
const CloseGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

export const WizardSummary: React.FC<WizardSummaryProps> = ({
  title = 'Summary',
  meta,
  progress,
  progressLabel,
  steps,
  stepsLabel = 'Steps',
  onStepClick,
  items,
  note,
  actions,
  dock = false,
  dockOpenLabel = 'Show summary',
  dockCloseLabel = 'Hide summary',
  className,
  children,
  ...rest
}) => {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const asideRef = React.useRef<HTMLElement>(null);
  const fabRef = React.useRef<HTMLButtonElement>(null);
  const opened = React.useRef(false);

  React.useEffect(() => {
    if (!dock) return;
    if (open) {
      opened.current = true;
      asideRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    // Back to the button, only after it was open (not on mount).
    if (opened.current) fabRef.current?.focus();
    return undefined;
  }, [open, dock]);

  const titleEl = <h2 className="wizard-summary-title" id={id + 'summary'}>{title}</h2>;
  const card = (
    <aside
      ref={asideRef}
      id={id + 'aside'}
      className={['wizard-summary card', dock ? 'is-docked' : '', dock && open ? 'is-open' : '', className || ''].filter(Boolean).join(' ')}
      aria-labelledby={id + 'summary'}
      tabIndex={dock ? -1 : undefined}
      {...rest}
    >
      {meta != null ? (
        <div className="wizard-summary-head">
          {titleEl}
          <span className="wizard-summary-meta">{meta}</span>
        </div>
      ) : titleEl}
      {progress != null ? (
        <div className="wizard-summary-progress">
          <ProgressBar value={progress} aria-labelledby={id + (progressLabel != null ? 'progress' : 'summary')} />
          {progressLabel != null ? <span className="wizard-summary-progress-label" id={id + 'progress'}>{progressLabel}</span> : null}
        </div>
      ) : null}
      {steps ? (
        <Stepper vertical compact className="is-wrap wizard-summary-steps" aria-label={stepsLabel} steps={steps} onStepClick={onStepClick} />
      ) : null}
      {items ? (
        <dl className="wizard-summary-list">
          {items.map((item) => {
            const empty = item.value == null || item.value === '';
            return (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd className={empty ? 'is-empty' : undefined}>{empty ? item.placeholder ?? '—' : item.value}</dd>
              </div>
            );
          })}
        </dl>
      ) : null}
      {children}
      {note != null ? <p className="wizard-summary-note">{note}</p> : null}
      {actions != null ? <div className="wizard-summary-actions">{actions}</div> : null}
    </aside>
  );
  if (!dock) return card;
  return (
    <React.Fragment>
      {card}
      {open ? <div className="wizard-summary-scrim" aria-hidden="true" onClick={() => setOpen(false)} /> : null}
      <button
        ref={fabRef}
        type="button"
        className={['wizard-summary-fab', open ? 'is-open' : ''].filter(Boolean).join(' ')}
        aria-expanded={open}
        aria-controls={id + 'aside'}
        aria-label={open ? dockCloseLabel : dockOpenLabel}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <CloseGlyph /> : <ReceiptGlyph />}
      </button>
    </React.Fragment>
  );
};

/* ---------- L-452 · DraftStatus — "Draft · saved automatically" ---------- */

export type DraftStatusState = 'saved' | 'saving' | 'error';

export interface DraftStatusProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** saved (default) · saving (spinning) · error (danger). */
  state?: DraftStatusState;
  /** The text; defaults to an English line per state. */
  children?: React.ReactNode;
}

const DRAFT_TEXT: Record<DraftStatusState, string> = {
  saved: 'Draft · saved automatically',
  saving: 'Saving draft…',
  error: 'Draft not saved',
};

const DraftGlyph: React.FC<{ state: DraftStatusState }> = ({ state }) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {state === 'saving' ? (
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    ) : state === 'error' ? (
      <React.Fragment>
        <path d="M12 12v4" /><path d="M12 20h.01" /><path d="M17 18h.5a1 1 0 0 0 0-9h-1.79A7 7 0 1 0 7 17.708" />
      </React.Fragment>
    ) : (
      <React.Fragment>
        <path d="m17 15-5.5 5.5L9 18" /><path d="M5 17.743A7 7 0 1 1 15.71 10h1.79a4.5 4.5 0 0 1 1.5 8.742" />
      </React.Fragment>
    )}
  </svg>
);

export const DraftStatus: React.FC<DraftStatusProps> = ({ state = 'saved', className, children, ...rest }) => (
  <span
    className={['draft-status', state !== 'saved' ? `is-${state}` : '', className || ''].filter(Boolean).join(' ')}
    role="status"
    {...rest}
  >
    <DraftGlyph state={state} />
    <span>{children ?? DRAFT_TEXT[state]}</span>
  </span>
);

export default Wizard;
