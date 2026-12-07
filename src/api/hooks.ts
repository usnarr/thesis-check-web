import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getEvals, getRun, getRuns } from './client';

export const PAGE_SIZE = 20;

export const useRuns = (offset: number) =>
  useQuery({
    queryKey: ['runs', offset],
    queryFn: () => getRuns(PAGE_SIZE, offset),
    placeholderData: keepPreviousData,
  });

export const useRun = (runId: string) => useQuery({ queryKey: ['run', runId], queryFn: () => getRun(runId) });

export const useEvals = () => useQuery({ queryKey: ['evals'], queryFn: getEvals });
