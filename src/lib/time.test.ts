import { it, expect } from 'vitest';
import { formatTimestamp } from './time';

it('formats a timestamp in local time as "D Mon YYYY H:MM"', () => {
  const localDate = new Date(2018, 2, 10, 9, 55);
  expect(formatTimestamp(localDate.toISOString())).toBe('10 Mar 2018 9:55');
});

it('pads minutes to two digits', () => {
  const localDate = new Date(2018, 2, 10, 9, 5);
  expect(formatTimestamp(localDate.toISOString())).toBe('10 Mar 2018 9:05');
});
