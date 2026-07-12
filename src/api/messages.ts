import { apiClient } from './client';
import { decodeEntities } from '../lib/html';
import type { Message, CreateMessageBody, GetMessagesParams } from './types';

function decodeMessage(message: Message): Message {
  return {
    ...message,
    message: decodeEntities(message.message),
    author: decodeEntities(message.author),
  };
}

export async function getMessages(params: GetMessagesParams): Promise<Message[]> {
  const { data } = await apiClient.get<Message[]>('/api/v1/messages', { params });
  return data.map(decodeMessage);
}

export async function createMessage(body: CreateMessageBody): Promise<Message> {
  const { data } = await apiClient.post<Message>('/api/v1/messages', body);
  return decodeMessage(data);
}
