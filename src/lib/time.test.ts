import { it, expect } from 'vitest';
import { formatTimestamp } from './time';

it('formats an ISO timestamp as "D Mon YYYY H:MM"', () => {
  expect(formatTimestamp('2018-03-10T09:55:00Z')).toBe('10 Mar 2018 9:55');
});

it('pads minutes to two digits', () => {
  expect(formatTimestamp('2018-03-10T09:05:00Z')).toBe('10 Mar 2018 9:05');
});
