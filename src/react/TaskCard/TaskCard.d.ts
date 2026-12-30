import * as React from 'react';
export type TaskCardTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger';
export type TaskCardStepState = 'done' | 'current' | 'todo' | 'client' | 'waiting';
export interface TaskCardStep {
  label: string;
  /** done · current · todo (default) · client (waits on the client) · waiting (waits on someone else). */
  state?: TaskCardStepState;
}
export interface TaskCardLabels {
  /** Toggle while closed. Default "Show steps". */
  show: string;
  /** Toggle while open. Default "Hide steps". */
  hide: string;
  /** Name of the mini bar. Default `Step ${n} of ${total}: ${label}`. */
  position: (n: number, total: number, label: string) => string;
}
export interface TaskCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  /** Heading level of the title. Default 3. */
  headingLevel?: 2 | 3 | 4;
  /** Left stripe (and border for warning/danger). Default 'neutral' (no stripe). */
  tone?: TaskCardTone;
  /** Leading visual, usually a ProgressRing. */
  lead?: React.ReactNode;
  /** Next to the title: a Pill with whose move it is. */
  status?: React.ReactNode;
  /** Next to the title, muted: an id or a date. */
  meta?: React.ReactNode;
  /** One status line under the title. */
  description?: React.ReactNode;
  /** Mini bar with a segment per step; the step you are on is written under it. */
  steps?: TaskCardStep[];
  /** Top right: the one action (Button sm). The steps toggle is added after it when there are children. */
  actions?: React.ReactNode;
  /** Panel that slides open with the toggle: the full steps (Stepper, TaskList) and secondary actions. */
  children?: React.ReactNode;
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<TaskCardLabels>;
}
export declare const TaskCard: React.FC<TaskCardProps>;
export default TaskCard;
