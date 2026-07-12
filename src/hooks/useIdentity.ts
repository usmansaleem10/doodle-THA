import { useCallback, useState } from 'react';

const STORAGE_KEY = 'doodle.author';

export function useIdentity() {
  const [name, setNameState] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));

  const setName = useCallback((displayName: string) => {
    localStorage.setItem(STORAGE_KEY, displayName);
    setNameState(displayName);
  }, []);

  return { name, setName };
}
