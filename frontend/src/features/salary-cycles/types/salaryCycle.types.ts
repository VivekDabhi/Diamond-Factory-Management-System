export interface SalaryCycleDept {
  id: number
  name: string
  name_gu: string
}

export interface SalaryCycleCreatedBy {
  id: number
  name: string
}

export interface AdvanceAllocation {
  salary_advance_id: number
  advance_date: string | null
  original_amount: string | null
  amount_applied: string
}

export interface SalaryDetail {
  id: number
  employee: {
    id: number
    employee_number: string
    name: string
    village: string | null
  }
  total_pieces: number
  gross_salary: string
  advance_amount: string
  bonus_amount: string
  deduction_amount: string
  salary_before_dharmado: string
  dharmado_amount: string
  net_salary: string
  paid_amount: string
  remaining_amount: string
  payment_status: string
  editable: boolean
  advance_allocations: AdvanceAllocation[]
}

export interface SalaryCycleSummary {
  employee_count: number
  total_pieces: number
  gross_salary: string
  advance_amount: string
  bonus_amount: string
  deduction_amount: string
  dharmado_amount: string
  net_salary: string
}

export interface SalaryCycle {
  id: number
  from_date: string
  to_date: string
  status: string
  generated_at: string | null
  department: SalaryCycleDept | null
  created_by: SalaryCycleCreatedBy
  employee_count: number
  total_pieces: number
  gross_salary: string
  advance_amount: string
  bonus_amount: string
  deduction_amount: string
  dharmado_amount: string
  net_salary: string
  editable: boolean
  finalizable: boolean
  created_at: string
  updated_at: string
}

export interface SalaryCycleDetail {
  id: number
  from_date: string
  to_date: string
  status: string
  generated_at: string | null
  department: SalaryCycleDept | null
  created_by: SalaryCycleCreatedBy
  editable: boolean
  finalizable: boolean
  summary: SalaryCycleSummary
  salary_details: SalaryDetail[]
  created_at: string
  updated_at: string
}

export interface PreviewEmployee {
  employee: {
    id: number
    employee_number: string
    name: string
    village: string | null
  }
  total_pieces: number
  gross_salary: string
  proposed_advance_amount: string
  bonus_amount: string
  deduction_amount: string
  salary_before_dharmado: string
  dharmado_amount: string
  net_salary: string
  warnings: string[]
}

export interface SalaryCyclePreview {
  department: SalaryCycleDept
  from_date: string
  to_date: string
  dharmado_config: { enabled: boolean; rounding_base: number }
  employees: PreviewEmployee[]
  summary: {
    employee_count: number
    total_pieces: number
    gross_salary: string
    proposed_advance_amount: string
    bonus_amount: string
    deduction_amount: string
    dharmado_amount: string
    net_salary: string
  }
  warnings: string[]
}

export interface SalaryCycleListFilters {
  from_date: string
  to_date: string
  department_id: string
  status: string
  page: number
}

export interface CreateSalaryCycleRequest {
  department_id: number
  from_date: string
  to_date: string
}

export interface UpdateSalaryDetailRequest {
  bonus_amount?: string
  deduction_amount?: string
  dharmado_amount?: string
}
