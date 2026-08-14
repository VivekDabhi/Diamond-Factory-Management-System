export interface Company {
  id: number
  code: string
  name: string
  name_gu: string
  owner_name: string
  mobile: string
  email: string | null
  city: string
  state: string
  address: string | null
  gst_number: string | null
  active: boolean
  created_at: string
  admin?: {
    id: number
    name: string
    username: string
    active: boolean
  } | null
}

export interface CreateCompanyPayload {
  company_name: string
  owner_name: string
  mobile: string
  email?: string
  address?: string
  city: string
  state: string
  pincode?: string
  country?: string
  gst_number?: string
  full_name: string
  username: string
  password: string
}
