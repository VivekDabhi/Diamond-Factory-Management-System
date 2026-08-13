import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types'
import type {
  SalaryPayment,
  SalaryDetailPayment,
  SalarySlip,
  CreatePaymentRequest,
} from '../types/salaryPayment.types'

export const salaryPaymentApi = {
  listByCycle: async (cycleId: number): Promise<{ data: SalaryDetailPayment[]; meta: PaginationMeta }> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryDetailPayment[]>>(
      `/salary_cycles/${cycleId}/payments`
    )
    return { data: res.data.data, meta: res.data.meta! }
  },

  create: async (payload: CreatePaymentRequest): Promise<SalaryDetailPayment> => {
    const res = await apiClient.post<ApiSuccessResponse<SalaryDetailPayment>>(
      '/salary_payments',
      { salary_payment: payload }
    )
    return res.data.data
  },

  paymentHistory: async (detailId: number): Promise<SalaryPayment[]> => {
    const res = await apiClient.get<ApiSuccessResponse<SalaryPayment[]>>(
      `/salary_details/${detailId}/payment_history`
    )
    return res.data.data
  },

  salarySlip: async (detailId: number): Promise<SalarySlip> => {
    const res = await apiClient.get<ApiSuccessResponse<SalarySlip>>(
      `/salary_details/${detailId}/salary_slip`
    )
    return res.data.data
  },
}
