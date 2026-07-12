import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MessageItem } from './MessageItem';

const message = {
  _id: '1',
  message: 'Thanks Peter',
  author: 'martin57',
  createdAt: '2018-03-10T10:19:00Z',
};

it('shows the author for others and hides it for own messages', () => {
  const { rerender } = render(<MessageItem message={message} isOwn={false} />);
  expect(screen.getByText('martin57')).toBeInTheDocument();
  expect(screen.getByText('Thanks Peter')).toBeInTheDocument();

  rerender(<MessageItem message={message} isOwn={true} />);
  expect(screen.queryByText('martin57')).not.toBeInTheDocument();
});

it('offers a Retry action on a failed own message', async () => {
  const onRetry = vi.fn();
  render(<MessageItem message={{ ...message, status: 'failed' }} isOwn onRetry={onRetry} />);
  const retry = screen.getByRole('button', { name: /retry/i });
  await userEvent.click(retry);
  expect(onRetry).toHaveBeenCalledOnce();
});
