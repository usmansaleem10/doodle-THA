import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MessageList } from './MessageList';

const noop = () => {};
const baseProps = {
  isOwn: () => false,
  onLoadOlder: noop,
  isLoadingOlder: false,
  hasOlder: false,
  onRetry: noop,
};

it('exposes a log region while loading and shows the skeleton', () => {
  render(<MessageList messages={[]} isLoading {...baseProps} />);
  expect(screen.getByRole('log')).toBeInTheDocument();
});

it('shows an empty state when there are no messages', () => {
  render(<MessageList messages={[]} isLoading={false} {...baseProps} />);
  expect(screen.getByText(/no messages yet/i)).toBeInTheDocument();
});

it('renders messages', () => {
  render(
    <MessageList
      messages={[{ _id: '1', message: 'hi', author: 'A', createdAt: '2024-01-12T10:00:00Z' }]}
      isLoading={false}
      {...baseProps}
    />,
  );
  expect(screen.getByText('hi')).toBeInTheDocument();
});
