import { it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useIdentity } from './useIdentity';

beforeEach(() => localStorage.clear());

it('starts empty, then persists and reads back the name', () => {
  const { result, rerender } = renderHook(() => useIdentity());
  expect(result.current.name).toBeNull();

  act(() => result.current.setName('Usman'));
  rerender();

  expect(result.current.name).toBe('Usman');
  expect(localStorage.getItem('doodle.author')).toBe('Usman');
});
