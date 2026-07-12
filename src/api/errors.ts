import type { NormalizedApiError } from './types';

export function normalizeApiError(status: number, body: unknown): NormalizedApiError {
  const payload = body as Record<string, unknown> | null;

  if (payload && typeof payload.message === 'string') {
    return { statusCode: status, message: payload.message };
  }
  if (payload && Array.isArray(payload.message)) {
    const firstError = payload.message[0] as { message?: string } | undefined;
    if (firstError?.message) return { statusCode: status, message: firstError.message };
  }
  if (payload && Array.isArray(payload.details)) {
    const firstDetail = payload.details[0] as { msg?: string } | undefined;
    if (firstDetail?.msg) return { statusCode: status, message: firstDetail.msg };
  }
  if (payload && typeof payload.error === 'string') {
    return { statusCode: status, message: payload.error };
  }
  return { statusCode: status, message: `Request failed (${status})` };
}
