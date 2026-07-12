import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MessageComposer } from './MessageComposer';

it('sends on Enter, ignores empty input, and adds a newline on Shift+Enter', async () => {
  const onSend = vi.fn();
  render(<MessageComposer onSend={onSend} disabled={false} />);
  const input = screen.getByLabelText(/message/i);

  await userEvent.click(input);
  await userEvent.keyboard('{Enter}');
  expect(onSend).not.toHaveBeenCalled();

  await userEvent.type(input, 'hello');
  await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
  expect(onSend).not.toHaveBeenCalled();

  await userEvent.keyboard('{Enter}');
  expect(onSend).toHaveBeenCalledWith('hello');
});

it('disables sending while the composer is disabled', async () => {
  const onSend = vi.fn();
  render(<MessageComposer onSend={onSend} disabled={true} />);
  await userEvent.type(screen.getByLabelText(/message/i), 'hi');
  await userEvent.keyboard('{Enter}');
  expect(onSend).not.toHaveBeenCalled();
});
