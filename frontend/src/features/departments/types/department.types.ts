export interface Department {
  id: number
  name: string
  name_gu: string
  active: boolean
  created_at: string
  updated_at: string
}

export interface DepartmentOption {
  id: number
  name: string
  name_gu: string
}

export interface DepartmentFilters {
  search: string
  active: string
  page: number
}
