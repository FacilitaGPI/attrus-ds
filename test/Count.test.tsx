/**
 * L-174 · Button / TopbarControl `count` corner badge.
 * L-184 · Tabs `countTone` on the count chip.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Button } from '../src/react/Button/Button';
import { TopbarControl } from '../src/react/AppTopbar/AppTopbar';
import { Tabs } from '../src/react/Tabs/Tabs';

describe('Button count (L-174)', () => {
  it('renders no badge by default', () => {
    const { container } = render(<Button>Request</Button>);
    expect(container.querySelector('.btn-count')).toBeNull();
    expect(container.querySelector('.btn')!.className).not.toContain('has-count');
  });

  it('renders the badge inside the button and names it with the text', () => {
    const { container } = render(<Button variant="secondary" count={3}>Request</Button>);
    const btn = screen.getByRole('button', { name: 'Request 3' });
    expect(btn.className).toContain('has-count');
    expect(container.querySelector('.btn > .btn-count')!.textContent).toBe('3');
  });

  it('aria-label wins for icon-only', () => {
    render(<Button iconOnly aria-label="Request, 3 items" count={3} icon={<svg />} />);
    expect(screen.getByRole('button', { name: 'Request, 3 items' })).toBeTruthy();
  });

  it('keeps the badge with disabledReason', () => {
    const { container } = render(<Button count={0} disabledReason="Nothing to send">Send</Button>);
    expect(container.querySelector('.btn.has-count > .btn-count')!.textContent).toBe('0');
  });
});

describe('TopbarControl count (L-174)', () => {
  it('renders the shared badge', () => {
    const { container } = render(<TopbarControl count="12">Request</TopbarControl>);
    expect(container.querySelector('.tb-control.has-count > .btn-count')!.textContent).toBe('12');
  });
});

describe('Tabs countTone (L-184)', () => {
  const items = [
    { key: 'a', label: 'Active', count: 12 },
    { key: 'f', label: 'Frozen', count: 2, countTone: 'danger' as const },
    { key: 'n', label: 'Neutral', count: 1, countTone: 'neutral' as const },
  ];
  it('adds the tone class only for non-neutral tones', () => {
    const { container } = render(<Tabs items={items} value="a" animated={false} />);
    const counts = container.querySelectorAll('.tab-count');
    expect(counts[0].className).toBe('tab-count');
    expect(counts[1].className).toBe('tab-count is-danger');
    expect(counts[2].className).toBe('tab-count');
  });
});
