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
import type { ReportFilters, DailyProductionRow } from '../types/report.types'

const DEFAULT: ReportFilters = { page: 1, per_page: 25, direction: 'desc' }

export default function DailyProductionReportPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data, isLoading } = useQuery({
    queryKey: reportKeys.dailyProduction(filters),
    queryFn: () => reportsApi.dailyProduction(filters),
  })

  const totals = data?.meta?.totals as { pieces: number; amount: string } | undefined

  const columns = [
    { key: 'entry_date', label: t('dailyEntries.entryDate'), sortKey: 'daily_entries.entry_date', footerValue: '' },
    { key: 'employee_number', label: t('dailyEntries.employeeNumber') },
    { key: 'employee_name', label: t('dailyEntries.employeeName'), sortKey: 'employees.name' },
    { key: 'department_name', label: t('dailyEntries.department') },
    { key: 'diamond_type_name', label: t('dailyEntries.diamondType') },
    { key: 'pieces', label: t('dailyEntries.pieces'), className: 'text-right', footerValue: totals?.pieces ?? '' },
    { key: 'amount', label: t('dailyEntries.amount'), className: 'text-right', footerValue: totals ? `₹${parseFloat(totals.amount).toLocaleString()}` : '' },
  ]

  const handleExport = () => {
    if (!data) return
    exportToCsv('daily-production', columns.map(c => c.label),
      data.data.map((r: DailyProductionRow) => [r.entry_date, r.employee_number, r.employee_name, r.department_name, r.diamond_type_name, r.pieces, r.amount])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.dailyProduction')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true, department: true, employee: true, diamondType: true, search: true }}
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
