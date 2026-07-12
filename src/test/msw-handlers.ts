import { http, HttpResponse } from 'msw';

export const seededMessages = [
  { _id: '1', message: 'Hello', author: 'Luka', createdAt: '2024-01-12T10:30:00Z' },
];

export const handlers = [
  http.get('*/api/v1/messages', () => HttpResponse.json(seededMessages)),
  http.post('*/api/v1/messages', async ({ request }) => {
    const body = (await request.json()) as { message: string; author: string };
    return HttpResponse.json(
      { _id: 'new', ...body, createdAt: '2024-01-12T11:00:00Z' },
      { status: 201 },
    );
  }),
];
