import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Printer } from 'lucide-react'
import { salaryPaymentApi } from '../api/salaryPaymentApi'
import { salaryPaymentKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

function statusVariant(s: string): 'default' | 'secondary' | 'success' | 'destructive' {
  if (s === 'paid')    return 'success'
  if (s === 'partial') return 'default'
  return 'secondary'
}

const statusLabel: Record<string, string> = {
  pending: 'બાકી',
  partial: 'આંશિક ચુકવણી',
  paid:    'ચૂકવેલ',
}

export default function SalarySlipPage() {
  const { id } = useParams<{ id: string }>()
  const detailId = Number(id)
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: slip, isLoading, isError, error } = useQuery({
    queryKey: salaryPaymentKeys.salarySlip(detailId),
    queryFn: () => salaryPaymentApi.salarySlip(detailId),
    enabled: !!detailId,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!slip) return null

  const { company, salary_period, employee, salary } = slip

  return (
    <div className="flex flex-col gap-4 max-w-2xl mx-auto">
      <div className="flex justify-end gap-2 print:hidden">
        <Button size="sm" variant="outline" asChild>
          <Link to={`/salary-details/${detailId}/print`}>
            <Printer className="h-4 w-4 mr-1" />{t('salaryPayments.print')}
          </Link>
        </Button>
      </div>

      <div className="rounded-lg border p-6 flex flex-col gap-4">
        {/* Company */}
        <div className="text-center border-b pb-3">
          <h1 className="text-xl font-bold">{company.name_gu}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">{company.name}</p>
          <h2 className="mt-1 text-base font-semibold">{t('salaryPayments.salarySlipTitle')}</h2>
        </div>

        {/* Period & Employee */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('salaryCycles.fromDate')}</p>
            <p className="font-medium">{salary_period.from_date}</p>
          </div>
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('salaryCycles.toDate')}</p>
            <p className="font-medium">{salary_period.to_date}</p>
          </div>
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('salaryCycles.department')}</p>
            <p className="font-medium">{salary_period.department?.name_gu ?? '—'}</p>
          </div>
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('employees.employeeNumber')}</p>
            <p className="font-medium">{employee.employee_number}</p>
          </div>
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('employees.name')}</p>
            <p className="font-medium">{employee.name}</p>
          </div>
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('employees.village')}</p>
            <p className="font-medium">{employee.village ?? '—'}</p>
          </div>
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">{t('employees.diamondType')}</p>
            <p className="font-medium">{employee.diamond_type?.name_gu ?? '—'}</p>
          </div>
        </div>

        {/* Salary breakdown */}
        <div className="border-t pt-3 flex flex-col gap-2 text-sm">
          {[
            { label: t('salaryCycles.totalPieces'),     value: salary.total_pieces,     mono: false },
            { label: t('salaryCycles.grossSalary'),     value: fmt(salary.gross_salary), mono: true },
            { label: t('salaryCycles.advanceDeduction'),value: fmt(salary.advance_amount), mono: true },
            { label: t('salaryCycles.bonusAmount'),     value: fmt(salary.bonus_amount), mono: true },
            { label: t('salaryCycles.deductionAmount'), value: fmt(salary.deduction_amount), mono: true },
            { label: t('salaryCycles.dharmado'),        value: fmt(salary.dharmado_amount), mono: true },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <span className="text-[hsl(var(--muted-foreground))]">{label}</span>
              <span>{value}</span>
            </div>
          ))}
          <div className="flex justify-between border-t pt-2 font-bold text-base">
            <span>{t('salaryCycles.netSalary')}</span>
            <span>{fmt(salary.net_salary)}</span>
          </div>
        </div>

        {/* Payment status */}
        <div className="border-t pt-3 flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[hsl(var(--muted-foreground))]">{t('salaryPayments.paidAmount')}</span>
            <span className="text-green-700 font-medium">{fmt(salary.paid_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[hsl(var(--muted-foreground))]">{t('salaryPayments.remainingAmount')}</span>
            <span className="text-orange-600 font-medium">{fmt(salary.remaining_amount)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[hsl(var(--muted-foreground))]">{t('common.status')}</span>
            <Badge variant={statusVariant(salary.payment_status)}>
              {statusLabel[salary.payment_status] ?? salary.payment_status}
            </Badge>
          </div>
        </div>

        {/* Signature */}
        <div className="border-t pt-4 mt-2 grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-8">
            <span className="text-[hsl(var(--muted-foreground))]">{t('salaryPayments.employeeSignature')}</span>
            <div className="border-b border-dashed border-[hsl(var(--border))] w-full" />
          </div>
          <div className="flex flex-col gap-8 text-right">
            <span className="text-[hsl(var(--muted-foreground))]">{t('salaryPayments.authorizedSignature')}</span>
            <div className="border-b border-dashed border-[hsl(var(--border))] w-full" />
          </div>
        </div>

        <p className="text-xs text-center text-[hsl(var(--muted-foreground))]">
          {t('salaryPayments.generatedAt')}: {new Date(slip.generated_at).toLocaleString()}
        </p>
      </div>
    </div>
  )
}
