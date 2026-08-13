import { useTranslation } from 'react-i18next'
import { useAuth } from '@/features/auth/context/useAuth'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { reportsApi } from '@/features/reports/api/reportsApi'
import { dashboardKeys } from '@/features/reports/queryKeys'
import { SummaryCards } from '@/features/reports/components/SummaryCards'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const STATUS_COLORS: Record<string, string> = {
  draft: '#94a3b8', finalized: '#3b82f6', paid: '#22c55e', cancelled: '#ef4444',
}
const PIE_COLORS = ['#ef4444', '#f97316', '#22c55e']

export default function DashboardPage() {
  const { t } = useTranslation()
  const { company } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: dashboardKeys.data(),
    queryFn: reportsApi.dashboard,
    staleTime: 30_000,
  })

  const salaryPieData = data ? [
    { name: t('dashboard.pendingSalary'), value: parseFloat(data.salary.pending) },
    { name: t('dashboard.partialPayments'), value: parseFloat(data.salary.partial) },
    { name: t('dashboard.paidSalary'), value: parseFloat(data.salary.paid) },
  ] : []

  const cycleBarData = data?.recent_cycles.map(c => ({
    name: `${c.from_date.slice(5)}–${c.to_date.slice(5)}`,
    status: c.status,
  })) ?? []

  const cards = data ? [
    { label: t('dashboard.todayPieces'), value: data.today.pieces.toLocaleString() },
    { label: t('dashboard.todayAmount'), value: `₹${parseFloat(data.today.amount).toLocaleString()}` },
    { label: t('dashboard.employeesWorking'), value: data.today.employees_working },
    { label: t('dashboard.outstandingAdvances'), value: `₹${parseFloat(data.outstanding_advances).toLocaleString()}` },
    { label: t('dashboard.pendingSalary'), value: `₹${parseFloat(data.salary.pending).toLocaleString()}` },
    { label: t('dashboard.partialPayments'), value: `₹${parseFloat(data.salary.partial).toLocaleString()}` },
    { label: t('dashboard.paidSalary'), value: `₹${parseFloat(data.salary.paid).toLocaleString()}` },
  ] : []

  if (isLoading) return <p className="p-6 text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{company?.name_gu ?? company?.name ?? t('dashboard.title')}</h1>

      <SummaryCards cards={cards} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Salary Distribution Pie */}
        <Card>
          <CardHeader><CardTitle className="text-sm">{t('dashboard.salaryDistribution')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={salaryPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {salaryPieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip formatter={(v) => typeof v === 'number' ? `₹${v.toLocaleString()}` : String(v)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Salary Cycles */}
        <Card>
          <CardHeader><CardTitle className="text-sm">{t('dashboard.recentCycles')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={cycleBarData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis hide />
                <Tooltip />
                <Bar dataKey="status" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Recent Cycles Table */}
        <Card>
          <CardHeader><CardTitle className="text-sm">{t('dashboard.recentCycles')}</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted))]">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">{t('reports.period')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('common.status')}</th>
                </tr>
              </thead>
              <tbody>
                {data?.recent_cycles.map(c => (
                  <tr key={c.id} className="border-t border-[hsl(var(--border))]">
                    <td className="px-3 py-2">{c.from_date} – {c.to_date}</td>
                    <td className="px-3 py-2">
                      <Badge style={{ backgroundColor: STATUS_COLORS[c.status] ?? '#94a3b8' }} className="text-white">
                        {t(`salaryCycles.status_${c.status}`)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Recent Payments Table */}
        <Card>
          <CardHeader><CardTitle className="text-sm">{t('dashboard.recentPayments')}</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted))]">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">{t('reports.employee')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('salaryPayments.paymentAmount')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('salaryPayments.paymentDate')}</th>
                </tr>
              </thead>
              <tbody>
                {data?.recent_payments.map(p => (
                  <tr key={p.id} className="border-t border-[hsl(var(--border))]">
                    <td className="px-3 py-2">{p.employee_name}</td>
                    <td className="px-3 py-2">₹{parseFloat(p.amount).toLocaleString()}</td>
                    <td className="px-3 py-2">{p.payment_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
