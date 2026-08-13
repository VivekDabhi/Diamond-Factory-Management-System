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
import type { ReportFilters, SalaryAdvanceReportRow, SalaryAdvanceReportTotals } from '../types/report.types'
import { Badge } from '@/components/ui/badge'

const DEFAULT: ReportFilters = { page: 1, per_page: 25, direction: 'desc' }

export default function SalaryAdvanceReportPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data, isLoading } = useQuery({
    queryKey: reportKeys.salaryAdvances(filters),
    queryFn: () => reportsApi.salaryAdvances(filters),
  })

  const totals = data?.meta?.totals as SalaryAdvanceReportTotals | undefined
  const fmt = (v?: string) => v ? `₹${parseFloat(v).toLocaleString()}` : ''

  const columns = [
    { key: 'advance_date', label: t('salaryAdvances.advanceDate'), sortKey: 'salary_advances.advance_date', footerValue: '' },
    { key: 'employee_number', label: t('salaryAdvances.employeeNumber') },
    { key: 'employee_name', label: t('salaryAdvances.employeeName'), sortKey: 'employees.name' },
    { key: 'department_name', label: t('salaryAdvances.department') },
    { key: 'amount', label: t('salaryAdvances.advanceAmount'), className: 'text-right', footerValue: fmt(totals?.total_advance) },
    { key: 'allocated_amount', label: t('salaryAdvances.allocatedAmount'), className: 'text-right', footerValue: fmt(totals?.total_allocated) },
    { key: 'remaining_amount', label: t('salaryAdvances.remainingAmount'), className: 'text-right', footerValue: fmt(totals?.total_remaining) },
    {
      key: 'status', label: t('salaryAdvances.allocationStatus'),
      render: (r: Record<string, unknown>) => (
        <Badge variant={r.status === 'allocated' ? 'default' : 'secondary'}>
          {r.status === 'allocated' ? t('salaryAdvances.allocated') : t('salaryAdvances.unallocated')}
        </Badge>
      ),
    },
  ]

  const handleExport = () => {
    if (!data) return
    exportToCsv('salary-advances', columns.map(c => c.label),
      data.data.map((r: SalaryAdvanceReportRow) => [
        r.advance_date, r.employee_number, r.employee_name, r.department_name,
        r.amount, r.allocated_amount, r.remaining_amount, r.status,
      ])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.salaryAdvances')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true, department: true, employee: true, search: true }}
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
