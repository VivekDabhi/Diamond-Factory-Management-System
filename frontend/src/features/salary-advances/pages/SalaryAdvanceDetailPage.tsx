import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Pencil, History, Printer } from 'lucide-react'
import { salaryAdvanceApi } from '../api/salaryAdvanceApi'
import { salaryAdvanceKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export default function SalaryAdvanceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const advanceId = Number(id)
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: advance, isLoading, isError, error } = useQuery({
    queryKey: salaryAdvanceKeys.detail(advanceId),
    queryFn: () => salaryAdvanceApi.get(advanceId),
    enabled: !!advanceId,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!advance) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{t('salaryAdvances.title')} — {advance.advance_date}</h1>
          {advance.allocated
            ? <Badge variant="secondary">{t('salaryAdvances.allocated')}</Badge>
            : <Badge variant="success">{t('salaryAdvances.unallocated')}</Badge>}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link to="/salary-advances">← {t('common.cancel')}</Link>
          </Button>
          {advance.editable && (
            <Button size="sm" variant="outline" asChild>
              <Link to={`/salary-advances/${advance.id}/edit`}><Pencil className="h-4 w-4" />{t('common.edit')}</Link>
            </Button>
          )}
          <Button size="sm" variant="outline" asChild>
            <Link to={`/employees/${advance.employee.id}/salary-advances`}><History className="h-4 w-4" />{t('salaryAdvances.employeeHistory')}</Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link to={`/employees/${advance.employee.id}/salary-advances/print`}><Printer className="h-4 w-4" /></Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {[
          [t('salaryAdvances.employeeNumber'), advance.employee.employee_number],
          [t('salaryAdvances.employeeName'), advance.employee.name],
          [t('salaryAdvances.village'), advance.employee.village ?? '—'],
          [t('salaryAdvances.department'), advance.department.name_gu],
          [t('salaryAdvances.diamondType'), advance.diamond_type.name_gu],
          [t('salaryAdvances.advanceDate'), advance.advance_date],
          [t('salaryAdvances.createdBy'), advance.created_by.name],
          ...(advance.notes ? [[t('salaryAdvances.notes'), advance.notes]] : []),
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border p-3">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p>
            <p className="mt-1 font-medium">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="pt-4">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.advanceAmount')}</p>
          <p className="mt-1 text-2xl font-bold">₹{Number(advance.amount).toFixed(2)}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.allocatedAmount')}</p>
          <p className="mt-1 text-2xl font-bold">₹{Number(advance.allocated_amount).toFixed(2)}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.remainingAmount')}</p>
          <p className="mt-1 text-2xl font-bold">₹{Number(advance.remaining_amount).toFixed(2)}</p>
        </CardContent></Card>
      </div>

      {advance.allocations && advance.allocations.length > 0 && (
        <div className="rounded-lg border">
          <div className="px-4 py-3 font-medium border-b">{t('salaryAdvances.allocationDetails')}</div>
          <table className="w-full text-sm">
            <thead className="bg-[hsl(var(--muted)/0.5)]">
              <tr>
                <th className="px-4 py-2 text-left font-medium">{t('salaryAdvances.salaryCycle')}</th>
                <th className="px-4 py-2 text-right font-medium">{t('salaryAdvances.allocatedAmount')}</th>
              </tr>
            </thead>
            <tbody>
              {advance.allocations.map((al) => (
                <tr key={al.salary_detail_id} className="border-t">
                  <td className="px-4 py-2">
                    {al.salary_cycle ? `${al.salary_cycle.from_date} → ${al.salary_cycle.to_date}` : '—'}
                  </td>
                  <td className="px-4 py-2 text-right">₹{Number(al.amount_applied).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
