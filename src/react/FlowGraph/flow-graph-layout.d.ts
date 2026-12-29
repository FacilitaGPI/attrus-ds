export interface FlowGraphBox { id: string; column: number; x: number; y: number; width: number; height: number; }
export interface FlowGraphRoute {
  /** Position in the input `links` (links to unknown ids are left out). */
  index: number;
  from: string;
  to: string;
  /** SVG path data. */
  d: string;
  /** Centre of the label. */
  x: number;
  y: number;
  /** Cut to 12 characters; the step number in the execution variant. */
  label: string;
  labelWidth: number;
  strokeWidth: number;
}
export interface FlowGraphLayout { width: number; height: number; maxZoom: number; nodes: FlowGraphBox[]; links: FlowGraphRoute[]; }
export declare function layoutFlowGraph(
  nodes: ReadonlyArray<{ id: string }>,
  links: ReadonlyArray<{ from: string; to: string; label?: string; weight?: number }>,
  options?: { variant?: 'delegations' | 'execution'; current?: string },
): FlowGraphLayout;
