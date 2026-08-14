export interface User {
  id: number
  name: string
  username: string
  role: 'super_admin' | 'company_admin' | 'operator'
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

export interface AuthState {
  user: User | null
  company: Company | null
  token: string | null
  isAuthenticated: boolean
}
