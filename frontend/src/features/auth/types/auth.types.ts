export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  role: string
  company_id: number
}

export interface Company {
  id: number
  name: string
}

export interface AuthTokens {
  token: string
}

export interface LoginCredentials {
  company_code: string
  username: string
  password: string
}

export interface AuthState {
  user: User | null
  company: Company | null
  token: string | null
  isAuthenticated: boolean
}
