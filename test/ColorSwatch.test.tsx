import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { ColorSwatchGroup, swatchCheckColor } from '../src/react';

const OPTIONS = [
  { value: '#0B1F4D', label: 'Navy' },
  { value: '#FFFFFF', label: 'White' },
  { value: '#1E6DC4', label: 'Blue' },
];

describe('ColorSwatchGroup', () => {
  it('is a labelled radio group with one radio per colour', () => {
    render(<ColorSwatchGroup label="Main colour" options={OPTIONS} defaultValue="#1e6dc4" />);
    expect(screen.getByRole('radiogroup', { name: 'Main colour' })).toHaveClass('swatch-group');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Blue' })).toBeChecked();
  });

  it('selects uncontrolled and reports the value', () => {
    const onChange = jest.fn();
    render(<ColorSwatchGroup label="Main colour" options={OPTIONS} onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Navy' }));
    expect(onChange).toHaveBeenCalledWith('#0B1F4D');
    expect(screen.getByRole('radio', { name: 'Navy' })).toBeChecked();
  });

  it('stays controlled', () => {
    render(<ColorSwatchGroup label="Main colour" options={OPTIONS} value="#FFFFFF" onChange={() => {}} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Navy' }));
    expect(screen.getByRole('radio', { name: 'White' })).toBeChecked();
  });

  it('adds a custom swatch, and shows a custom value as its own selected swatch', () => {
    const onChange = jest.fn();
    const { container } = render(<ColorSwatchGroup label="Main colour" options={OPTIONS} allowCustom value="#ff8800" onChange={onChange} />);
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(screen.getByRole('radio', { name: 'Custom colour' })).toBeChecked();
    const picker = container.querySelector('input[type="color"]') as HTMLInputElement;
    expect(picker).toHaveAttribute('aria-label', 'Custom colour');
    fireEvent.change(picker, { target: { value: '#123456' } });
    expect(onChange).toHaveBeenCalledWith('#123456');
  });

  it('picks a readable check colour', () => {
    expect(swatchCheckColor('#0B1F4D')).toBe('var(--color-foreground-on-solid)');
    expect(swatchCheckColor('#FFF')).toBe('var(--color-ink-base)');
    expect(swatchCheckColor('#F5C400')).toBe('var(--color-ink-base)');
    expect(swatchCheckColor('rebeccapurple')).toBe('var(--color-foreground-on-solid)');
  });
});
