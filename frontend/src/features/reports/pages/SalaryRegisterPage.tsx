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
import type { ReportFilters, SalaryRegisterRow, SalaryRegisterTotals } from '../types/report.types'
import { Badge } from '@/components/ui/badge'

const DEFAULT: ReportFilters = { page: 1, per_page: 25, direction: 'desc' }

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive'> = {
  paid: 'default', partial: 'secondary', pending: 'destructive',
}

export default function SalaryRegisterPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT)
  const update = (f: Partial<ReportFilters>) => setFilters(p => ({ ...p, ...f }))

  const { data, isLoading } = useQuery({
    queryKey: reportKeys.salaryRegister(filters),
    queryFn: () => reportsApi.salaryRegister(filters),
  })

  const totals = data?.meta?.totals as SalaryRegisterTotals | undefined
  const fmt = (v?: string) => v ? `₹${parseFloat(v).toLocaleString()}` : ''

  const columns = [
    { key: 'employee_number', label: t('salaryCycles.empNo'), footerValue: '' },
    { key: 'employee_name', label: t('salaryCycles.empName'), sortKey: 'employees.name' },
    { key: 'department_name', label: t('salaryCycles.department') },
    { key: 'from_date', label: t('salaryCycles.fromDate') },
    { key: 'to_date', label: t('salaryCycles.toDate') },
    { key: 'total_pieces', label: t('salaryCycles.totalPieces'), className: 'text-right' },
    { key: 'gross_salary', label: t('salaryCycles.grossSalary'), className: 'text-right', footerValue: fmt(totals?.gross_salary) },
    { key: 'advance_amount', label: t('salaryCycles.advanceDeduction'), className: 'text-right', footerValue: fmt(totals?.advance_amount) },
    { key: 'bonus_amount', label: t('salaryCycles.bonusAmount'), className: 'text-right', footerValue: fmt(totals?.bonus_amount) },
    { key: 'deduction_amount', label: t('salaryCycles.deductionAmount'), className: 'text-right', footerValue: fmt(totals?.deduction_amount) },
    { key: 'dharmado_amount', label: t('salaryCycles.dharmado'), className: 'text-right', footerValue: fmt(totals?.dharmado_amount) },
    { key: 'net_salary', label: t('salaryCycles.netSalary'), className: 'text-right', footerValue: fmt(totals?.net_salary) },
    { key: 'paid_amount', label: t('salaryPayments.paidAmount'), className: 'text-right', footerValue: fmt(totals?.paid_amount) },
    { key: 'remaining_amount', label: t('salaryPayments.remainingAmount'), className: 'text-right', footerValue: fmt(totals?.remaining_amount) },
    {
      key: 'payment_status', label: t('common.status'),
      render: (r: Record<string, unknown>) => (
        <Badge variant={STATUS_VARIANT[r.payment_status as string] ?? 'secondary'}>
          {t(`salaryPayments.status_${r.payment_status}`)}
        </Badge>
      ),
    },
  ]

  const handleExport = () => {
    if (!data) return
    exportToCsv('salary-register', columns.map(c => c.label),
      data.data.map((r: SalaryRegisterRow) => [
        r.employee_number, r.employee_name, r.department_name, r.from_date, r.to_date,
        r.total_pieces, r.gross_salary, r.advance_amount, r.bonus_amount,
        r.deduction_amount, r.dharmado_amount, r.net_salary, r.paid_amount,
        r.remaining_amount, r.payment_status,
      ])
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">{t('reports.salaryRegister')}</h1>
        <ReportActions onExportCsv={handleExport} />
      </div>

      <ReportFilter
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT)}
        show={{ dates: true, department: true, employee: true, status: true, search: true }}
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
