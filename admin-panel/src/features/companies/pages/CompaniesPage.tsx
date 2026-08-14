import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Search, RefreshCw, Eye } from 'lucide-react'
import { companiesApi } from '../api/companiesApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/index'
import type { Company } from '../types/company.types'

export default function CompaniesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('')
  const [resetResult, setResetResult] = useState<{ username: string; new_password: string } | null>(null)

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ['companies', search, activeFilter],
    queryFn: () => companiesApi.list({ search: search || undefined, active: activeFilter || undefined }),
  })

  const activateMutation = useMutation({
    mutationFn: (id: number) => companiesApi.activate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companies'] }),
  })

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => companiesApi.deactivate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companies'] }),
  })

  const resetMutation = useMutation({
    mutationFn: (id: number) => companiesApi.resetAdminPassword(id),
    onSuccess: (data) => setResetResult(data),
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
        <Link to="/companies/new">
          <Button><Plus className="mr-2 h-4 w-4" />New Company</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Search by name or code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Reset password result banner */}
      {resetResult && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-800">Password reset successfully. Share these credentials with the company owner:</p>
          <div className="mt-2 space-y-1 font-mono text-sm text-green-900">
            <p>Username: <strong>{resetResult.username}</strong></p>
            <p>New Password: <strong>{resetResult.new_password}</strong></p>
          </div>
          <button onClick={() => setResetResult(null)} className="mt-2 text-xs text-green-700 underline">Dismiss</button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-gray-500">Loading…</div>
        ) : companies.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No companies found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Company Name</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map((c: Company) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-medium text-blue-600">{c.code}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3 text-gray-600">{c.owner_name}</td>
                  <td className="px-4 py-3 text-gray-600">{c.mobile}</td>
                  <td className="px-4 py-3 text-gray-600">{c.city}</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.active ? 'success' : 'danger'}>{c.active ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/companies/${c.id}`}>
                        <Button variant="ghost" size="sm"><Eye className="h-3.5 w-3.5" /></Button>
                      </Link>
                      {c.active ? (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => deactivateMutation.mutate(c.id)}
                          disabled={deactivateMutation.isPending}
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => activateMutation.mutate(c.id)}
                          disabled={activateMutation.isPending}
                        >
                          Activate
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => resetMutation.mutate(c.id)}
                        disabled={resetMutation.isPending}
                        title="Reset admin password"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
