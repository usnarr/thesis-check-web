import { MetricTable, ScoreTrend, State } from 'thesis-check-design-system';
import type { EvalResult } from '../api/client';
import { useEvals } from '../api/hooks';
import { ErrorState, Loading } from '../components/QueryState';
import { formatDate, formatScore } from '../lib/format';

const byVersion = (a: EvalResult, b: EvalResult) =>
  a.prompt_version.localeCompare(b.prompt_version, 'en', { numeric: true }) || a.created_at.localeCompare(b.created_at);

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    groups.set(k, [...(groups.get(k) ?? []), item]);
  }
  return groups;
}

function EvalSection({ name, results }: { name: string; results: EvalResult[] }) {
  const groups = groupBy([...results].sort(byVersion), (r) => `${r.role} · ${r.model}`);
  const rows = [...groups.values()].flat();
  return (
    <section className="eval">
      <h2 className="title">{name}</h2>
      <div className="trends">
        {[...groups].map(([group, items]) => (
          <div key={group} className="trend">
            <h3 className="heading">{group}</h3>
            <ScoreTrend points={items.map((r) => ({ label: r.prompt_version, value: Number(formatScore(r.score)) }))} />
          </div>
        ))}
      </div>
      <MetricTable
        labelHeader="Role · model"
        columns={['Prompt version', 'Dataset', 'Commit', 'Score', 'Cases', 'Created']}
        rows={rows.map((r) => ({
          label: `${r.role} · ${r.model}`,
          values: [r.prompt_version, r.dataset_version, r.git_commit.slice(0, 7), formatScore(r.score), String(r.n), formatDate(r.created_at)],
        }))}
      />
    </section>
  );
}

export function EvalDashboard() {
  const { data, error, isPending, refetch } = useEvals();

  let content;
  if (isPending) {
    content = <Loading what="eval results" />;
  } else if (error) {
    content = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else if (data.items.length === 0) {
    content = <State title="No eval results stored yet" body="Run an eval in the engine. Its scores appear here." />;
  } else {
    content = [...groupBy(data.items, (r) => r.eval)].map(([name, results]) => <EvalSection key={name} name={name} results={results} />);
  }

  return (
    <section className="screen">
      <h1 className="display">Evals</h1>
      {content}
    </section>
  );
}
