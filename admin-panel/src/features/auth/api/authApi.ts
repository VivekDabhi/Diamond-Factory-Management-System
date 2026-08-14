import { apiClient } from '@/lib/apiClient'
import type { Admin, LoginCredentials } from '../types/auth.types'

interface LoginResponse {
  success: boolean
  data: { token: string; admin: Admin }
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient.post<LoginResponse>('/auth/login', { auth: credentials }).then((r) => r.data),

  me: () =>
    apiClient.get<{ success: boolean; data: Admin }>('/auth/me').then((r) => r.data),
}
