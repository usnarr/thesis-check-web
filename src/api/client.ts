import createClient from 'openapi-fetch';
import type { components, paths } from './schema';

export type RunSummary = components['schemas']['RunSummary'];
export type RunDetail = components['schemas']['RunDetail'];
export type RoleUsage = components['schemas']['RoleUsage'];
export type EvalResult = components['schemas']['EvalResult'];

export const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');

const client = createClient<paths>({
  baseUrl: API_URL,
  fetch: (request) => globalThis.fetch(request),
});

export class ApiError extends Error {
  constructor(
    readonly kind: 'unreachable' | 'http',
    readonly status?: number,
    readonly detail?: string,
  ) {
    super(kind === 'unreachable' ? `No answer from ${API_URL}` : `HTTP ${status}`);
  }
}

interface Result<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

async function unwrap<T>(call: Promise<Result<T>>): Promise<T> {
  let result: Result<T>;
  try {
    result = await call;
  } catch {
    throw new ApiError('unreachable');
  }
  if (result.data === undefined) {
    const detail = (result.error as { detail?: unknown } | undefined)?.detail;
    throw new ApiError('http', result.response.status, typeof detail === 'string' ? detail : undefined);
  }
  return result.data;
}

export const getRuns = (limit: number, offset: number) =>
  unwrap(client.GET('/runs', { params: { query: { limit, offset } } }));

export const getRun = (runId: string) =>
  unwrap(client.GET('/runs/{run_id}', { params: { path: { run_id: runId } } }));

export const getEvals = () => unwrap(client.GET('/evals'));
