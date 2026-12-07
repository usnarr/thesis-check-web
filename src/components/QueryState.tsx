import { State } from 'thesis-check-design-system';
import { API_URL, ApiError } from '../api/client';

export function Loading({ what }: { what: string }) {
  return <State icon="running" title={`Loading ${what}`} />;
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (error instanceof ApiError && error.kind === 'http') {
    const title = error.status === 404 ? 'The engine has no such run.' : `The engine returned an error (HTTP ${error.status}).`;
    return <State kind="error" title={title} body={error.detail ?? 'Check the engine log.'} action="Retry" onAction={onRetry} />;
  }
  return (
    <State
      kind="error"
      title={`The engine does not answer at ${API_URL}.`}
      body="Start it with `tc serve`."
      action="Retry"
      onAction={onRetry}
    />
  );
}
