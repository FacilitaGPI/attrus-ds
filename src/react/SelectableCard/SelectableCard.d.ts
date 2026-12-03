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
