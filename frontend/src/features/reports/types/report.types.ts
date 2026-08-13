import type { PaginationMeta } from '@/types/api.types'

export interface ReportFilters {
  from_date?: string
  to_date?: string
  department_id?: string
  employee_id?: string
  diamond_type_id?: string
  salary_cycle_id?: string
  payment_method?: string
  status?: string
  search?: string
  page?: number
  per_page?: number
  sort?: string
  direction?: 'asc' | 'desc'
}

// Dashboard
export interface DashboardData {
  today: { pieces: number; amount: string; employees_working: number }
  salary: { pending: string; partial: string; paid: string }
  outstanding_advances: string
  recent_cycles: Array<{ id: number; from_date: string; to_date: string; status: string; generated_at: string | null }>
  recent_payments: Array<{
    id: number; amount: string; payment_date: string; payment_method: string
    employee_name: string; employee_number: string; department_name: string
  }>
}

// Daily Production
export interface DailyProductionRow {
  entry_date: string
  employee_number: string
  employee_name: string
  department_name: string
  diamond_type_name: string
  pieces: number
  amount: string
}

export interface DailyProductionTotals { pieces: number; amount: string }

// Employee Production
export interface EmployeeProductionRow {
  entry_date: string
  department_name: string
  diamond_type_name: string
  pieces: number
  amount: string
}

// Salary Register
export interface SalaryRegisterRow {
  employee_number: string
  employee_name: string
  department_name: string
  from_date: string
  to_date: string
  total_pieces: number
  gross_salary: string
  advance_amount: string
  bonus_amount: string
  deduction_amount: string
  dharmado_amount: string
  net_salary: string
  paid_amount: string
  remaining_amount: string
  payment_status: string
}

export interface SalaryRegisterTotals {
  gross_salary: string; advance_amount: string; bonus_amount: string
  deduction_amount: string; dharmado_amount: string; net_salary: string
  paid_amount: string; remaining_amount: string
}

// Salary Payments Report
export interface SalaryPaymentReportRow {
  id: number
  payment_date: string
  employee_number: string
  employee_name: string
  department_name: string
  payment_method: string
  amount: string
  notes: string | null
  paid_by: string
}

// Salary Advances Report
export interface SalaryAdvanceReportRow {
  id: number
  advance_date: string
  employee_number: string
  employee_name: string
  department_name: string
  amount: string
  allocated_amount: string
  remaining_amount: string
  status: string
}

export interface SalaryAdvanceReportTotals {
  total_advance: string; total_allocated: string; total_remaining: string
}

// Employee Ledger
export interface LedgerEntry {
  date: string
  type: 'production' | 'advance_taken' | 'salary_generated' | 'salary_payment'
  description: string | null
  pieces: number | null
  credit: string | null
  debit: string | null
  net_salary?: string
}

export interface EmployeeLedgerData {
  employee: { id: number; employee_number: string; name: string; department: string }
  entries: LedgerEntry[]
}

// Rate History
export interface RateHistoryRow {
  id: number
  department_name: string
  diamond_type_name: string
  rate: string
  effective_from: string
  effective_to: string | null
  active: boolean
}

// Department Summary
export interface DepartmentSummaryRow {
  department_id: number
  department_name: string
  employee_count: number
  total_pieces: number
  total_production: string
  total_salary: string
  pending_salary: string
  paid_salary: string
}

export interface ReportResponse<T> {
  data: T[]
  meta: PaginationMeta & { totals?: Record<string, string | number> }
}
