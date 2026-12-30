import * as React from 'react';
import type { StepItem } from '../Stepper/Stepper';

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

export declare const Wizard: React.FC<WizardProps>;

/** L-452 · the Wizard's side summary on its own (`.wizard-summary`). */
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
export declare const WizardSummary: React.FC<WizardSummaryProps>;

/** L-452 · "Draft · saved automatically" (`.draft-status`), role="status". */
export type DraftStatusState = 'saved' | 'saving' | 'error';
export interface DraftStatusProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** saved (default) · saving (spinning) · error (danger). */
  state?: DraftStatusState;
  /** The text; defaults to an English line per state. */
  children?: React.ReactNode;
}
export declare const DraftStatus: React.FC<DraftStatusProps>;
export default Wizard;
