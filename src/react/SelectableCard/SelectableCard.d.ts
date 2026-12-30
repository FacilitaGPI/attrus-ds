import * as React from 'react';

export interface SelectableCardProps {
  /** Primary line. */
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
  /** Selected state (controlled). */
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
  /** Dark-surface treatment. */
  onInverse?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export declare const SelectableCard: React.FC<SelectableCardProps>;

export interface SelectableCardGroupProps {
  children?: React.ReactNode;
  /** Auto-fit grid instead of a single column. */
  grid?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export declare const SelectableCardGroup: React.FC<SelectableCardGroupProps>;

export default SelectableCard;
