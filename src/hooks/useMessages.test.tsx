import { it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../test/setup';
import { useMessages } from './useMessages';
import type { Message } from '../api/types';

function makeWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

it('loads initial messages oldest-first', async () => {
  server.use(
    http.get('*/api/v1/messages', () =>
      HttpResponse.json([
        { _id: '1', message: 'first', author: 'A', createdAt: '2024-01-12T10:00:00Z' },
        { _id: '2', message: 'second', author: 'B', createdAt: '2024-01-12T10:05:00Z' },
      ]),
    ),
  );
  const { wrapper } = makeWrapper();
  const { result } = renderHook(() => useMessages(), { wrapper });
  await waitFor(() => expect(result.current.messages).toHaveLength(2));
  expect(result.current.messages[0]._id).toBe('1');
});

it('poll appends new messages without clobbering an optimistic write', async () => {
  vi.useFakeTimers();
  try {
    server.use(
      http.get('*/api/v1/messages', ({ request }) => {
        const after = new URL(request.url).searchParams.get('after');
        if (after) {
          return HttpResponse.json([
            { _id: '2', message: 'polled', author: 'B', createdAt: '2024-01-12T10:05:00Z' },
          ] satisfies Message[]);
        }
        return HttpResponse.json([
          { _id: '1', message: 'first', author: 'A', createdAt: '2024-01-12T10:00:00Z' },
        ] satisfies Message[]);
      }),
    );
    const { client, wrapper } = makeWrapper();
    const { result } = renderHook(() => useMessages(), { wrapper });
    await vi.waitFor(() => expect(result.current.messages).toHaveLength(1));

    client.setQueryData<Message[]>(['messages'], (existing = []) => [
      ...existing,
      { _id: 'temp-1', message: 'optimistic', author: 'Me', createdAt: '2024-01-12T10:02:00Z' },
    ]);

    await vi.advanceTimersByTimeAsync(5000);

    await vi.waitFor(() => expect(result.current.messages).toHaveLength(3));
    expect(result.current.messages.map((message) => message._id)).toEqual(['1', 'temp-1', '2']);
  } finally {
    vi.useRealTimers();
  }
});
