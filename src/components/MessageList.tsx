import { useLayoutEffect, useRef } from 'react';
import { MessageItem } from './MessageItem';
import { Skeleton } from './Skeleton';
import type { OptimisticMessage } from '../hooks/useSendMessage';

interface Props {
  messages: OptimisticMessage[];
  isLoading: boolean;
  isOwn: (author: string) => boolean;
  onLoadOlder: () => void;
  isLoadingOlder: boolean;
  hasOlder: boolean;
  onRetry: (message: OptimisticMessage) => void;
}

const NEAR_BOTTOM_PX = 80;

export function MessageList({
  messages,
  isLoading,
  isOwn,
  onLoadOlder,
  isLoadingOlder,
  hasOlder,
  onRetry,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousCount = useRef(0);
  const previousScrollHeight = useRef(0);
  const oldestId = messages[0]?._id;
  const previousOldestId = useRef(oldestId);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const didGrow = messages.length > previousCount.current;
    const prependedOlder =
      didGrow && oldestId !== previousOldestId.current && previousCount.current > 0;

    if (prependedOlder) {
      container.scrollTop += container.scrollHeight - previousScrollHeight.current;
    } else if (didGrow) {
      const distanceFromBottom =
        previousScrollHeight.current - container.scrollTop - container.clientHeight;
      if (previousCount.current === 0 || distanceFromBottom <= NEAR_BOTTOM_PX) {
        container.scrollTop = container.scrollHeight;
      }
    }

    previousCount.current = messages.length;
    previousOldestId.current = oldestId;
    previousScrollHeight.current = container.scrollHeight;
  }, [messages.length, oldestId]);

  return (
    <div
      ref={scrollRef}
      role="log"
      aria-live="polite"
      aria-label="Messages"
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
    >
      {isLoading ? (
        <Skeleton />
      ) : messages.length === 0 ? (
        <p className="p-6 text-center text-doodle-muted">No messages yet — say hello 👋</p>
      ) : (
        <ul className="py-2">
          {hasOlder ? (
            <li className="flex justify-center p-2">
              <button
                type="button"
                onClick={onLoadOlder}
                disabled={isLoadingOlder}
                className="text-sm font-medium text-doodle-blue underline disabled:opacity-50"
              >
                {isLoadingOlder ? 'Loading…' : 'Load older messages'}
              </button>
            </li>
          ) : (
            <li className="p-2 text-center text-xs text-doodle-muted">Beginning of conversation</li>
          )}
          {messages.map((message) => (
            <MessageItem
              key={message._id}
              message={message}
              isOwn={isOwn(message.author)}
              onRetry={message.status === 'failed' ? () => onRetry(message) : undefined}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
