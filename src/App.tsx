import { Navigate, Route, Routes } from 'react-router-dom';
import { State } from 'thesis-check-design-system';
import { Layout } from './components/Layout';
import { EvalDashboard } from './screens/EvalDashboard';
import { RunList } from './screens/RunList';
import { RunPage } from './screens/RunPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/runs" replace />} />
        <Route path="runs" element={<RunList />} />
        <Route path="runs/:runId" element={<RunPage />} />
        <Route path="evals" element={<EvalDashboard />} />
        <Route path="*" element={<State title="This page does not exist" body="Use the sidebar to open Runs or Evals." />} />
      </Route>
    </Routes>
  );
}
