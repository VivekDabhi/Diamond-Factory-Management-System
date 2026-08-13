import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { reportsApi } from '../api/reportsApi'
import { reportKeys } from '../queryKeys'
import { ReportFilter } from '../components/ReportFilter'
import { ReportActions } from '../components/ReportActions'
import type { ReportFilters, LedgerEntry } from '../types/report.types'
import { Badge } from '@/components/ui/badge'

const DEFAULT: ReportFilters = {}

const TYPE_LABELS: Record<string, string> = {
  production: 'reports.ledger.production',
  advance_taken: 'reports.ledger.advanceTaken',
  salary_generated: 'reports.ledger.salaryGenerated',
  salary_payment: 'reports.ledger.salaryPayment',
}

const TYPE_VARIANT: Record<string, 'default' | 'secondary' | 'destructive'> = {
  production: 'default',
  salary_generated: 'default',
  advance_taken: 'destructive',
  salary_payment: 'secondary',
}

export default function EmployeeLedgerPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const enabled = !!filters.employee_id
  const { data, isLoading } = useQuery({
    queryKey: reportKeys.employeeLedger(filters),
    queryFn: () => reportsApi.employeeLedger(filters),
    enabled,
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.employeeLedger')}</h1>
        <ReportActions />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ employee: true, dates: true }}
      />

      {!enabled && (
        <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('reports.selectEmployee')}</p>
      )}

      {enabled && isLoading && (
        <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
      )}

      {data && (
        <>
          <div className="text-sm font-medium">
            {data.employee.employee_number} — {data.employee.name} ({data.employee.department})
          </div>

          <div className="overflow-x-auto rounded-md border border-[hsl(var(--border))]">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">{t('reports.date')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('reports.type')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('reports.description')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('dailyEntries.pieces')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('reports.credit')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('reports.debit')}</th>
                </tr>
              </thead>
              <tbody>
                {data.entries.map((e: LedgerEntry, i: number) => (
                  <tr key={i} className="border-t border-[hsl(var(--border))]">
                    <td className="px-3 py-2">{String(e.date)}</td>
                    <td className="px-3 py-2">
                      <Badge variant={TYPE_VARIANT[e.type] ?? 'secondary'}>
                        {t(TYPE_LABELS[e.type] ?? e.type)}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-[hsl(var(--muted-foreground))]">{e.description ?? '—'}</td>
                    <td className="px-3 py-2 text-right">{e.pieces ?? '—'}</td>
                    <td className="px-3 py-2 text-right text-green-600">{e.credit ? `₹${parseFloat(e.credit).toLocaleString()}` : '—'}</td>
                    <td className="px-3 py-2 text-right text-red-600">{e.debit ? `₹${parseFloat(e.debit).toLocaleString()}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
