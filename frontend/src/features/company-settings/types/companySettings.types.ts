export interface CompanyProfile {
  id: number
  name: string
  name_gu: string
  code: string
  owner_name: string
  email: string | null
  mobile: string | null
  address: string | null
  city: string | null
  state: string | null
  pincode: string | null
  country: string | null
  gst_number: string | null
}

export interface CompanySettings {
  default_language: string
  currency: string
  date_format: string
  timezone: string
  financial_year_start: number
  financial_year_end: number
  default_payment_method: string
  allow_partial_payments: boolean
  dharmado_enabled: boolean
  dharmado_rounding_base: number
  print_footer: string | null
  authorized_signature_name: string | null
  signature_title: string | null
  show_address: boolean
  show_gst: boolean
  items_per_page: number
}
