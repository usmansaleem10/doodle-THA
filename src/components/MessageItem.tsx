import { memo } from 'react';
import { formatTimestamp } from '../lib/time';
import type { OptimisticMessage } from '../hooks/useSendMessage';

interface Props {
  message: OptimisticMessage;
  isOwn: boolean;
  onRetry?: () => void;
}

export const MessageItem = memo(function MessageItem({ message, isOwn, onRetry }: Props) {
  const isSending = message.status === 'sending';
  const isFailed = message.status === 'failed';

  return (
    <li className={`flex px-3 py-2 sm:px-4 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div
        className={[
          'w-fit max-w-[80%] rounded-lg px-4 py-3 shadow-md md:max-w-bubble',
          isOwn ? 'bg-doodle-yellow' : 'bg-doodle-card',
          isSending ? 'opacity-60' : '',
          isFailed ? 'ring-1 ring-doodle-orange' : '',
        ].join(' ')}
      >
        {!isOwn && <p className="mb-1 text-sm text-doodle-muted">{message.author}</p>}
        <p className="whitespace-pre-wrap break-words text-base font-medium leading-snug text-gray-800 md:text-lg">
          {message.message}
        </p>
        <div
          className={`mt-1 flex items-center gap-2 text-xs text-doodle-muted ${
            isOwn ? 'justify-end' : 'justify-start'
          }`}
        >
          {isFailed ? (
            <>
              <span className="text-doodle-orange">Failed</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="font-semibold text-doodle-orange underline"
                >
                  Retry
                </button>
              )}
            </>
          ) : (
            <span>{formatTimestamp(message.createdAt)}</span>
          )}
        </div>
      </div>
    </li>
  );
});
