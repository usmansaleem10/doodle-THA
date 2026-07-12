import { describe, it, expect } from 'vitest';
import { normalizeApiError } from './errors';

describe('normalizeApiError', () => {
  it('handles the auth shape { message, statusCode }', () => {
    expect(normalizeApiError(401, { message: 'Invalid token', statusCode: 401 })).toEqual({
      statusCode: 401,
      message: 'Invalid token',
    });
  });

  it('handles the validation shape { message: [{ field, message }] }', () => {
    const body = {
      statusCode: 400,
      message: [{ field: 'message', message: 'Message cannot be empty' }],
    };
    expect(normalizeApiError(400, body).message).toMatch(/Message cannot be empty/);
  });

  it('handles the swagger shape { error, details: [{ msg }] }', () => {
    const body = {
      error: 'Invalid',
      details: [{ msg: 'Author name contains invalid characters' }],
    };
    expect(normalizeApiError(400, body).message).toMatch(/invalid characters/);
  });

  it('falls back to status text for unknown shapes', () => {
    expect(normalizeApiError(500, null)).toEqual({
      statusCode: 500,
      message: 'Request failed (500)',
    });
  });
});
