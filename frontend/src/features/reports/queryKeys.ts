import type { ReportFilters } from './types/report.types'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  data: () => [...dashboardKeys.all, 'data'] as const,
}

export const reportKeys = {
  all: ['reports'] as const,
  dailyProduction:    (f: ReportFilters) => [...reportKeys.all, 'daily-production', f] as const,
  employeeProduction: (f: ReportFilters) => [...reportKeys.all, 'employee-production', f] as const,
  salaryRegister:     (f: ReportFilters) => [...reportKeys.all, 'salary-register', f] as const,
  salaryPayments:     (f: ReportFilters) => [...reportKeys.all, 'salary-payments', f] as const,
  salaryAdvances:     (f: ReportFilters) => [...reportKeys.all, 'salary-advances', f] as const,
  employeeLedger:     (f: ReportFilters) => [...reportKeys.all, 'employee-ledger', f] as const,
  rateHistory:        (f: ReportFilters) => [...reportKeys.all, 'rate-history', f] as const,
  departmentSummary:  (f: ReportFilters) => [...reportKeys.all, 'department-summary', f] as const,
}
