import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Wizard, WizardProps } from '../src/react/Wizard/Wizard';
import { Stepper } from '../src/react/Stepper/Stepper';

const at = (current: number, total = 4) =>
  Array.from({ length: total }, (_, i) => ({
    key: `s${i}`,
    label: `Step ${i}`,
    state: i < current ? ('done' as const) : i === current ? ('current' as const) : ('todo' as const),
  }));

function setup(props: Partial<WizardProps> = {}) {
  const all: WizardProps = {
    steps: at(1),
    title: 'Title',
    summary: [{ label: 'Name', value: 'Ada' }],
    onContinue: jest.fn(),
    onBack: jest.fn(),
    onStepClick: jest.fn(),
    children: <input aria-label="Field" />,
    ...props,
  };
  const view = render(<Wizard {...all} />);
  return { ...view, all, update: (next: Partial<WizardProps>) => view.rerender(<Wizard {...all} {...next} />) };
}

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;
const current = () => document.querySelector('[aria-current="step"]')!;
const title = () => screen.getByRole('heading', { name: 'Title' });

describe('Wizard', () => {
  it('lays out stepper, form and summary in DOM order, so the summary stacks last', () => {
    const { container } = setup();
    const root = container.firstElementChild!;
    expect(Array.from(root.children).map((el) => el.tagName)).toEqual(['OL', 'FORM', 'ASIDE']);
    expect(screen.getByRole('form', { name: 'Title' })).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Summary' })).toBeTruthy();
  });

  it('continues by click and by form submit, goes back without submitting', () => {
    const { all } = setup();
    fireEvent.click(button('Continue'));
    fireEvent.submit(screen.getByRole('form'));
    fireEvent.click(button('Back'));
    expect(all.onContinue).toHaveBeenCalledTimes(2);
    expect(all.onBack).toHaveBeenCalledTimes(1);
    expect(button('Back').type).toBe('button');
  });

  it('renders no Back button without onBack', () => {
    setup({ onBack: undefined });
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
  });

  it('only lets visited steps be clicked', () => {
    for (let step = 0; step < 4; step++) {
      const onStepClick = jest.fn();
      const { container, unmount } = setup({ steps: at(step), onStepClick });
      const hits = Array.from(container.querySelectorAll('.step-hit'));
      expect(hits).toHaveLength(step);
      hits.forEach((hit) => fireEvent.click(hit));
      expect(onStepClick.mock.calls.map(([key]) => key)).toEqual(at(step).slice(0, step).map((s) => s.key));
      unmount();
    }
  });

  it('does not make the current step clickable when it is in error', () => {
    const onStepClick = jest.fn();
    const { container } = setup({ error: 'x', onStepClick });
    const hits = Array.from(container.querySelectorAll('.step-hit'));
    hits.forEach((hit) => fireEvent.click(hit));
    expect(onStepClick.mock.calls).toEqual([['s0']]);
  });

  it('shows the error on the current step and keeps it current', () => {
    setup({ error: 'Name is missing' });
    expect(screen.getByRole('alert').textContent).toBe('Name is missing');
    expect(current().className).toContain('is-error');
    expect(current().textContent).toContain('Step 1');
  });

  it('focuses the first invalid field when the error appears, not on later renders', () => {
    const fields = (
      <>
        <input aria-label="Ok" />
        <input aria-label="Bad" aria-invalid="true" />
        <input aria-label="Worse" aria-invalid="true" />
      </>
    );
    const { update } = setup({ children: fields });
    update({ children: fields, error: 'x' });
    expect(document.activeElement).toBe(screen.getByLabelText('Bad'));
    screen.getByLabelText('Ok').focus();
    update({ children: fields, error: 'still x' });
    expect(document.activeElement).toBe(screen.getByLabelText('Ok'));
  });

  it('focuses the invalid field again when a resend fails', () => {
    const bad = <input aria-label="Bad" aria-invalid="true" />;
    const { update } = setup({ children: bad, error: 'x' });
    update({ children: bad, error: 'x', sending: true });
    screen.getByLabelText('Bad').blur();
    update({ children: bad, error: 'x', sending: false });
    expect(document.activeElement).toBe(screen.getByLabelText('Bad'));
  });

  it('focuses the invalid field on every failed submit while the error stays shown', () => {
    const Form = () => {
      const [values, setValues] = React.useState({ name: '', age: '' });
      const [missing, setMissing] = React.useState<'name' | 'age'>();
      return (
        <Wizard
          steps={at(1)}
          title="Title"
          error={missing && `Fix ${missing}`}
          onContinue={() => setMissing(!values.name ? 'name' : !values.age ? 'age' : undefined)}
        >
          {(['name', 'age'] as const).map((k) => (
            <input key={k} aria-label={k} aria-invalid={missing === k} value={values[k]} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
          ))}
        </Wizard>
      );
    };
    render(<Form />);
    const submit = () => {
      button('Continue').focus();
      fireEvent.click(button('Continue'));
    };
    submit();
    expect(document.activeElement).toBe(screen.getByLabelText('name'));
    submit();
    expect(document.activeElement).toBe(screen.getByLabelText('name'));
    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'Ada' } });
    submit();
    expect(document.activeElement).toBe(screen.getByLabelText('age'));
  });

  it('moves focus to the title on step change only', () => {
    const { update } = setup();
    expect(document.activeElement).toBe(document.body);
    update({ summary: [{ label: 'Name', value: 'Bob' }] });
    update({ error: 'x' });
    update({});
    expect(document.activeElement).toBe(document.body);
    update({ steps: at(2) });
    expect(document.activeElement).toBe(title());
  });

  it('cannot be submitted twice or left while sending', () => {
    const { all, container } = setup({ sending: true });
    fireEvent.click(button('Continue'));
    fireEvent.submit(screen.getByRole('form'));
    fireEvent.click(button('Back'));
    expect(all.onContinue).not.toHaveBeenCalled();
    expect(all.onBack).not.toHaveBeenCalled();
    expect(button('Continue').disabled).toBe(true);
    expect(screen.getByRole('form').getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('.step-hit')).toBeNull();
  });

  it('once sent keeps only the card, focuses the title and ignores submit', () => {
    const { all, update, container } = setup();
    update({ sent: true, error: 'late' });
    expect(Array.from(container.firstElementChild!.children).map((el) => el.tagName)).toEqual(['FORM']);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.activeElement).toBe(title());
    fireEvent.submit(screen.getByRole('form'));
    expect(all.onContinue).not.toHaveBeenCalled();
  });

  it('updates the summary and marks only empty values, keeping zero', () => {
    const { update, container } = setup({ summary: [{ label: 'Name', placeholder: 'Unnamed' }] });
    const cells = () => Array.from(container.querySelectorAll('dd')).map((d) => [d.textContent, d.className]);
    expect(cells()).toEqual([['Unnamed', 'is-empty']]);
    update({ summary: [{ label: 'Name', value: '' }, { label: 'Count', value: 0 }] });
    expect(cells()).toEqual([['—', 'is-empty'], ['0', '']]);
  });

  it('has no aside without a summary and accepts one step with long content', () => {
    const long = 'x'.repeat(2000);
    const { container } = setup({ summary: undefined, steps: at(0, 1), title: long });
    expect(container.querySelector('aside')).toBeNull();
    expect(screen.getByRole('heading', { name: long })).toBeTruthy();
  });
});

describe('Stepper current flag', () => {
  it('sets aria-current only for the current state or flag', () => {
    render(<Stepper steps={[{ key: 'a', label: 'A', state: 'error' }, { key: 'b', label: 'B', state: 'error', current: true }]} />);
    expect(current().textContent).toContain('B');
    expect(document.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
  });
});

it('keeps an error step that is not current clickable', () => {
  const { container } = render(<Stepper steps={[{ key: 'a', label: 'A', state: 'error' }]} onStepClick={jest.fn()} />);
  expect(container.querySelectorAll('.step-hit')).toHaveLength(1);
});
