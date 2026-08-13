import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { reportsApi } from '../api/reportsApi'
import { reportKeys } from '../queryKeys'
import { ReportFilter } from '../components/ReportFilter'
import { ReportActions } from '../components/ReportActions'
import { exportToCsv } from '../components/exportCsv'
import type { ReportFilters, DepartmentSummaryRow } from '../types/report.types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const DEFAULT: ReportFilters = {}

export default function DepartmentSummaryPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data = [], isLoading } = useQuery({
    queryKey: reportKeys.departmentSummary(filters),
    queryFn: () => reportsApi.departmentSummary(filters),
  })

  const chartData = data.map(d => ({
    name: d.department_name,
    pieces: d.total_pieces,
    salary: parseFloat(d.total_salary),
    paid: parseFloat(d.paid_salary),
    pending: parseFloat(d.pending_salary),
  }))

  const handleExport = () => {
    const headers = [
      t('reports.department'), t('reports.employees'), t('dailyEntries.totalPieces'),
      t('reports.totalProduction'), t('reports.totalSalary'), t('dashboard.pendingSalary'), t('dashboard.paidSalary'),
    ]
    exportToCsv('department-summary', headers,
      data.map((r: DepartmentSummaryRow) => [
        r.department_name, r.employee_count, r.total_pieces,
        r.total_production, r.total_salary, r.pending_salary, r.paid_salary,
      ])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.departmentSummary')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true }}
      />

      {isLoading && <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>}

      {data.length > 0 && (
        <Card className="print:hidden">
          <CardHeader><CardTitle className="text-sm">{t('reports.departmentSummary')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => typeof v === 'number' ? `₹${v.toLocaleString()}` : String(v)} />
                <Legend />
                <Bar dataKey="salary" name={t('reports.totalSalary')} fill="#3b82f6" />
                <Bar dataKey="paid" name={t('dashboard.paidSalary')} fill="#22c55e" />
                <Bar dataKey="pending" name={t('dashboard.pendingSalary')} fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-md border border-[hsl(var(--border))]">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('reports.department')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('reports.employees')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('dailyEntries.totalPieces')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('reports.totalProduction')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('reports.totalSalary')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('dashboard.pendingSalary')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('dashboard.paidSalary')}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r: DepartmentSummaryRow) => (
              <tr key={r.department_id} className="border-t border-[hsl(var(--border))] hover:bg-[hsl(var(--accent)/0.4)]">
                <td className="px-3 py-2 font-medium">{r.department_name}</td>
                <td className="px-3 py-2 text-right">{r.employee_count}</td>
                <td className="px-3 py-2 text-right">{r.total_pieces.toLocaleString()}</td>
                <td className="px-3 py-2 text-right">₹{parseFloat(r.total_production).toLocaleString()}</td>
                <td className="px-3 py-2 text-right">₹{parseFloat(r.total_salary).toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-red-600">₹{parseFloat(r.pending_salary).toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-green-600">₹{parseFloat(r.paid_salary).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
