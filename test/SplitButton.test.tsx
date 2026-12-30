import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { SplitButton, MenuItem, MenuSeparator } from '../src/react';

const view = (props: Partial<React.ComponentProps<typeof SplitButton>> = {}) => {
  const main = jest.fn();
  const payout = jest.fn();
  const utils = render(
    <SplitButton onClick={main} aria-label="New transaction" {...props}
      menu={<><MenuItem title="Payout" onClick={payout} /><MenuSeparator /><MenuItem title="Import" disabled /></>}>
      New transaction
    </SplitButton>,
  );
  return { ...utils, main, payout };
};
const toggle = () => screen.getByRole('button', { name: 'More options' });

describe('SplitButton (L-451)', () => {
  it('renders two buttons in a group with the canonical classes', () => {
    const { container } = view();
    const group = screen.getByRole('group', { name: 'New transaction' });
    expect(group).toHaveClass('btn-group', 'split-button');
    expect(screen.getByRole('button', { name: 'New transaction' })).toHaveClass('btn', 'btn-primary', 'split-button-main');
    expect(toggle()).toHaveClass('btn', 'btn-primary', 'btn-icon', 'split-button-toggle');
    expect(toggle()).toHaveAttribute('aria-haspopup', 'menu');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelectorAll('button')).toHaveLength(2);
  });

  it('applies variant and size to both halves', () => {
    view({ variant: 'secondary', size: 'sm' });
    expect(screen.getByRole('button', { name: 'New transaction' })).toHaveClass('btn-secondary', 'btn-sm');
    expect(toggle()).toHaveClass('btn-secondary', 'btn-sm');
  });

  it('runs the main action without opening the menu', () => {
    const { main } = view();
    fireEvent.click(screen.getByRole('button', { name: 'New transaction' }));
    expect(main).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens the menu from the toggle, in a portal, and closes it on a choice', () => {
    const { payout, container } = view();
    fireEvent.click(toggle());
    const menu = screen.getByRole('menu', { name: 'More options' });
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(container.contains(menu)).toBe(false);
    expect(menu).toHaveClass('menu', 'is-anchored');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Payout' }));
    expect(payout).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the menu open on a disabled item', () => {
    view();
    fireEvent.click(toggle());
    fireEvent.click(screen.getByRole('menuitem', { name: 'Import' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('opens with ArrowDown and closes with Escape', () => {
    jest.useFakeTimers();
    view();
    fireEvent.keyDown(toggle(), { key: 'ArrowDown' });
    const menu = screen.getByRole('menu');
    act(() => { jest.advanceTimersByTime(30); });
    expect(screen.getByRole('menuitem', { name: 'Payout' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    jest.useRealTimers();
  });

  it('disables both halves', () => {
    view({ disabled: true });
    expect(screen.getByRole('button', { name: 'New transaction' })).toBeDisabled();
    expect(toggle()).toBeDisabled();
  });

  it('loading locks only the main action', () => {
    view({ loading: true, toggleLabel: 'More types', menuLabel: 'Transaction types' });
    expect(screen.getByRole('button', { name: 'New transaction' })).toHaveAttribute('aria-busy', 'true');
    const t = screen.getByRole('button', { name: 'More types' });
    expect(t).not.toBeDisabled();
    fireEvent.click(t);
    expect(screen.getByRole('menu', { name: 'Transaction types' })).toBeInTheDocument();
  });
});
