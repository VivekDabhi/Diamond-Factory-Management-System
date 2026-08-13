import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type {
  SalaryCycle,
  SalaryCycleDetail,
  SalaryCyclePreview,
  SalaryCycleListFilters,
  CreateSalaryCycleRequest,
  UpdateSalaryDetailRequest,
  SalaryDetail,
} from '../types/salaryCycle.types'

function buildParams(filters: Partial<SalaryCycleListFilters>): Record<string, string> {
  const p: Record<string, string> = {}
  if (filters.from_date) p.from_date = filters.from_date
  if (filters.to_date) p.to_date = filters.to_date
  if (filters.department_id) p.department_id = filters.department_id
  if (filters.status && filters.status !== 'all') p.status = filters.status
  if (filters.page) p.page = String(filters.page)
  return p
}

export const salaryCycleApi = {
  list: async (filters: Partial<SalaryCycleListFilters>): Promise<{ data: SalaryCycle[]; meta: PaginationMeta }> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryCycle[]>>('/salary_cycles', { params: buildParams(filters) })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<SalaryCycleDetail> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryCycleDetail>>(`/salary_cycles/${id}`)
    return res.data.data
  },

  preview: async (payload: CreateSalaryCycleRequest): Promise<SalaryCyclePreview> => {
    const res = await apiClient.post<ApiSuccessResponse<SalaryCyclePreview>>('/salary_cycles/preview', { salary_cycle: payload })
    return res.data.data
  },

  create: async (payload: CreateSalaryCycleRequest): Promise<SalaryCycleDetail> => {
    const res = await apiClient.post<ApiSuccessResponse<SalaryCycleDetail>>('/salary_cycles', { salary_cycle: payload })
    return res.data.data
  },

  finalize: async (id: number): Promise<SalaryCycleDetail> => {
    const res = await apiClient.post<ApiSuccessResponse<SalaryCycleDetail>>(`/salary_cycles/${id}/finalize`)
    return res.data.data
  },

  updateDetail: async (cycleId: number, detailId: number, payload: UpdateSalaryDetailRequest): Promise<SalaryDetail> => {
    const res = await apiClient.patch<ApiSuccessResponse<SalaryDetail>>(
      `/salary_cycles/${cycleId}/salary_details/${detailId}`,
      { salary_detail: payload }
    )
    return res.data.data
  },

  printSummary: async (id: number): Promise<unknown> => {
    const res = await apiClient.get<ApiSuccessResponse<unknown>>(`/salary_cycles/${id}/print_summary`)
    return res.data.data
  },
}
