import { apiMessages } from '../constants/api.ts';

interface FieldError { field: string; message: string }

export class ApiError extends Error {
  readonly status: number;
  readonly fields: FieldError[];

  constructor(status: number, message: string, fields: FieldError[] = []) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

let csrfToken = '';

export function setCsrfToken(token: string) {
  csrfToken = token;
}

export async function apiRequest<Result>(path: string, method = 'GET', body?: unknown): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, apiMessages.unavailable);
  }
  const result = await response.json().catch(() => undefined);
  if (!response.ok) throw new ApiError(response.status, typeof result?.detail === 'string' ? result.detail : apiMessages.unavailable, result?.fields);
  return result as Result;
}

export function getErrorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : apiMessages.unavailable;
}
