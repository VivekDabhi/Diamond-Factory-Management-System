import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type {
  DashboardData,
  DailyProductionRow,
  EmployeeProductionRow,
  SalaryRegisterRow,
  SalaryPaymentReportRow,
  SalaryAdvanceReportRow,
  EmployeeLedgerData,
  RateHistoryRow,
  DepartmentSummaryRow,
  ReportFilters,
} from '../types/report.types'

function buildParams(filters: ReportFilters): Record<string, string> {
  const p: Record<string, string> = {}
  if (filters.from_date) p.from_date = filters.from_date
  if (filters.to_date) p.to_date = filters.to_date
  if (filters.department_id) p.department_id = filters.department_id
  if (filters.employee_id) p.employee_id = filters.employee_id
  if (filters.diamond_type_id) p.diamond_type_id = filters.diamond_type_id
  if (filters.salary_cycle_id) p.salary_cycle_id = filters.salary_cycle_id
  if (filters.payment_method) p.payment_method = filters.payment_method
  if (filters.status) p.status = filters.status
  if (filters.search) p.search = filters.search
  if (filters.page) p.page = String(filters.page)
  if (filters.per_page) p.per_page = String(filters.per_page)
  if (filters.sort) p.sort = filters.sort
  if (filters.direction) p.direction = filters.direction
  return p
}

type PagedResponse<T> = { data: T[]; meta: PaginationMeta & { totals?: Record<string, string | number> } }

export const reportsApi = {
  dashboard: async (): Promise<DashboardData> => {
    const res = await apiClient.get<ApiSuccessResponse<DashboardData>>('/dashboard')
    return res.data.data
  },

  dailyProduction: async (filters: ReportFilters): Promise<PagedResponse<DailyProductionRow>> => {
    const res = await apiClient.get<ApiSuccessResponse<DailyProductionRow[]>>('/reports/daily-production', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  employeeProduction: async (filters: ReportFilters): Promise<PagedResponse<EmployeeProductionRow> & { employee?: { id: number; name: string; employee_number: string } }> => {
    const res = await apiClient.get<ApiSuccessResponse<EmployeeProductionRow[]>>('/reports/employee-production', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  salaryRegister: async (filters: ReportFilters): Promise<PagedResponse<SalaryRegisterRow>> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryRegisterRow[]>>('/reports/salary-register', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  salaryPayments: async (filters: ReportFilters): Promise<PagedResponse<SalaryPaymentReportRow>> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryPaymentReportRow[]>>('/reports/salary-payments', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  salaryAdvances: async (filters: ReportFilters): Promise<PagedResponse<SalaryAdvanceReportRow>> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryAdvanceReportRow[]>>('/reports/salary-advances', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  employeeLedger: async (filters: ReportFilters): Promise<EmployeeLedgerData> => {
    const res = await apiClient.get<ApiSuccessResponse<EmployeeLedgerData>>('/reports/employee-ledger', { params: buildParams(filters) })
    return res.data.data
  },

  rateHistory: async (filters: ReportFilters): Promise<PagedResponse<RateHistoryRow>> => {
    const res = await apiClient.get<ApiSuccessResponse<RateHistoryRow[]>>('/reports/rate-history', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  departmentSummary: async (filters: ReportFilters): Promise<DepartmentSummaryRow[]> => {
    const res = await apiClient.get<ApiSuccessResponse<DepartmentSummaryRow[]>>('/reports/department-summary', { params: buildParams(filters) })
    return res.data.data
  },
}
