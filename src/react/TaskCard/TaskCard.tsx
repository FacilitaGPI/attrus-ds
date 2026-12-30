import * as React from 'react';

/** ATTRUS TaskCard (L-186) — one task in progress as a single strip: a lead (ProgressRing),
    the title with status and meta, one status line, a mini bar with a segment per step
    (done · current · todo · client = waits on the client · waiting = waits on someone else),
    the action at the top right and an optional panel with the full steps that slides open.
    Tone paints a stripe on the left. preview/components/task-card.css */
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

const DEFAULT_LABELS: TaskCardLabels = {
  show: 'Show steps',
  hide: 'Hide steps',
  position: (n, total, label) => `Step ${n} of ${total}: ${label}`,
};
const CHEVRON = (
  <svg className="task-card-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" /></svg>
);

export const TaskCard: React.FC<TaskCardProps> = ({
  title, headingLevel = 3, tone = 'neutral', lead, status, meta, description, steps, actions, children,
  defaultOpen = false, open: openProp, onOpenChange, labels, className, ...rest
}) => {
  const L = { ...DEFAULT_LABELS, ...labels };
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const panelId = React.useId();
  // `inert` keeps the closed panel out of the tab order and the accessibility tree. Set on the
  // node so it works on React 18 (string attribute) and 19 (boolean prop) alike.
  const panelRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = panelRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (!el) return;
    el.inert = !open;
    if (open) el.removeAttribute('inert');
    else el.setAttribute('inert', '');
  }, [open]);
  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  const H = ('h' + headingLevel) as 'h2' | 'h3' | 'h4';
  const hasPanel = children != null && children !== false;

  // The step written under the bar: the first that is not done, or the last one.
  let here = -1;
  if (steps && steps.length) {
    here = steps.findIndex((s) => (s.state ?? 'todo') !== 'done' && (s.state ?? 'todo') !== 'todo');
    if (here < 0) here = steps.findIndex((s) => (s.state ?? 'todo') !== 'done');
    if (here < 0) here = steps.length - 1;
  }

  return (
    <article className={['card', 'task-card', tone !== 'neutral' && 'is-' + tone, className].filter(Boolean).join(' ')} {...rest}>
      <div className="task-card-row">
        {lead != null ? <div className="task-card-lead">{lead}</div> : null}
        <div className="task-card-text">
          <div className="task-card-head">
            <H className="task-card-title">{title}</H>
            {status}
            {meta != null ? <span className="task-card-meta">{meta}</span> : null}
          </div>
          {description != null ? <p className="task-card-desc">{description}</p> : null}
        </div>
        {steps && steps.length ? (
          <div className="task-card-progress" role="img" aria-label={L.position(here + 1, steps.length, steps[here].label)}>
            <span className="task-card-segs">
              {steps.map((s, i) => <span key={i} className="task-card-seg" data-state={s.state ?? 'todo'} />)}
            </span>
            <span className="task-card-progress-label" aria-hidden="true">{steps[here].label}</span>
          </div>
        ) : null}
        {actions != null || hasPanel ? (
          <div className="task-card-actions">
            {actions}
            {hasPanel ? (
              <button type="button" className="btn btn-ghost btn-sm btn-icon task-card-toggle" aria-expanded={open} aria-controls={panelId} aria-label={open ? L.hide : L.show} onClick={toggle}>
                {CHEVRON}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      {hasPanel ? (
        <div ref={panelRef} id={panelId} className="task-card-reveal" data-open={open}>
          <div className="task-card-reveal-inner">
            <div className="task-card-body">{children}</div>
          </div>
        </div>
      ) : null}
    </article>
  );
};

export default TaskCard;
