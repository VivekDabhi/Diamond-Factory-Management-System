import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type { Department, DepartmentFilters, DepartmentOption } from '../types/department.types'
import type { DepartmentFormValues } from '../schemas/departmentSchema'

export const departmentKeys = {
  all:     ['departments'] as const,
  lists:   () => [...departmentKeys.all, 'list'] as const,
  list:    (f: Partial<DepartmentFilters>) => [...departmentKeys.lists(), f] as const,
  detail:  (id: number) => [...departmentKeys.all, 'detail', id] as const,
  options: () => [...departmentKeys.all, 'options'] as const,
}

interface DepartmentListResponse {
  data: Department[]
  meta: PaginationMeta
}

export const departmentApi = {
  list: async (filters: Partial<DepartmentFilters>): Promise<DepartmentListResponse> => {
    const params: Record<string, string> = {}
    if (filters.search) params.search = filters.search
    if (filters.active && filters.active !== 'all') params.active = filters.active
    if (filters.page) params.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<Department[]>>('/departments', { params })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<Department> => {
    const res = await apiClient.get<ApiSuccessResponse<Department>>(`/departments/${id}`)
    return res.data.data
  },

  create: async (values: DepartmentFormValues): Promise<Department> => {
    const res = await apiClient.post<ApiSuccessResponse<Department>>('/departments', { department: values })
    return res.data.data
  },

  update: async (id: number, values: Partial<DepartmentFormValues>): Promise<Department> => {
    const res = await apiClient.patch<ApiSuccessResponse<Department>>(`/departments/${id}`, { department: values })
    return res.data.data
  },

  options: async (): Promise<DepartmentOption[]> => {
    const res = await apiClient.get<ApiSuccessResponse<DepartmentOption[]>>('/departments/options')
    return res.data.data
  },
}
