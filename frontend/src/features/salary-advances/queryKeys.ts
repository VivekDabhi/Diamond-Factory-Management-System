import type { SalaryAdvanceListFilters } from './types/salaryAdvance.types'

export const salaryAdvanceKeys = {
  all:             ['salary_advances'] as const,
  lists:           () => [...salaryAdvanceKeys.all, 'list'] as const,
  list:            (f: Partial<SalaryAdvanceListFilters>) => [...salaryAdvanceKeys.lists(), f] as const,
  details:         () => [...salaryAdvanceKeys.all, 'detail'] as const,
  detail:          (id: number) => [...salaryAdvanceKeys.details(), id] as const,
  summary:         (f?: object) => [...salaryAdvanceKeys.all, 'summary', f ?? {}] as const,
  employeeHistory: (empId: number, f?: object) => [...salaryAdvanceKeys.all, 'emp_history', empId, f ?? {}] as const,
  employeeSummary: (empId: number) => [...salaryAdvanceKeys.all, 'emp_summary', empId] as const,
  employeePrint:   (empId: number, f?: object) => [...salaryAdvanceKeys.all, 'emp_print', empId, f ?? {}] as const,
}
