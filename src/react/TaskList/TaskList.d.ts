import * as React from 'react';
export type TaskRowState = 'done' | 'current' | 'todo';
export interface TaskListProps extends React.HTMLAttributes<HTMLOListElement> {
  /** Accessible name of the list. */
  label?: string;
  /** TaskRow elements. */
  children?: React.ReactNode;
}
export interface TaskRowProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'onClick'> {
  /** Mono number in the first column, e.g. "01". Ignored when `state` is set.
      Without index and state the first column is dropped (shortcut lists, L-114). */
  index?: React.ReactNode;
  /** Status mark in the first column (L-113): done ✓ · current (ring + dot) · todo (empty ring). */
  state?: TaskRowState;
  title: React.ReactNode;
  desc?: React.ReactNode;
  /** Right side: a Pill, a Button sm, or short text. Not a button when the row itself is clickable. */
  trailing?: React.ReactNode;
  /** Row background for the one that needs attention. state="current" turns on "warn"; pass "none" to turn it off. */
  highlight?: 'warn' | 'info' | 'none';
  /** Whole row clickable: renders as a link (href) or a button (onClick), with a chevron. */
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  /** Screen-reader text for the done mark. Default "completed". */
  doneLabel?: string;
  /** Shortcut to another page or site (L-114): arrow-up-right instead of the chevron, opens in a
      new tab (rel="noopener") and tells screen readers. Needs href. */
  external?: boolean;
  /** Screen-reader suffix for external rows. Default "opens in a new tab". */
  externalLabel?: string;
}
/** Bordered list of TaskRows (L-100): corners, hairlines between rows. */
export declare const TaskList: React.FC<TaskListProps>;
/** One task or checklist row (L-100 + L-113): index or status mark, title, desc, trailing; highlight; clickable. */
export declare const TaskRow: React.FC<TaskRowProps>;
export default TaskList;
