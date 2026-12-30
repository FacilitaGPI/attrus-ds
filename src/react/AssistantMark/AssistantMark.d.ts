import * as React from 'react';
import type { AssistantMarkState, AssistantMarkSize } from './assistant-mark-engine.js';
export type { AssistantMarkState, AssistantMarkSize };
export interface AssistantMarkProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** What the assistant is doing. Default 'idle'. The text next to the mark says it; the mark is aria-hidden. */
  state?: AssistantMarkState;
  /** Diameter in px: 16 · 24 · 40 · 64. Default 40. Figures read at 40 and 64, just at 24; at 16 the field is the brand. */
  size?: AssistantMarkSize;
}
export declare const AssistantMark: React.FC<AssistantMarkProps>;
export default AssistantMark;
