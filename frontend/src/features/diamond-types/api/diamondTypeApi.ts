import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type { DiamondType, DiamondTypeFilters, DiamondTypeOption } from '../types/diamondType.types'
import type { DiamondTypeFormValues } from '../schemas/diamondTypeSchema'

export const diamondTypeKeys = {
  all:     ['diamond_types'] as const,
  lists:   () => [...diamondTypeKeys.all, 'list'] as const,
  list:    (f: Partial<DiamondTypeFilters>) => [...diamondTypeKeys.lists(), f] as const,
  detail:  (id: number) => [...diamondTypeKeys.all, 'detail', id] as const,
  options: () => [...diamondTypeKeys.all, 'options'] as const,
}

interface DiamondTypeListResponse {
  data: DiamondType[]
  meta: PaginationMeta
}

export const diamondTypeApi = {
  list: async (filters: Partial<DiamondTypeFilters>): Promise<DiamondTypeListResponse> => {
    const params: Record<string, string> = {}
    if (filters.search) params.search = filters.search
    if (filters.active && filters.active !== 'all') params.active = filters.active
    if (filters.page) params.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<DiamondType[]>>('/diamond_types', { params })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<DiamondType> => {
    const res = await apiClient.get<ApiSuccessResponse<DiamondType>>(`/diamond_types/${id}`)
    return res.data.data
  },

  create: async (values: DiamondTypeFormValues): Promise<DiamondType> => {
    const res = await apiClient.post<ApiSuccessResponse<DiamondType>>('/diamond_types', { diamond_type: values })
    return res.data.data
  },

  update: async (id: number, values: Partial<DiamondTypeFormValues>): Promise<DiamondType> => {
    const res = await apiClient.patch<ApiSuccessResponse<DiamondType>>(`/diamond_types/${id}`, { diamond_type: values })
    return res.data.data
  },

  options: async (): Promise<DiamondTypeOption[]> => {
    const res = await apiClient.get<ApiSuccessResponse<DiamondTypeOption[]>>('/diamond_types/options')
    return res.data.data
  },
}
