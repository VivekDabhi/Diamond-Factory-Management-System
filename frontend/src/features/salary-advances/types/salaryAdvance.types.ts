import type { PaginationMeta } from '@/types/api.types'

export interface SalaryAdvanceEmployee {
  id: number
  employee_number: string
  name: string
  village: string | null
}

export interface SalaryAdvanceDept {
  id: number
  name: string
  name_gu: string
}

export interface SalaryAdvanceAllocation {
  salary_detail_id: number
  amount_applied: string
  salary_cycle: { id: number; from_date: string; to_date: string; status: string } | null
}

export interface SalaryAdvance {
  id: number
  amount: string
  advance_date: string
  notes: string | null
  employee: SalaryAdvanceEmployee
  department: SalaryAdvanceDept
  diamond_type: SalaryAdvanceDept
  created_by: { id: number; name: string }
  allocated: boolean
  allocated_amount: string
  remaining_amount: string
  editable: boolean
  allocations?: SalaryAdvanceAllocation[]
  created_at: string
  updated_at: string
}

export interface SalaryAdvanceSummary {
  total_advances_count: number
  total_advance_amount: string
  allocated_advances_count: number
  allocated_amount: string
  unallocated_advances_count: number
  remaining_amount: string
}

export interface SalaryAdvanceListFilters {
  from_date: string
  to_date: string
  employee_id: string
  department_id: string
  diamond_type_id: string
  allocation_status: string
  search: string
  page: number
}

export interface SalaryAdvanceListResponse {
  data: SalaryAdvance[]
  meta: PaginationMeta
}

export interface CreateSalaryAdvanceRequest {
  employee_id: number
  amount: string
  advance_date: string
  notes?: string
}

export interface UpdateSalaryAdvanceRequest {
  amount?: string
  advance_date?: string
  notes?: string
}

export interface EmployeeOption {
  id: number
  employee_number: string
  name: string
  village: string | null
}

export interface EmployeeAdvanceHistoryResponse {
  employee: {
    id: number
    employee_number: string
    name: string
    village: string | null
    department: SalaryAdvanceDept
    diamond_type: SalaryAdvanceDept
  }
  advances: SalaryAdvance[]
}

export interface EmployeeAdvancePrintSummary {
  generated_at: string
  company: { name: string; name_gu: string }
  employee: {
    employee_number: string
    name: string
    village: string | null
    department: { name: string; name_gu: string }
    diamond_type: { name: string; name_gu: string }
  }
  period: { from_date: string | null; to_date: string | null }
  advances: Array<{
    id: number
    advance_date: string
    amount: string
    allocated_amount: string
    remaining_amount: string
    allocated: boolean
    notes: string | null
  }>
  summary: SalaryAdvanceSummary
}
