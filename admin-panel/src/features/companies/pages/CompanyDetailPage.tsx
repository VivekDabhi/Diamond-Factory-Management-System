import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, RefreshCw, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { companiesApi } from '../api/companiesApi'
import { Button } from '@/components/ui/Button'
import { Badge, Card, CardHeader, CardTitle, CardContent } from '@/components/ui/index'

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [resetResult, setResetResult] = useState<{ username: string; new_password: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const { data: company, isLoading } = useQuery({
    queryKey: ['company', id],
    queryFn: () => companiesApi.get(Number(id)),
  })

  const activateMutation = useMutation({
    mutationFn: () => companiesApi.activate(Number(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['company', id] }),
  })

  const deactivateMutation = useMutation({
    mutationFn: () => companiesApi.deactivate(Number(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['company', id] }),
  })

  const resetMutation = useMutation({
    mutationFn: () => companiesApi.resetAdminPassword(Number(id)),
    onSuccess: (data) => setResetResult(data),
  })

  const copyCredentials = () => {
    if (!resetResult || !company) return
    const text = `Company: ${company.name} (${company.code})\nUsername: ${resetResult.username}\nPassword: ${resetResult.new_password}\nLogin URL: ${import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173'}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading…</div>
  if (!company) return <div className="p-8 text-sm text-red-600">Company not found.</div>

  const fields: [string, string | null | undefined][] = [
    ['Code', company.code],
    ['Owner', company.owner_name],
    ['Mobile', company.mobile],
    ['Email', company.email],
    ['City', company.city],
    ['State', company.state],
    ['Address', company.address],
    ['GST Number', company.gst_number],
    ['Registered', new Date(company.created_at).toLocaleDateString()],
  ]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/companies">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
            <p className="text-sm text-gray-500 font-mono">{company.code}</p>
          </div>
        </div>
        <Badge variant={company.active ? 'success' : 'danger'}>
          {company.active ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      {/* Company Details */}
      <Card>
        <CardHeader><CardTitle>Company Details</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {fields.map(([label, value]) => value ? (
              <div key={label}>
                <dt className="text-gray-500">{label}</dt>
                <dd className="font-medium text-gray-900">{value}</dd>
              </div>
            ) : null)}
          </dl>
        </CardContent>
      </Card>

      {/* Admin Account */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Admin Account</CardTitle>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => resetMutation.mutate()}
              disabled={resetMutation.isPending}
              className="flex items-center gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset Password
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {company.admin ? (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-gray-500">Name</dt>
                <dd className="font-medium text-gray-900">{company.admin.name}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Username</dt>
                <dd className="font-mono font-medium text-gray-900">{company.admin.username}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Status</dt>
                <dd><Badge variant={company.admin.active ? 'success' : 'danger'}>{company.admin.active ? 'Active' : 'Inactive'}</Badge></dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-gray-500">No admin account found.</p>
          )}

          {resetResult && (
            <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-medium text-green-800">Password reset! Share with company owner:</p>
              <div className="mt-2 space-y-1 font-mono text-sm text-green-900">
                <p>Username: <strong>{resetResult.username}</strong></p>
                <p>New Password: <strong>{resetResult.new_password}</strong></p>
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" size="sm" onClick={copyCredentials} className="flex items-center gap-1.5">
                  {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                <button onClick={() => setResetResult(null)} className="text-xs text-green-700 underline">Dismiss</button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {company.active ? (
            <Button variant="danger" onClick={() => deactivateMutation.mutate()} disabled={deactivateMutation.isPending}>
              Deactivate Company
            </Button>
          ) : (
            <Button onClick={() => activateMutation.mutate()} disabled={activateMutation.isPending}>
              Activate Company
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/companies')}>Back to List</Button>
        </CardContent>
      </Card>
    </div>
  )
}
