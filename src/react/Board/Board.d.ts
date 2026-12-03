import * as React from 'react';
export interface BoardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the board region. */
  label?: string;
}
export interface BoardColumnProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Stage number, shown in mono before the title, e.g. "01". */
  index?: React.ReactNode;
  title: React.ReactNode;
  count?: number | string;
  /** Line under the title, e.g. "4 parados · limite 10 d". */
  meta?: React.ReactNode;
  /** Paint the meta line as a warning (stalled clients over the limit). */
  metaTone?: 'default' | 'warning' | 'danger';
  /** Footer link, e.g. "ver todos (58) na lista →". */
  footer?: React.ReactNode;
  footerHref?: string;
  onFooterClick?: () => void;
  /** BoardCard elements. */
  children?: React.ReactNode;
}
export interface BoardCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  /** ISO code: renders the Flag. */
  country?: string;
  /** Text beside the flag. Default: the code. */
  countryLabel?: React.ReactNode;
  /** Days in the current stage. With limitDays, draws the time line (ProgressBar). */
  days?: number;
  limitDays?: number;
  /** Text of the time line. Default "{days} d / {limitDays} d". */
  daysLabel?: React.ReactNode;
  /** Situation pills (Pill elements). */
  pills?: React.ReactNode[];
  /** Owner: an Avatar, or initials. */
  owner?: React.ReactNode;
  /** Card opens a client: renders as a link. */
  href?: string;
  /** Read-only board: cards never drag. A click handler makes the card a button. */
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}
/** Horizontal container of BoardColumns; scrolls sideways when they do not fit. */
export declare const Board: React.FC<BoardProps>;
/** One stage of a read-only board (L-59): number, name, count, meta, cards, footer link. */
export declare const BoardColumn: React.FC<BoardColumnProps>;
/** Client card: title, country, time in stage (ProgressBar), pills, owner. Never draggable. */
export declare const BoardCard: React.FC<BoardCardProps>;
export default Board;
