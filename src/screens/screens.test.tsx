import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { EvalResult } from '../api/client';
import { mockEngine, renderApp, runDetail, runSummary } from '../test/utils';

const evalRow = (overrides: Partial<EvalResult>): EvalResult => ({
  eval: 'claim_split',
  role: 'parse',
  model: 'ollama/llama3.1:8b',
  prompt_version: 'v1',
  dataset_version: 'd1',
  git_commit: 'abcdef1234567',
  score: 0.5,
  n: 20,
  metrics: {},
  created_at: new Date(2026, 11, 1, 10, 0).toISOString(),
  ...overrides,
});

describe('run list', () => {
  it('shows one row per run with its figures', async () => {
    mockEngine((url) => (url.pathname === '/runs' ? { body: { items: [runSummary], total: 1 } } : undefined));

    renderApp('/runs');

    const link = await screen.findByRole('link', { name: 'run_8f21c' });
    expect(link).toHaveAttribute('href', '/runs/run_8f21c');
    expect(screen.getByText('demo')).toBeInTheDocument();
    expect(screen.getByText(/3 Dec 2026, 14:05/)).toBeInTheDocument();
    expect(screen.getByText(/182,400 in \/ 21,350 out/)).toBeInTheDocument();
    expect(screen.getByText(/anthropic\/claude-sonnet-4-5/)).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('shows four decimals for a cost below one dollar', async () => {
    mockEngine((url) =>
      url.pathname === '/runs' ? { body: { items: [{ ...runSummary, cost_usd: 0.000368 }], total: 1 } } : undefined,
    );

    renderApp('/runs');

    expect(await screen.findByText('$0.0004')).toBeInTheDocument();
  });

  it('asks for the next page when the user opens it', async () => {
    const fetchMock = mockEngine(() => ({ body: { items: [runSummary], total: 45 } }));
    renderApp('/runs');
    await screen.findByText('1–1 of 45');

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));

    await screen.findByText('21–21 of 45');
    const urls = fetchMock.mock.calls.map(([request]) => request.url);
    expect(urls.at(-1)).toContain('offset=20');
  });

  it('shows the empty state when the engine has no runs', async () => {
    mockEngine(() => ({ body: { items: [], total: 0 } }));

    renderApp('/runs');

    expect(await screen.findByText('No runs stored yet')).toBeInTheDocument();
  });

  it('shows the error state when the engine does not answer', async () => {
    mockEngine(() => undefined);

    renderApp('/runs');

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(/The engine does not answer at http:\/\/127\.0\.0\.1:8000\./)).toBeInTheDocument();
    expect(within(alert).getByText('Start it with `tc serve`.')).toBeInTheDocument();
  });
});

describe('run page', () => {
  it('shows the stat tiles, the role table and the trace link', async () => {
    mockEngine(() => ({ body: runDetail }));

    renderApp('/runs/run_8f21c');

    const link = await screen.findByRole('link', { name: 'Open trace' });
    expect(link).toHaveAttribute('href', 'http://127.0.0.1:6006/redirects/traces/abc123');
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByText('Total cost', { selector: 'dt' }).nextSibling).toHaveTextContent('$0.0123');
    expect(screen.getByText('Tokens in', { selector: 'dt' }).nextSibling).toHaveTextContent('182,400');
    expect(screen.getByText('Cache hits', { selector: 'dt' }).nextSibling).toHaveTextContent('1');
    expect(screen.getByRole('rowheader', { name: 'research' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Role' })).toBeInTheDocument();
  });

  it('leaves out the trace link when the engine returns no trace url', async () => {
    mockEngine(() => ({ body: { ...runDetail, trace_url: null } }));

    renderApp('/runs/run_8f21c');

    await screen.findByText('Usage by role');
    expect(screen.queryByRole('link', { name: 'Open trace' })).not.toBeInTheDocument();
  });

  it('shows the error state when the engine does not know the run', async () => {
    mockEngine(() => ({ status: 404, body: { detail: 'Run run_x not found' } }));

    renderApp('/runs/run_x');

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('The engine has no such run.')).toBeInTheDocument();
    expect(within(alert).getByText('Run run_x not found')).toBeInTheDocument();
  });

  it('shows the error state when the engine does not answer', async () => {
    mockEngine(() => undefined);

    renderApp('/runs/run_8f21c');

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(/The engine does not answer at/)).toBeInTheDocument();
  });
});

describe('eval dashboard', () => {
  it('draws one trend per eval, role and model, ordered by prompt version', async () => {
    mockEngine(() => ({
      body: {
        items: [
          evalRow({ prompt_version: 'v10', score: 0.9 }),
          evalRow({ prompt_version: 'v2', score: 0.6 }),
          evalRow({ prompt_version: 'v1', score: 0.5 }),
          evalRow({ role: 'judge', model: 'anthropic/claude-opus-4-5', prompt_version: 'v1', score: 0.7 }),
          evalRow({ eval: 'verdict', prompt_version: 'v1', score: 0.4 }),
        ],
      },
    }));

    renderApp('/evals');

    expect(await screen.findByRole('heading', { name: 'claim_split' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'verdict' })).toBeInTheDocument();
    expect(screen.getAllByRole('img', { name: /Score trend/ })).toHaveLength(3);
    expect(screen.getByRole('img', { name: 'Score trend: v1 0.5, v2 0.6, v10 0.9' })).toBeInTheDocument();
    expect(screen.getAllByRole('rowheader', { name: 'parse · ollama/llama3.1:8b' })).toHaveLength(4);
    expect(screen.getAllByText('abcdef1')).toHaveLength(5);
  });

  it('shows the empty state when there are no results', async () => {
    mockEngine(() => ({ body: { items: [] } }));

    renderApp('/evals');

    expect(await screen.findByText('No eval results stored yet')).toBeInTheDocument();
  });

  it('shows the error state when the engine does not answer', async () => {
    mockEngine(() => undefined);

    renderApp('/evals');

    expect(await screen.findByRole('alert')).toHaveTextContent('The engine does not answer at');
  });
});
