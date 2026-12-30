import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Barcode, encodeITF } from '../src/react';

describe('encodeITF', () => {
  it('encodes start, digit pairs and stop', () => {
    // "12": bars from 1 (wnnnw), spaces from 2 (nwnnw)
    expect(encodeITF('12')).toEqual([1, 1, 1, 1, 3, 1, 1, 3, 1, 1, 1, 1, 3, 3, 3, 1, 1]);
  });
  it('drops non-digits and pads an odd count', () => {
    expect(encodeITF('1.2')).toEqual(encodeITF('12'));
    expect(encodeITF('5')).toEqual(encodeITF('05'));
    expect(encodeITF('abc')).toEqual([]);
  });
  it('a 44-digit boleto has 4 + 22×10 + 3 elements', () => {
    expect(encodeITF('0'.repeat(44))).toHaveLength(227);
  });
});

describe('Barcode', () => {
  it('draws one rect per bar, labelled, with the caption', () => {
    const { container } = render(<Barcode value="12" caption="1.2" label="Boleto barcode" height={48} />);
    const svg = screen.getByRole('img', { name: 'Boleto barcode' });
    expect(svg.querySelectorAll('rect')).toHaveLength(9);
    expect(svg).toHaveAttribute('viewBox', '0 0 27 1');
    expect(container.querySelector('figcaption')).toHaveTextContent('1.2');
    expect((container.querySelector('.barcode') as HTMLElement).style.getPropertyValue('--barcode-h')).toBe('48px');
  });
  it('an overlay voids the code', () => {
    const { container } = render(<Barcode value="12" overlay={<span>Expired</span>} />);
    expect(container.querySelector('.barcode')).toHaveClass('is-void');
    expect(container.querySelector('.barcode-overlay')).toHaveTextContent('Expired');
    expect(container.querySelector('figcaption')).toBeNull();
  });
});
