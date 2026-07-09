import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse } from '@/types/api.types'
import type { LoginCredentials, User, Company, AuthTokens } from '../types/auth.types'

interface LoginResponseData {
  token: AuthTokens['token']
  user: User
  company: Company
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient
      .post<ApiSuccessResponse<LoginResponseData>>('/auth/login', credentials)
      .then((r) => r.data),

  me: () =>
    apiClient
      .get<ApiSuccessResponse<{ user: User; company: Company }>>('/auth/me')
      .then((r) => r.data),
}
