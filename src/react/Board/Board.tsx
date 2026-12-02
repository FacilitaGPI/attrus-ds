import * as React from 'react';
import { Flag, ProgressBar } from '../Atoms/Atoms';

/** ATTRUS Board (L-59) — read-only stage board: one BoardColumn per stage (number, name,
    count, meta, cards, footer) holding BoardCards (title, country, time in stage, pills,
    owner). Cards do not drag. The board scrolls sideways when the columns do not fit
    (preview/components/board.css .board). */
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

const cx = (...a: Array<string | false | undefined | null>) => a.filter(Boolean).join(' ');

export const Board: React.FC<BoardProps> = ({ label, className, children, ...rest }) => (
  <div className={cx('board', className)} role="region" aria-label={label} tabIndex={0} {...rest}>{children}</div>
);

export const BoardColumn: React.FC<BoardColumnProps> = ({ index, title, count, meta, metaTone = 'default', footer, footerHref, onFooterClick, className, children, ...rest }) => (
  <section className={cx('board-col', className)} {...rest}>
    <header className="board-col-head">
      <div className="board-col-title">
        {index != null ? <span className="board-col-idx chart-num">{index}</span> : null}
        <h3>{title}</h3>
        {count != null ? <span className="board-col-count chart-num">{count}</span> : null}
      </div>
      {meta != null ? <div className={cx('board-col-meta', metaTone !== 'default' && 'is-' + metaTone)}>{meta}</div> : null}
    </header>
    <div className="board-col-cards">{children}</div>
    {footer != null ? (
      footerHref ? <a className="board-col-foot" href={footerHref} onClick={onFooterClick}>{footer}</a>
      : onFooterClick ? <button type="button" className="board-col-foot" onClick={onFooterClick}>{footer}</button>
      : <div className="board-col-foot">{footer}</div>
    ) : null}
  </section>
);

export const BoardCard: React.FC<BoardCardProps> = ({ title, country, countryLabel, days, limitDays, daysLabel, pills, owner, href, onClick, className, ...rest }) => {
  const late = days != null && limitDays != null && days > limitDays;
  const body = (
    <React.Fragment>
      <span className="board-card-title">{title}</span>
      {country ? <span className="board-card-country"><Flag country={country} size={14} />{countryLabel ?? country.toUpperCase()}</span> : null}
      {days != null && limitDays ? (
        <span className="board-card-time">
          <ProgressBar value={Math.min(100, (days / limitDays) * 100)} tone={late ? 'danger' : days / limitDays >= 0.75 ? 'warning' : 'brand'} size="sm" aria-hidden="true" />
          <span className={cx('board-card-days', 'chart-num', late && 'is-late')}>{daysLabel ?? days + ' d / ' + limitDays + ' d'}</span>
        </span>
      ) : null}
      {(pills && pills.length) || owner != null ? (
        <span className="board-card-foot">
          <span className="board-card-pills">{(pills || []).map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>)}</span>
          {owner != null ? (typeof owner === 'string' ? <span className="board-card-owner" aria-label={owner}>{owner}</span> : owner) : null}
        </span>
      ) : null}
    </React.Fragment>
  );
  if (href) return <a className={cx('board-card', 'is-link', className)} href={href} onClick={onClick as any} {...(rest as any)}>{body}</a>;
  if (onClick) return <button type="button" className={cx('board-card', 'is-link', className)} onClick={onClick as any} {...(rest as any)}>{body}</button>;
  return <article className={cx('board-card', className)} {...rest}>{body}</article>;
};

export default Board;
