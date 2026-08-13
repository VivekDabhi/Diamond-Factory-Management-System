import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { History, FileText, Printer } from 'lucide-react'
import { salaryPaymentApi } from '../api/salaryPaymentApi'
import { salaryPaymentKeys } from '../queryKeys'
import { SalaryPaymentDialog } from '../components/SalaryPaymentDialog'
import { salaryCycleApi } from '@/features/salary-cycles/api/salaryCycleApi'
import { salaryCycleKeys } from '@/features/salary-cycles/queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { SalaryDetailPayment } from '../types/salaryPayment.types'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

function statusVariant(s: string): 'default' | 'secondary' | 'success' | 'destructive' {
  if (s === 'paid')    return 'success'
  if (s === 'partial') return 'default'
  return 'secondary'
}

export default function SalaryPaymentListPage() {
  const { id } = useParams<{ id: string }>()
  const cycleId = Number(id)
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { parseAppError, resolveMessage } = useAppError()

  const [payDialog, setPayDialog] = useState<SalaryDetailPayment | null>(null)

  const { data: cycle, isLoading: cycleLoading } = useQuery({
    queryKey: salaryCycleKeys.detail(cycleId),
    queryFn: () => salaryCycleApi.get(cycleId),
    enabled: !!cycleId,
  })

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryPaymentKeys.byCycle(cycleId),
    queryFn: () => salaryPaymentApi.listByCycle(cycleId),
    enabled: !!cycleId,
  })

  if (isLoading || cycleLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>

  const details = data?.data ?? []
  const isFinalized = cycle?.status === 'finalized'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t('salaryPayments.title')}</h1>
          {cycle && (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              {cycle.department?.name_gu} · {cycle.from_date} — {cycle.to_date}
            </p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate(`/salary-cycles/${cycleId}`)}>
          ← {t('salaryCycles.detail')}
        </Button>
      </div>

      {!isFinalized && (
        <p className="rounded-md bg-[hsl(var(--muted))] px-3 py-2 text-sm text-[hsl(var(--muted-foreground))]">
          {t('salaryPayments.notFinalizedWarning')}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empNo')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empName')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.netSalary')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryPayments.paidAmount')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryPayments.remainingAmount')}</th>
              <th className="px-3 py-2 text-center font-medium">{t('common.status')}</th>
              <th className="px-3 py-2 text-center font-medium">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {details.length === 0 ? (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-[hsl(var(--muted-foreground))]">{t('common.noRecords')}</td></tr>
            ) : details.map((d) => (
              <tr key={d.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                <td className="px-3 py-2">{d.employee.employee_number}</td>
                <td className="px-3 py-2">{d.employee.name}</td>
                <td className="px-3 py-2 text-right font-semibold">{fmt(d.net_salary)}</td>
                <td className="px-3 py-2 text-right text-green-700">{fmt(d.paid_amount)}</td>
                <td className="px-3 py-2 text-right text-orange-600">{fmt(d.remaining_amount)}</td>
                <td className="px-3 py-2 text-center">
                  <Badge variant={statusVariant(d.payment_status)}>
                    {t(`salaryPayments.status_${d.payment_status}`)}
                  </Badge>
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center justify-center gap-1">
                    {isFinalized && d.payment_status !== 'paid' && (
                      <Button size="sm" variant="default" onClick={() => setPayDialog(d)}>
                        {t('salaryPayments.pay')}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/salary-details/${d.id}/payment-history`}>
                        <History className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/salary-details/${d.id}/salary-slip`}>
                        <FileText className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/salary-details/${d.id}/print`}>
                        <Printer className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payDialog && (
        <SalaryPaymentDialog
          open={!!payDialog}
          onOpenChange={(o) => { if (!o) setPayDialog(null) }}
          salaryDetailId={payDialog.id}
          salaryCycleId={cycleId}
          remainingAmount={payDialog.remaining_amount}
          employeeName={payDialog.employee.name}
        />
      )}
    </div>
  )
}
