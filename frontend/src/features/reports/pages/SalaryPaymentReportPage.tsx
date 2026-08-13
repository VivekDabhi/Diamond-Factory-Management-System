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
import type { ReportFilters, SalaryPaymentReportRow } from '../types/report.types'

const DEFAULT: ReportFilters = { page: 1, per_page: 25, direction: 'desc' }

export default function SalaryPaymentReportPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data, isLoading } = useQuery({
    queryKey: reportKeys.salaryPayments(filters),
    queryFn: () => reportsApi.salaryPayments(filters),
  })

  const totals = data?.meta?.totals as { total_paid: string } | undefined

  const columns = [
    { key: 'payment_date', label: t('salaryPayments.paymentDate'), sortKey: 'salary_payments.payment_date', footerValue: '' },
    { key: 'employee_number', label: t('dailyEntries.employeeNumber') },
    { key: 'employee_name', label: t('dailyEntries.employeeName'), sortKey: 'employees.name' },
    { key: 'department_name', label: t('dailyEntries.department') },
    { key: 'payment_method', label: t('salaryPayments.paymentMethod') },
    { key: 'amount', label: t('salaryPayments.paymentAmount'), className: 'text-right', footerValue: totals ? `₹${parseFloat(totals.total_paid).toLocaleString()}` : '' },
    { key: 'notes', label: t('salaryPayments.notes') },
    { key: 'paid_by', label: t('salaryPayments.paidBy') },
  ]

  const handleExport = () => {
    if (!data) return
    exportToCsv('salary-payments', columns.map(c => c.label),
      data.data.map((r: SalaryPaymentReportRow) => [
        r.payment_date, r.employee_number, r.employee_name, r.department_name,
        r.payment_method, r.amount, r.notes, r.paid_by,
      ])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.salaryPayments')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true, department: true, employee: true, paymentMethod: true, search: true }}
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
