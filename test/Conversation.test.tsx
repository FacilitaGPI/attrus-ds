/**
 * Conversation contract: a named log, authored messages, withheld text that
 * never reaches the DOM, visible indented specialist turns, and a composer
 * that cannot send blank or twice.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Conversation, ConversationComposer, ConversationGroup, ConversationMessage,
} from '../src/react/Conversation/Conversation';

const SECRET = 'account 000-123';
const log = () => screen.getByRole('region', { name: 'Conversation' });
const composer = <ConversationComposer value="" onChange={() => {}} onSubmit={() => {}} />;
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

  it('shows specialist answers without a click, in a named silent group', () => {
    render(
      <ConversationGroup title="Research specialist">
        <ConversationMessage from="specialist" author="Research specialist" badge={<span className="pill">Answered</span>}>two</ConversationMessage>
      </ConversationGroup>,
    );
    const group = screen.getByRole('group', { name: 'Research specialist' });
    expect([group.tagName, group.getAttribute('aria-live'), document.querySelector('details')]).toEqual(['DIV', 'off', null]);
    expect(group.querySelector('.msg-head .pill')!.textContent).toBe('Answered');
  });

  it('is a log only with a composer, and history has no status', () => {
    const { rerender } = render(<Conversation />);
    expect([screen.queryByRole('log'), screen.queryByRole('status')]).toEqual([null, null]);
    rerender(<Conversation composer={composer} />);
    expect(screen.getByRole('log', { name: 'Conversation' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('announces a streamed answer once, when it ends, and keeps the log quiet about it', () => {
    const view = (text: string, streaming: boolean) => (
      <Conversation composer={composer}>
        <ConversationMessage from="agent" author="Agent" streaming={streaming} footer="Took 2 s">{text}</ConversationMessage>
      </Conversation>
    );
    const { rerender } = render(view('He', true));
    const status = screen.getByRole('status');
    expect([articles()[0].getAttribute('aria-live'), status.textContent]).toEqual(['off', '']);
    rerender(view('Hello', true));
    expect(status.textContent).toBe('');
    rerender(view('Hello there', false));
    expect(status.textContent).toBe('Hello there');
    expect(articles()[0].getAttribute('aria-live')).toBe('off');
    expect(document.querySelector('.msg-foot')!.getAttribute('aria-live')).toBe('off');
  });

  const answers = (...list: Array<Partial<React.ComponentProps<typeof ConversationMessage>> & { id: string }>) => (
    <Conversation composer={composer}>
      {list.map(({ id, ...props }) => (
        <ConversationMessage key={id} from="agent" author="Agent" {...props}>{props.children ?? id}</ConversationMessage>
      ))}
    </Conversation>
  );
  const status = () => document.querySelector('section > [role="status"]')!.textContent;

  it.each([['with partial text', 'The rel'], ['before any text', '']])('announces why an answer failed %s', (_name, text) => {
    const { rerender } = render(answers({ id: 'a', streaming: true, children: text }));
    rerender(answers({ id: 'a', children: text, error: 'The answer failed' }));
    expect(status()).toBe('The answer failed');
  });

  it('announces every answer that ends in the same render', () => {
    const { rerender } = render(answers({ id: 'A', streaming: true }, { id: 'B', streaming: true }));
    rerender(answers({ id: 'A' }, { id: 'B' }));
    expect(status()).toBe('A B');
  });

  it('empties the status when only one of two announced answers is concealed', () => {
    const { rerender } = render(answers({ id: 'a', streaming: true, children: SECRET }, { id: 'B', streaming: true }));
    rerender(answers({ id: 'a', children: SECRET }, { id: 'B' }));
    expect(status()).toBe(`${SECRET} B`);
    rerender(answers({ id: 'a', concealed: true, children: SECRET }, { id: 'B' }));
    expect(status()).toBe('');
    expect(document.body.innerHTML).not.toContain(SECRET);
  });

  it.each([
    ['paragraphs', <><p>one</p><p>two</p></>, 'one two'],
    ['list items', <ul><li>one</li><li>two</li></ul>, 'one two'],
    ['line breaks', <>one<br />two</>, 'one two'],
    ['a summary', <details><summary>one</summary>two</details>, 'one two'],
    ['page sections', <><header>a</header><main>b</main><footer>c</footer><nav>d</nav><aside>e</aside><article>f</article><address>g</address></>, 'a b c d e f g'],
    ['a caption', <table><caption>one</caption><tbody><tr><td>two</td></tr></tbody></table>, 'one two'],
    ['an HTML comment', <div dangerouslySetInnerHTML={{ __html: 'pay<!-- -->ment' }} />, 'payment'],
    ['inline markup inside a word', <p><strong>on</strong>e <em>two</em></p>, 'one two'],
  ])('announces %s as separate words only where they are', (_name, children, spoken) => {
    const { rerender } = render(answers({ id: 'a', streaming: true, children }));
    rerender(answers({ id: 'a', children }));
    expect(status()).toBe(spoken);
  });

  it('empties the status when the next answer starts', () => {
    const { rerender } = render(answers({ id: 'A', streaming: true }));
    rerender(answers({ id: 'A' }));
    expect(status()).toBe('A');
    rerender(answers({ id: 'A' }, { id: 'B', streaming: true }));
    expect(status()).toBe('');
  });

  it('never announces an answer removed while streaming', () => {
    const { rerender } = render(answers({ id: 'A', streaming: true }, { id: 'B', streaming: true }));
    rerender(answers({ id: 'B' }));
    expect(status()).toBe('B');
  });

  it.each([
    ['concealed', answers({ id: 'a', concealed: true, children: SECRET })],
    ['removed', answers()],
  ])('keeps no announced text once the message is %s', (_name, after) => {
    const { rerender } = render(answers({ id: 'a', streaming: true, children: SECRET }));
    rerender(answers({ id: 'a', children: SECRET }));
    expect(status()).toBe(SECRET);
    rerender(after);
    expect(status()).toBe('');
    expect(document.body.innerHTML).not.toContain(SECRET);
  });

  it('shows authors unless asked to keep them for screen readers', () => {
    const section = () => document.querySelector('section')!.className;
    const { rerender } = render(<Conversation composer={composer} />);
    expect(section()).toBe('conversation');
    rerender(<Conversation composer={composer} hideAuthors />);
    expect(section()).toBe('conversation is-authors-hidden');
  });

  it('accepts block content in a message', () => {
    const error = jest.spyOn(console, 'error');
    render(<ConversationMessage from="agent" author="Agent"><ul><li>a</li></ul></ConversationMessage>);
    expect(error).not.toHaveBeenCalled();
    expect(articles()[0].hasAttribute('aria-live')).toBe(false);
    error.mockRestore();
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
    expect(articles()[0].getAttribute('aria-live')).toBe('off');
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

  it('sends by button, Enter and Ctrl/Cmd+Enter, not by Shift+Enter or during IME composition', () => {
    const { onSubmit, field, button } = setup();
    expect(fireEvent.keyDown(field, { key: 'Enter', shiftKey: true })).toBe(true);
    fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(field, { key: 'Enter' })).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    fireEvent.click(button);
    fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true });
    fireEvent.keyDown(field, { key: 'Enter', metaKey: true });
    expect(onSubmit.mock.calls).toEqual(Array(4).fill(['hello']));
  });

  it.each([
    ['blank', { value: ' \n ' }],
    ['sending', { sending: true }],
    ['disabled', { disabled: true }],
  ])('never sends when %s', (_name, props) => {
    const { onSubmit, field, button } = setup(props);
    fireEvent.keyDown(field, { key: 'Enter' });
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
