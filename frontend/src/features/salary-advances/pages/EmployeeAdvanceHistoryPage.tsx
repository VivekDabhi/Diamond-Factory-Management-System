import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Eye, Pencil, Printer } from 'lucide-react'
import { salaryAdvanceApi } from '../api/salaryAdvanceApi'
import { salaryAdvanceKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function EmployeeAdvanceHistoryPage() {
  const { employeeId } = useParams<{ employeeId: string }>()
  const empId = Number(employeeId)
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState({ from_date: '', to_date: '', allocation_status: 'all', page: 1 })

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryAdvanceKeys.employeeHistory(empId, filters),
    queryFn: () => salaryAdvanceApi.employeeHistory(empId, filters),
    enabled: !!empId,
  })

  const { data: summaryData } = useQuery({
    queryKey: salaryAdvanceKeys.employeeSummary(empId),
    queryFn: () => salaryAdvanceApi.employeeSummary(empId),
    enabled: !!empId,
  })

  const employee = data?.data.employee
  const advances = data?.data.advances ?? []
  const meta = data?.meta

  const setFilter = <K extends keyof typeof filters>(key: K, val: (typeof filters)[K]) =>
    setFilters((f) => ({ ...f, [key]: val, page: 1 }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t('salaryAdvances.employeeHistory')}</h1>
          {employee && (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              {employee.employee_number} — {employee.name}{employee.village ? ` · ${employee.village}` : ''}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link to={`/employees/${empId}/salary-advances/print`}><Printer className="h-4 w-4" />{t('salaryAdvances.print')}</Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link to="/salary-advances">← {t('common.cancel')}</Link>
          </Button>
        </div>
      </div>

      {summaryData && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.totalAdvanceAmount')}</p>
            <p className="mt-1 text-xl font-bold">₹{Number(summaryData.total_advance_amount).toFixed(2)}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.allocatedAmount')}</p>
            <p className="mt-1 text-xl font-bold">₹{Number(summaryData.allocated_amount).toFixed(2)}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.remainingAmount')}</p>
            <p className="mt-1 text-xl font-bold">₹{Number(summaryData.remaining_amount).toFixed(2)}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.advances')}</p>
            <p className="mt-1 text-xl font-bold">{summaryData.total_advances_count}</p>
          </CardContent></Card>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Input type="date" className="w-40" value={filters.from_date}
          onChange={(e) => setFilter('from_date', e.target.value)} />
        <Input type="date" className="w-40" value={filters.to_date}
          onChange={(e) => setFilter('to_date', e.target.value)} />
        <Select value={filters.allocation_status} onValueChange={(v) => setFilter('allocation_status', v)}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="allocated">{t('salaryAdvances.allocated')}</SelectItem>
            <SelectItem value="unallocated">{t('salaryAdvances.unallocated')}</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={() => setFilters({ from_date: '', to_date: '', allocation_status: 'all', page: 1 })}>
          {t('salaryAdvances.clearFilters')}
        </Button>
      </div>

      {isLoading && <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>}
      {isError && <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>}

      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted)/0.5)]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryAdvances.advanceDate')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryAdvances.advanceAmount')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryAdvances.allocatedAmount')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryAdvances.remainingAmount')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryAdvances.notes')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {advances.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.noAdvancesFound')}</td></tr>
                ) : advances.map((a) => (
                  <tr key={a.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                    <td className="px-4 py-3 font-medium">{a.advance_date}</td>
                    <td className="px-4 py-3 text-right">₹{Number(a.amount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">₹{Number(a.allocated_amount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">₹{Number(a.remaining_amount).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      {a.allocated
                        ? <Badge variant="secondary">{t('salaryAdvances.allocated')}</Badge>
                        : <Badge variant="success">{t('salaryAdvances.unallocated')}</Badge>}
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{a.notes ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/salary-advances/${a.id}`}><Eye className="h-3 w-3" /></Link>
                        </Button>
                        {a.editable && (
                          <Button size="sm" variant="outline" asChild>
                            <Link to={`/salary-advances/${a.id}/edit`}><Pencil className="h-3 w-3" /></Link>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-[hsl(var(--muted-foreground))]">{t('common.page')} {meta.current_page} / {meta.total_pages}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={meta.current_page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>{t('common.previous')}</Button>
                <Button size="sm" variant="outline" disabled={meta.current_page >= meta.total_pages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>{t('common.next')}</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
