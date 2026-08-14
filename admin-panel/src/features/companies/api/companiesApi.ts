import { apiClient } from '@/lib/apiClient'
import type { Company, CreateCompanyPayload } from '../types/company.types'

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export const companiesApi = {
  list: (params?: { search?: string; active?: string }) =>
    apiClient.get<ApiResponse<Company[]>>('/companies', { params }).then((r) => r.data.data),

  get: (id: number) =>
    apiClient.get<ApiResponse<Company>>(`/companies/${id}`).then((r) => r.data.data),

  create: (payload: CreateCompanyPayload) =>
    apiClient
      .post<ApiResponse<{ company: Company; username: string; password: string }>>('/companies', { company: payload })
      .then((r) => r.data.data),

  update: (id: number, payload: Partial<Company>) =>
    apiClient.put<ApiResponse<Company>>(`/companies/${id}`, { company: payload }).then((r) => r.data.data),

  activate: (id: number) =>
    apiClient.post<ApiResponse<Company>>(`/companies/${id}/activate`).then((r) => r.data.data),

  deactivate: (id: number) =>
    apiClient.post<ApiResponse<Company>>(`/companies/${id}/deactivate`).then((r) => r.data.data),

  resetAdminPassword: (id: number) =>
    apiClient
      .post<ApiResponse<{ username: string; new_password: string }>>(`/companies/${id}/reset_admin_password`)
      .then((r) => r.data.data),
}
