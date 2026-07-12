import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMessage } from '../api/messages';
import { mergeById } from '../lib/merge';
import { MESSAGES_KEY } from './useMessages';
import type { CreateMessageBody, Message } from '../api/types';

export interface OptimisticMessage extends Message {
  status?: 'sending' | 'failed';
}

let tempIdCounter = 0;
const nextTempId = (): string => `temp-${++tempIdCounter}`;

export function useSendMessage() {
  const queryClient = useQueryClient();
  const [failedIds, setFailedIds] = useState<string[]>([]);

  const updateMessages = (update: (messages: OptimisticMessage[]) => OptimisticMessage[]): void => {
    queryClient.setQueryData<OptimisticMessage[]>(MESSAGES_KEY, (messages = []) =>
      update(messages),
    );
  };

  const mutation = useMutation({
    mutationFn: (body: CreateMessageBody) => createMessage(body),
    onMutate: (body) => {
      const tempId = nextTempId();
      const optimisticMessage: OptimisticMessage = {
        _id: tempId,
        ...body,
        createdAt: new Date().toISOString(),
        status: 'sending',
      };
      updateMessages((messages) => [...messages, optimisticMessage]);
      return { tempId };
    },
    onSuccess: (createdMessage, _body, context) => {
      updateMessages((messages) =>
        mergeById(
          messages.filter((message) => message._id !== context?.tempId),
          [createdMessage],
        ),
      );
    },
    onError: (_error, _body, context) => {
      if (!context) return;
      updateMessages((messages) =>
        messages.map((message) =>
          message._id === context.tempId ? { ...message, status: 'failed' } : message,
        ),
      );
      setFailedIds((ids) => [...ids, context.tempId]);
    },
  });

  return {
    send: (body: CreateMessageBody) => mutation.mutate(body),
    isPending: mutation.isPending,
    failedIds,
    retry: (failedTempId: string, body: CreateMessageBody) => {
      setFailedIds((ids) => ids.filter((id) => id !== failedTempId));
      updateMessages((messages) => messages.filter((message) => message._id !== failedTempId));
      mutation.mutate(body);
    },
  };
}
