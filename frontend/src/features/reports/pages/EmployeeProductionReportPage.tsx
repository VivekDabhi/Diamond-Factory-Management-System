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
import type { ReportFilters, EmployeeProductionRow } from '../types/report.types'

const DEFAULT: ReportFilters = { page: 1, per_page: 25, direction: 'desc' }

export default function EmployeeProductionReportPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data, isLoading } = useQuery({
    queryKey: reportKeys.employeeProduction(filters),
    queryFn: () => reportsApi.employeeProduction(filters),
  })

  const totals = data?.meta?.totals as { pieces: number; amount: string } | undefined

  const columns = [
    { key: 'entry_date', label: t('dailyEntries.entryDate'), sortKey: 'daily_entries.entry_date', footerValue: '' },
    { key: 'department_name', label: t('dailyEntries.department') },
    { key: 'diamond_type_name', label: t('dailyEntries.diamondType') },
    { key: 'pieces', label: t('dailyEntries.pieces'), className: 'text-right', footerValue: totals?.pieces ?? '' },
    { key: 'amount', label: t('dailyEntries.amount'), className: 'text-right', footerValue: totals ? `₹${parseFloat(totals.amount).toLocaleString()}` : '' },
  ]

  const handleExport = () => {
    if (!data) return
    exportToCsv('employee-production', columns.map(c => c.label),
      data.data.map((r: EmployeeProductionRow) => [r.entry_date, r.department_name, r.diamond_type_name, r.pieces, r.amount])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.employeeProduction')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true, employee: true, department: true, diamondType: true }}
      />

      <ReportTable
        columns={columns}
        data={(data?.data ?? []) as unknown as Record<string, unknown>[]}
        filters={filters}
        onSort={(sort, direction) => update({ sort, direction })}
        loading={isLoading}
        footerLabel={t('reports.total')}
      />

      {data?.meta && (
        <ReportPagination meta={data.meta} onPageChange={page => update({ page })} />
      )}
    </div>
  )
}
