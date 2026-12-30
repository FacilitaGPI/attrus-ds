import * as React from 'react';
import fs from 'fs';
import path from 'path';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Kbd, ShortcutHint, Button, splitShortcut, toKeyShortcuts } from '../src/react';

describe('Kbd (L-469)', () => {
  it('renders the canonical .kbd with size and tone classes', () => {
    const { container, rerender } = render(<Kbd>A</Kbd>);
    const k = container.querySelector('kbd') as HTMLElement;
    expect(k).toHaveClass('kbd');
    expect(k.className).toBe('kbd');
    expect(k).toHaveTextContent('A');
    rerender(<Kbd size="sm" tone="inverse">A</Kbd>);
    expect(container.querySelector('kbd')).toHaveClass('kbd', 'kbd-sm', 'kbd-inverse');
    rerender(<Kbd tone="on-solid">A</Kbd>);
    expect(container.querySelector('kbd')).toHaveClass('kbd-on-solid');
  });

  it('draws one cell per key with `keys`', () => {
    const { container } = render(<Kbd keys={['⌘', '↵']} />);
    expect(container.querySelectorAll('kbd.kbd > kbd')).toHaveLength(2);
  });

  it.each([
    ['A', ['A'], 'A'],
    ['a', ['a'], 'A'],
    ['?', ['?'], '?'],
    ['⌘↵', ['⌘', '↵'], 'Meta+Enter'],
    ['Ctrl+K', ['Ctrl', 'K'], 'Control+K'],
    ['Esc', ['Esc'], 'Escape'],
    ['↑', ['↑'], 'ArrowUp'],
    ['+', ['+'], '+'],
  ])('shortcut %p → keys %p, aria %p', (s, keys, aria) => {
    expect(splitShortcut(s)).toEqual(keys);
    expect(toKeyShortcuts(s)).toBe(aria);
  });
});

describe('Button shortcut (N-07)', () => {
  it('draws the Kbd after the label and sets aria-keyshortcuts; the name stays the label', () => {
    render(<Button variant="secondary" shortcut="R">Request changes</Button>);
    const b = screen.getByRole('button', { name: 'Request changes' });
    expect(b).toHaveAttribute('aria-keyshortcuts', 'R');
    const k = b.querySelector('.btn-kbd') as HTMLElement;
    expect(k).toHaveClass('kbd');
    expect(k).toHaveAttribute('aria-hidden', 'true');
    expect(k.className).not.toMatch(/kbd-on-solid|kbd-inverse/);
    expect(b.lastElementChild).toBe(k);
  });

  it.each([
    ['primary', 'kbd-on-solid'], ['danger', 'kbd-on-solid'], ['success', 'kbd-on-solid'],
  ] as const)('%s uses the on-solid tone', (variant, cls) => {
    render(<Button variant={variant} shortcut="A">Go</Button>);
    expect(screen.getByRole('button').querySelector('.btn-kbd')).toHaveClass(cls);
  });

  it('onInverse uses the inverse tone; xs uses the small chip', () => {
    render(<><Button variant="ghost" onInverse shortcut="S">Snooze</Button><Button size="xs" variant="secondary" shortcut="S">Mini</Button></>);
    expect(screen.getByRole('button', { name: 'Snooze' }).querySelector('.btn-kbd')).toHaveClass('kbd-inverse');
    expect(screen.getByRole('button', { name: 'Mini' }).querySelector('.btn-kbd')).toHaveClass('kbd-sm');
  });

  it('keeps aria-keyshortcuts with disabledReason; no chip and no attribute without shortcut', () => {
    render(<><Button disabledReason="Missing note" shortcut="A">Approve</Button><Button>Plain</Button></>);
    expect(screen.getByRole('button', { name: /Approve/ })).toHaveAttribute('aria-keyshortcuts', 'A');
    const plain = screen.getByRole('button', { name: 'Plain' });
    expect(plain).not.toHaveAttribute('aria-keyshortcuts');
    expect(plain.querySelector('.kbd')).toBeNull();
  });

  it('a consumer aria-keyshortcuts wins', () => {
    render(<Button shortcut="⌘↵" aria-keyshortcuts="Control+Enter">Send</Button>);
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('aria-keyshortcuts', 'Control+Enter');
  });
});

describe('ShortcutHint (L-469)', () => {
  it('renders one list item per pair, keys as small chips', () => {
    render(<ShortcutHint items={[{ keys: ['↑', '↓'], label: 'move' }, { keys: 'A', label: 'approve' }]} />);
    const list = screen.getByRole('list', { name: 'Keyboard shortcuts' });
    expect(list).toHaveClass('shortcut-hint');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].querySelectorAll('.kbd.kbd-sm')).toHaveLength(2);
    expect(items[1]).toHaveTextContent('Aapprove');
  });
});

describe('catalog', () => {
  const read = (f: string) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  it.each(['kbd', 'action-dock'])('%s has a page, a card in both catalogs, CSS in both places and a README entry', (page) => {
    expect(fs.existsSync(path.join(__dirname, '../preview', page + '.html'))).toBe(true);
    ['preview/index.html', 'preview/components.html'].forEach((f) => {
      const doc = new DOMParser().parseFromString(read(f), 'text/html');
      expect([f, doc.querySelectorAll(`a.ds-card[href="${page}.html"]`).length]).toEqual([f, 1]);
    });
    expect(read(`src/components/${page}.css`)).toBe(read(`preview/components/${page}.css`));
    expect(read('README.md').split('Available component stylesheets:')[1].split('###')[0]).toContain('`' + page + '`');
  });
});
