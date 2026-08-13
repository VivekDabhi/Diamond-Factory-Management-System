export interface User {
  id: number
  name: string
  username: string
  preferred_language: string
}

export interface Company {
  id: number
  name: string
  name_gu: string
  code: string
}

export interface AuthTokens {
  token: string
}

export interface LoginCredentials {
  company_code: string
  username: string
  password: string
}

export interface RegisterCredentials {
  company_name: string
  owner_name: string
  email: string
  mobile: string
  address?: string
  city: string
  state: string
  gst_number?: string
  full_name: string
  password: string
  password_confirmation: string
}

export interface AuthState {
  user: User | null
  company: Company | null
  token: string | null
  isAuthenticated: boolean
}
