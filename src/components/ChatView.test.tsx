import { it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChatView } from './ChatView';

function renderChat() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ChatView />
    </QueryClientProvider>,
  );
}

beforeEach(() => localStorage.clear());

it('gates on a display name, then loads the conversation', async () => {
  renderChat();
  await userEvent.type(screen.getByLabelText(/name/i), 'Me');
  await userEvent.click(screen.getByRole('button', { name: /start chatting/i }));
  await waitFor(() => expect(screen.getByText('Hello')).toBeInTheDocument());
});

it('sends a new message', async () => {
  localStorage.setItem('doodle.author', 'Me');
  renderChat();
  await waitFor(() => expect(screen.getByText('Hello')).toBeInTheDocument());

  await userEvent.type(screen.getByRole('textbox', { name: 'Message' }), 'yo');
  await userEvent.click(screen.getByRole('button', { name: /send/i }));
  await waitFor(() => expect(screen.getByText('yo')).toBeInTheDocument());
});
