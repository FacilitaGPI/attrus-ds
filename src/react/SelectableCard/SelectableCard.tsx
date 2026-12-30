import * as React from 'react';

/**
 * ATTRUS SelectableCard — typed wrapper over the canonical `.sel-card`
 * (preview/components/sel-card.css): a card that IS a control.
 *
 * Prefer this over hand-rolling `.card + .radio` in onboarding / KYC /
 * plan-picker flows — that composition reinvents padding, radius and the
 * selected state every time.
 *
 * `multi` switches the marker to a square (checkbox semantics) and renders a
 * checkbox input; the default is radio semantics. Pass `name` to group radios.
 */
export interface SelectableCardProps {
  title: React.ReactNode;
  /** Supporting copy under the title. */
  desc?: React.ReactNode;
  /** Leading index chip — "01", "02"… */
  index?: React.ReactNode;
  /** Leading icon in a 36px tile (32px at size="sm"), accent-subtle ground, accent glyph (L-88).
      Decorative: the card's name stays its title. Without it the card is unchanged. */
  icon?: React.ReactNode;
  /** Above the title (L-96): e.g. <Pill tone="brand" size="sm">Recommended</Pill>. */
  badge?: React.ReactNode;
  /** Where the badge sits (L-198): "top" above the title (default) · "trailing" at the
      right edge, next to the mark. */
  badgePosition?: 'top' | 'trailing';
  /** Leading slot with no tile of its own (L-198): a Flag, a country tile, a logo, an
      icon you style yourself. Top-aligned like the index and icon. */
  lead?: React.ReactNode;
  /** Media across the top of the card (L-198): an illustration or image, full width,
      above the row. Steps and a footer go in children. Decorative: keep alt="" on images. */
  media?: React.ReactNode;
  /** Rich content under the description, after a divider (L-96): a feature list, terms.
      The whole card is a <label>: no links or buttons inside — keep "Learn more" outside. */
  children?: React.ReactNode;
  selected?: boolean;
  onSelect?: (next: boolean) => void;
  /** Radio group name (single-select). */
  name?: string;
  value?: string;
  /** Pick-many: square marker + checkbox input. */
  multi?: boolean;
  disabled?: boolean;
  /** Dense padding + smaller type. */
  size?: 'md' | 'sm';
  /** Radio/checkbox mark position (L-462): "trailing" at the right (default) · "leading"
      at the left, before the index/icon/lead. */
  markPosition?: 'trailing' | 'leading';
  /** Selected treatment (L-462): "tint" brand-tinted ground (default) · "border" the card
      stays on the surface and only the border turns accent. */
  selectedStyle?: 'tint' | 'border';
  /** Dark-surface treatment (hero, permanently-dark onboarding). */
  onInverse?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const SelectableCard: React.FC<SelectableCardProps> = ({
  title,
  desc,
  index,
  icon,
  badge,
  badgePosition = 'top',
  lead,
  media,
  children,
  selected = false,
  onSelect,
  name,
  value,
  multi = false,
  disabled = false,
  size = 'md',
  markPosition = 'trailing',
  selectedStyle = 'tint',
  onInverse = false,
  className,
  style,
}) => {
  const cls = [
    'sel-card',
    size === 'sm' ? 'sel-card-sm' : '',
    multi ? 'sel-card-multi' : '',
    icon != null ? 'has-icon' : '',
    media != null ? 'has-media' : '',
    markPosition === 'leading' ? 'sel-card-mark-leading' : '',
    selectedStyle === 'border' ? 'sel-card-select-border' : '',
    selected ? 'is-selected' : '',
    onInverse ? 'on-inverse' : '',
    className || '',
  ].filter(Boolean).join(' ');

  const trailingBadge = badge != null && badgePosition === 'trailing';
  // The form's own controls (L-20): the hidden input drives them through the same rules
  // as Radio and Checkbox (input:checked ~ mark), so the mark is identical to a form's in
  // every state and theme — whichever side it sits on (L-462).
  const mark = multi ? (
    <span className="check-box" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
    </span>
  ) : (
    <span className="radio-dot" aria-hidden="true" />
  );

  return (
    <label className={cls} style={style} aria-disabled={disabled || undefined}>
      <input
        type={multi ? 'checkbox' : 'radio'}
        name={name}
        value={value}
        checked={selected}
        disabled={disabled}
        onChange={(e) => onSelect?.(e.target.checked)}
      />
      {media != null ? <span className="sel-card-media" aria-hidden="true">{media}</span> : null}
      {markPosition === 'leading' ? mark : null}
      {index != null ? <span className="sel-card-index">{index}</span> : null}
      {icon != null ? <span className="sel-card-icon" aria-hidden="true">{icon}</span> : null}
      {lead != null ? <span className="sel-card-lead">{lead}</span> : null}
      <span className="sel-card-body">
        {badge != null && !trailingBadge ? <span className="sel-card-badge">{badge}</span> : null}
        <span className="sel-card-title">{title}</span>
        {desc != null ? <span className="sel-card-desc">{desc}</span> : null}
        {children != null ? <span className="sel-card-extra">{children}</span> : null}
      </span>
      {trailingBadge ? <span className="sel-card-badge is-trailing">{badge}</span> : null}
      {markPosition === 'leading' ? null : mark}
    </label>
  );
};

export interface SelectableCardGroupProps {
  children?: React.ReactNode;
  /** Auto-fit grid instead of a single column. */
  grid?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const SelectableCardGroup: React.FC<SelectableCardGroupProps> = ({ children, grid = false, className, style }) => (
  <div className={['sel-card-group', grid ? 'is-grid' : '', className || ''].filter(Boolean).join(' ')} style={style} role="group">
    {children}
  </div>
);

export default SelectableCard;
