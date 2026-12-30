import * as React from 'react';

export type KbdTone = 'default' | 'inverse' | 'on-solid';
export type KbdSize = 'sm' | 'md';

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** default: subtle fill on light surfaces · inverse: dark surfaces (the Tooltip key colours) ·
      on-solid: inside a solid fill (primary, danger, success buttons). Default 'default'. */
  tone?: KbdTone;
  /** md 20px (default) · sm 16px. */
  size?: KbdSize;
  /** Several keys pressed together, each in its own centred cell. When set, `children` is ignored. */
  keys?: string[];
}

/** Keyboard key chip (L-469 · L-432) — `.kbd`. */
export declare const Kbd: React.FC<KbdProps>;
export default Kbd;

/** Splits a shortcut into the keys to draw: "A" → [A] · "⌘↵" → [⌘, ↵] · "Ctrl+K" → [Ctrl, K]. */
export declare function splitShortcut(shortcut: string | string[]): string[];
/** The `aria-keyshortcuts` value: "A" → "A" · "⌘↵" → "Meta+Enter" · "↑" → "ArrowUp". */
export declare function toKeyShortcuts(shortcut: string | string[]): string;

export interface ShortcutHintItem {
  /** The key(s): "A", "⌘↵", ['↑', '↓'] (each drawn as its own chip). */
  keys: string | string[];
  /** What the key does — "approve", "move". */
  label: React.ReactNode;
}

export interface ShortcutHintProps extends React.HTMLAttributes<HTMLUListElement> {
  items: ShortcutHintItem[];
  /** Chip size. Default 'sm'. */
  size?: KbdSize;
  tone?: KbdTone;
  /** Names the list for assistive tech. Default "Keyboard shortcuts". */
  'aria-label'?: string;
}

/** A line of key + label pairs that wraps between pairs, never inside one (L-469). */
export declare const ShortcutHint: React.FC<ShortcutHintProps>;
