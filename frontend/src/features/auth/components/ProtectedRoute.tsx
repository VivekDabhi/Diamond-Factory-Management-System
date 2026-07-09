import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useTranslation } from 'react-i18next'

export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth()
  const { t } = useTranslation()

  if (isInitializing) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <p className="text-[hsl(var(--muted-foreground))] text-sm">{t('common.loading')}</p>
      </div>
    )
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}
