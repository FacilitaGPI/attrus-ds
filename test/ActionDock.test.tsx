import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActionDock, Button } from '../src/react';

const setup = (over: { approveDisabled?: boolean; nav?: Partial<React.ComponentProps<typeof ActionDock>['nav'] & object> } = {}) => {
  const fn = { approve: jest.fn(), snooze: jest.fn(), prev: jest.fn(), next: jest.fn() };
  const utils = render(
    <div>
      <input aria-label="Note" />
      <ActionDock aria-label="Case actions" nav={{ onPrev: fn.prev, onNext: fn.next, prevLabel: 'Previous case', nextLabel: 'Next case', position: '2 of 3', ...(over.nav || {}) }}>
        <Button variant="secondary" size="sm" shortcut="S" onClick={fn.snooze}>Snooze</Button>
        <Button size="sm" shortcut="A" disabled={over.approveDisabled} onClick={fn.approve}>Approve</Button>
      </ActionDock>
    </div>,
  );
  return { fn, ...utils };
};

describe('ActionDock (L-474)', () => {
  afterEach(() => { document.body.removeAttribute('data-action-dock'); document.body.removeAttribute('data-action-dock-count'); });

  it('is a named group with the nav pair, the position and the actions', () => {
    setup();
    const g = screen.getByRole('group', { name: 'Case actions' });
    expect(g).toHaveClass('action-dock');
    expect(screen.getByRole('button', { name: 'Previous case' })).toHaveAttribute('aria-keyshortcuts', 'ArrowUp');
    expect(screen.getByRole('button', { name: 'Next case' })).toHaveAttribute('aria-keyshortcuts', 'ArrowDown');
    expect(g.querySelector('.action-dock-position')).toHaveTextContent('2 of 3');
    expect(g.querySelector('.action-dock-actions')).toContainElement(screen.getByRole('button', { name: 'Approve' }));
  });

  it('runs the button whose shortcut matches, case-insensitive, and the arrows', () => {
    const { fn } = setup();
    fireEvent.keyDown(document.body, { key: 'a' });
    fireEvent.keyDown(document.body, { key: 'S' });
    fireEvent.keyDown(document.body, { key: 'ArrowDown' });
    fireEvent.keyDown(document.body, { key: 'ArrowUp' });
    expect(fn.approve).toHaveBeenCalledTimes(1);
    expect(fn.snooze).toHaveBeenCalledTimes(1);
    expect(fn.next).toHaveBeenCalledTimes(1);
    expect(fn.prev).toHaveBeenCalledTimes(1);
  });

  it('follows disabled: a disabled button or an arrow at the end does not fire', () => {
    const { fn } = setup({ approveDisabled: true, nav: { prevDisabled: true } });
    fireEvent.keyDown(document.body, { key: 'a' });
    fireEvent.keyDown(document.body, { key: 'ArrowUp' });
    expect(fn.approve).not.toHaveBeenCalled();
    expect(fn.prev).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Previous case' })).toBeDisabled();
  });

  it('does not fire in an editable field, with ⌘ / Ctrl / Alt, or with a modal dialog open', () => {
    const { fn } = setup();
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Note' }), { key: 'a' });
    fireEvent.keyDown(document.body, { key: 'a', metaKey: true });
    fireEvent.keyDown(document.body, { key: 'a', ctrlKey: true });
    fireEvent.keyDown(document.body, { key: 'a', altKey: true });
    const d = document.createElement('div');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    document.body.appendChild(d);
    fireEvent.keyDown(document.body, { key: 'a' });
    d.remove();
    expect(fn.approve).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: 'a' });
    expect(fn.approve).toHaveBeenCalledTimes(1);
  });

  it('shortcuts={false} does not listen', () => {
    const approve = jest.fn();
    render(<ActionDock shortcuts={false}><Button shortcut="A" onClick={approve}>Approve</Button></ActionDock>);
    fireEvent.keyDown(document.body, { key: 'a' });
    expect(approve).not.toHaveBeenCalled();
  });

  it('marks the body while mounted (one bar per footer)', () => {
    const { unmount } = setup();
    expect(document.body).toHaveAttribute('data-action-dock', 'open');
    unmount();
    expect(document.body).not.toHaveAttribute('data-action-dock');
  });

  it('without nav there are no arrows', () => {
    render(<ActionDock><Button>Approve</Button></ActionDock>);
    expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull();
    expect(screen.getByRole('group', { name: 'Actions' })).toBeInTheDocument();
  });
});
