import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type {
  SalaryAdvance,
  SalaryAdvanceListFilters,
  SalaryAdvanceSummary,
  CreateSalaryAdvanceRequest,
  UpdateSalaryAdvanceRequest,
  EmployeeOption,
  EmployeeAdvanceHistoryResponse,
  EmployeeAdvancePrintSummary,
} from '../types/salaryAdvance.types'

function buildParams(filters: Partial<SalaryAdvanceListFilters>): Record<string, string> {
  const p: Record<string, string> = {}
  if (filters.from_date) p.from_date = filters.from_date
  if (filters.to_date) p.to_date = filters.to_date
  if (filters.employee_id) p.employee_id = filters.employee_id
  if (filters.department_id) p.department_id = filters.department_id
  if (filters.diamond_type_id) p.diamond_type_id = filters.diamond_type_id
  if (filters.allocation_status && filters.allocation_status !== 'all') p.allocation_status = filters.allocation_status
  if (filters.search) p.search = filters.search
  if (filters.page) p.page = String(filters.page)
  return p
}

export const salaryAdvanceApi = {
  list: async (filters: Partial<SalaryAdvanceListFilters>): Promise<{ data: SalaryAdvance[]; meta: PaginationMeta }> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryAdvance[]>>('/salary_advances', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<SalaryAdvance> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryAdvance>>(`/salary_advances/${id}`)
    return res.data.data
  },

  summary: async (filters?: Partial<SalaryAdvanceListFilters>): Promise<SalaryAdvanceSummary> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryAdvanceSummary>>('/salary_advances/summary', { params: filters ? buildParams(filters) : {} })
    return res.data.data
  },

  create: async (payload: CreateSalaryAdvanceRequest): Promise<SalaryAdvance> => {
    const res = await apiClient.post<ApiSuccessResponse<SalaryAdvance>>('/salary_advances', { salary_advance: payload })
    return res.data.data
  },

  update: async (id: number, payload: UpdateSalaryAdvanceRequest): Promise<SalaryAdvance> => {
    const res = await apiClient.patch<ApiSuccessResponse<SalaryAdvance>>(`/salary_advances/${id}`, { salary_advance: payload })
    return res.data.data
  },

  employeeOptions: async (): Promise<EmployeeOption[]> => {
    const res = await apiClient.get<ApiSuccessResponse<EmployeeOption[]>>('/employees/options')
    return res.data.data
  },

  employeeHistory: async (
    employeeId: number,
    filters?: Partial<Pick<SalaryAdvanceListFilters, 'from_date' | 'to_date' | 'allocation_status' | 'page'>>,
  ): Promise<{ data: EmployeeAdvanceHistoryResponse; meta: PaginationMeta }> => {
    const p: Record<string, string> = {}
    if (filters?.from_date) p.from_date = filters.from_date
    if (filters?.to_date) p.to_date = filters.to_date
    if (filters?.allocation_status && filters.allocation_status !== 'all') p.allocation_status = filters.allocation_status
    if (filters?.page) p.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<EmployeeAdvanceHistoryResponse>>(`/employees/${employeeId}/salary_advances`, { params: p })
    return { data: res.data.data, meta: res.data.meta! }
  },

  employeeSummary: async (employeeId: number): Promise<SalaryAdvanceSummary & { employee: EmployeeOption }> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryAdvanceSummary & { employee: EmployeeOption }>>(`/employees/${employeeId}/salary_advances/summary`)
    return res.data.data
  },

  employeePrintSummary: async (
    employeeId: number,
    filters?: Partial<Pick<SalaryAdvanceListFilters, 'from_date' | 'to_date' | 'allocation_status'>>,
  ): Promise<EmployeeAdvancePrintSummary> => {
    const p: Record<string, string> = {}
    if (filters?.from_date) p.from_date = filters.from_date
    if (filters?.to_date) p.to_date = filters.to_date
    if (filters?.allocation_status && filters.allocation_status !== 'all') p.allocation_status = filters.allocation_status
    const res = await apiClient.get<ApiSuccessResponse<EmployeeAdvancePrintSummary>>(`/employees/${employeeId}/salary_advances/print_summary`, { params: p })
    return res.data.data
  },
}
