import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { salaryAdvanceApi } from '../api/salaryAdvanceApi'
import { salaryAdvanceKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function EmployeeAdvancePrintPage() {
  const { employeeId } = useParams<{ employeeId: string }>()
  const empId = Number(employeeId)
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState({ from_date: '', to_date: '', allocation_status: 'all' })

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryAdvanceKeys.employeePrint(empId, filters),
    queryFn: () => salaryAdvanceApi.employeePrintSummary(empId, filters),
    enabled: !!empId,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!data) return null

  const { company, employee, period, advances, summary, generated_at } = data

  return (
    <>
      {/* Print controls — hidden when printing */}
      <div className="no-print mb-4 flex flex-wrap gap-3 items-center">
        <Input type="date" className="w-40" value={filters.from_date}
          onChange={(e) => setFilters((f) => ({ ...f, from_date: e.target.value }))} />
        <Input type="date" className="w-40" value={filters.to_date}
          onChange={(e) => setFilters((f) => ({ ...f, to_date: e.target.value }))} />
        <Select value={filters.allocation_status} onValueChange={(v) => setFilters((f) => ({ ...f, allocation_status: v }))}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="allocated">{t('salaryAdvances.allocated')}</SelectItem>
            <SelectItem value="unallocated">{t('salaryAdvances.unallocated')}</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => window.print()}>{t('salaryAdvances.print')}</Button>
      </div>

      {/* Printable content */}
      <div className="print-content flex flex-col gap-4 text-sm">
        <div className="text-center">
          <p className="text-lg font-bold">{company.name_gu}</p>
          <p className="text-base">{company.name}</p>
          <p className="mt-1 text-base font-semibold">{t('salaryAdvances.printTitle')}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 border rounded p-3">
          <div><span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.employeeNumber')}: </span><strong>{employee.employee_number}</strong></div>
          <div><span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.employeeName')}: </span><strong>{employee.name}</strong></div>
          {employee.village && <div><span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.village')}: </span>{employee.village}</div>}
          <div><span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.department')}: </span>{employee.department.name_gu}</div>
          <div><span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.diamondType')}: </span>{employee.diamond_type.name_gu}</div>
          {(period.from_date || period.to_date) && (
            <div><span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.period')}: </span>{period.from_date ?? '—'} → {period.to_date ?? '—'}</div>
          )}
        </div>

        <table className="w-full border-collapse border text-sm">
          <thead>
            <tr className="bg-[hsl(var(--muted)/0.5)]">
              <th className="border px-3 py-2 text-left">{t('salaryAdvances.advanceDate')}</th>
              <th className="border px-3 py-2 text-right">{t('salaryAdvances.advanceAmount')}</th>
              <th className="border px-3 py-2 text-right">{t('salaryAdvances.allocatedAmount')}</th>
              <th className="border px-3 py-2 text-right">{t('salaryAdvances.remainingAmount')}</th>
              <th className="border px-3 py-2 text-left">{t('common.status')}</th>
              <th className="border px-3 py-2 text-left">{t('salaryAdvances.notes')}</th>
            </tr>
          </thead>
          <tbody>
            {advances.map((a) => (
              <tr key={a.id}>
                <td className="border px-3 py-2">{a.advance_date}</td>
                <td className="border px-3 py-2 text-right">₹{Number(a.amount).toFixed(2)}</td>
                <td className="border px-3 py-2 text-right">₹{Number(a.allocated_amount).toFixed(2)}</td>
                <td className="border px-3 py-2 text-right">₹{Number(a.remaining_amount).toFixed(2)}</td>
                <td className="border px-3 py-2">{a.allocated ? t('salaryAdvances.allocated') : t('salaryAdvances.unallocated')}</td>
                <td className="border px-3 py-2">{a.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold bg-[hsl(var(--muted)/0.3)]">
              <td className="border px-3 py-2">{t('salaryAdvances.total')} ({summary.total_advances_count})</td>
              <td className="border px-3 py-2 text-right">₹{Number(summary.total_advance_amount).toFixed(2)}</td>
              <td className="border px-3 py-2 text-right">₹{Number(summary.allocated_amount).toFixed(2)}</td>
              <td className="border px-3 py-2 text-right">₹{Number(summary.remaining_amount).toFixed(2)}</td>
              <td className="border px-3 py-2" colSpan={2}></td>
            </tr>
          </tfoot>
        </table>

        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          {t('salaryAdvances.generatedAt')}: {new Date(generated_at).toLocaleString()}
        </p>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          aside, header, nav { display: none !important; }
        }
      `}</style>
    </>
  )
}
