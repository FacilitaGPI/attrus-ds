import * as React from 'react';
export type PanelSize = 'sm' | 'md' | 'lg';
export interface PanelProps {
  open: boolean;
  onClose?: () => void;
  /** Width: sm 360 · md 440 (default) · lg 560 — the Drawer's scale. */
  size?: PanelSize;
  /** Mono caps line above the title (type · context). */
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  /** Caption line under the title. */
  subtitle?: React.ReactNode;
  /** Status Pills under the subtitle. */
  pills?: React.ReactNode;
  /** Header link-button to the related page (e.g. "Abrir caso"), left of the ×. */
  headerAction?: React.ReactNode;
  /** Right side of the footer: the main action. */
  footer?: React.ReactNode;
  /** Left side of the footer: the secondary action. */
  footerStart?: React.ReactNode;
  /** MenuItem elements for the footer ⋯ ("More actions"), between the secondary and main actions. Omit to hide the ⋯. */
  moreMenu?: React.ReactNode;
  /** Accessible names. Defaults "More actions" and "Close". */
  moreLabel?: string;
  closeLabel?: string;
  /** Accessible name of the panel. Default: the title, when it is a string. */
  'aria-label'?: string;
  /** Push the page instead of floating over it (default true): sets body[data-panel="open"]
      and --app-panel-w, and any [data-panel-push] container recedes by the panel width (margin-right, so its own
      padding stays). */
  push?: boolean;
  /** Top edge: the end of the top bar. Default 60px (AppTopbar). */
  top?: number | string;
  /** Change it when the content switches (another task): focus returns to the panel, no animation. */
  contentKey?: string;
  children?: React.ReactNode;
  className?: string;
}
/** Side panel for queue screens (L-147): not modal, pushes the page, Drawer anatomy. */
export declare const Panel: React.FC<PanelProps>;
export default Panel;
