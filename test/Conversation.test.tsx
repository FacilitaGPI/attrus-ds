/**
 * Conversation contract: a named log, authored messages, withheld text that
 * never reaches the DOM, native details for specialist turns, and a composer
 * that cannot send blank or twice.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Conversation, ConversationComposer, ConversationGroup, ConversationMessage,
} from '../src/react/Conversation/Conversation';

const SECRET = 'account 000-123';
const log = () => screen.getByRole('log', { name: 'Conversation' });
const articles = () => Array.from(document.querySelectorAll('article'));

describe('Conversation log', () => {
  it('shows the empty text only with no messages', () => {
    const { rerender } = render(<Conversation empty="Nothing yet">{[]}{false}</Conversation>);
    expect(log().textContent).toBe('Nothing yet');
    rerender(<Conversation empty="Nothing yet"><ConversationMessage from="user" author="You">Hi</ConversationMessage></Conversation>);
    expect(screen.queryByText('Nothing yet')).toBeNull();
  });

  it('is focusable, named, and busy only while an answer arrives', () => {
    const { rerender } = render(<Conversation busy />);
    expect(log().getAttribute('aria-busy')).toBe('true');
    expect(log().getAttribute('tabindex')).toBe('0');
    rerender(<Conversation />);
    expect(log().hasAttribute('aria-busy')).toBe(false);
  });

  it('keeps DOM order across turns and specialist groups, and names each author', () => {
    render(
      <Conversation>
        <ConversationMessage from="user" author="You">one</ConversationMessage>
        <ConversationGroup title="Asked the research specialist">
          <ConversationMessage from="specialist" author="Research specialist">two</ConversationMessage>
        </ConversationGroup>
        <ConversationMessage from="agent" author="Agent">three</ConversationMessage>
      </Conversation>,
    );
    expect(articles().map((a) => [a.querySelector('.msg-author')!.textContent, a.querySelector('.msg-text')!.textContent]))
      .toEqual([['You', 'one'], ['Research specialist', 'two'], ['Agent', 'three']]);
    expect(articles().map((a) => a.classList[1])).toEqual(['msg-user', 'msg-specialist', 'msg-agent']);
  });

  it('collapses a group by default and opens it on request', () => {
    render(<><ConversationGroup title="closed">x</ConversationGroup><ConversationGroup title="open" defaultOpen>y</ConversationGroup></>);
    const [closed, open] = Array.from(document.querySelectorAll('details.conversation-group')) as HTMLDetailsElement[];
    expect([closed.open, open.open]).toEqual([false, true]);
    expect(closed.querySelector('summary')!.textContent).toBe('closed');
  });

  it('grows a streamed answer in place, from empty', () => {
    const view = (text: string, streaming: boolean) => <ConversationMessage from="agent" author="Agent" streaming={streaming}>{text}</ConversationMessage>;
    const { rerender } = render(view('', true));
    const node = articles()[0];
    for (const text of ['He', 'Hello\n', 'Hello\nthere']) {
      rerender(view(text, true));
      expect(node.querySelector('.msg-text')!.textContent).toBe(text);
      expect(node.classList.contains('is-streaming')).toBe(true);
    }
    rerender(view('Hello\nthere', false));
    expect(node.classList.contains('is-streaming')).toBe(false);
  });

  it('shows a failed message with its reason and footer', () => {
    render(<ConversationMessage from="user" author="You" error="Not sent" footer={<button>Retry</button>}>Hi</ConversationMessage>);
    expect(articles()[0].classList.contains('is-error')).toBe(true);
    expect(document.querySelector('.msg-error')!.textContent).toBe('Not sent');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });
});

describe('Concealed text', () => {
  const view = (concealed: boolean, onReveal?: () => void) => (
    <ConversationMessage from="user" author="Customer" concealed={concealed} onReveal={onReveal}>{SECRET}</ConversationMessage>
  );

  it('keeps the text out of the DOM and offers no button without onReveal', () => {
    render(view(true));
    expect(document.body.innerHTML).not.toContain(SECRET);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Text hidden')).toBeTruthy();
  });

  it('asks the consumer to reveal, then focuses and announces', () => {
    const onReveal = jest.fn();
    const { rerender } = render(view(true, onReveal));
    fireEvent.click(screen.getByRole('button', { name: 'Show text' }));
    expect(onReveal).toHaveBeenCalledTimes(1);
    expect(document.body.innerHTML).not.toContain(SECRET);
    expect(screen.getByRole('status').textContent).toBe('');
    rerender(view(false, onReveal));
    expect(screen.getByText(SECRET)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Text shown');
    expect(document.activeElement).toBe(articles()[0]);
    rerender(view(true, onReveal));
    expect(document.body.innerHTML).not.toContain(SECRET);
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('neither announces nor steals focus for text that was never concealed', () => {
    render(view(false));
    expect(screen.queryByRole('status')).toBeNull();
    expect(document.activeElement).toBe(document.body);
  });
});

describe('ConversationComposer', () => {
  function setup(props: Partial<React.ComponentProps<typeof ConversationComposer>> = {}) {
    const onSubmit = jest.fn();
    render(<ConversationComposer value="hello" onChange={() => {}} onSubmit={onSubmit} {...props} />);
    return {
      onSubmit,
      field: screen.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement,
      button: screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement,
    };
  }

  it('sends by button and Ctrl/Cmd+Enter, not by plain Enter or during IME composition', () => {
    const { onSubmit, field, button } = setup();
    fireEvent.keyDown(field, { key: 'Enter' });
    fireEvent.keyDown(field, { key: 'Enter', shiftKey: true });
    fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true, isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(button);
    fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true });
    fireEvent.keyDown(field, { key: 'Enter', metaKey: true });
    expect(onSubmit.mock.calls).toEqual([['hello'], ['hello'], ['hello']]);
  });

  it.each([
    ['blank', { value: ' \n ' }],
    ['sending', { sending: true }],
    ['disabled', { disabled: true }],
  ])('never sends when %s', (_name, props) => {
    const { onSubmit, field, button } = setup(props);
    fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true });
    fireEvent.submit(button.closest('form')!);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps the field readable while sending and keeps the button named', () => {
    const { field, button } = setup({ sending: true });
    expect([field.readOnly, field.disabled, button.disabled, button.classList.contains('is-loading')]).toEqual([true, false, true, true]);
  });

  it('describes the field with the note, and an error replaces it as an alert', () => {
    const { field } = setup({ note: 'Read only test', error: 'Could not send' });
    expect(screen.getByRole('alert').textContent).toBe('Could not send');
    expect(screen.queryByText('Read only test')).toBeNull();
    expect(field.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
  });
});
