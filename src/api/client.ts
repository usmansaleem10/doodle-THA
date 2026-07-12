import { config } from '../lib/config';
import { normalizeApiError } from './errors';
import type { NormalizedApiError } from './types';

export class ApiError extends Error {
  readonly info: NormalizedApiError;

  constructor(info: NormalizedApiError) {
    super(info.message);
    this.info = info;
  }

  get statusCode(): number {
    return this.info.statusCode;
  }
}

const REQUEST_TIMEOUT_MS = 15_000;

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const abortController = new AbortController();
  const timeoutId = setTimeout(() => abortController.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${config.apiBaseUrl}${path}`, {
      ...init,
      signal: abortController.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiToken}`,
        ...init.headers,
      },
    });

    const responseBody = response.status === 204 ? null : await response.json().catch(() => null);

    if (!response.ok) {
      throw new ApiError(normalizeApiError(response.status, responseBody));
    }
    return responseBody as T;
  } finally {
    clearTimeout(timeoutId);
  }
}
