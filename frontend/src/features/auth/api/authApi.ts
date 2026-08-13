import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse } from '@/types/api.types'
import type { LoginCredentials, RegisterCredentials, User, Company, AuthTokens } from '../types/auth.types'

interface AuthResponseData {
  token: AuthTokens['token']
  user: User
  company: Company
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient
      .post<ApiSuccessResponse<AuthResponseData>>('/auth/login', { auth: credentials })
      .then((r) => r.data),

  register: (credentials: RegisterCredentials) =>
    apiClient
      .post<ApiSuccessResponse<AuthResponseData>>('/auth/register', { registration: credentials })
      .then((r) => r.data),

  me: () =>
    apiClient
      .get<ApiSuccessResponse<{ user: User; company: Company }>>('/auth/me')
      .then((r) => r.data),
}
