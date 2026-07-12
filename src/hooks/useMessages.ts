import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getMessages } from '../api/messages';
import { ApiError } from '../api/client';
import { mergeById } from '../lib/merge';
import type { Message, NormalizedApiError } from '../api/types';

const PAGE_SIZE = 50;
const POLL_INTERVAL_MS = 5000;
export const MESSAGES_KEY = ['messages'] as const;

const isOptimistic = (message: Message): boolean => message._id.startsWith('temp-');

export function useMessages() {
  const queryClient = useQueryClient();
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [hasOlder, setHasOlder] = useState(true);

  const initialQuery = useQuery({
    queryKey: MESSAGES_KEY,
    queryFn: () => getMessages({ limit: PAGE_SIZE }),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const messages: Message[] = initialQuery.data ?? [];

  useEffect(() => {
    let isCancelled = false;

    const pollForNewMessages = async () => {
      if (document.hidden) return;
      const cachedMessages = queryClient.getQueryData<Message[]>(MESSAGES_KEY) ?? [];
      const newestServerMessage = [...cachedMessages].reverse().find((m) => !isOptimistic(m));
      try {
        const newerPage = await getMessages(
          newestServerMessage
            ? { after: newestServerMessage.createdAt, limit: PAGE_SIZE }
            : { limit: PAGE_SIZE },
        );
        if (isCancelled || newerPage.length === 0) return;
        queryClient.setQueryData<Message[]>(MESSAGES_KEY, (existing = []) =>
          mergeById(existing, newerPage),
        );
      } catch {
        return;
      }
    };

    const intervalId = setInterval(pollForNewMessages, POLL_INTERVAL_MS);
    return () => {
      isCancelled = true;
      clearInterval(intervalId);
    };
  }, [queryClient]);

  const loadOlder = useCallback(async () => {
    const cachedMessages = queryClient.getQueryData<Message[]>(MESSAGES_KEY) ?? [];
    const oldestMessage = cachedMessages[0];
    if (!oldestMessage || isLoadingOlder) return;

    setIsLoadingOlder(true);
    try {
      const olderPage = await getMessages({ before: oldestMessage.createdAt, limit: PAGE_SIZE });
      queryClient.setQueryData<Message[]>(MESSAGES_KEY, (existing = []) =>
        mergeById(olderPage, existing),
      );
      if (olderPage.length < PAGE_SIZE) setHasOlder(false);
    } finally {
      setIsLoadingOlder(false);
    }
  }, [queryClient, isLoadingOlder]);

  const error =
    initialQuery.error instanceof ApiError ? (initialQuery.error.info as NormalizedApiError) : null;

  return {
    messages,
    isLoading: initialQuery.isLoading,
    error,
    loadOlder,
    isLoadingOlder,
    hasOlder,
  };
}
