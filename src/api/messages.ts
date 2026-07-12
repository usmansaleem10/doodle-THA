import { apiClient } from './client';
import { decodeEntities } from '../lib/html';
import type { Message, CreateMessageBody, GetMessagesParams } from './types';

const MESSAGES_ENDPOINT = '/api/v1/messages';

function decodeMessage(message: Message): Message {
  return {
    ...message,
    message: decodeEntities(message.message),
    author: decodeEntities(message.author),
  };
}

export async function getMessages(params: GetMessagesParams): Promise<Message[]> {
  const { data } = await apiClient.get<Message[]>(MESSAGES_ENDPOINT, { params });
  return data.map(decodeMessage);
}

export async function createMessage(body: CreateMessageBody): Promise<Message> {
  const { data } = await apiClient.post<Message>(MESSAGES_ENDPOINT, body);
  return decodeMessage(data);
}
