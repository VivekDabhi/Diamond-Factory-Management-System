import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { salaryPaymentApi } from '../api/salaryPaymentApi'
import { salaryPaymentKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

const statusLabel: Record<string, string> = {
  pending: 'બાકી',
  partial: 'આંશિક ચુકવણી',
  paid:    'ચૂકવેલ',
}

export default function PrintSalarySlipPage() {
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
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex justify-end mb-4 print:hidden">
        <Button size="sm" onClick={() => window.print()}>
          {t('salaryPayments.print')}
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="text-center border-b pb-3">
          <h1 className="text-xl font-bold">{company.name_gu}</h1>
          <p className="text-sm">{company.name}</p>
          <h2 className="mt-1 text-base font-semibold">{t('salaryPayments.salarySlipTitle')}</h2>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="font-medium">{t('salaryCycles.fromDate')}:</span> {salary_period.from_date}</div>
          <div><span className="font-medium">{t('salaryCycles.toDate')}:</span> {salary_period.to_date}</div>
          <div><span className="font-medium">{t('salaryCycles.department')}:</span> {salary_period.department?.name_gu ?? '—'}</div>
          <div><span className="font-medium">{t('employees.employeeNumber')}:</span> {employee.employee_number}</div>
          <div><span className="font-medium">{t('employees.name')}:</span> {employee.name}</div>
          <div><span className="font-medium">{t('employees.village')}:</span> {employee.village ?? '—'}</div>
          <div><span className="font-medium">{t('employees.diamondType')}:</span> {employee.diamond_type?.name_gu ?? '—'}</div>
        </div>

        <table className="w-full text-sm border">
          <tbody>
            {[
              [t('salaryCycles.totalPieces'),      salary.total_pieces],
              [t('salaryCycles.grossSalary'),      fmt(salary.gross_salary)],
              [t('salaryCycles.advanceDeduction'), fmt(salary.advance_amount)],
              [t('salaryCycles.bonusAmount'),      fmt(salary.bonus_amount)],
              [t('salaryCycles.deductionAmount'),  fmt(salary.deduction_amount)],
              [t('salaryCycles.dharmado'),         fmt(salary.dharmado_amount)],
              [t('salaryCycles.netSalary'),        fmt(salary.net_salary)],
              [t('salaryPayments.paidAmount'),     fmt(salary.paid_amount)],
              [t('salaryPayments.remainingAmount'),fmt(salary.remaining_amount)],
              [t('common.status'),                 statusLabel[salary.payment_status] ?? salary.payment_status],
            ].map(([label, value]) => (
              <tr key={String(label)} className="border-t">
                <td className="px-3 py-1.5 font-medium w-1/2">{label}</td>
                <td className="px-3 py-1.5 text-right">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-4 mt-8 text-sm">
          <div>
            <p>{t('salaryPayments.employeeSignature')}</p>
            <div className="mt-8 border-b border-black" />
          </div>
          <div className="text-right">
            <p>{t('salaryPayments.authorizedSignature')}</p>
            <div className="mt-8 border-b border-black" />
          </div>
        </div>

        <p className="text-xs text-center mt-4">
          {t('salaryPayments.generatedAt')}: {new Date(slip.generated_at).toLocaleString()}
        </p>
      </div>
    </div>
  )
}
