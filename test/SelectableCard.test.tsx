/**
 * SelectableCard contract: default markup unchanged, trailing badge / lead / media
 * (L-198), leading mark and border-only selection (L-462). Plus the ToggleChip
 * selected tokens the CSS depends on (L-477 / L-478).
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { SelectableCard } from '../src/react/SelectableCard/SelectableCard';

const root = path.join(__dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

describe('SelectableCard', () => {
  test('default: badge on top, mark last, no new classes', () => {
    const { container } = render(<SelectableCard title="A" desc="d" badge={<b>New</b>} />);
    const label = container.querySelector('label')!;
    expect(label.className).toBe('sel-card');
    expect(label.querySelector('.sel-card-body > .sel-card-badge')).not.toBeNull();
    expect(label.lastElementChild!.className).toBe('radio-dot');
  });

  test('L-198: trailing badge sits after the body, before the mark', () => {
    const { container } = render(<SelectableCard title="A" badge={<b>New</b>} badgePosition="trailing" />);
    const label = container.querySelector('label')!;
    expect(label.querySelector('.sel-card-body .sel-card-badge')).toBeNull();
    const kids = Array.from(label.children).map((c) => c.className);
    expect(kids.slice(-3)).toEqual(['sel-card-body', 'sel-card-badge is-trailing', 'radio-dot']);
  });

  test('L-198: lead and media slots', () => {
    const { container } = render(
      <SelectableCard title="A" lead={<img alt="" />} media={<svg data-testid="m" />} />,
    );
    const label = container.querySelector('label')!;
    expect(label.classList.contains('has-media')).toBe(true);
    expect(label.querySelector('.sel-card-lead > img')).not.toBeNull();
    expect(label.querySelector('.sel-card-media')!.getAttribute('aria-hidden')).toBe('true');
  });

  test('L-462: leading mark and border selection', () => {
    const onSelect = jest.fn();
    const { container } = render(
      <SelectableCard title="A" multi markPosition="leading" selectedStyle="border" selected onSelect={onSelect} />,
    );
    const label = container.querySelector('label')!;
    expect(label.classList.contains('sel-card-mark-leading')).toBe(true);
    expect(label.classList.contains('sel-card-select-border')).toBe(true);
    const kids = Array.from(label.children);
    expect(kids[0].tagName).toBe('INPUT');
    expect(kids[1].className).toBe('check-box');
    fireEvent.click(label.querySelector('input')!);
    expect(onSelect).toHaveBeenCalledWith(false);
  });

  test('CSS: sel-card source and preview copy match and carry the new rules', () => {
    const src = read('src/components/sel-card.css');
    expect(read('preview/components/sel-card.css')).toBe(src);
    for (const sel of ['.sel-card-badge.is-trailing', '.sel-card-lead', '.sel-card-media', '.sel-card-select-border']) {
      expect(src).toContain(sel);
    }
  });
});

describe('ToggleChip selected tokens (L-477 / L-478)', () => {
  test('tokens defined for light and dark, used by the pressed state', () => {
    expect(read('src/tokens/color-semantic.css')).toMatch(/--color-chip-selected-bg:\s*var\(--color-background-subtle\)/);
    expect(read('src/tokens/color-semantic.css')).toMatch(/--color-chip-selected-fg:\s*var\(--color-foreground-brand\)/);
    expect(read('src/tokens/theme-dark.css')).toMatch(/--color-chip-selected-bg:\s*var\(--color-accent-subtle\)/);
    expect(read('src/tokens/theme-dark.css')).toMatch(/--color-chip-selected-fg:\s*var\(--color-foreground-accent\)/);
    const css = read('src/components/toggle-chip.css');
    expect(read('preview/components/toggle-chip.css')).toBe(css);
    const on = css.slice(css.indexOf('.toggle-chip[aria-pressed="true"],'));
    expect(on).toMatch(/background: var\(--color-chip-selected-bg\)/);
    expect(on).toMatch(/border-color: var\(--color-border-strong\)/);
    expect(css).not.toMatch(/aria-pressed="true"\][^{]*\{[^}]*--color-brand-border/);
  });
});
