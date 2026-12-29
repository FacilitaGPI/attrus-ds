/**
 * Contract of NumberedSection and Disclosure: the class names and ARIA that
 * markup-only consumers copy, native open/close, auto-open on error and the
 * disabled state.
 */
import '@testing-library/jest-dom';
import React from 'react';
import fs from 'fs';
import path from 'path';
import { render, screen, fireEvent, act } from '@testing-library/react';
// the node build: the browser one needs MessageChannel, which jsdom does not have
const { renderToString } = require('react-dom/server.node');
import { Disclosure, NumberedSection } from '../src/react';

const details = (root: HTMLElement) => root.querySelector('details') as HTMLDetailsElement;
const summary = (root: HTMLElement) => root.querySelector('summary') as HTMLElement;
/* jsdom queues the toggle event. */
const click = async (el: Element) => {
  await act(async () => {
    fireEvent.click(el);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

describe('NumberedSection', () => {
  it('names each region by its own heading', () => {
    render(
      <>
        <NumberedSection number={1} title="When it runs">a</NumberedSection>
        <NumberedSection number={2} title="Where it goes">b</NumberedSection>
      </>,
    );
    expect(screen.getByRole('region', { name: 'When it runs' })).toHaveTextContent('1When it runsa');
    expect(screen.getByRole('region', { name: 'Where it goes' })).toHaveTextContent('2Where it goesb');
  });

  it('marks an error with text, not only colour', () => {
    const { container, rerender } = render(<NumberedSection number={1} title="t" error="2 errors" />);
    expect(container.querySelector('.num-section')).toHaveClass('has-error');
    expect(container.querySelector('.pill.danger')).toHaveTextContent('2 errors');
    rerender(<NumberedSection number={1} title="t" error="" />);
    expect(container.querySelector('.num-section')).not.toHaveClass('has-error');
    expect(container.querySelector('.pill')).toBeNull();
  });
});

describe('Disclosure', () => {
  it('starts closed, with a native focusable summary', () => {
    const { container } = render(<Disclosure title="Advanced">body</Disclosure>);
    expect(details(container).open).toBe(false);
    expect(details(container).firstElementChild?.tagName).toBe('SUMMARY');
    expect(summary(container)).not.toHaveAttribute('tabindex');
    expect(summary(container)).not.toHaveAttribute('aria-disabled');
  });

  it('opens and closes, and stays that way across re-renders', async () => {
    const onToggle = jest.fn();
    const ui = (title: string) => <Disclosure title={title} onToggle={onToggle}>body</Disclosure>;
    const { container, rerender } = render(ui('a'));
    await click(summary(container));
    rerender(ui('b'));
    expect(details(container).open).toBe(true);
    await click(summary(container));
    rerender(ui('c'));
    expect(details(container).open).toBe(false);
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it('opens by itself with an error, at mount or later, and can be closed again', async () => {
    const mounted = render(<Disclosure title="t" error="1 error">body</Disclosure>);
    expect(details(mounted.container).open).toBe(true);
    mounted.unmount();

    const { container, rerender } = render(<Disclosure title="t">body</Disclosure>);
    rerender(<Disclosure title="t" error="2 errors">body</Disclosure>);
    expect(details(container).open).toBe(true);
    expect(details(container)).toHaveClass('has-error');
    await click(summary(container));
    rerender(<Disclosure title="t" error="1 error">body</Disclosure>);
    expect(details(container).open).toBe(false);
    rerender(<Disclosure title="t">body</Disclosure>);
    rerender(<Disclosure title="t" error="1 error">body</Disclosure>);
    expect(details(container).open).toBe(true);
  });

  it('is already open with an error in server-rendered output', () => {
    expect(renderToString(<Disclosure title="t" error="1 error">x</Disclosure>)).toMatch(/<details[^>]* open/);
  });

  it('cannot be focused or toggled when disabled', async () => {
    const { container } = render(<Disclosure title="t" disabled>body</Disclosure>);
    expect(summary(container)).toHaveAttribute('tabindex', '-1');
    expect(summary(container)).toHaveAttribute('aria-disabled', 'true');
    await click(summary(container));
    expect(details(container).open).toBe(false);
  });

  it('is not driven by a nested disclosure', async () => {
    const { container } = render(
      <Disclosure title="outer" defaultOpen>
        <Disclosure title="inner">deep</Disclosure>
      </Disclosure>,
    );
    const [outer, inner] = Array.from(container.querySelectorAll('details'));
    await click(inner.querySelector('summary')!);
    expect(inner.open).toBe(true);
    await click(inner.querySelector('summary')!);
    expect(inner.open).toBe(false);
    expect(outer.open).toBe(true);
  });
});

describe('numbered-sections.css', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/components/numbered-sections.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  it('uses tokens only and is in the barrel', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(fs.readFileSync(path.join(__dirname, '../src/components/index.css'), 'utf8'))
      .toContain('numbered-sections.css');
  });

  it('keeps a long title beside its marker and lets a long error wrap', () => {
    expect(css).toMatch(/\.num-section-head \{ flex-wrap: nowrap;/);
    expect(css).toMatch(/\.num-section-head > \.pill \{ flex-shrink: 0; max-width: 40%; \}/);
    expect(css).toMatch(/\.disclosure > summary > \.pill \{[^}]*white-space: normal;/);
    expect(css).toMatch(/\.disclosure > summary > \.pill \{[^}]*padding-block: 2px;/);
  });
});
