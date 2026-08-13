import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type { DiamondRate, DiamondRateFilters, DiamondRateHistoryFilters } from '../types/diamondRate.types'
import type { DiamondRateFormValues, RateReplaceFormValues } from '../schemas/diamondRateSchema'

export const diamondRateKeys = {
  all:     ['diamond_rates'] as const,
  lists:   () => [...diamondRateKeys.all, 'list'] as const,
  list:    (f: Partial<DiamondRateFilters>) => [...diamondRateKeys.lists(), f] as const,
  detail:  (id: number) => [...diamondRateKeys.all, 'detail', id] as const,
  history: (f: Partial<DiamondRateHistoryFilters>) => [...diamondRateKeys.all, 'history', f] as const,
}

interface RateListResponse {
  data: DiamondRate[]
  meta: PaginationMeta
}

export const diamondRateApi = {
  list: async (filters: Partial<DiamondRateFilters>): Promise<RateListResponse> => {
    const params: Record<string, string> = {}
    if (filters.department_id) params.department_id = filters.department_id
    if (filters.diamond_type_id) params.diamond_type_id = filters.diamond_type_id
    if (filters.active && filters.active !== 'all') params.active = filters.active
    if (filters.effective_on) params.effective_on = filters.effective_on
    if (filters.page) params.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<DiamondRate[]>>('/diamond_rates', { params })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<DiamondRate> => {
    const res = await apiClient.get<ApiSuccessResponse<DiamondRate>>(`/diamond_rates/${id}`)
    return res.data.data
  },

  create: async (values: DiamondRateFormValues): Promise<DiamondRate> => {
    const payload = {
      department_id:   Number(values.department_id),
      diamond_type_id: Number(values.diamond_type_id),
      rate:            values.rate,
      effective_from:  values.effective_from,
      effective_to:    values.effective_to || null,
      active:          values.active,
    }
    const res = await apiClient.post<ApiSuccessResponse<DiamondRate>>('/diamond_rates', { diamond_rate: payload })
    return res.data.data
  },

  update: async (id: number, values: Partial<DiamondRateFormValues>): Promise<DiamondRate> => {
    const res = await apiClient.patch<ApiSuccessResponse<DiamondRate>>(`/diamond_rates/${id}`, { diamond_rate: values })
    return res.data.data
  },

  replace: async (id: number, values: RateReplaceFormValues): Promise<DiamondRate> => {
    const res = await apiClient.post<ApiSuccessResponse<DiamondRate>>(`/diamond_rates/${id}/replace`, values)
    return res.data.data
  },

  history: async (filters: Partial<DiamondRateHistoryFilters>): Promise<RateListResponse> => {
    const params: Record<string, string> = {}
    if (filters.department_id) params.department_id = filters.department_id
    if (filters.diamond_type_id) params.diamond_type_id = filters.diamond_type_id
    if (filters.from_date) params.from_date = filters.from_date
    if (filters.to_date) params.to_date = filters.to_date
    if (filters.page) params.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<DiamondRate[]>>('/diamond_rates/history', { params })
    return { data: res.data.data, meta: res.data.meta! }
  },
}
