import React from 'react';
import { render } from '@testing-library/react';
import { AssistantMark } from '../src/react/AssistantMark/AssistantMark';
import { assistantMarkSize, mountAssistantMark } from '../src/react/AssistantMark/assistant-mark-engine.js';

// jsdom has no 2D context: the engine keeps the element and draws nothing.
beforeAll(() => {
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
});

it('is decorative and carries state and size', () => {
  const { container } = render(<AssistantMark state="working" size={24} />);
  const el = container.querySelector('.assistant-mark') as HTMLElement;
  expect(el.getAttribute('aria-hidden')).toBe('true');
  expect(el.dataset.state).toBe('working');
  expect(el.dataset.size).toBe('24');
  expect(el.style.getPropertyValue('--assistant-mark-size')).toBe('24px');
  expect(el.querySelector('canvas')).not.toBeNull();
});

it('defaults to idle at 40 and follows state changes', () => {
  const { container, rerender } = render(<AssistantMark />);
  const el = container.querySelector('.assistant-mark') as HTMLElement;
  expect(el.dataset.state).toBe('idle');
  expect(el.dataset.size).toBe('40');
  rerender(<AssistantMark state="done" />);
  expect(el.dataset.state).toBe('done');
});

it('snaps sizes to the published ones', () => {
  expect(assistantMarkSize(18)).toBe(16);
  expect(assistantMarkSize(30)).toBe(24);
  expect(assistantMarkSize(56)).toBe(64);
});

it('mounts on plain markup and changes state', () => {
  document.body.innerHTML = '<span class="assistant-mark" data-state="listening" data-size="64"></span>';
  const el = document.querySelector('.assistant-mark') as HTMLElement;
  const mark = mountAssistantMark(el);
  expect(el.querySelector('canvas')).not.toBeNull();
  expect(el.getAttribute('aria-hidden')).toBe('true');
  mark.setState('error');
  expect(el.dataset.state).toBe('error');
  mark.setState('nope' as never);
  expect(el.dataset.state).toBe('error');
  mark.destroy();
});
