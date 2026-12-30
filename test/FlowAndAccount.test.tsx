/** L-452 (flow pieces) and L-459 (account details). */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Wizard, WizardSummary, DraftStatus } from '../src/react/Wizard/Wizard';
import { AppFooter } from '../src/react/AppFooter/AppFooter';
import { AccountDetails } from '../src/react/AccountDetails/AccountDetails';
import * as barrel from '../src/react';

const steps = [
  { key: 'a', label: 'Company', state: 'done' as const },
  { key: 'b', label: 'People', state: 'current' as const },
  { key: 'c', label: 'Review', state: 'todo' as const },
];

it('exports the new pieces from the barrel', () => {
  ['WizardSummary', 'DraftStatus', 'AppFooter', 'AccountDetails'].forEach((name) =>
    expect(typeof (barrel as Record<string, unknown>)[name]).toBe('function'),
  );
});

describe('WizardSummary', () => {
  it('renders meta, progress, steps, items, note and actions in order', () => {
    const onStepClick = jest.fn();
    const { container } = render(
      <WizardSummary
        title="Your application"
        meta="Step 2 of 3"
        progress={33}
        progressLabel="33% complete"
        steps={steps}
        onStepClick={onStepClick}
        items={[{ label: 'Name', value: '' }]}
        note="Saved as you go."
        actions={<button type="button">Save and finish later</button>}
      />,
    );
    const aside = screen.getByRole('complementary', { name: 'Your application' });
    expect(Array.from(aside.children).map((el) => el.className.split(' ')[0])).toEqual([
      'wizard-summary-head', 'wizard-summary-progress', 'stepper', 'wizard-summary-list', 'wizard-summary-note', 'wizard-summary-actions',
    ]);
    expect(screen.getByText('Step 2 of 3').className).toBe('wizard-summary-meta');
    const bar = screen.getByRole('progressbar', { name: '33% complete' });
    expect(bar.getAttribute('aria-valuenow')).toBe('33');
    expect(container.querySelector('.stepper.is-vertical.is-compact.is-wrap')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Company/ }));
    expect(onStepClick).toHaveBeenCalledWith('a');
    expect(screen.queryByRole('button', { name: /Review/ })).toBeNull();
    expect(container.querySelector('dd.is-empty')?.textContent).toBe('—');
  });

  it('keeps the plain title without meta, and no dock button without dock', () => {
    const { container } = render(<WizardSummary items={[{ label: 'Name', value: 'Ada' }]} />);
    expect(container.querySelector('aside > h2.wizard-summary-title')?.textContent).toBe('Summary');
    expect(container.querySelector('.wizard-summary-fab')).toBeNull();
    expect(container.querySelector('.is-docked')).toBeNull();
  });

  it('docks: the button opens and closes the sheet, Esc and the scrim close it, focus returns', () => {
    const { container } = render(<WizardSummary dock items={[{ label: 'Name', value: 'Ada' }]} />);
    const aside = container.querySelector('aside')!;
    const fab = screen.getByRole('button', { name: 'Show summary' });
    expect(aside.classList.contains('is-docked')).toBe(true);
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(fab.getAttribute('aria-controls')).toBe(aside.id);
    // Not focused on mount.
    expect(document.activeElement).toBe(document.body);

    fireEvent.click(fab);
    expect(aside.classList.contains('is-open')).toBe(true);
    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(fab.getAttribute('aria-label')).toBe('Hide summary');
    expect(document.activeElement).toBe(aside);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(aside.classList.contains('is-open')).toBe(false);
    expect(document.activeElement).toBe(fab);

    fireEvent.click(fab);
    fireEvent.click(container.querySelector('.wizard-summary-scrim')!);
    expect(aside.classList.contains('is-open')).toBe(false);
    expect(container.querySelector('.wizard-summary-scrim')).toBeNull();
  });
});

describe('Wizard with the flow pieces', () => {
  const base = {
    steps,
    title: 'Who are the people?',
    onContinue: jest.fn(),
  };

  it('puts the status line above the title', () => {
    render(<Wizard {...base} status={<DraftStatus />} />);
    const status = screen.getByRole('status');
    expect(status.nextElementSibling?.tagName).toBe('H2');
  });

  it('docks the built-in summary with summaryDock', () => {
    const { container } = render(<Wizard {...base} summary={[{ label: 'Name', value: 'Ada' }]} summaryDock />);
    expect(container.querySelector('.wizard > aside.wizard-summary.is-docked')).toBeTruthy();
    expect(container.querySelector('.wizard > .wizard-summary-fab')).toBeTruthy();
  });

  it('uses a custom aside in place of the built-in summary, and drops it once sent', () => {
    const view = render(
      <Wizard {...base} summary={[{ label: 'Name', value: 'Ada' }]} aside={<WizardSummary title="Progress" progress={50} />} />,
    );
    expect(screen.getByRole('complementary', { name: 'Progress' })).toBeTruthy();
    expect(screen.queryByText('Name')).toBeNull();
    view.rerender(<Wizard {...base} sent aside={<WizardSummary title="Progress" progress={50} />} />);
    expect(screen.queryByRole('complementary')).toBeNull();
  });
});

describe('DraftStatus', () => {
  it('has a default line per state and a status role', () => {
    const { rerender } = render(<DraftStatus />);
    expect(screen.getByRole('status').textContent).toBe('Draft · saved automatically');
    expect(screen.getByRole('status').className).toBe('draft-status');
    rerender(<DraftStatus state="saving" />);
    expect(screen.getByRole('status').className).toBe('draft-status is-saving');
    expect(screen.getByRole('status').textContent).toBe('Saving draft…');
    rerender(<DraftStatus state="error">Could not save</DraftStatus>);
    expect(screen.getByRole('status').className).toBe('draft-status is-error');
    expect(screen.getByRole('status').textContent).toBe('Could not save');
  });
});

describe('AppFooter', () => {
  it('renders the note and a named nav of links; external ones open in a new tab and say so', () => {
    render(
      <AppFooter
        note="© 2026 ATTRUS"
        end
        links={[
          { label: 'Terms', href: '/terms' },
          { label: 'Privacy', href: 'https://example.invalid/privacy', external: true },
        ]}
      />,
    );
    const footer = screen.getByRole('contentinfo');
    expect(footer.className).toBe('app-footer is-end');
    expect(screen.getByRole('navigation', { name: 'Legal' })).toBeTruthy();
    const terms = screen.getByRole('link', { name: 'Terms' });
    expect(terms.getAttribute('target')).toBeNull();
    const privacy = screen.getByRole('link', { name: 'Privacy (opens in a new tab)' });
    expect(privacy.getAttribute('target')).toBe('_blank');
    expect(privacy.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('renders no nav without links', () => {
    render(<AppFooter note="© 2026 ATTRUS" />);
    expect(screen.queryByRole('navigation')).toBeNull();
  });
});

describe('AccountDetails', () => {
  const writeText = jest.fn(() => Promise.resolve());
  beforeEach(() => {
    writeText.mockClear();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  const items = [
    { key: 'account', label: 'Account number', value: '••••4821', copyValue: '000123454821' },
    { key: 'routing', label: 'Routing', value: '026073150' },
  ];

  it('copies the full value of an item, marks the button and announces it', async () => {
    const onCopy = jest.fn();
    render(<AccountDetails items={items} onCopy={onCopy} />);
    const btn = screen.getByRole('button', { name: 'Copy Account number' });
    await act(async () => { fireEvent.click(btn); });
    expect(writeText).toHaveBeenCalledWith('000123454821');
    expect(onCopy).toHaveBeenCalledWith('000123454821', 'account');
    expect(btn.className).toContain('is-copied');
    expect(screen.getByRole('status').textContent).toBe('Copied');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Copy Routing' })); });
    expect(writeText).toHaveBeenLastCalledWith('026073150');
  });

  it('shows a pending value with nothing to copy and disables Copy all', () => {
    const { container } = render(
      <AccountDetails items={[items[0], { key: 'routing', label: 'Routing', value: '' }]} copyAll={{ text: 'all' }} />,
    );
    expect(container.querySelector('.account-detail-value.is-pending')?.textContent).toBe('——');
    expect(screen.queryByRole('button', { name: 'Copy Routing' })).toBeNull();
    expect((screen.getByRole('button', { name: 'Copy all details' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('copies everything with Copy all', async () => {
    render(<AccountDetails items={items} copyAll={{ text: 'Holder: ACME\nRouting: 026073150', label: 'Copy all' }} />);
    const all = screen.getByRole('button', { name: 'Copy all' });
    expect((all as HTMLButtonElement).disabled).toBe(false);
    await act(async () => { fireEvent.click(all); });
    expect(writeText).toHaveBeenCalledWith('Holder: ACME\nRouting: 026073150');
  });
});
