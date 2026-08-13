import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { reportsApi } from '../api/reportsApi'
import { reportKeys } from '../queryKeys'
import { ReportFilter } from '../components/ReportFilter'
import { ReportTable } from '../components/ReportTable'
import { ReportPagination } from '../components/ReportPagination'
import { ReportActions } from '../components/ReportActions'
import { exportToCsv } from '../components/exportCsv'
import type { ReportFilters, RateHistoryRow } from '../types/report.types'
import { Badge } from '@/components/ui/badge'

const DEFAULT: ReportFilters = { page: 1, per_page: 25, direction: 'desc' }

export default function RateHistoryPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data, isLoading } = useQuery({
    queryKey: reportKeys.rateHistory(filters),
    queryFn: () => reportsApi.rateHistory(filters),
  })

  const columns = [
    { key: 'department_name', label: t('diamondRates.department') },
    { key: 'diamond_type_name', label: t('diamondRates.diamondType') },
    { key: 'rate', label: t('diamondRates.rate'), className: 'text-right' },
    { key: 'effective_from', label: t('diamondRates.effectiveFrom'), sortKey: 'diamond_rates.effective_from' },
    { key: 'effective_to', label: t('diamondRates.effectiveTo'), render: (r: Record<string, unknown>) => r.effective_to ? String(r.effective_to) : '—' },
    {
      key: 'active', label: t('common.status'),
      render: (r: Record<string, unknown>) => (
        <Badge variant={r.active ? 'default' : 'secondary'}>
          {r.active ? t('common.active') : t('common.inactive')}
        </Badge>
      ),
    },
  ]

  const handleExport = () => {
    if (!data) return
    exportToCsv('rate-history', columns.map(c => c.label),
      data.data.map((r: RateHistoryRow) => [
        r.department_name, r.diamond_type_name, r.rate, r.effective_from, r.effective_to ?? '', String(r.active),
      ])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.rateHistory')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true, department: true, diamondType: true }}
      />

      <ReportTable
        columns={columns}
        data={(data?.data ?? []) as unknown as Record<string, unknown>[]}
        filters={filters}
        onSort={(sort, direction) => update({ sort, direction })}
        loading={isLoading}
      />

      {data?.meta && (
        <ReportPagination meta={data.meta} onPageChange={page => update({ page })} />
      )}
    </div>
  )
}
