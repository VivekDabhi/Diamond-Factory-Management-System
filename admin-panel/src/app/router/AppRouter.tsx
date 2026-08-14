import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/AuthContext'
import LoginPage from '@/features/auth/pages/LoginPage'
import AppLayout from '@/layouts/AppLayout'
import CompaniesPage from '@/features/companies/pages/CompaniesPage'
import CreateCompanyPage from '@/features/companies/pages/CreateCompanyPage'
import CompanyDetailPage from '@/features/companies/pages/CompanyDetailPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth()
  if (isInitializing) return <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">Loading…</div>
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function AppRouter() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/companies" replace /> : <LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/companies" replace />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="companies/new" element={<CreateCompanyPage />} />
        <Route path="companies/:id" element={<CompanyDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/companies" replace />} />
    </Routes>
  )
}
