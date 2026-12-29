/**
 * VersionCompare contract: the parts arrive compared; each change is marked in
 * text (del / ins + screen reader words), and restore needs a confirmation.
 */
import '@testing-library/jest-dom';
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent } from '@testing-library/react';
import { VersionCompare, type VersionPart, type VersionCompareProps } from '../src/react';

const parts: VersionPart[] = [
  { name: 'Instructions', before: 'old text', after: 'new text', change: 'changed' },
  { name: 'Schedule', before: 'ignored', after: 'daily', change: 'added' },
  { name: 'Events', before: 'weekly', after: 'ignored', change: 'removed' },
  { name: 'Model', after: 'default', change: 'same' },
];
const versions = [{ value: '1', label: 'Version 1' }, { value: '2', label: 'Version 2' }];

const element = (props: Partial<VersionCompareProps> = {}) => (
  <VersionCompare
    title="Compare versions" versions={versions} from="1" to="2"
    onFromChange={() => {}} onToChange={() => {}} parts={parts} {...props}
  />
);
const row = (name: string) => screen.getByRole('rowheader', { name }).closest('tr')!;
const cells = (name: string) => Array.from(row(name).querySelectorAll('td'));

describe('VersionCompare parts', () => {
  it.each([
    ['Instructions', 'Removed: old text', 'Added: new text', 'Changed'],
    ['Schedule', '—Not present', 'Added: daily', 'Added'],
    ['Events', 'Removed: weekly', '—Not present', 'Removed'],
    ['Model', 'default', 'default', 'Same'],
  ])('%s shows both sides and the change', (name, before, after, change) => {
    render(element());
    expect(cells(name).map((c) => c.textContent)).toEqual([before, after, change]);
    const tone = { Changed: 'warning', Added: 'success', Removed: 'danger', Same: 'neutral' }[change]!;
    expect(cells(name)[2].querySelector('.pill')).toHaveClass(tone);
  });

  it('marks with del and ins only what changed', () => {
    render(element());
    const marks = (name: string) => cells(name).slice(0, 2).map((c) => c.querySelector('del, ins')?.tagName ?? null);
    expect(marks('Instructions')).toEqual(['DEL', 'INS']);
    expect(marks('Schedule')).toEqual([null, 'INS']);
    expect(marks('Events')).toEqual(['DEL', null]);
    expect(marks('Model')).toEqual([null, null]);
  });

  it('names the columns after the chosen versions, also for stacked rows', () => {
    render(element({ from: '2', to: '1' }));
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Part', 'Version 2', 'Version 1', 'Change']);
    expect(cells('Model').map((c) => c.dataset.label)).toEqual(['Version 2', 'Version 1', 'Change']);
  });

  it('reports the chosen version', () => {
    const onFromChange = jest.fn();
    const onToChange = jest.fn();
    render(element({ onFromChange, onToChange }));
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '1' } });
    expect(onFromChange).toHaveBeenCalledWith('2');
    expect(onToChange).toHaveBeenCalledWith('1');
  });

  it('only differences hides the same rows through the class and the CSS', () => {
    const { container, rerender } = render(element());
    expect(container.firstChild).not.toHaveClass('is-differences-only');
    rerender(element({ onlyDifferences: true }));
    expect(container.firstChild).toHaveClass('is-differences-only');
    expect(row('Model').dataset.change).toBe('same');
    const css = fs.readFileSync(path.join(__dirname, '../src/components/version-compare.css'), 'utf8');
    expect(css).toMatch(/\.is-differences-only .*tr\[data-change="same"\] \{ display: none !important; \}/);
  });
});

describe('VersionCompare header', () => {
  it('holds the selects and a close button only when asked', () => {
    const onClose = jest.fn();
    const { container, rerender } = render(element());
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    rerender(element({ onClose, loading: true }));
    const header = container.querySelector('.card-header')!;
    expect(header).toContainElement(screen.getByLabelText('From'));
    const close = screen.getByRole('button', { name: 'Close' });
    expect(header).toContainElement(close);
    expect(close).toHaveClass('btn-tertiary');
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('VersionCompare stacked rows', () => {
  // .dt-responsive reverses stacked cells; without this the newer value reads first.
  it('keeps part, older, newer order', () => {
    const css = fs.readFileSync(path.join(__dirname, '../src/components/version-compare.css'), 'utf8');
    expect(css).toMatch(/tr\[data-change\] \{ flex-direction: column !important; \}/);
  });
});

describe('VersionCompare states', () => {
  const same: VersionPart[] = [{ name: 'Model', after: 'default', change: 'same' }];

  it('long and repeated names stay as separate rows with ids', () => {
    const long = 'x'.repeat(2000);
    render(element({ parts: [
      { id: 'a', name: 'Access', before: long, after: '', change: 'changed' },
      { id: 'b', name: 'Access', before: 0, after: 1, change: 'changed' },
    ] }));
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map((r) => r.querySelectorAll('td')[0].textContent)).toEqual(['Removed: ' + long, 'Removed: 0']);
  });

  it.each([
    ['all same, full content', same, false, true],
    ['all same, only differences', same, true, false],
    ['no parts', [], false, false],
  ])('no differences: %s', (_case, given, onlyDifferences, hasTable) => {
    render(element({ parts: given, onlyDifferences }));
    expect(screen.getByRole('status')).toHaveTextContent('No differences between these versions.');
    expect(screen.queryByRole('table') !== null).toBe(hasTable);
  });

  it('says nothing about no differences when there is one', () => {
    render(element());
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('loading hides stale rows and restore', () => {
    render(element({ loading: true, onRestore: () => {} }));
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByText('Confirm restore')).toBeNull();
    expect(screen.getByLabelText('From')).toBeInTheDocument();
  });

  it('error alerts, offers retry and hides rows and restore', () => {
    const onRetry = jest.fn();
    render(element({ error: 'Could not load.', onRetry, onRestore: () => {} }));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load.');
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByText('Confirm restore')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('VersionCompare restore', () => {
  const open = () => {
    const details = document.querySelector('details')!;
    details.open = true;
    return details;
  };

  it('asks first, mentions approval, and closes after confirming', () => {
    const onRestore = jest.fn();
    render(element({ onRestore }));
    const details = document.querySelector('details')!;
    expect(details.open).toBe(false);
    fireEvent.click(screen.getByText('Restore Version 1'));
    expect(onRestore).not.toHaveBeenCalled();
    open();
    expect(details).toHaveTextContent('needs approval');
    const confirm = screen.getByRole('button', { name: 'Confirm restore' });
    confirm.focus();
    fireEvent.click(confirm);
    expect(details.querySelector('summary')).toHaveFocus();
    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(details.open).toBe(false);
  });

  it('drops an open confirmation when the older version changes', () => {
    const { rerender } = render(element({ onRestore: () => {} }));
    open();
    rerender(element({ onRestore: () => {}, from: '2' }));
    expect(document.querySelector('details')!.open).toBe(false);
  });

  it('disabled shows the reason and offers no confirmation', () => {
    render(element({ onRestore: () => {}, restoreDisabledReason: 'A change is waiting for approval.' }));
    const button = screen.getByRole('button', { name: 'Restore Version 1' });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription('A change is waiting for approval.');
    expect(document.querySelector('details')).toBeNull();
  });

  it.each([
    ['all same', [{ name: 'Model', after: 'default', change: 'same' }] as VersionPart[]],
    ['no parts', [] as VersionPart[]],
  ])('offers nothing without differences: %s', (_case, given) => {
    const { rerender } = render(element({ parts: given, onRestore: () => {} }));
    expect(screen.queryByText(/Restore/)).toBeNull();
    rerender(element({ parts: given, restoreDisabledReason: 'A change is waiting for approval.' }));
    expect(screen.queryByText(/Restore|waiting/)).toBeNull();
  });

  it('is absent without onRestore', () => {
    render(element());
    expect(screen.queryByText(/Restore/)).toBeNull();
  });

  it('takes translated labels', () => {
    render(element({ labels: { removed: 'Removido', restore: 'Restaurar' }, onRestore: () => {} }));
    expect(cells('Events')[0].textContent).toBe('Removido: weekly');
    expect(screen.getByText('Restaurar Version 1')).toBeInTheDocument();
  });
});

describe('version-compare.css', () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '../src/components/version-compare.css'), 'utf8');

  it('lets a long version label wrap in the restore button', () => {
    expect(css).toMatch(/\.version-compare-restore \.btn \{[^}]*height: auto;[^}]*white-space: normal;/);
    expect(css).toContain('.version-compare .version-compare-restore .btn { height: auto; min-height: var(--control-h-lg); }');
  });

  it('keeps the lines of a wrapped restore button off its rounded border', () => {
    expect(css).toMatch(/\.version-compare-restore \.btn \{[^}]*padding-block: var\(--space-2\);/);
  });

  it('tints the whole cell when the columns are side by side', () => {
    const wide = css.slice(css.indexOf('@container (min-width: 560.02px)'));
    expect(wide).toContain('.version-compare-cell:has(del) { background: var(--color-feedback-danger-background); }');
    expect(wide).toContain('.version-compare-cell:has(ins) { background: var(--color-feedback-success-background); }');
  });
});
