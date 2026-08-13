import type { SalaryCycleListFilters } from './types/salaryCycle.types'

export const salaryCycleKeys = {
  all:          ['salary_cycles'] as const,
  lists:        () => [...salaryCycleKeys.all, 'list'] as const,
  list:         (f: Partial<SalaryCycleListFilters>) => [...salaryCycleKeys.lists(), f] as const,
  details:      () => [...salaryCycleKeys.all, 'detail'] as const,
  detail:       (id: number) => [...salaryCycleKeys.details(), id] as const,
  printSummary: (id: number) => [...salaryCycleKeys.all, 'print', id] as const,
}
