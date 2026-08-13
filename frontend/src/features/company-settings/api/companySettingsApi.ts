import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse } from '@/types/api.types'
import type { CompanyProfile, CompanySettings } from '../types/companySettings.types'

export const companySettingsApi = {
  getProfile: () =>
    apiClient
      .get<ApiSuccessResponse<CompanyProfile>>('/company/profile')
      .then((r) => r.data.data),

  updateProfile: (data: Partial<CompanyProfile>) =>
    apiClient
      .put<ApiSuccessResponse<CompanyProfile>>('/company/profile', { profile: data })
      .then((r) => r.data.data),

  getSettings: () =>
    apiClient
      .get<ApiSuccessResponse<CompanySettings>>('/company/settings')
      .then((r) => r.data.data),

  updateSettings: (data: Partial<CompanySettings>) =>
    apiClient
      .put<ApiSuccessResponse<CompanySettings>>('/company/settings', { settings: data })
      .then((r) => r.data.data),
}
