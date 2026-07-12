import { apiFetch } from './client';
import { decodeEntities } from '../lib/html';
import type { Message, CreateMessageBody, GetMessagesParams } from './types';

function decodeMessage(message: Message): Message {
  return {
    ...message,
    message: decodeEntities(message.message),
    author: decodeEntities(message.author),
  };
}

function buildMessagesPath({ after, before, limit }: GetMessagesParams): string {
  const searchParams = new URLSearchParams();
  if (after) searchParams.set('after', after);
  if (before) searchParams.set('before', before);
  if (limit) searchParams.set('limit', String(limit));
  const queryString = searchParams.toString();
  return `/api/v1/messages${queryString ? `?${queryString}` : ''}`;
}

export async function getMessages(params: GetMessagesParams): Promise<Message[]> {
  const messages = await apiFetch<Message[]>(buildMessagesPath(params));
  return messages.map(decodeMessage);
}

export async function createMessage(body: CreateMessageBody): Promise<Message> {
  const createdMessage = await apiFetch<Message>('/api/v1/messages', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return decodeMessage(createdMessage);
}
