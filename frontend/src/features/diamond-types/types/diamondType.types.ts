export interface DiamondType {
  id: number
  name: string
  name_gu: string
  active: boolean
  created_at: string
  updated_at: string
}

export interface DiamondTypeOption {
  id: number
  name: string
  name_gu: string
}

export interface DiamondTypeFilters {
  search: string
  active: string
  page: number
}
