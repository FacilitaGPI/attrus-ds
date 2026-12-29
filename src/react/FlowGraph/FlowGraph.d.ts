import * as React from 'react';
export interface FlowGraphNode {
  id: string;
  name: string;
  /** One line under the name: kind, action, duration. */
  detail?: string;
  status?: 'done' | 'running' | 'error';
  /** Text of the status; defaults to labels.done / running / error. */
  statusLabel?: string;
  /** Runs outside the platform: dashed border, said in text (labels.external). */
  external?: boolean;
}
export interface FlowGraphLink {
  from: string;
  to: string;
  /** Short text on the link (delegations). The execution variant shows the step number. */
  label?: string;
  /** Said by screen readers, the tooltip and the list. */
  description?: string;
  /** Relative volume; sets the thickness. */
  weight?: number;
  error?: boolean;
}
export interface FlowGraphLabels {
  view: string; list: string; graph: string;
  zoom: string; zoomIn: string; zoomOut: string; fit: string;
  current: string; external: string;
  done: string; running: string; error: string;
  weight: string; to: string; step: string; empty: string;
}
export interface FlowGraphProps {
  nodes: FlowGraphNode[];
  links: FlowGraphLink[];
  /** delegations (default): columns by distance from `current`, callers left, callees right. execution: left to right, numbered links. */
  variant?: 'delegations' | 'execution';
  current?: string;
  /** Selected node, to keep a timeline in step. */
  selected?: string;
  /** Enter, Space or click on a node, in the graph or the list. */
  onSelect?: (id: string) => void;
  /** Content of the side panel (a Drawer) opened by a node. Without it no panel opens. */
  renderPanel?: (node: FlowGraphNode) => React.ReactNode;
  /** Visible texts; English by default. */
  labels?: Partial<FlowGraphLabels>;
  'aria-label': string;
  className?: string;
}
/** A small directed graph with zoom, keyboard access and an equivalent list. */
export declare const FlowGraph: React.FC<FlowGraphProps>;
export default FlowGraph;
