export interface Employee {
  id: number
  employee_number: string
  name: string
  mobile_number: string | null
  village: string | null
  active: boolean
  department: { id: number; name: string; name_gu: string }
  diamond_type: { id: number; name: string; name_gu: string }
  created_at: string
  updated_at: string
}

export interface EmployeeFilters {
  search: string
  department_id: string
  diamond_type_id: string
  active: string
  page: number
}
