/**
 * Form-control fixes: Combobox className on the field (L-442c) and typed onChange (L-201),
 * required mark on Input/Select (L-441c), Otp lg (L-430), FileDrop disabled (L-157),
 * FileRow actions/confirm (L-158).
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Combobox } from '../src/react/Combobox/Combobox';
import { Input, Select, Otp, FileDrop, FileRow } from '../src/react/Input/Input';

const options = [
  { value: 'sf', label: 'San Francisco' },
  { value: 'ny', label: 'New York' },
];

describe('Combobox className (L-442c)', () => {
  it('goes on the .field when the combobox has a label', () => {
    const { container } = render(<Combobox label="City" options={options} className="span-all" style={{ gridColumn: '1 / -1' }} />);
    const field = container.querySelector('.field.combobox-field') as HTMLElement;
    expect(field.classList.contains('span-all')).toBe(true);
    expect(field.style.gridColumn).toBe('1 / -1');
    expect(container.querySelector('.combobox')!.classList.contains('span-all')).toBe(false);
  });

  it('stays on the .combobox without a label', () => {
    const { container } = render(<Combobox options={options} className="span-all" />);
    expect(container.querySelector('.combobox')!.classList.contains('span-all')).toBe(true);
  });
});

describe('Combobox onChange typing (L-201)', () => {
  it('types single onChange as string and multiple as string[]', () => {
    let single = '';
    let many: string[] = [];
    render(
      <>
        <Combobox options={options} value={single} onChange={(v) => { single = v; }} />
        <Combobox multiple options={options} value={many} onChange={(v) => { many = v; }} />
      </>,
    );
    // @ts-expect-error — a multi-select handler receives string[], not string
    const bad = <Combobox multiple options={options} onChange={(v: string) => v} />;
    expect(bad).toBeTruthy();
  });
});

describe('required (L-441c)', () => {
  it('Input shows the .req mark and aria-required', () => {
    const { container } = render(<Input label="CPF" required />);
    expect(container.querySelector('label .req')!.textContent).toBe('*');
    const input = screen.getByLabelText(/CPF/);
    expect(input).toHaveProperty('required', true);
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  it('Select shows the .req mark and aria-required', () => {
    const { container } = render(<Select label="Country" required><option>BR</option></Select>);
    expect(container.querySelector('label .req')).not.toBeNull();
    expect(container.querySelector('select')!.getAttribute('aria-required')).toBe('true');
  });

  it('no mark without required', () => {
    const { container } = render(<Input label="CPF" />);
    expect(container.querySelector('.req')).toBeNull();
  });
});

describe('Otp size (L-430)', () => {
  it('adds .otp-lg and marks filled cells', () => {
    const { container } = render(<Otp size="lg" value="12" />);
    expect(container.querySelector('.otp')!.classList.contains('otp-lg')).toBe(true);
    const cells = container.querySelectorAll('.otp > input');
    expect(cells[0].classList.contains('is-filled')).toBe(true);
    expect(cells[2].classList.contains('is-filled')).toBe(false);
  });

  it('md stays the default', () => {
    const { container } = render(<Otp value="" />);
    expect(container.querySelector('.otp')!.classList.contains('otp-lg')).toBe(false);
  });
});

describe('FileDrop disabled (L-157)', () => {
  it('sets aria-disabled and drops out of the tab order', () => {
    const { container } = render(<FileDrop disabled compact />);
    const drop = container.querySelector('.file-drop')!;
    expect(drop.getAttribute('aria-disabled')).toBe('true');
    expect(drop.hasAttribute('tabindex')).toBe(false);
  });
});

describe('FileRow actions / confirm (L-158)', () => {
  it('renders actions instead of the built-in remove', () => {
    const { container } = render(
      <ul><FileRow name="photo.png" onRemove={() => {}} actions={<button type="button">Download</button>} /></ul>,
    );
    expect(container.querySelector('.file-actions button')!.textContent).toBe('Download');
    expect(container.querySelector('.file-remove')).toBeNull();
  });

  it('keeps the remove button with its label when there are no actions', () => {
    render(<ul><FileRow name="photo.png" onRemove={() => {}} removeLabel="Remover arquivo" /></ul>);
    expect(screen.getByLabelText('Remover arquivo')).toBeTruthy();
  });

  it('renders the confirmation strip', () => {
    const { container } = render(
      <ul><FileRow name="photo.png" confirm={<><span>Delete photo.png?</span><span><button type="button">Cancel</button></span></>} /></ul>,
    );
    expect(container.querySelector('.file-confirm')!.textContent).toContain('Delete photo.png?');
  });
});
