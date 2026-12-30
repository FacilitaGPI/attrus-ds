import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Spinner } from '../src/react';

describe('Spinner', () => {
  it('is a status with a screen-reader label and an aria-hidden ring', () => {
    const { container } = render(<Spinner />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    const ring = container.querySelector('.spinner') as HTMLElement;
    expect(ring).toHaveAttribute('aria-hidden', 'true');
    expect(ring.className).toBe('spinner');
    expect(container.querySelector('.sr-only')).toHaveTextContent('Loading');
  });

  it('writes the wait next to the ring', () => {
    const { container } = render(<Spinner size="sm">Generating your CLABE…</Spinner>);
    const status = screen.getByRole('status');
    expect(status).toHaveClass('spinner-status');
    expect(container.querySelector('.spinner-status-text')).toHaveTextContent('Generating your CLABE…');
    expect(container.querySelector('.sr-only')).toBeNull();
    expect(container.querySelector('.spinner')).toHaveClass('spinner-sm');
  });

  it('block, inverse and currentColor map to classes', () => {
    const { container } = render(<Spinner size="xl" block inverse currentColor>Taking you to Bancolombia…</Spinner>);
    expect(screen.getByRole('status')).toHaveClass('spinner-status', 'is-block', 'on-inverse');
    expect(container.querySelector('.spinner')).toHaveClass('spinner-xl', 'is-current', 'on-inverse');
  });
});
