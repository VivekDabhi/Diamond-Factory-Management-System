export interface DiamondRate {
  id: number
  rate: string
  effective_from: string
  effective_to: string | null
  active: boolean
  department: { id: number; name: string; name_gu: string }
  diamond_type: { id: number; name: string; name_gu: string }
  created_at: string
  updated_at: string
}

export interface DiamondRateFilters {
  department_id: string
  diamond_type_id: string
  active: string
  effective_on: string
  page: number
}

export interface DiamondRateHistoryFilters {
  department_id: string
  diamond_type_id: string
  from_date: string
  to_date: string
  page: number
}
