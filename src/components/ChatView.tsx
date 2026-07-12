import doodleBackground from '../assets/doodle-bg.png';
import { useIdentity } from '../hooks/useIdentity';
import { useMessages } from '../hooks/useMessages';
import { useSendMessage } from '../hooks/useSendMessage';
import { IdentityPrompt } from './IdentityPrompt';
import { MessageList } from './MessageList';
import { MessageComposer } from './MessageComposer';

export function ChatView() {
  const { name, setName } = useIdentity();
  const { messages, isLoading, error, loadOlder, isLoadingOlder, hasOlder } = useMessages();
  const { send, isPending, retry } = useSendMessage();

  if (!name) {
    return (
      <div className="h-full bg-repeat" style={{ backgroundImage: `url(${doodleBackground})` }}>
        <IdentityPrompt onSubmit={setName} />
      </div>
    );
  }

  return (
    <div
      className="flex h-full flex-col overflow-hidden bg-repeat"
      style={{ backgroundImage: `url(${doodleBackground})` }}
    >
      {error && (
        <p role="alert" className="bg-red-100 p-2 text-center text-sm text-red-700">
          {error.message}
        </p>
      )}
      <MessageList
        messages={messages}
        isLoading={isLoading}
        isOwn={(author) => author === name}
        onLoadOlder={loadOlder}
        isLoadingOlder={isLoadingOlder}
        hasOlder={hasOlder}
        onRetry={(message) =>
          retry(message._id, { message: message.message, author: message.author })
        }
      />
      <MessageComposer
        onSend={(text) => send({ message: text, author: name })}
        disabled={isPending}
      />
    </div>
  );
}
