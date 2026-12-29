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
export default Wizard;
