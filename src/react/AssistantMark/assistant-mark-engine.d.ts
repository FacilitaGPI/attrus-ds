export type AssistantMarkState = 'idle' | 'listening' | 'working' | 'streaming' | 'done' | 'error' | 'disabled';
export type AssistantMarkSize = 16 | 24 | 40 | 64;
export declare const ASSISTANT_MARK_STATES: ReadonlyArray<AssistantMarkState>;
export declare const ASSISTANT_MARK_SIZES: ReadonlyArray<AssistantMarkSize>;
/** Opaque handle of one mark. */
export interface AssistantMarkInstance { readonly el: HTMLElement; readonly state: AssistantMarkState; readonly size: AssistantMarkSize; }
export declare function assistantMarkSize(size: number | string): AssistantMarkSize;
export declare function createAssistantMark(
  el: HTMLElement,
  canvas: HTMLCanvasElement,
  options?: { size?: number; state?: AssistantMarkState; reduced?: boolean },
): AssistantMarkInstance;
export declare function setAssistantMarkState(inst: AssistantMarkInstance, state: AssistantMarkState): void;
export declare function setAssistantMarkReduced(inst: AssistantMarkInstance, reduced: boolean): void;
export declare function refreshAssistantMarkColors(inst: AssistantMarkInstance): void;
export declare function destroyAssistantMark(inst: AssistantMarkInstance): void;
/** Non-React consumers: mount on a `.assistant-mark` element (reads data-state / data-size). */
export declare function mountAssistantMark(
  el: HTMLElement,
  options?: { size?: number; state?: AssistantMarkState },
): { setState(state: AssistantMarkState): void; destroy(): void };
