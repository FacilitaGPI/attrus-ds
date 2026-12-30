import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProgressRing } from '../src/react/ProgressRing/ProgressRing';
import { TaskCard } from '../src/react/TaskCard/TaskCard';

describe('ProgressRing', () => {
  it('is decorative without a label and shows value/max', () => {
    const { container } = render(<ProgressRing value={2} max={5} />);
    const ring = container.querySelector('.progress-ring') as HTMLElement;
    expect(ring.getAttribute('aria-hidden')).toBe('true');
    expect(ring.textContent).toBe('2/5');
    expect(ring.style.getPropertyValue('--progress-ring-value')).toBe('40');
  });
  it('is a progressbar with a label', () => {
    render(<ProgressRing value={30} label="Profile" />);
    const bar = screen.getByRole('progressbar', { name: 'Profile' });
    expect(bar.getAttribute('aria-valuenow')).toBe('30');
    expect(bar.textContent).toBe('30%');
  });
  it('hides the fill at zero and has no count when pending', () => {
    const { container, rerender } = render(<ProgressRing value={0} max={4} />);
    expect(container.querySelector('.progress-ring')!.className).toContain('is-empty');
    rerender(<ProgressRing tone="pending" label="Bank review"><svg data-testid="icon" /></ProgressRing>);
    const bar = screen.getByRole('progressbar');
    expect(bar.className).toContain('is-pending');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(screen.getByTestId('icon')).toBeTruthy();
  });
});

describe('TaskCard', () => {
  const steps = [
    { label: 'Company', state: 'done' as const },
    { label: 'Owners', state: 'done' as const },
    { label: 'Documents', state: 'client' as const },
    { label: 'Bank review' },
  ];
  it('renders tone, title, status and the step you are on', () => {
    const { container } = render(
      <TaskCard tone="warning" title="US checking account" status={<span className="pill warning">Your turn</span>} meta="APP-12" description="The bank asked for 2 documents." steps={steps} />,
    );
    const card = container.querySelector('article.task-card') as HTMLElement;
    expect(card.className).toContain('is-warning');
    expect(screen.getByRole('heading', { level: 3, name: 'US checking account' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Step 3 of 4: Documents' })).toBeTruthy();
    expect(Array.from(card.querySelectorAll('.task-card-seg')).map((s) => (s as HTMLElement).dataset.state)).toEqual(['done', 'done', 'client', 'todo']);
    expect(card.querySelector('.task-card-toggle')).toBeNull();
  });
  it('toggles the steps panel and keeps it inert while closed', () => {
    const onOpenChange = jest.fn();
    const { container } = render(
      <TaskCard title="Task" onOpenChange={onOpenChange} labels={{ show: 'Show', hide: 'Hide' }}>
        <p>Full steps</p>
      </TaskCard>,
    );
    const toggle = screen.getByRole('button', { name: 'Show' });
    const panel = container.querySelector('.task-card-reveal') as HTMLElement;
    expect(toggle.getAttribute('aria-controls')).toBe(panel.id);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(panel.hasAttribute('inert')).toBe(true);
    fireEvent.click(toggle);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Hide' }).getAttribute('aria-expanded')).toBe('true');
    expect(panel.hasAttribute('inert')).toBe(false);
  });
});
