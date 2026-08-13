export interface SalaryPayment {
  id: number
  salary_detail_id: number
  amount: string
  payment_date: string
  payment_method: 'cash' | 'bank' | 'upi'
  notes: string | null
  created_by: { id: number; name: string }
  created_at: string
}

export interface SalaryDetailPayment {
  id: number
  salary_cycle_id: number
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
  dharmado_amount: string
  net_salary: string
  paid_amount: string
  remaining_amount: string
  payment_status: 'pending' | 'partial' | 'paid'
}

export interface SalarySlip {
  generated_at: string
  company: { name: string; name_gu: string }
  salary_period: {
    from_date: string
    to_date: string
    department: { id: number; name: string; name_gu: string } | null
  }
  employee: {
    id: number
    employee_number: string
    name: string
    village: string | null
    department: { id: number; name: string; name_gu: string } | null
    diamond_type: { id: number; name: string; name_gu: string } | null
  }
  salary: {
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
}

export interface CreatePaymentRequest {
  salary_detail_id: number
  amount: string
  payment_date: string
  payment_method: string
  notes?: string
}

export interface SalaryPaymentListFilters {
  salary_cycle_id?: number
  page?: number
}
