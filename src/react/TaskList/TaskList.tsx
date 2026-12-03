import * as React from 'react';

/** ATTRUS TaskList + TaskRow (L-100 + L-113) — one bordered list for task panels and
    verification checklists. A row has a leading column (mono index or a status mark),
    title + optional description, and a trailing slot (Pill, Button sm, short text).
    highlight paints the row that needs attention (warn = your turn, info = with ATTRUS);
    state="current" turns warn on and sets aria-current="step". A row with href/onClick is
    one link/button with a chevron. Works inside .surface-navy through the inverse context.
    preview/components/task-list.css */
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

const cx = (...a: Array<string | false | undefined | null>) => a.filter(Boolean).join(' ');
const CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>;
const EXT = <svg className="task-row-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>;
const CHEV = <svg className="task-row-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>;

export const TaskList: React.FC<TaskListProps> = ({ label, className, children, ...rest }) => (
  <ol className={cx('task-list', className)} aria-label={label} {...rest}>{children}</ol>
);

export const TaskRow: React.FC<TaskRowProps> = ({ index, state, title, desc, trailing, highlight, href, onClick, doneLabel = 'completed', external = false, externalLabel = 'opens in a new tab', className, ...rest }) => {
  const hl = highlight ?? (state === 'current' ? 'warn' : 'none');
  const clickable = !!(href || onClick);
  const lead = state ? (
    <span className={'task-row-mark is-' + state} aria-hidden={state !== 'done' ? true : undefined}>
      {state === 'done' ? <React.Fragment>{CHECK}<span className="sr-only">{doneLabel}</span></React.Fragment> : null}
    </span>
  ) : index != null ? <span className="task-row-index">{index}</span> : null;
  const body = (
    <React.Fragment>
      {lead}
      <span className="task-row-text"><span className="task-row-title">{title}</span>{desc != null ? <span className="task-row-desc">{desc}</span> : null}{external && href ? <span className="sr-only">{' (' + externalLabel + ')'}</span> : null}</span>
      {trailing != null ? <span className="task-row-trailing">{trailing}</span> : null}
      {clickable ? (external && href ? EXT : CHEV) : null}
    </React.Fragment>
  );
  const cls = cx('task-row', !lead && 'no-lead', hl !== 'none' && 'is-' + hl, clickable && 'is-link', trailing == null && !clickable && 'no-trailing', className);
  return (
    <li className="task-list-item" aria-current={state === 'current' ? 'step' : undefined}>
      {href ? <a className={cls} href={href} onClick={onClick as any} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...(rest as any)}>{body}</a>
        : onClick ? <button type="button" className={cls} onClick={onClick as any} {...(rest as any)}>{body}</button>
        : <div className={cls} {...rest}>{body}</div>}
    </li>
  );
};

export default TaskList;
