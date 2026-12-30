import * as React from 'react';
import fs from 'fs';
import path from 'path';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Drawer, DescTerm, Card, CardBand, CardBody } from '../src/react';

const read = (file: string) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

describe('Drawer modal={false} (L-173)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.style.overflow = '';
  });
  afterEach(() => jest.useRealTimers());

  const openDrawer = (props: Partial<React.ComponentProps<typeof Drawer>> = {}) => {
    const onClose = jest.fn();
    const utils = render(
      <Drawer open onClose={onClose} title="Request" {...props}>
        <button type="button">Inside</button>
      </Drawer>
    );
    act(() => { jest.runOnlyPendingTimers(); });
    return { ...utils, onClose };
  };

  it('modal by default: scrim, aria-modal, scroll-lock, first button focused', () => {
    openDrawer();
    expect(document.body.querySelector('.scrim')).not.toBeNull();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.activeElement).toHaveClass('drawer-close');
  });

  it('non-modal: no scrim, no aria-modal, no scroll-lock, panel focused, still portaled', () => {
    const { container } = openDrawer({ modal: false });
    const dialog = screen.getByRole('dialog');
    expect(document.body.querySelector('.scrim')).toBeNull();
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(dialog).toHaveClass('drawer', 'is-non-modal');
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(dialog);
    expect(container.contains(dialog)).toBe(false);
  });

  it('non-modal: Esc still closes, Tab is not trapped', () => {
    const { onClose } = openDrawer({ modal: false });
    const dialog = screen.getByRole('dialog');
    const last = screen.getByText('Inside');
    last.focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    last.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(dialog).toBeInTheDocument();
  });

  it('non-modal falls back to modal under 768px', () => {
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      matches: q.includes('767px'), media: q, addEventListener: () => {}, removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      openDrawer({ modal: false });
      expect(document.body.querySelector('.scrim')).not.toBeNull();
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    } finally {
      window.matchMedia = mm;
    }
  });
});

describe('DescTerm tone + icon (L-172)', () => {
  it('default: plain value, no icon', () => {
    const { container } = render(<DescTerm label="Origin">Own funds</DescTerm>);
    expect(container.querySelector('.desc-term-value')!.className).toBe('desc-term-value');
    expect(container.querySelector('.desc-term-icon')).toBeNull();
  });
  it('tone and icon go on the value, icon first and hidden', () => {
    const { container } = render(
      <DescTerm label="Origin" tone="warning" icon={<svg data-testid="alert" />}>Third-party funds</DescTerm>
    );
    const value = container.querySelector('.desc-term-value')!;
    expect(value).toHaveClass('tone-warning');
    expect(value.firstElementChild).toHaveClass('desc-term-icon');
    expect(value.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(value).toHaveTextContent('Third-party funds');
  });
});

describe('Card tone + CardBand (L-183)', () => {
  it.each(['live', 'warn', 'off'] as const)('tone=%s adds tone-%s', (tone) => {
    const { container } = render(<Card tone={tone}><CardBand title="Main account" /></Card>);
    expect(container.firstElementChild).toHaveClass('card', `tone-${tone}`);
  });
  it('no tone keeps the card as before', () => {
    const { container } = render(<Card />);
    expect(container.firstElementChild!.className).toBe('card');
  });
  it('band: lead, title, meta, actions on the right, children as a second row', () => {
    const { container } = render(
      <Card tone="live">
        <CardBand lead={<span>flag</span>} title="Main account" meta="Last activity Dec 12" actions={<button type="button">Send</button>}>
          <div className="figures">USD 1,000.00</div>
        </CardBand>
        <CardBody>numbers</CardBody>
      </Card>
    );
    const band = container.querySelector('.card-band')!;
    const top = band.querySelector('.card-band-top')!;
    expect(top.children[0]).toHaveClass('card-band-lead');
    expect(top.children[1]).toHaveClass('card-band-text');
    expect(top.children[2]).toHaveClass('card-band-actions');
    expect(screen.getByRole('heading', { name: 'Main account' })).toHaveClass('card-band-title');
    expect(band.querySelector('.card-band-meta')).toHaveTextContent('Last activity Dec 12');
    expect(band.lastElementChild).toHaveClass('figures');
  });
});

describe('CSS contracts', () => {
  it.each(['src/components', 'preview/components'])('%s/callout.css: title is Bold (L-83)', (dir) => {
    const css = read(`${dir}/callout.css`);
    expect(css).toMatch(/\.callout-title \{[^}]*font-weight: var\(--w-bold\)/);
  });
  it.each(['src/components', 'preview/components'])('%s/tooltip.css: no :focus-within trigger (L-178)', (dir) => {
    const css = read(`${dir}/tooltip.css`);
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '')).not.toContain(':focus-within');
    expect(css).toContain('.tooltip-target:is(:focus-visible, :has(:focus-visible)) > .tooltip,');
  });
  it.each(['callout', 'tooltip', 'cards', 'primitives', 'overlays'])('%s.css: preview copy matches src', (name) => {
    expect(read(`preview/components/${name}.css`)).toBe(read(`src/components/${name}.css`));
  });
});
