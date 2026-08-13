import { Link, useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Pencil, Printer, CreditCard } from 'lucide-react'
import { salaryCycleApi } from '../api/salaryCycleApi'
import { salaryCycleKeys } from '../queryKeys'
import { FinalizeSalaryDialog } from '../components/FinalizeSalaryDialog'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

function statusVariant(s: string): 'default' | 'secondary' | 'success' | 'destructive' {
  if (s === 'finalized' || s === 'paid') return 'success'
  if (s === 'cancelled') return 'destructive'
  return 'secondary'
}

export default function SalaryCycleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: cycle, isLoading, isError, error } = useQuery({
    queryKey: salaryCycleKeys.detail(Number(id)),
    queryFn: () => salaryCycleApi.get(Number(id)),
    enabled: !!id,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!cycle) return null

  const s = cycle.summary

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t('salaryCycles.detail')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            {cycle.department?.name_gu} · {cycle.from_date} — {cycle.to_date}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {cycle.editable && (
            <Button variant="outline" size="sm" onClick={() => navigate(`/salary-cycles/${cycle.id}/edit`)}>
              <Pencil className="h-4 w-4 mr-1" />{t('common.edit')}
            </Button>
          )}
          <Button variant="outline" size="sm" asChild>
            <Link to={`/salary-cycles/${cycle.id}/print`}><Printer className="h-4 w-4 mr-1" />{t('salaryCycles.print')}</Link>
          </Button>
          {cycle.status === 'finalized' && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/salary-cycles/${cycle.id}/payments`}><CreditCard className="h-4 w-4 mr-1" />{t('salaryPayments.title')}</Link>
            </Button>
          )}
          {cycle.finalizable && <FinalizeSalaryDialog cycleId={cycle.id} />}
        </div>
      </div>

      <div className="flex items-center gap-3 text-sm">
        <Badge variant={statusVariant(cycle.status)}>{t(`salaryCycles.status_${cycle.status}`)}</Badge>
        <span className="text-[hsl(var(--muted-foreground))]">{t('salaryCycles.createdBy')}: {cycle.created_by.name}</span>
        {cycle.generated_at && (
          <span className="text-[hsl(var(--muted-foreground))]">{t('salaryCycles.generatedAt')}: {new Date(cycle.generated_at).toLocaleDateString()}</span>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('salaryCycles.employees'), value: s.employee_count },
          { label: t('salaryCycles.grossSalary'), value: fmt(s.gross_salary) },
          { label: t('salaryCycles.advanceDeduction'), value: fmt(s.advance_amount) },
          { label: t('salaryCycles.dharmado'), value: fmt(s.dharmado_amount) },
          { label: t('salaryCycles.netSalary'), value: fmt(s.net_salary) },
          { label: t('salaryCycles.totalPieces'), value: s.total_pieces },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border p-3">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p>
            <p className="mt-1 text-lg font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Detail table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empNo')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empName')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.village')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.totalPieces')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.grossSalary')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.advanceDeduction')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.dharmado')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.netSalary')}</th>
            </tr>
          </thead>
          <tbody>
            {cycle.salary_details.length === 0 ? (
              <tr><td colSpan={8} className="px-3 py-6 text-center text-[hsl(var(--muted-foreground))]">{t('common.noRecords')}</td></tr>
            ) : cycle.salary_details.map((d) => (
              <tr key={d.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                <td className="px-3 py-2">{d.employee.employee_number}</td>
                <td className="px-3 py-2">{d.employee.name}</td>
                <td className="px-3 py-2 text-[hsl(var(--muted-foreground))]">{d.employee.village ?? '—'}</td>
                <td className="px-3 py-2 text-right">{d.total_pieces}</td>
                <td className="px-3 py-2 text-right">{fmt(d.gross_salary)}</td>
                <td className="px-3 py-2 text-right">{fmt(d.advance_amount)}</td>
                <td className="px-3 py-2 text-right">{fmt(d.dharmado_amount)}</td>
                <td className="px-3 py-2 text-right font-semibold">{fmt(d.net_salary)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
