import * as React from 'react';

/**
 * ATTRUS Kbd (L-469 · L-432) — a keyboard key chip over the canonical `.kbd`
 * (components/inputs.css) plus the sizes and tones in components/kbd.css.
 * Also: `ShortcutHint` (a row of key + label pairs) and the helpers that the
 * `Button shortcut` prop and the `ActionDock` share.
 */

export type KbdTone = 'default' | 'inverse' | 'on-solid';
export type KbdSize = 'sm' | 'md';

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** default: subtle fill on light surfaces · inverse: dark surfaces (the Tooltip key colours) ·
      on-solid: inside a solid fill (primary, danger, success buttons). Default 'default'. */
  tone?: KbdTone;
  /** md 20px (default) · sm 16px. */
  size?: KbdSize;
  /** Several keys pressed together, each in its own centred cell: `keys={['⌘', '↵']}`.
      When set, `children` is ignored. */
  keys?: string[];
}

export const Kbd: React.FC<KbdProps> = ({ tone = 'default', size = 'md', keys, className, children, ...rest }) => {
  const cls = [
    'kbd',
    size === 'sm' ? 'kbd-sm' : '',
    tone !== 'default' ? 'kbd-' + tone : '',
    className || '',
  ].filter(Boolean).join(' ');
  return (
    <kbd className={cls} {...rest}>
      {keys && keys.length ? keys.map((k, i) => <kbd key={i}>{k}</kbd>) : children}
    </kbd>
  );
};

/* ---------- shortcut strings ---------- */

const GLYPHS: Record<string, string> = {
  '⌘': 'Meta', '⌃': 'Control', '⌥': 'Alt', '⇧': 'Shift',
  '↵': 'Enter', '⏎': 'Enter', '⌫': 'Backspace', '⎋': 'Escape', '⇥': 'Tab', '␣': 'Space',
  '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight',
};
const NAMES: Record<string, string> = {
  cmd: 'Meta', command: 'Meta', meta: 'Meta', ctrl: 'Control', control: 'Control',
  alt: 'Alt', opt: 'Alt', option: 'Alt', shift: 'Shift', enter: 'Enter', return: 'Enter',
  esc: 'Escape', escape: 'Escape', tab: 'Tab', space: 'Space', backspace: 'Backspace',
  up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
};

/** Splits a shortcut into the keys to draw: "A" → [A] · "⌘↵" → [⌘, ↵] · "Ctrl+K" → [Ctrl, K]. */
export function splitShortcut(shortcut: string | string[]): string[] {
  if (Array.isArray(shortcut)) return shortcut.filter(Boolean);
  const parts = String(shortcut).trim().length === 1 ? [String(shortcut).trim()] : String(shortcut).split(/\s*\+\s*|\s+/);
  const out: string[] = [];
  parts.filter(Boolean).forEach((p) => {
    const chars = Array.from(p);
    if (chars.length > 1 && chars.some((c) => GLYPHS[c])) out.push(...chars);
    else out.push(p);
  });
  return out;
}

/** The `aria-keyshortcuts` value for a shortcut: "A" → "A" · "⌘↵" → "Meta+Enter" · "↑" → "ArrowUp". */
export function toKeyShortcuts(shortcut: string | string[]): string {
  return splitShortcut(shortcut)
    .map((k) => GLYPHS[k] || NAMES[k.toLowerCase()] || (k.length === 1 ? k.toUpperCase() : k))
    .join('+');
}

/* ---------- ShortcutHint ---------- */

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

/** A line of key + label pairs ("↑ ↓ move · A approve · S snooze") that wraps between pairs,
    never inside one. Arrays in `keys` draw one chip per key; a string draws one chip. */
export const ShortcutHint: React.FC<ShortcutHintProps> = ({ items, size = 'sm', tone = 'default', className, ...rest }) => (
  <ul className={['shortcut-hint', className || ''].filter(Boolean).join(' ')} aria-label={rest['aria-label'] || 'Keyboard shortcuts'} {...rest}>
    {items.map((it, i) => (
      <li key={i} className="shortcut-hint-item">
        <span className="shortcut-hint-keys">
          {(Array.isArray(it.keys) ? it.keys : [it.keys]).map((k, j) => (
            <Kbd key={j} size={size} tone={tone} keys={Array.isArray(it.keys) ? undefined : splitShortcut(k)}>{k}</Kbd>
          ))}
        </span>
        <span className="shortcut-hint-label">{it.label}</span>
      </li>
    ))}
  </ul>
);

export default Kbd;
