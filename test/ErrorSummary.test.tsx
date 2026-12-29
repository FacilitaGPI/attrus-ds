/**
 * ErrorSummary contract: a role=alert list of links, one per invalid field,
 * that moves focus to the field and disappears with no errors.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { render, screen, fireEvent, createEvent } from '@testing-library/react';
import { ErrorSummary, focusErrorField } from '../src/react/ErrorSummary/ErrorSummary';
import * as barrel from '../src/react';

const errors = [
  { fieldId: 'name', message: 'Enter a name.' },
  { fieldId: 'team', message: 'Choose a team.' },
];

function Form({ items = errors }: { items?: typeof errors }) {
  return (
    <form>
      <ErrorSummary errors={items} />
      <input id="name" />
      <details>
        <summary>More</summary>
        <div id="team">
          <input type="hidden" />
          <input type="radio" name="t" disabled aria-label="Off" />
          <input type="radio" name="t" aria-label="Payments" />
        </div>
      </details>
    </form>
  );
}

const titleText = () => document.querySelector('.error-summary-title')?.textContent;

describe('ErrorSummary', () => {
  it('renders nothing with no errors', () => {
    const { container } = render(<ErrorSummary errors={[]} />);
    expect(container.innerHTML).toBe('');
  });

  it('is an alert named by its title, with one link per error in order', () => {
    render(<Form />);
    const alert = screen.getByRole('alert', { name: 'Fix 2 fields before continuing' });
    expect(alert.className).toBe('error-summary');
    expect(screen.getAllByRole('link').map((a) => [a.getAttribute('href'), a.textContent])).toEqual([
      ['#name', 'Enter a name.'],
      ['#team', 'Choose a team.'],
    ]);
  });

  it('uses the singular for one error and accepts a custom title', () => {
    const { rerender } = render(<ErrorSummary errors={errors.slice(0, 1)} />);
    expect(titleText()).toBe('Fix 1 field before continuing');
    rerender(<ErrorSummary errors={errors} title="Check the form" />);
    expect(titleText()).toBe('Check the form');
  });

  it('updates as errors are fixed and disappears after the last one', () => {
    const { rerender } = render(<Form />);
    rerender(<Form items={errors.slice(1)} />);
    expect(screen.getAllByRole('link').map((a) => a.textContent)).toEqual(['Choose a team.']);
    expect(titleText()).toBe('Fix 1 field before continuing');
    rerender(<Form items={[]} />);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('keeps role and class when the consumer passes its own', () => {
    render(<ErrorSummary errors={errors} className="extra" role="note" data-testid="box" />);
    expect(screen.getByTestId('box').getAttribute('role')).toBe('alert');
    expect(screen.getByTestId('box').className).toBe('error-summary extra');
  });

  it('keeps every item when two errors point at one field', () => {
    render(<ErrorSummary errors={[errors[0], { fieldId: 'name', message: 'Too short.' }]} />);
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('counts fields, not messages', () => {
    render(<ErrorSummary errors={[errors[0], { fieldId: 'name', message: 'Too short.' }]} />);
    expect(titleText()).toBe('Fix 1 field before continuing');
  });

  it('keeps title markup in one flex item', () => {
    render(<ErrorSummary errors={errors} title={<>Fix <b>2</b> fields</>} />);
    const items = document.querySelectorAll('.error-summary-title > :not(svg)');
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Fix 2 fields');
  });

  it('keeps the native link when nothing can take focus', () => {
    render(<><ErrorSummary errors={[{ fieldId: 'off', message: 'Off.' }]} /><input id="off" disabled /></>);
    const link = screen.getByRole('link');
    const click = createEvent.click(link);
    fireEvent(link, click);
    expect(click.defaultPrevented).toBe(false);
    expect(focusErrorField('off')).toBe(false);
  });

  it('skips a control that does not accept focus', () => {
    render(<div id="file"><input type="file" aria-label="File" /><button type="button">Browse</button></div>);
    screen.getByLabelText('File').focus = () => {}; // jsdom would focus a hidden input; browsers do not
    expect(focusErrorField('file')).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Browse' }));
  });

  it('opens every closed details around the field and scrolls it into view', () => {
    render(<details><details><input id="deep" /></details></details>);
    const scroll = jest.fn();
    document.getElementById('deep')!.scrollIntoView = scroll;
    focusErrorField('deep');
    expect(Array.from(document.querySelectorAll('details'), (d) => d.open)).toEqual([true, true]);
    expect(scroll).toHaveBeenCalledWith({ block: 'center' });
  });

  it('gives links a 44px block target on phones and a ring in the text color', () => {
    const css = fs.readFileSync(path.join(__dirname, '../src/components/error-summary.css'), 'utf8');
    const phone = css.slice(css.indexOf('@media (max-width: 760px)'));
    expect(phone).toContain('.error-summary a { display: block; padding-block: calc((44px - 1em * var(--lh-snug)) / 2); }');
    expect(css).toContain('outline: 2px solid currentColor;');
  });

  it('focuses the field on link click without changing the URL', () => {
    render(<Form />);
    const link = screen.getByRole('link', { name: 'Enter a name.' });
    const click = createEvent.click(link);
    fireEvent(link, click);
    expect(document.activeElement?.id).toBe('name');
    expect(click.defaultPrevented).toBe(true);
  });

  it('opens a closed details and focuses the first enabled control of a group', () => {
    render(<Form />);
    fireEvent.click(screen.getByRole('link', { name: 'Choose a team.' }));
    expect(document.querySelector('details')?.open).toBe(true);
    expect(document.activeElement).toBe(screen.getByLabelText('Payments'));
  });

  it('focuses a wrapper that has no control inside', () => {
    render(<div id="empty">nothing</div>);
    expect(focusErrorField('empty')).toBe(true);
    expect(document.activeElement?.id).toBe('empty');
  });

  it('focuses a focusable wrapper itself, not the control inside', () => {
    render(<div id="group" tabIndex={-1}><input type="checkbox" aria-label="One" /></div>);
    expect(focusErrorField('group')).toBe(true);
    expect(document.activeElement?.id).toBe('group');
  });

  it('focuses the wrapper when its only control refuses focus', () => {
    render(<div id="group"><button type="button">Browse</button></div>);
    screen.getByRole('button').focus = () => {};
    expect(focusErrorField('group')).toBe(true);
    expect(document.activeElement?.id).toBe('group');
  });

  it('leaves the native link alone when the field is missing', () => {
    render(<ErrorSummary errors={[{ fieldId: 'gone', message: 'Gone.' }]} />);
    const link = screen.getByRole('link');
    const click = createEvent.click(link);
    fireEvent(link, click);
    expect(click.defaultPrevented).toBe(false);
    expect(focusErrorField('gone')).toBe(false);
  });

  it('is exported by both barrels', () => {
    expect(barrel.ErrorSummary).toBe(ErrorSummary);
    expect(barrel.focusErrorField).toBe(focusErrorField);
    const css = fs.readFileSync(path.join(__dirname, '../src/components/index.css'), 'utf8');
    expect(css).toContain('@import "./error-summary.css";');
  });
});
