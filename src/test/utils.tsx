import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import type { RunDetail, RunSummary } from '../api/client';

type Handler = (url: URL) => { status?: number; body: unknown } | undefined;

export function mockEngine(handler: Handler) {
  const fetchMock = vi.fn(async (request: Request) => {
    const reply = handler(new URL(request.url));
    if (!reply) throw new TypeError('Failed to fetch');
    return new Response(JSON.stringify(reply.body), {
      status: reply.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export function renderApp(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

export const runSummary: RunSummary = {
  run_id: 'run_8f21c',
  kind: 'demo',
  thesis_id: null,
  status: 'done',
  started_at: new Date(2026, 11, 3, 14, 5).toISOString(),
  finished_at: new Date(2026, 11, 3, 14, 6).toISOString(),
  cost_usd: 0.0123,
  tokens_in: 182400,
  tokens_out: 21350,
  models: ['anthropic/claude-sonnet-4-5'],
};

export const runDetail: RunDetail = {
  ...runSummary,
  error: null,
  trace_url: 'http://127.0.0.1:6006/redirects/traces/abc123',
  by_role: [
    {
      role: 'research',
      model: 'anthropic/claude-sonnet-4-5',
      prompt_version: 'v1',
      calls: 2,
      tokens_in: 182400,
      tokens_out: 21350,
      tokens_cached: 1000,
      cost_usd: 0.0123,
      cache_hits: 1,
    },
  ],
};
