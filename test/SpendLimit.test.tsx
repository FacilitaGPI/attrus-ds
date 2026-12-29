import * as React from 'react';
import fs from 'fs';
import path from 'path';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { SpendLimit, Input, Combobox } from '../src/react';

const view = (props: Partial<React.ComponentProps<typeof SpendLimit>> = {}) =>
  render(<SpendLimit title="Monthly limit" spent={8} limit={20} alertAt={80} {...props} />);

const root = (c: HTMLElement) => c.querySelector('.spend-limit') as HTMLElement;
const pill = (c: HTMLElement) => c.querySelector('.pill') as HTMLElement;
const bar = () => screen.getByRole('progressbar', { name: 'Monthly limit' });

describe('SpendLimit', () => {
  it.each([
    [0, 'below', 'success', 'Within the limit', 0],
    [15.99, 'below', 'success', 'Within the limit', 79],
    [16, 'alert', 'warning', 'Alert threshold passed', 80],
    [19.99, 'alert', 'warning', 'Alert threshold passed', 99],
    [20, 'over', 'danger', 'Limit reached', 100],
    [20.01, 'over', 'danger', 'Above the limit', 100],
    [500, 'over', 'danger', 'Above the limit', 100],
  ])('spend %p of 20', (spent, state, tone, status, now) => {
    const { container } = view({ spent });
    expect(root(container)).toHaveClass('card', 'spend-limit', 'is-' + state);
    expect(pill(container)).toHaveClass(tone);
    expect(pill(container)).toHaveTextContent(status);
    expect(bar()).toHaveAttribute('aria-valuenow', String(now));
    expect(bar().getAttribute('aria-valuetext')).toContain(status);
  });

  it('keeps the real percentage in text and in the bar geometry above 100%', () => {
    const { container } = view({ spent: 26 });
    expect(screen.getByText('Spent $26.00 of $20.00 (130%). Alert at 80%.')).toBeInTheDocument();
    expect(bar().style.getPropertyValue('--spend-pct')).toBe('130');
    expect(bar().style.getPropertyValue('--alert-pct')).toBe('80');
    expect(container.querySelector('.spend-limit-mark.is-alert')).not.toBeNull();
    expect(container.querySelector('.spend-limit-mark.is-limit')).not.toBeNull();
  });

  it('never leaves the ARIA range, whatever the numbers', () => {
    for (const spent of [-5, 0, 0.001, 1, 57, 99.999, 100, 101, 1e12, NaN, Infinity]) {
      for (const limit of [0.01, 1, 33, 100, 1e9]) {
        const { unmount } = view({ spent, limit });
        const now = Number(bar().getAttribute('aria-valuenow'));
        expect(Number.isInteger(now)).toBe(true);
        expect(now).toBeGreaterThanOrEqual(0);
        expect(now).toBeLessThanOrEqual(100);
        expect(bar().getAttribute('aria-valuetext')).not.toMatch(/NaN|Infinity|-\$/);
        unmount();
      }
    }
  });

  it('does not lose a percent to float noise', () => {
    view({ spent: 0.29, limit: 1 });
    expect(bar()).toHaveAttribute('aria-valuenow', '29');
  });

  it.each([null, undefined, 0, -1, NaN, Infinity])('limit %p means no limit: text, no bar', (limit) => {
    const { container } = view({ limit: limit as number });
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(root(container)).toHaveClass('is-none');
    expect(pill(container)).toHaveClass('neutral');
    expect(pill(container)).toHaveTextContent('No limit set');
    expect(screen.getByText('Spent $8.00. There is no limit.')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/Alert at|%/);
  });

  it('alert at 100%: below until the limit, then over, never "alert"', () => {
    const { container, rerender } = view({ spent: 19.99, alertAt: 100 });
    expect(root(container)).toHaveClass('is-below');
    for (const spent of [20, 25]) {
      rerender(<SpendLimit title="Monthly limit" spent={spent} limit={20} alertAt={100} />);
      expect(root(container)).toHaveClass('is-over');
    }
    expect(container.textContent).toContain('Alert at 100%.');
    expect(container.querySelector('.spend-limit-mark.is-alert')).not.toBeNull();
  });

  it.each([null, undefined, 0, -10, 101, NaN])('alertAt %p: no alert mark, state or text', (alertAt) => {
    const { container } = view({ spent: 19, alertAt: alertAt as number });
    expect(root(container)).toHaveClass('is-below');
    expect(container.querySelector('.spend-limit-mark.is-alert')).toBeNull();
    expect(container.textContent).not.toContain('Alert at');
  });

  it('takes translated labels and an amount format, keeping the other defaults', () => {
    const { container } = view({
      spent: 30,
      formatAmount: (n) => 'US$ ' + n,
      labels: { over: 'Limit passed, service stays on' },
    });
    expect(pill(container)).toHaveTextContent('Limit passed, service stays on');
    expect(container.textContent).toContain('Spent US$ 30 of US$ 20 (150%).');
  });

  it('places the composed Input and Combobox under the bar, still usable', () => {
    const onLimit = jest.fn();
    const onAction = jest.fn();
    const { container } = view({
      children: (
        <>
          <Input label="Monthly limit (USD)" type="number" defaultValue={20} onChange={onLimit} status="error" help="Enter at least 1." />
          <Combobox label="At the limit" options={[{ value: 'warn', label: 'Warn' }, { value: 'pause', label: 'Pause' }]} value="warn" onChange={onAction} />
        </>
      ),
    });
    const fields = container.querySelector('.spend-limit-fields') as HTMLElement;
    const input = within(fields).getByLabelText('Monthly limit (USD)');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    fireEvent.change(input, { target: { value: '30' } });
    expect(onLimit).toHaveBeenCalled();
    fireEvent.click(within(fields).getByRole('button', { name: /At the limit/ }));
    fireEvent.click(screen.getByRole('option', { name: 'Pause' }));
    expect(onAction).toHaveBeenCalledWith('pause');
  });

  it('read-only: no fields wrapper without children', () => {
    const { container } = view();
    expect(container.querySelector('.spend-limit-fields')).toBeNull();
  });

  it('two instances keep their own names', () => {
    render(
      <>
        <SpendLimit title="First" spent={1} limit={2} />
        <SpendLimit title="Second" spent={1} limit={4} />
      </>
    );
    expect(screen.getByRole('progressbar', { name: 'First' })).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByRole('progressbar', { name: 'Second' })).toHaveAttribute('aria-valuenow', '25');
  });
});

describe('spend-limit.css', () => {
  it('outranks .card whatever the import order', () => {
    const css = fs.readFileSync(path.join(__dirname, '../src/components/spend-limit.css'), 'utf8');
    expect(css).toMatch(/^\.card\.spend-limit \{[^}]*display: flex;/m);
  });

  it('keeps the lines of a wrapped pill off its rounded border', () => {
    const css = fs.readFileSync(path.join(__dirname, '../src/components/spend-limit.css'), 'utf8');
    expect(css.match(/\.spend-limit-head > \.pill \{([^}]*)\}/)![1]).toContain('padding-block: 2px;');
  });
});
