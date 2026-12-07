import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, RunRow, State } from 'thesis-check-design-system';
import { PAGE_SIZE, useRuns } from '../api/hooks';
import { ErrorState, Loading } from '../components/QueryState';
import { formatDate } from '../lib/format';

export function RunList() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const offset = Math.max(0, Number.parseInt(params.get('offset') ?? '0', 10) || 0);
  const { data, error, isPending, refetch } = useRuns(offset);

  const goTo = (next: number) => setParams(next > 0 ? { offset: String(next) } : {});

  let content;
  if (isPending) {
    content = <Loading what="runs" />;
  } else if (error) {
    content = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else if (data.items.length === 0) {
    content = <State title="No runs stored yet" body="Run `tc demo` in the engine to store one." />;
  } else {
    const end = offset + data.items.length;
    content = (
      <>
        <div className="card">
          {data.items.map((run) => (
            <RunRow
              key={run.run_id}
              runId={run.run_id}
              kind={run.kind}
              status={run.status}
              startedAt={formatDate(run.started_at)}
              costUsd={run.cost_usd}
              tokensIn={run.tokens_in}
              tokensOut={run.tokens_out}
              models={run.models}
              href={`/runs/${run.run_id}`}
              onNavigate={(href, event) => {
                event.preventDefault();
                navigate(href);
              }}
            />
          ))}
        </div>
        <div className="pager">
          <span className="caption muted">
            {offset + 1}–{end} of {data.total}
          </span>
          <Button variant="secondary" size="sm" disabled={offset === 0} onClick={() => goTo(Math.max(0, offset - PAGE_SIZE))}>
            Previous page
          </Button>
          <Button variant="secondary" size="sm" disabled={end >= data.total} onClick={() => goTo(offset + PAGE_SIZE)}>
            Next page
          </Button>
        </div>
      </>
    );
  }

  return (
    <section className="screen">
      <h1 className="display">Runs</h1>
      {content}
    </section>
  );
}
