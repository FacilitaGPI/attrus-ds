import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { PaymentMark, PaymentMarkGroup } from '../src/react';

describe('PaymentMark', () => {
  it('sets the known name on the tile and reads it as an image', () => {
    const { container } = render(<PaymentMark method="visa" />);
    const mark = screen.getByRole('img', { name: 'Visa' });
    expect(mark).toHaveClass('pay-mark');
    expect(mark).toHaveAttribute('data-method', 'visa');
    expect(container).toHaveTextContent('VISA');
  });

  it('takes an unknown method and a label', () => {
    render(<PaymentMark method="nequi" />);
    expect(screen.getByRole('img', { name: 'nequi' })).toHaveTextContent('nequi');
    render(<PaymentMark method="pix" label="Pix Automático" size="lg" />);
    expect(screen.getByRole('img', { name: 'Pix Automático' })).toHaveClass('pay-mark-lg');
  });

  it('shows a logo in place of the text and can be decorative', () => {
    const { container } = render(<PaymentMark method="elo" decorative logo={<svg data-testid="logo" />} />);
    const mark = container.querySelector('.pay-mark') as HTMLElement;
    expect(mark).toHaveAttribute('aria-hidden', 'true');
    expect(mark).not.toHaveAttribute('role');
    expect(container.querySelector('.pay-mark-logo')).toContainElement(screen.getByTestId('logo'));
  });

  it('groups marks as a labelled list', () => {
    render(<PaymentMarkGroup label="Accepted"><PaymentMark method="pix" />{false}<PaymentMark method="boleto" /></PaymentMarkGroup>);
    const list = screen.getByRole('list', { name: 'Accepted' });
    expect(list).toHaveClass('pay-mark-group');
    expect(list.querySelectorAll('li')).toHaveLength(2);
  });
});
