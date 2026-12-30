import * as React from 'react';
import {
  assistantMarkSize,
  createAssistantMark,
  destroyAssistantMark,
  refreshAssistantMarkColors,
  setAssistantMarkReduced,
  setAssistantMarkState,
} from './assistant-mark-engine.js';
import type { AssistantMarkState, AssistantMarkSize } from './assistant-mark-engine.js';

/** ATTRUS AssistantMark (L-473) — the assistant's avatar: a circular field of dots that
    draws a figure per state (a resting wave of three ribbons, microphone, three dots,
    radial wave, check, "!"), revealed by a pulse from the centre. Canvas 2D on one
    shared requestAnimationFrame loop; marks off-screen skip frames and one-shot states
    leave the loop once they settle. Decorative (aria-hidden): the text next to it says
    the state. Under prefers-reduced-motion every state is a still pose.
    Engine: ./assistant-mark-engine.js (also for non-React consumers).
    preview/components/assistant-mark.css */
export type { AssistantMarkState, AssistantMarkSize };
export interface AssistantMarkProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** What the assistant is doing. Default 'idle'. The text next to the mark says it; the mark is aria-hidden. */
  state?: AssistantMarkState;
  /** Diameter in px: 16 · 24 · 40 · 64. Default 40. Figures read at 40 and 64, just at 24; at 16 the field is the brand. */
  size?: AssistantMarkSize;
}

const RM = '(prefers-reduced-motion: reduce)';
function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(RM).matches,
  );
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(RM);
    const on = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

export const AssistantMark: React.FC<AssistantMarkProps> = ({ state = 'idle', size = 40, className, style, ...rest }) => {
  const px = assistantMarkSize(size);
  const elRef = React.useRef<HTMLSpanElement>(null);
  const cvRef = React.useRef<HTMLCanvasElement>(null);
  const instRef = React.useRef<ReturnType<typeof createAssistantMark> | null>(null);
  const reduced = useReducedMotion();
  // The first state and motion preference are read at creation; later ones go through the setters.
  const stateRef = React.useRef(state);
  const reducedRef = React.useRef(reduced);
  stateRef.current = state;
  reducedRef.current = reduced;

  // Build per size (the grid depends on it).
  React.useEffect(() => {
    if (!elRef.current || !cvRef.current) return;
    const inst = createAssistantMark(elRef.current, cvRef.current, { size: px, state: stateRef.current, reduced: reducedRef.current });
    instRef.current = inst;
    // Theme lives on <html data-theme>; colours are tokens, so repaint on flip.
    const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => refreshAssistantMarkColors(inst)) : null;
    mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-product'] });
    return () => {
      mo?.disconnect();
      destroyAssistantMark(inst);
      instRef.current = null;
    };
  }, [px]);

  React.useEffect(() => {
    if (instRef.current) setAssistantMarkState(instRef.current, state);
  }, [state]);

  React.useEffect(() => {
    if (instRef.current) setAssistantMarkReduced(instRef.current, reduced);
  }, [reduced]);

  return (
    <span
      ref={elRef}
      className={['assistant-mark', className].filter(Boolean).join(' ')}
      style={{ ['--assistant-mark-size' as string]: px + 'px', ...style } as React.CSSProperties}
      data-state={state}
      data-size={px}
      aria-hidden="true"
      {...rest}
    >
      <canvas ref={cvRef} />
    </span>
  );
};

export default AssistantMark;
