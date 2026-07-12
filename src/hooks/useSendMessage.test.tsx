import { it, expect } from 'vitest';
import type { ReactNode } from 'react';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../test/setup';
import { useSendMessage } from './useSendMessage';

function makeWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  client.setQueryData(['messages'], []);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

it('optimistically adds a message then reconciles on success', async () => {
  const { client, wrapper } = makeWrapper();
  const { result } = renderHook(() => useSendMessage(), { wrapper });

  act(() => result.current.send({ message: 'hi', author: 'Me' }));
  expect((client.getQueryData(['messages']) as unknown[]).length).toBe(1);

  await waitFor(() => {
    const list = client.getQueryData(['messages']) as { _id: string }[];
    expect(list[0]._id).toBe('new');
  });
});

it('marks the message failed and records its id on error', async () => {
  server.use(
    http.post('*/api/v1/messages', () =>
      HttpResponse.json({ message: 'nope', statusCode: 500 }, { status: 500 }),
    ),
  );
  const { wrapper } = makeWrapper();
  const { result } = renderHook(() => useSendMessage(), { wrapper });

  act(() => result.current.send({ message: 'hi', author: 'Me' }));
  await waitFor(() => expect(result.current.failedIds).toHaveLength(1));
});
