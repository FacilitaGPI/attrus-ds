/**
 * A sent secret is never shown again; a generated credential is shown once and
 * revoked only after a confirmation. All values here are obviously fake.
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { SecretForm, SecretFormProps } from '../src/react/SecretForm/SecretForm';
import { CredentialOnce } from '../src/react/CredentialOnce/CredentialOnce';

const FAKE = 'fake-value-for-tests';

const props: SecretFormProps = {
  signedInAs: 'Alex Example',
  resource: 'Example service',
  requester: 'Sam Sample',
  onSubmit: () => {},
};
const field = () => screen.getByLabelText('Secret') as HTMLTextAreaElement;
const send = () => fireEvent.submit(field().closest('form')!);
const type = (value: string) => fireEvent.input(field(), { target: { value } });

describe('SecretForm', () => {
  it('labels the field and keeps the browser from remembering it', () => {
    render(<SecretForm {...props} />);
    expect(field()).toHaveAttribute('autocomplete', 'off');
    expect(field()).toHaveAttribute('spellcheck', 'false');
    expect(field()).not.toHaveAttribute('name');
    expect(field().closest('form')).toHaveAttribute('method', 'post');
  });

  it.each(['', '   ', '\n\t\n'])('does not submit a blank value %j', (value) => {
    const onSubmit = jest.fn();
    render(<SecretForm {...props} onSubmit={onSubmit} />);
    type(value);
    send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription('Paste the secret before sending.');
    expect(field()).toHaveFocus();
    type('x');
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it.each([FAKE, '  padded  ', 'line one\nline two', 'x'.repeat(5000)])('submits the exact value', (value) => {
    const onSubmit = jest.fn();
    render(<SecretForm {...props} onSubmit={onSubmit} />);
    type(value);
    send();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(value);
  });

  it.each([{ status: 'sending' as const }, { disabled: true }])('ignores a submit while %j', (extra) => {
    const onSubmit = jest.fn();
    const { rerender } = render(<SecretForm {...props} onSubmit={onSubmit} />);
    type(FAKE);
    rerender(<SecretForm {...props} {...extra} onSubmit={onSubmit} />);
    send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('keeps the value on a server error so it can be sent again', () => {
    const { rerender } = render(<SecretForm {...props} />);
    type(FAKE);
    rerender(<SecretForm {...props} status="sending" />);
    expect(field()).toHaveAttribute('readonly');
    rerender(<SecretForm {...props} error="Could not store it." />);
    expect(field()).toHaveValue(FAKE);
    expect(field()).toHaveAccessibleDescription('Could not store it.');
  });

  it.each([true, false])('focuses the field when a send fails (error with the status: %j)', (together) => {
    const { rerender } = render(<SecretForm {...props} />);
    type(FAKE);
    rerender(<SecretForm {...props} status="sending" />);
    field().blur();
    if (!together) rerender(<SecretForm {...props} />);
    rerender(<SecretForm {...props} error="Could not store it." />);
    expect(field()).toHaveFocus();
  });

  it('does not steal focus for an error that answers no send', () => {
    render(<SecretForm {...props} error="Could not store it." />);
    expect(document.body).toHaveFocus();
  });

  it('focuses the field when a send reported with `disabled` fails', () => {
    const { rerender } = render(<SecretForm {...props} />);
    type(FAKE);
    send();
    rerender(<SecretForm {...props} disabled />);
    field().blur();
    rerender(<SecretForm {...props} disabled error="Could not store it." />);
    expect(document.body).toHaveFocus();
    rerender(<SecretForm {...props} error="Could not store it." />);
    expect(field()).toHaveFocus();
  });

  it('focuses the field once per failed send, not on later errors', () => {
    const { rerender } = render(<SecretForm {...props} />);
    type(FAKE);
    rerender(<SecretForm {...props} status="sending" />);
    rerender(<SecretForm {...props} error="Could not store it." />);
    field().blur();
    rerender(<SecretForm {...props} error="Still could not." />);
    expect(document.body).toHaveFocus();
  });

  it('does not focus the field when a send ends without an error', () => {
    const { rerender } = render(<SecretForm {...props} />);
    type(FAKE);
    rerender(<SecretForm {...props} status="sending" />);
    field().blur();
    rerender(<SecretForm {...props} />);
    expect(document.body).toHaveFocus();
  });

  it('styles the card so the import order of cards.css does not matter', () => {
    const css = require('fs').readFileSync(require('path').join(__dirname, '../src/components/secret.css'), 'utf8');
    expect(css).toMatch(/^\.card\.secret \{/m);
    expect(css).not.toMatch(/^\s*\.secret \{/m);
  });

  it('removes the value once sent and moves focus to the confirmation', () => {
    const { rerender, container } = render(<SecretForm {...props} />);
    type(FAKE);
    rerender(<SecretForm {...props} status="sending" />);
    rerender(<SecretForm {...props} status="sent" />);
    expect(container.querySelector('textarea')).toBeNull();
    expect(container.innerHTML).not.toContain(FAKE);
    expect(screen.getByRole('status')).toHaveTextContent('Secret sent');
    expect(container.querySelector('.secret-done')).toHaveFocus();
    rerender(<SecretForm {...props} />);
    expect(field()).toHaveValue('');
  });

  it('does not steal focus when the page opens already sent', () => {
    render(<SecretForm {...props} status="sent" />);
    expect(document.body).toHaveFocus();
  });

  it('shows no field and no request details when unavailable', () => {
    const { container } = render(<SecretForm {...props} status="unavailable" />);
    expect(container.querySelector('textarea, button, dl')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Request unavailable');
    expect(container).not.toHaveTextContent('Example service');
  });
});

describe('CredentialOnce', () => {
  const clipboard = (writeText: jest.Mock | undefined) =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: writeText && { writeText } });
  const button = (name: string) => screen.getByRole('button', { name });

  it('shows the value once, with a warning, and never again after close', () => {
    const onClose = jest.fn();
    const { rerender, container } = render(<CredentialOnce label="API key" value={FAKE} onClose={onClose} />);
    expect(screen.getByText(FAKE)).toHaveClass('secret-value');
    expect(container).toHaveTextContent('will not be shown again');
    fireEvent.click(button('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(<CredentialOnce label="API key" value={FAKE} />);
    expect(container.innerHTML).not.toContain(FAKE);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText(/was shown once/)).toHaveFocus();
  });

  it.each([undefined, ''])('has no copy button without a value (%j)', (value) => {
    render(<CredentialOnce label="API key" value={value} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('cannot be seen again');
  });

  it('copies the exact value and says so', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    clipboard(writeText);
    render(<CredentialOnce label="API key" value={FAKE} />);
    await act(async () => { fireEvent.click(button('Copy')); });
    expect(writeText).toHaveBeenCalledWith(FAKE);
    expect(screen.getByText('Copied.')).toHaveAttribute('role', 'status');
  });

  it.each([undefined, jest.fn().mockRejectedValue(new Error('denied'))])('says when it cannot copy', async (writeText) => {
    clipboard(writeText);
    render(<CredentialOnce label="API key" value={FAKE} />);
    await act(async () => { fireEvent.click(button('Copy')); });
    expect(screen.getByText(/Could not copy/)).toBeInTheDocument();
  });

  it.each([FAKE, undefined])('revokes only after the confirmation (value %j)', (value) => {
    jest.useFakeTimers();
    const onRevoke = jest.fn();
    render(<CredentialOnce label="API key" value={value} onRevoke={onRevoke} />);
    fireEvent.click(button('Revoke'));
    expect(onRevoke).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent('Revoke API key?');

    fireEvent.click(button('Cancel'));
    act(() => { jest.runAllTimers(); });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onRevoke).not.toHaveBeenCalled();

    fireEvent.click(button('Revoke'));
    fireEvent.keyDown(document, { key: 'Escape' });
    act(() => { jest.runAllTimers(); });
    expect(onRevoke).not.toHaveBeenCalled();

    fireEvent.click(button('Revoke'));
    const confirm = screen.getByRole('dialog').querySelector('.btn-danger')!;
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(onRevoke).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

it.each([[{ disabled: true }], [{ status: 'sending' as const }]])('does not take focus from another field when a send fails (%j)', (busy) => {
  const ui = (p: object) => <><input aria-label="Other" /><SecretForm {...props} {...p} /></>;
  const { rerender } = render(ui({}));
  fireEvent.input(screen.getByLabelText('Secret'), { target: { value: 'abc' } });
  fireEvent.submit(screen.getByLabelText('Secret').closest('form')!);
  rerender(ui(busy));
  screen.getByLabelText('Other').focus();
  rerender(ui({ error: 'Could not store it.' }));
  expect(screen.getByLabelText('Other')).toHaveFocus();
});
