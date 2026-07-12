import { useState } from 'react';
import { Button } from './Button';

const AUTHOR_PATTERN = /^[\w\s-]+$/;
const MAX_NAME_LENGTH = 50;

interface Props {
  onSubmit: (name: string) => void;
}

export function IdentityPrompt({ onSubmit }: Props) {
  const [name, setName] = useState('');
  const trimmedName = name.trim();
  const isValid =
    trimmedName.length >= 1 &&
    trimmedName.length <= MAX_NAME_LENGTH &&
    AUTHOR_PATTERN.test(trimmedName);

  return (
    <div className="flex h-full items-center justify-center p-6">
      <form
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-white/90 p-6 shadow-lg"
        onSubmit={(event) => {
          event.preventDefault();
          if (isValid) onSubmit(trimmedName);
        }}
      >
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Welcome to Doodle Chat</h1>
          <p className="mt-1 text-sm text-doodle-muted">Enter your name to start chatting.</p>
        </div>
        <label htmlFor="name" className="sr-only">
          Your name
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          maxLength={MAX_NAME_LENGTH}
          autoFocus
          className="rounded-lg border border-gray-300 px-4 py-3 text-base outline-none focus:border-doodle-blue focus:ring-2 focus:ring-doodle-blue/30"
        />
        <Button type="submit" disabled={!isValid} className="w-full">
          Start chatting
        </Button>
      </form>
    </div>
  );
}
