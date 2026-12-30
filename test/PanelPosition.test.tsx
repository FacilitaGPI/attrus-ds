import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { placePanel, visibleArea, DropdownMenu, MenuItem } from '../src/react';

const viewport = { width: 1000, height: 800 };
const anchor = { top: 100, bottom: 140, left: 200, right: 320 };

describe('placePanel (L-426)', () => {
  it('opens under the anchor, lined up with its start, by default', () => {
    expect(placePanel(anchor, { width: 260, height: 200 }, viewport)).toEqual({ placement: 'bottom', top: 144, bottom: 'auto', left: 200, right: 'auto' });
  });

  it('lines up with the end edge', () => {
    expect(placePanel(anchor, { width: 260, height: 200 }, viewport, { align: 'end' })).toEqual({ placement: 'bottom', top: 144, bottom: 'auto', left: 'auto', right: 680 });
  });

  it('flips above when it does not fit below and above has more room', () => {
    const low = { top: 700, bottom: 740, left: 200, right: 320 };
    expect(placePanel(low, { width: 260, height: 200 }, viewport)).toEqual({ placement: 'top', top: 'auto', bottom: 104, left: 200, right: 'auto' });
    expect(placePanel(low, { width: 260, height: 200 }, viewport, { flip: false }).placement).toBe('bottom');
  });

  it('stays below when above has less room, and before the panel has a size', () => {
    const tall = { width: 260, height: 900 };
    expect(placePanel({ top: 300, bottom: 340, left: 0, right: 10 }, tall, viewport).placement).toBe('bottom');
    expect(placePanel({ top: 700, bottom: 740, left: 0, right: 10 }, { width: 0, height: 0 }, viewport).placement).toBe('bottom');
  });

  it('measures the flip against a smaller visible area (a pane with a fixed footer)', () => {
    const area = { top: 0, left: 0, bottom: 400, right: 1000 };
    expect(placePanel({ top: 300, bottom: 340, left: 0, right: 10 }, { width: 260, height: 200 }, viewport, {}, area).placement).toBe('top');
  });

  it('applies gap and pulls the panel back inside the window with clampEnd', () => {
    const right = { top: 100, bottom: 140, left: 900, right: 980 };
    expect(placePanel(right, { width: 300, height: 100 }, viewport, { gap: 8, flip: false, clampEnd: 16 })).toEqual({ placement: 'bottom', top: 148, bottom: 'auto', left: 684, right: 'auto' });
  });
});

describe('placePanel keeps the panel inside the window', () => {
  it('shifts an end-aligned panel right when the control sits near the left edge', () => {
    const near = { top: 100, bottom: 140, left: 24, right: 164 };
    expect(placePanel(near, { width: 260, height: 100 }, viewport, { align: 'end' })).toMatchObject({ left: 8, right: 'auto' });
    expect(placePanel(near, { width: 260, height: 100 }, viewport, { align: 'end', contain: false })).toMatchObject({ left: 'auto', right: 836 });
  });

  it('shifts a start-aligned panel left near the right edge', () => {
    const near = { top: 100, bottom: 140, left: 900, right: 980 };
    expect(placePanel(near, { width: 260, height: 100 }, viewport)).toMatchObject({ left: 732, right: 'auto' });
  });
});

describe('visibleArea', () => {
  it('is the window when no ancestor clips', () => {
    const el = document.createElement('span');
    document.body.appendChild(el);
    expect(visibleArea(el)).toEqual({ top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth });
    el.remove();
  });

  it('is cut by an ancestor that scrolls', () => {
    const pane = document.createElement('div');
    pane.style.overflow = 'auto';
    pane.getBoundingClientRect = () => ({ top: 50, left: 10, bottom: 300, right: 500, width: 490, height: 250, x: 10, y: 50, toJSON: () => null });
    const el = document.createElement('span');
    pane.appendChild(el);
    document.body.appendChild(pane);
    expect(visibleArea(el)).toEqual({ top: 50, left: 10, bottom: 300, right: 500 });
    pane.remove();
  });
});

describe('DropdownMenu on the shared rule', () => {
  it('still opens fixed under its anchor, at the end edge', () => {
    const btn = document.createElement('button');
    btn.getBoundingClientRect = () => ({ top: 100, bottom: 140, left: 200, right: 320, width: 120, height: 40, x: 200, y: 100, toJSON: () => null });
    document.body.appendChild(btn);
    render(<DropdownMenu open onClose={() => {}} anchor={btn} align="end" aria-label="Actions"><MenuItem title="One" /></DropdownMenu>);
    const menu = screen.getByRole('menu');
    expect(menu.style.position).toBe('fixed');
    expect(menu.style.top).toBe('144px');
    expect(menu.style.right).toBe(`${window.innerWidth - 320}px`);
    btn.remove();
  });
});
