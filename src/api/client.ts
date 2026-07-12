import axios from 'axios';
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

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiToken}`,
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 0;
      throw new ApiError(normalizeApiError(status, error.response?.data));
    }
    throw error;
  },
);
