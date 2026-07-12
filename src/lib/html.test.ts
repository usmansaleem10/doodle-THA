import { describe, it, expect } from 'vitest';
import { decodeEntities } from './html';

describe('decodeEntities', () => {
  it('decodes the entities present in the seeded API data', () => {
    expect(decodeEntities('it&#39;s &amp; that')).toBe("it's & that");
  });

  it('leaves plain text untouched', () => {
    expect(decodeEntities('hello world')).toBe('hello world');
  });
});
