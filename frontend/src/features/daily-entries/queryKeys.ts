import type { DailyEntryFilters } from './types/dailyEntry.types'

export const dailyEntryKeys = {
  all:               ['daily_entries'] as const,
  lists:             () => [...dailyEntryKeys.all, 'list'] as const,
  list:              (f: Partial<DailyEntryFilters>) => [...dailyEntryKeys.lists(), f] as const,
  details:           () => [...dailyEntryKeys.all, 'detail'] as const,
  detail:            (id: number) => [...dailyEntryKeys.details(), id] as const,
  eligibleEmployees: (id: number) => [...dailyEntryKeys.all, 'eligible', id] as const,
  printSummary:      (id: number) => [...dailyEntryKeys.all, 'print', id] as const,
}
