import { describe, it, expect } from 'vitest';
import { mergeById } from './merge';

const makeMessage = (id: string, createdAt: string) => ({
  _id: id,
  createdAt,
  message: id,
  author: 'A',
});

describe('mergeById', () => {
  it('appends new items and sorts oldest to newest', () => {
    const merged = mergeById(
      [makeMessage('1', '2024-01-01T10:00:00Z')],
      [makeMessage('2', '2024-01-01T10:05:00Z')],
    );
    expect(merged.map((message) => message._id)).toEqual(['1', '2']);
  });

  it('dedupes on _id and lets incoming win', () => {
    const merged = mergeById(
      [{ _id: 'temp-1', createdAt: '2024-01-01T10:00:00Z', message: 'hi', author: 'A' }],
      [{ _id: 'temp-1', createdAt: '2024-01-01T10:00:00Z', message: 'hi EDITED', author: 'A' }],
    );
    expect(merged).toHaveLength(1);
    expect(merged[0].message).toBe('hi EDITED');
  });

  it('keeps the current list when incoming is empty', () => {
    const current = [
      makeMessage('1', '2024-01-01T10:00:00Z'),
      makeMessage('2', '2024-01-01T10:05:00Z'),
    ];
    expect(mergeById(current, [])).toHaveLength(2);
  });
});
