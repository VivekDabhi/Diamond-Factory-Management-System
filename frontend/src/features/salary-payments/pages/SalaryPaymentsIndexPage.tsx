import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { salaryCycleApi } from '@/features/salary-cycles/api/salaryCycleApi'
import { salaryCycleKeys } from '@/features/salary-cycles/queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

export default function SalaryPaymentsIndexPage() {
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryCycleKeys.list({ status: 'finalized' }),
    queryFn: () => salaryCycleApi.list({ status: 'finalized' }),
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>

  const cycles = data?.data ?? []

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t('salaryPayments.title')}</h1>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.department')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.fromDate')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.toDate')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.netSalary')}</th>
              <th className="px-3 py-2 text-center font-medium">{t('common.status')}</th>
              <th className="px-3 py-2 text-center font-medium">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {cycles.length === 0 ? (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-[hsl(var(--muted-foreground))]">{t('common.noRecords')}</td></tr>
            ) : cycles.map((c) => (
              <tr key={c.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                <td className="px-3 py-2">{c.department?.name_gu ?? '—'}</td>
                <td className="px-3 py-2">{c.from_date}</td>
                <td className="px-3 py-2">{c.to_date}</td>
                <td className="px-3 py-2 text-right font-semibold">{fmt(c.net_salary)}</td>
                <td className="px-3 py-2 text-center">
                  <Badge variant="success">{t('salaryCycles.statusFinalized')}</Badge>
                </td>
                <td className="px-3 py-2 text-center">
                  <Button size="sm" asChild>
                    <Link to={`/salary-cycles/${c.id}/payments`}>{t('salaryPayments.managePayments')}</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
