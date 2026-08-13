import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type { Employee, EmployeeFilters } from '../types/employee.types'
import type { EmployeeFormValues } from '../schemas/employeeSchema'

export const employeeKeys = {
  all:    ['employees'] as const,
  lists:  () => [...employeeKeys.all, 'list'] as const,
  list:   (f: Partial<EmployeeFilters>) => [...employeeKeys.lists(), f] as const,
  detail: (id: number) => [...employeeKeys.all, 'detail', id] as const,
}

interface EmployeeListResponse {
  data: Employee[]
  meta: PaginationMeta
}

interface EmployeePayload {
  employee_number: string
  name: string
  mobile_number?: string
  village?: string
  department_id: number
  diamond_type_id: number
  active: boolean
}

function toPayload(values: EmployeeFormValues): EmployeePayload {
  return {
    employee_number: values.employee_number,
    name:            values.name,
    mobile_number:   values.mobile_number || undefined,
    village:         values.village || undefined,
    department_id:   Number(values.department_id),
    diamond_type_id: Number(values.diamond_type_id),
    active:          values.active,
  }
}

export const employeeApi = {
  list: async (filters: Partial<EmployeeFilters>): Promise<EmployeeListResponse> => {
    const params: Record<string, string> = {}
    if (filters.search) params.search = filters.search
    if (filters.department_id) params.department_id = filters.department_id
    if (filters.diamond_type_id) params.diamond_type_id = filters.diamond_type_id
    if (filters.active && filters.active !== 'all') params.active = filters.active
    if (filters.page) params.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<Employee[]>>('/employees', { params })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<Employee> => {
    const res = await apiClient.get<ApiSuccessResponse<Employee>>(`/employees/${id}`)
    return res.data.data
  },

  create: async (values: EmployeeFormValues): Promise<Employee> => {
    const res = await apiClient.post<ApiSuccessResponse<Employee>>('/employees', { employee: toPayload(values) })
    return res.data.data
  },

  update: async (id: number, values: Partial<EmployeeFormValues>): Promise<Employee> => {
    const payload: Partial<EmployeePayload> = {}
    if (values.employee_number !== undefined) payload.employee_number = values.employee_number
    if (values.name !== undefined) payload.name = values.name
    if (values.mobile_number !== undefined) payload.mobile_number = values.mobile_number || undefined
    if (values.village !== undefined) payload.village = values.village || undefined
    if (values.department_id !== undefined) payload.department_id = Number(values.department_id)
    if (values.diamond_type_id !== undefined) payload.diamond_type_id = Number(values.diamond_type_id)
    if (values.active !== undefined) payload.active = values.active
    const res = await apiClient.patch<ApiSuccessResponse<Employee>>(`/employees/${id}`, { employee: payload })
    return res.data.data
  },
}
