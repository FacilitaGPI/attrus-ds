import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Calendar, DatePicker, DateRangePicker, formatDate } from '../src/react';

const day = (name: RegExp | string) => screen.getByRole('button', { name });

describe('Calendar (L-425)', () => {
  it('renders the month of the value, Sunday first for en-US, Monday first otherwise', () => {
    const { container, unmount } = render(<Calendar value="2026-12-17" today="2026-12-14" />);
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    expect(container.querySelector('.calendar-wd')).toHaveAttribute('aria-label', 'Sunday');
    // Dec 1, 2026 is a Tuesday → 2 empty cells before it.
    expect(container.querySelectorAll('.calendar-row')[1].querySelectorAll('.calendar-empty')).toHaveLength(2);
    unmount();
    const pt = render(<Calendar value="2026-12-17" today="2026-12-14" locale="pt-BR" />);
    expect(pt.container.querySelector('.calendar-wd')).toHaveAttribute('aria-label', 'segunda-feira');
  });

  it('marks today and the selected day', () => {
    render(<Calendar value="2026-12-17" today="2026-12-14" />);
    expect(day('Monday, December 14, 2026')).toHaveClass('is-today');
    expect(day('Monday, December 14, 2026')).toHaveAttribute('aria-current', 'date');
    expect(day('Thursday, December 17, 2026')).toHaveClass('is-selected');
    expect(day('Thursday, December 17, 2026')).toHaveAttribute('aria-pressed', 'true');
    expect(day('Thursday, December 17, 2026')).toHaveAttribute('tabindex', '0');
  });

  it('disables days outside min/max and stops the arrows there', () => {
    const onChange = jest.fn();
    render(<Calendar value="" today="2026-12-14" min="2026-12-14" max="2026-12-31" onChange={onChange} />);
    expect(day('Sunday, December 13, 2026')).toBeDisabled();
    expect(day('Previous month')).toBeDisabled();
    expect(day('Next month')).toBeDisabled();
    fireEvent.click(day('Tuesday, December 15, 2026'));
    expect(onChange).toHaveBeenCalledWith('2026-12-15');
  });

  it('moves focus with the keyboard and changes month at the edge', () => {
    render(<Calendar value="2026-12-31" today="2026-12-14" />);
    const d = day('Thursday, December 31, 2026');
    d.focus();
    fireEvent.keyDown(d, { key: 'ArrowRight' });
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();
    expect(day('Friday, January 1, 2027')).toHaveFocus();
    fireEvent.keyDown(day('Friday, January 1, 2027'), { key: 'PageUp' });
    expect(day('Tuesday, December 1, 2026')).toHaveFocus();
    fireEvent.keyDown(day('Tuesday, December 1, 2026'), { key: 'End' });
    expect(day('Saturday, December 5, 2026')).toHaveFocus();
  });

  it('PageDown keeps the day inside a shorter month', () => {
    render(<Calendar value="2027-01-31" today="2027-01-01" />);
    fireEvent.keyDown(day('Sunday, January 31, 2027'), { key: 'PageDown' });
    expect(day('Sunday, February 28, 2027')).toHaveFocus();
  });

  it('shows two months and picks a period in range mode', () => {
    const onRangeChange = jest.fn();
    const { rerender, container } = render(<Calendar months={2} range={{ from: '', to: '' }} onRangeChange={onRangeChange} today="2026-12-14" />);
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    fireEvent.click(day('Thursday, December 10, 2026'));
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-12-10', '');
    rerender(<Calendar months={2} range={{ from: '2026-12-10', to: '' }} onRangeChange={onRangeChange} today="2026-12-14" />);
    fireEvent.click(day('Tuesday, December 8, 2026'));
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-12-08', '2026-12-10');
    rerender(<Calendar months={2} range={{ from: '2026-12-08', to: '2027-01-02' }} onRangeChange={onRangeChange} today="2026-12-14" />);
    expect(container.querySelectorAll('.calendar-cell.is-in-range')).toHaveLength(26);
    expect(day('Tuesday, December 8, 2026')).toHaveClass('is-selected', 'is-range-start');
    expect(day('Saturday, January 2, 2027')).toHaveClass('is-selected', 'is-range-end');
  });
});

describe('DatePicker (L-423)', () => {
  function Harness(props: Partial<React.ComponentProps<typeof DatePicker>>) {
    const [v, setV] = React.useState(props.value ?? '');
    return <DatePicker label="Expires on" today="2026-12-14" min="2026-12-14" {...props} value={v} onChange={(x) => { setV(x); props.onChange && props.onChange(x); }} />;
  }

  it('is a labelled field with help', () => {
    render(<Harness help="The link stops working at the end of this day." />);
    const trigger = screen.getByLabelText('Expires on');
    expect(trigger).toHaveClass('date-trigger');
    expect(trigger).toHaveTextContent('Select a date…');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAccessibleDescription('The link stops working at the end of this day.');
  });

  it('an error string replaces the help and rings the trigger', () => {
    render(<Harness help="Help" error="Choose a date after today." />);
    const trigger = screen.getByLabelText('Expires on');
    expect(trigger).toHaveClass('is-error');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAccessibleDescription('Choose a date after today.');
    expect(screen.queryByText('Help')).toBeNull();
  });

  it('opens a dialog with presets, the grid and Cancel/Confirm; a pick updates the trigger', () => {
    const onChange = jest.fn();
    render(<Harness onChange={onChange} presets={[{ label: 'In 7 days', value: '2026-12-21' }]} />);
    fireEvent.click(screen.getByLabelText('Expires on'));
    const dialog = screen.getByRole('dialog', { name: 'Expires on' });
    expect(dialog).toHaveClass('date-range-panel', 'date-picker-panel');
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'In 7 days' }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-21');
    expect(screen.getByRole('button', { name: 'In 7 days' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(day('Thursday, December 17, 2026'));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-17');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText('Expires on')).toHaveTextContent('Dec 17, 2026');
  });

  it('Cancel puts back the value the panel opened with', () => {
    const onChange = jest.fn();
    render(<Harness value="2026-12-20" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Expires on'));
    fireEvent.click(day('Thursday, December 17, 2026'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-20');
    expect(screen.getByLabelText('Expires on')).toHaveTextContent('Dec 20, 2026');
  });

  it('Esc closes and returns focus to the trigger', () => {
    render(<Harness />);
    const trigger = screen.getByLabelText('Expires on');
    fireEvent.click(trigger);
    act(() => { fireEvent.keyDown(document, { key: 'Escape' }); });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('formatDate is timezone-proof', () => {
    expect(formatDate('2026-01-01')).toBe('Jan 1, 2026');
    expect(formatDate('2026-01-01', 'pt-BR')).toBe('1 de jan. de 2026');
    expect(formatDate('')).toBe('');
  });
});

describe('DateRangePicker calendar (L-425)', () => {
  it('keeps the two date inputs by default', () => {
    render(<DateRangePicker from="" to="" onChange={() => {}} portal={false} />);
    fireEvent.click(screen.getByRole('button', { expanded: false }));
    expect(document.querySelectorAll('input[type="date"]')).toHaveLength(2);
    expect(screen.queryByRole('grid')).toBeNull();
  });

  it('calendar shows two months and picks a period', () => {
    const onChange = jest.fn();
    render(<DateRangePicker from="2026-12-08" to="" onChange={onChange} portal={false} calendar today="2026-12-14" />);
    fireEvent.click(screen.getByRole('button', { expanded: false }));
    expect(document.querySelectorAll('input[type="date"]')).toHaveLength(0);
    expect(screen.getAllByRole('grid').map((g) => g.getAttribute('aria-label'))).toEqual(['December 2026', 'January 2027']);
    fireEvent.click(day('Thursday, December 10, 2026'));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-08', '2026-12-10');
  });
});
