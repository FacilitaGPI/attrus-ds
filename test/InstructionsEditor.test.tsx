/**
 * Contract of InstructionsEditor: the preview follows the textarea, and the
 * class names and ARIA are the ones markup-only consumers copy.
 */
import '@testing-library/jest-dom';
import React from 'react';
import fs from 'fs';
import path from 'path';
import { render, screen, fireEvent } from '@testing-library/react';
import { InstructionsEditor, InstructionsEditorProps } from '../src/react';

const base: InstructionsEditorProps = {
  fixedTitle: 'General',
  fixedText: 'Be brief.\n\nRules: none.',
  label: 'Task',
  previewTitle: 'Preview',
};
const field = () => screen.getByRole('textbox', { name: 'Task' }) as HTMLTextAreaElement;
const type = (text: string) => fireEvent.change(field(), { target: { value: text } });
const parts = (root: HTMLElement) => Array.from(root.querySelectorAll('.instr-part'));
const request = (root: HTMLElement) => root.querySelector('.is-request .instr-text') as HTMLElement;

describe('InstructionsEditor', () => {
  it('names the read-only card and keeps the line breaks of the fixed text', () => {
    render(<InstructionsEditor {...base} />);
    const fixed = screen.getByRole('region', { name: 'General' });
    expect(fixed.querySelector('.instr-text')?.textContent).toBe(base.fixedText);
    expect(fixed.querySelector('textarea, input')).toBeNull();
  });

  it('updates the preview for any typed text, uncontrolled', () => {
    const onChange = jest.fn();
    const { container } = render(<InstructionsEditor {...base} defaultValue="start" onChange={onChange} />);
    expect(request(container).textContent).toBe('start');
    const samples = ['a', ' padded ', 'two\nlines', '<b>x</b>', 'é 字', 'x'.repeat(5000), '0', '', '  \n ', 'back'];
    samples.forEach((text) => {
      type(text);
      expect(field().value).toBe(text);
      expect(request(container).textContent).toBe(text.trim() ? text : '(empty)');
      expect(request(container).classList.contains('is-empty')).toBe(!text.trim());
      expect(request(container).children).toHaveLength(0);
    });
    expect(onChange).toHaveBeenCalledTimes(samples.length);
  });

  it('follows the value prop when controlled, even if typing is rejected', () => {
    const { container, rerender } = render(<InstructionsEditor {...base} value="one" onChange={() => {}} />);
    type('rejected');
    expect(request(container).textContent).toBe('one');
    rerender(<InstructionsEditor {...base} value="" onChange={() => {}} />);
    expect(field().value).toBe('');
    expect(request(container).textContent).toBe('(empty)');
  });

  it('previews the parts in order, with the context only when given', () => {
    const { container, rerender } = render(<InstructionsEditor {...base} defaultValue="do it" />);
    expect(parts(container).map((p) => p.querySelector('.instr-part-label')?.textContent)).toEqual(['1. General', '2. Task']);
    rerender(<InstructionsEditor {...base} context={{ title: 'Date', text: 'Monday' }} />);
    expect(parts(container)).toHaveLength(3);
    expect(parts(container)[2]).toHaveClass('is-context');
    expect(parts(container)[2]).toHaveTextContent('3. DateMonday');
  });

  it('says a blank fixed instruction is empty, with the given text', () => {
    const { container } = render(<InstructionsEditor {...base} fixedText=" " emptyText="nothing" />);
    expect(container.querySelectorAll('.instr-text.is-empty')).toHaveLength(3);
    expect(screen.getByRole('region', { name: 'General' })).toHaveTextContent('nothing');
  });

  it('uses a closed native disclosure with the shared class names', () => {
    const { container } = render(<InstructionsEditor {...base} />);
    const details = container.querySelector('details') as HTMLDetailsElement;
    expect(details).toHaveClass('disclosure');
    expect(details.open).toBe(false);
    expect(details.querySelector(':scope > summary > .disclosure-title')).toHaveTextContent('Preview');
    expect(details.querySelector(':scope > .disclosure-body > ol.instr-parts')).not.toBeNull();
  });

  it('ties the error to the field, replacing the help and keeping the caller description', () => {
    const { container, rerender } = render(<InstructionsEditor {...base} help="Only the task." aria-describedby="outside" />);
    const ids = () => (field().getAttribute('aria-describedby') as string).split(' ');
    expect(ids()[0]).toBe('outside');
    expect(document.getElementById(ids()[1])).toHaveTextContent('Only the task.');
    expect(field()).not.toHaveAttribute('aria-invalid');
    rerender(<InstructionsEditor {...base} help="Only the task." error="Required." aria-describedby="outside" />);
    expect(document.getElementById(ids()[1])).toHaveTextContent('Required.');
    expect(screen.queryByText('Only the task.')).toBeNull();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveClass('input', 'is-error');
    expect(container.querySelector('.is-editable')).toHaveClass('has-error');
  });

  it('has no description without help or error', () => {
    render(<InstructionsEditor {...base} />);
    expect(field()).not.toHaveAttribute('aria-describedby');
  });

  it('passes native attributes to the textarea and className to the root', () => {
    const { container } = render(
      <InstructionsEditor {...base} id="req" name="request" rows={3} readOnly disabled className="extra" />,
    );
    expect(field()).toHaveAttribute('id', 'req');
    expect(field()).toHaveAttribute('name', 'request');
    expect(field()).toHaveAttribute('rows', '3');
    expect(field()).toHaveAttribute('readonly');
    expect(field()).toBeDisabled();
    expect(container.firstElementChild).toHaveClass('instr-editor', 'extra');
  });

  it('does not share ids or text between two editors', () => {
    const { container } = render(
      <>
        <InstructionsEditor {...base} help="h" />
        <InstructionsEditor {...base} help="h" />
      </>,
    );
    const ids = Array.from(container.querySelectorAll('[id]'), (el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    const [first, second] = screen.getAllByRole('textbox');
    fireEvent.change(second, { target: { value: 'only second' } });
    expect((first as HTMLTextAreaElement).value).toBe('');
  });

  it('shows the fixed note and action', () => {
    render(<InstructionsEditor {...base} fixedHelp="Every run." fixedAction={<button type="button">Edit</button>} />);
    const fixed = screen.getByRole('region', { name: 'General' });
    expect(fixed).toHaveTextContent('Every run.');
    expect(fixed).toContainElement(screen.getByRole('button', { name: 'Edit' }));
  });
});

describe('instructions-editor.css', () => {
  const read = (file: string) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const css = read('src/components/instructions-editor.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('uses tokens only, is in the barrel and leaves the disclosure alone', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).not.toContain('.disclosure');
    expect(read('src/components/index.css')).toContain('instructions-editor.css');
  });

  it('is side by side and stacks on phones, keeping line breaks', () => {
    const phone = css.slice(css.indexOf('@media (max-width: 760px)'));
    expect(css).toMatch(/\.instr-split\s*{[^}]*repeat\(2, minmax\(0, 1fr\)\)/);
    expect(phone).toMatch(/\.instr-split\s*{\s*grid-template-columns: minmax\(0, 1fr\)/);
    expect(phone).toContain('min-height: 44px');
    expect(css).toMatch(/\.instr-text\s*{[^}]*white-space: pre-wrap/);
  });

  it('keeps the error border when the field is read-only or disabled', () => {
    expect(css).toContain('.card.instr-card.is-editable:not(.has-error):has(> .input:read-only)');
    expect(css).toMatch(/\.is-editable\.has-error\s*{[^}]*--color-border-danger/);
  });

  it('wraps a long unbroken title or part label', () => {
    expect(css).toMatch(/\.instr-card > \.instr-title\s*{[^}]*overflow-wrap: anywhere/);
    expect(css).toMatch(/\.instr-part-label\s*{[^}]*overflow-wrap: anywhere/);
  });

  it('has a preview page whose markup uses every documented class', () => {
    const page = read('preview/instructions-editor.html');
    const api = JSON.parse(page.match(/id="ds-api">(.*?)<\/script>/)![1]);
    const used = new Set((page.match(/class="[^"]*"/g) ?? []).join(' ').split(/[\s"=]+/));
    api.classes.forEach((name: string) => expect(used).toContain(name));
  });
});
