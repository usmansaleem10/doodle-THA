import { useState, type KeyboardEvent } from 'react';
import { Button } from './Button';

interface Props {
  onSend: (text: string) => void;
  disabled: boolean;
}

const MAX_MESSAGE_LENGTH = 500;

export function MessageComposer({ onSend, disabled }: Props) {
  const [text, setText] = useState('');
  const trimmedText = text.trim();
  const isTooLong = text.length > MAX_MESSAGE_LENGTH;
  const canSend = trimmedText.length > 0 && !isTooLong && !disabled;

  const submit = () => {
    if (!canSend) return;
    onSend(trimmedText);
    setText('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      className="flex items-end gap-2 bg-doodle-blue p-3 sm:gap-4 sm:p-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label htmlFor="composer" className="sr-only">
        Message
      </label>
      <textarea
        id="composer"
        rows={1}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message"
        aria-invalid={isTooLong}
        className="max-h-32 min-h-11 flex-1 resize-none rounded-lg border-0 px-4 py-3 text-base outline-none focus:ring-2 focus:ring-white/70"
      />
      <Button type="submit" disabled={!canSend}>
        Send
      </Button>
    </form>
  );
}
