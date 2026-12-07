import { Link, useParams } from 'react-router-dom';
import { CostStat, MetricTable, State } from 'thesis-check-design-system';
import { useRun } from '../api/hooks';
import { ErrorState, Loading } from '../components/QueryState';
import { formatCost, formatDate, formatTokens } from '../lib/format';

const STATUS_WORD = { running: 'Running', done: 'Done', failed: 'Failed' } as const;

export function RunPage() {
  const { runId = '' } = useParams();
  const { data: run, error, isPending, refetch } = useRun(runId);

  if (isPending || error) {
    return (
      <section className="screen">
        <Link className="tc-link" to="/runs">
          Back to runs
        </Link>
        {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <Loading what="run" />}
      </section>
    );
  }

  const calls = run.by_role.reduce((sum, r) => sum + r.calls, 0);
  const cacheHits = run.by_role.reduce((sum, r) => sum + r.cache_hits, 0);

  return (
    <section className="screen">
      <Link className="tc-link" to="/runs">
        Back to runs
      </Link>
      <div>
        <h1 className="display data-id">{run.run_id}</h1>
        <p className="caption muted">
          {[run.kind, STATUS_WORD[run.status], formatDate(run.started_at), run.models.join(', ')].filter(Boolean).join(' · ')}
        </p>
      </div>
      {run.error && <State kind="error" title="This run failed." body={run.error} />}
      <div className="stats">
        <CostStat label="Total cost" value={formatCost(run.cost_usd)} />
        <CostStat label="Tokens in" value={formatTokens(run.tokens_in)} />
        <CostStat label="Tokens out" value={formatTokens(run.tokens_out)} />
        <CostStat label="Cache hits" value={formatTokens(cacheHits)} sub={`of ${formatTokens(calls)} calls`} />
      </div>
      <h2 className="title">Usage by role</h2>
      {run.by_role.length === 0 ? (
        <State title="This run made no model calls" />
      ) : (
        <MetricTable
          labelHeader="Role"
          columns={['Model', 'Prompt version', 'Calls', 'Tokens in', 'Tokens out', 'Tokens cached', 'Cache hits', 'Cost']}
          rows={run.by_role.map((r) => ({
            label: r.role,
            values: [
              r.model,
              r.prompt_version,
              formatTokens(r.calls),
              formatTokens(r.tokens_in),
              formatTokens(r.tokens_out),
              formatTokens(r.tokens_cached),
              formatTokens(r.cache_hits),
              formatCost(r.cost_usd),
            ],
          }))}
        />
      )}
      {run.trace_url && (
        <p>
          <a className="tc-link" href={run.trace_url} target="_blank" rel="noopener noreferrer">
            Open trace
          </a>
        </p>
      )}
    </section>
  );
}
