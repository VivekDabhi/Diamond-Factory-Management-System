export interface DailyEntryEmployee {
  id: number
  employee_number: string
  name: string
  mobile_number: string | null
  village: string | null
}

export interface DailyEntryItem {
  id: number
  employee: DailyEntryEmployee
  pieces: number
  rate: string
  amount: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface DailyEntrySummary {
  total_employees: number
  total_pieces: number
  total_amount: string
}

export interface DailyEntry {
  id: number
  entry_date: string
  notes: string | null
  department: { id: number; name: string; name_gu: string }
  diamond_type: { id: number; name: string; name_gu: string }
  created_by: { id: number; name: string }
  locked: boolean
  summary: DailyEntrySummary
  items: DailyEntryItem[]
  created_at: string
  updated_at: string
}

export interface DailyEntryListItem {
  id: number
  entry_date: string
  department: { id: number; name: string; name_gu: string }
  diamond_type: { id: number; name: string; name_gu: string }
  created_by: { id: number; name: string }
  total_employees: number
  total_pieces: number
  total_amount: string
  locked: boolean
  created_at: string
  updated_at: string
}

export interface EligibleEmployee {
  id: number
  employee_number: string
  name: string
  village: string | null
}

export interface DailyEntryFilters {
  from_date: string
  to_date: string
  department_id: string
  diamond_type_id: string
  search: string
  page: number
}

export interface PrintSummary {
  generated_at: string
  company: { name: string; name_gu: string }
  entry: { id: number; entry_date: string; notes: string | null }
  department: { id: number; name: string; name_gu: string }
  diamond_type: { id: number; name: string; name_gu: string }
  created_by: { id: number; name: string }
  items: Array<{
    employee_number: string
    name: string
    village: string | null
    pieces: number
    rate: string
    amount: string
    notes: string | null
  }>
  totals: { total_employees: number; total_pieces: number; total_amount: string }
}
