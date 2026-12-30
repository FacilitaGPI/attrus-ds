import * as React from 'react';
import fs from 'fs';
import path from 'path';
import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { Avatar } from '../src/react';

describe('Avatar', () => {
  it('keeps brand as the default tone', () => {
    const { container } = render(<Avatar name="Jane Doe" />);
    expect(container.querySelector('.av')).toHaveClass('av', 'av-md', 'av-brand');
  });

  it('accepts the solid navy tone (L-443t)', () => {
    const { container } = render(<Avatar name="Paulo Dourado" tone="brand-solid" />);
    const av = container.querySelector('.av') as HTMLElement;
    expect(av).toHaveClass('av-brand-solid');
    expect(av).toHaveTextContent('PD');
  });

  it('renders the image instead of initials', () => {
    const { container } = render(<Avatar name="Acme" src="logo.png" />);
    expect(container.querySelector('.av > img')).toHaveAttribute('src', 'logo.png');
  });

  it('CSS: the initials padding is dropped when the avatar holds an image (L-408)', () => {
    for (const f of ['src/components/primitives.css', 'preview/components/primitives.css']) {
      const css = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
      expect(css).toMatch(/\.av:has\(> img\)\s*\{\s*padding-left:\s*0;/);
      expect(css).toMatch(/\.av-brand-solid\s*\{[^}]*var\(--color-brand-solid\)/);
    }
  });
});
