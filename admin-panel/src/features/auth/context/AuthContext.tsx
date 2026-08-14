import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../api/authApi'
import type { Admin, LoginCredentials } from '../types/auth.types'
import { TOKEN_KEY } from '@/lib/apiClient'

interface AuthContextValue {
  admin: Admin | null
  isAuthenticated: boolean
  isInitializing: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [isInitializing, setIsInitializing] = useState(() => localStorage.getItem(TOKEN_KEY) !== null)
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    if (!localStorage.getItem(TOKEN_KEY)) return

    authApi.me()
      .then(({ data }) => setAdmin(data))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setIsInitializing(false))
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { data } = await authApi.login(credentials)
    localStorage.setItem(TOKEN_KEY, data.token)
    setAdmin(data.admin)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setAdmin(null)
  }, [])

  return (
    <AuthContext.Provider value={{ admin, isAuthenticated: admin !== null, isInitializing, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
