import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { salaryPaymentApi } from '../api/salaryPaymentApi'
import { salaryPaymentKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

const methodLabel: Record<string, string> = { cash: 'રોકડ', bank: 'બેંક', upi: 'UPI' }

export default function SalaryPaymentHistoryPage() {
  const { id } = useParams<{ id: string }>()
  const detailId = Number(id)
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: payments, isLoading, isError, error } = useQuery({
    queryKey: salaryPaymentKeys.paymentHistory(detailId),
    queryFn: () => salaryPaymentApi.paymentHistory(detailId),
    enabled: !!detailId,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('salaryPayments.history')}</h1>
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>← {t('common.cancel')}</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('salaryPayments.paymentDate')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryPayments.paymentAmount')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryPayments.paymentMethod')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryPayments.notes')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryPayments.paidBy')}</th>
            </tr>
          </thead>
          <tbody>
            {!payments || payments.length === 0 ? (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-[hsl(var(--muted-foreground))]">{t('common.noRecords')}</td></tr>
            ) : payments.map((p) => (
              <tr key={p.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                <td className="px-3 py-2">{p.payment_date}</td>
                <td className="px-3 py-2 text-right font-semibold">{fmt(p.amount)}</td>
                <td className="px-3 py-2">{methodLabel[p.payment_method] ?? p.payment_method}</td>
                <td className="px-3 py-2 text-[hsl(var(--muted-foreground))]">{p.notes ?? '—'}</td>
                <td className="px-3 py-2">{p.created_by.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
