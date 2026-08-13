import { createContext } from 'react'
import type { LoginCredentials, RegisterCredentials } from '../types/auth.types'
import type { User, Company } from '../types/auth.types'

export interface AuthContextValue {
  user: User | null
  company: Company | null
  isAuthenticated: boolean
  isInitializing: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (credentials: RegisterCredentials) => Promise<void>
  logout: () => void
  updateCompany: (patch: Partial<Company>) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
