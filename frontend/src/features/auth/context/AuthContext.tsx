import { useState, useEffect, useCallback, useRef } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../api/authApi'
import { queryClient } from '@/lib/queryClient'
import type { User, Company, LoginCredentials, RegisterCredentials } from '../types/auth.types'
import { AuthContext } from './auth-context'

const TOKEN_KEY = 'diamond_factory_access_token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [company, setCompany] = useState<Company | null>(null)

  // Lazy initialiser: false when no token exists, avoiding synchronous setState in the effect.
  const [isInitializing, setIsInitializing] = useState<boolean>(
    () => localStorage.getItem(TOKEN_KEY) !== null,
  )

  const didInitialize = useRef(false)

  useEffect(() => {
    if (didInitialize.current) return
    didInitialize.current = true

    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return

    authApi
      .me()
      .then(({ data }) => {
        setUser(data.user)
        setCompany(data.company)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
      })
      .finally(() => {
        setIsInitializing(false)
      })
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { data } = await authApi.login(credentials)
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
    setCompany(data.company)
  }, [])

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const { data } = await authApi.register(credentials)
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
    setCompany(data.company)
  }, [])

  const updateCompany = useCallback((patch: Partial<Company>) => {
    setCompany((prev) => prev ? { ...prev, ...patch } : prev)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
    setCompany(null)
    queryClient.clear()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        isAuthenticated: user !== null,
        isInitializing,
        login,
        register,
        logout,
        updateCompany,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
