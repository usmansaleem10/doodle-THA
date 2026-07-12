import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../test/setup';
import { getMessages, createMessage } from './messages';

describe('messages api', () => {
  it('sends the Bearer token and returns messages', async () => {
    let authHeader = '';
    server.use(
      http.get('*/api/v1/messages', ({ request }) => {
        authHeader = request.headers.get('authorization') ?? '';
        return HttpResponse.json([
          { _id: '1', message: 'hi', author: 'A', createdAt: '2024-01-12T10:30:00Z' },
        ]);
      }),
    );
    const messages = await getMessages({ limit: 50 });
    expect(authHeader).toMatch(/^Bearer /);
    expect(messages[0].author).toBe('A');
  });

  it('forwards pagination params in the query string', async () => {
    let params = new URLSearchParams();
    server.use(
      http.get('*/api/v1/messages', ({ request }) => {
        params = new URL(request.url).searchParams;
        return HttpResponse.json([]);
      }),
    );
    await getMessages({ after: '2024-01-12T10:00:00Z', limit: 10 });
    expect(params.get('after')).toBe('2024-01-12T10:00:00Z');
    expect(params.get('limit')).toBe('10');
  });

  it('POSTs a new message and returns it', async () => {
    const created = await createMessage({ message: 'yo', author: 'Me' });
    expect(created._id).toBe('new');
  });

  it('throws a normalized error on 401', async () => {
    server.use(
      http.get('*/api/v1/messages', () =>
        HttpResponse.json({ message: 'Invalid token', statusCode: 401 }, { status: 401 }),
      ),
    );
    await expect(getMessages({})).rejects.toMatchObject({ statusCode: 401 });
  });
});
