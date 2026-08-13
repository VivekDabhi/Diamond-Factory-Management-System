import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type {
  DailyEntry,
  DailyEntryListItem,
  DailyEntryItem,
  EligibleEmployee,
  DailyEntryFilters,
  PrintSummary,
} from '../types/dailyEntry.types'

export interface DailyEntryListResponse {
  data: DailyEntryListItem[]
  meta: PaginationMeta
}

export interface CreateDailyEntryPayload {
  entry_date: string
  department_id: number
  diamond_type_id: number
  notes?: string
  items: Array<{ employee_id: number; pieces: number; notes?: string }>
}

export interface UpdateDailyEntryPayload {
  entry_date?: string
  department_id?: number
  diamond_type_id?: number
  notes?: string
}

export interface UpdateItemPayload {
  pieces: number
  notes?: string
}

export const dailyEntryApi = {
  list: async (filters: Partial<DailyEntryFilters>): Promise<DailyEntryListResponse> => {
    const params: Record<string, string> = {}
    if (filters.from_date) params.from_date = filters.from_date
    if (filters.to_date) params.to_date = filters.to_date
    if (filters.department_id) params.department_id = filters.department_id
    if (filters.diamond_type_id) params.diamond_type_id = filters.diamond_type_id
    if (filters.search) params.search = filters.search
    if (filters.page) params.page = String(filters.page)
    const res = await apiClient.get<ApiSuccessResponse<DailyEntryListItem[]>>('/daily_entries', { params })
    return { data: res.data.data, meta: res.data.meta! }
  },

  get: async (id: number): Promise<DailyEntry> => {
    const res = await apiClient.get<ApiSuccessResponse<DailyEntry>>(`/daily_entries/${id}`)
    return res.data.data
  },

  create: async (payload: CreateDailyEntryPayload): Promise<DailyEntry> => {
    const res = await apiClient.post<ApiSuccessResponse<DailyEntry>>('/daily_entries', { daily_entry: payload })
    return res.data.data
  },

  update: async (id: number, payload: UpdateDailyEntryPayload): Promise<DailyEntry> => {
    const res = await apiClient.patch<ApiSuccessResponse<DailyEntry>>(`/daily_entries/${id}`, { daily_entry: payload })
    return res.data.data
  },

  eligibleEmployees: async (id: number): Promise<EligibleEmployee[]> => {
    const res = await apiClient.get<ApiSuccessResponse<EligibleEmployee[]>>(`/daily_entries/${id}/eligible_employees`)
    return res.data.data
  },

  eligibleEmployeesForCreate: async (departmentId: number, diamondTypeId: number): Promise<EligibleEmployee[]> => {
    const res = await apiClient.get<ApiSuccessResponse<EligibleEmployee[]>>('/daily_entries/eligible_employees', {
      params: { department_id: departmentId, diamond_type_id: diamondTypeId },
    })
    return res.data.data
  },

  addItem: async (entryId: number, payload: { employee_id: number; pieces: number; notes?: string }): Promise<DailyEntryItem> => {
    const res = await apiClient.post<ApiSuccessResponse<DailyEntryItem>>(
      `/daily_entries/${entryId}/items`,
      { daily_entry_item: payload },
    )
    return res.data.data
  },

  updateItem: async (entryId: number, itemId: number, payload: UpdateItemPayload): Promise<DailyEntryItem> => {
    const res = await apiClient.patch<ApiSuccessResponse<DailyEntryItem>>(
      `/daily_entries/${entryId}/items/${itemId}`,
      { daily_entry_item: payload },
    )
    return res.data.data
  },

  removeItem: async (entryId: number, itemId: number): Promise<void> => {
    await apiClient.delete(`/daily_entries/${entryId}/items/${itemId}`)
  },

  printSummary: async (id: number): Promise<PrintSummary> => {
    const res = await apiClient.get<ApiSuccessResponse<PrintSummary>>(`/daily_entries/${id}/print_summary`)
    return res.data.data
  },

  applicableRate: async (departmentId: number, diamondTypeId: number, date: string): Promise<{ rate: string }> => {
    const res = await apiClient.get<ApiSuccessResponse<{ rate: string }>>('/diamond_rates/applicable', {
      params: { department_id: departmentId, diamond_type_id: diamondTypeId, date },
    })
    return res.data.data
  },
}
