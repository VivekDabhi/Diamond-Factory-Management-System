import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, Eye, Pencil, Printer } from 'lucide-react'
import { salaryCycleApi } from '../api/salaryCycleApi'
import { salaryCycleKeys } from '../queryKeys'
import type { SalaryCycleListFilters } from '../types/salaryCycle.types'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

function statusVariant(s: string): 'default' | 'secondary' | 'success' | 'destructive' {
  if (s === 'finalized' || s === 'paid') return 'success'
  if (s === 'cancelled') return 'destructive'
  return 'secondary'
}

export default function SalaryCycleListPage() {
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState<SalaryCycleListFilters>({
    from_date: '', to_date: '', department_id: '', status: 'all', page: 1,
  })

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryCycleKeys.list(filters),
    queryFn: () => salaryCycleApi.list(filters),
  })

  const { data: deptOptions = [] } = useQuery({ queryKey: departmentKeys.options(), queryFn: departmentApi.options })

  const cycles = data?.data ?? []
  const meta = data?.meta

  const setFilter = <K extends keyof SalaryCycleListFilters>(key: K, val: SalaryCycleListFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: val, page: 1 }))

  const clearFilters = () => setFilters({ from_date: '', to_date: '', department_id: '', status: 'all', page: 1 })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('salaryCycles.title')}</h1>
        <Button asChild size="sm">
          <Link to="/salary-cycles/new"><Plus className="h-4 w-4 mr-1" />{t('salaryCycles.generate')}</Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input type="date" className="w-40" value={filters.from_date}
          onChange={(e) => setFilter('from_date', e.target.value)} />
        <Input type="date" className="w-40" value={filters.to_date}
          onChange={(e) => setFilter('to_date', e.target.value)} />
        <Select value={filters.department_id || 'all'} onValueChange={(v) => setFilter('department_id', v === 'all' ? '' : v)}>
          <SelectTrigger className="w-44"><SelectValue placeholder={t('salaryCycles.department')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {deptOptions.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name_gu}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filters.status} onValueChange={(v) => setFilter('status', v)}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="draft">{t('salaryCycles.statusDraft')}</SelectItem>
            <SelectItem value="finalized">{t('salaryCycles.statusFinalized')}</SelectItem>
            <SelectItem value="paid">{t('salaryCycles.statusPaid')}</SelectItem>
            <SelectItem value="cancelled">{t('salaryCycles.statusCancelled')}</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={clearFilters}>{t('salaryCycles.clearFilters')}</Button>
      </div>

      {isLoading && <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>}
      {isError && <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>}

      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted)/0.5)]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryCycles.fromDate')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryCycles.toDate')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryCycles.department')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryCycles.employees')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryCycles.grossSalary')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryCycles.advanceDeduction')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryCycles.dharmado')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryCycles.netSalary')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {cycles.length === 0 ? (
                  <tr><td colSpan={10} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">{t('common.noRecords')}</td></tr>
                ) : cycles.map((c) => (
                  <tr key={c.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                    <td className="px-4 py-3 font-medium">{c.from_date}</td>
                    <td className="px-4 py-3">{c.to_date}</td>
                    <td className="px-4 py-3">{c.department?.name_gu ?? '—'}</td>
                    <td className="px-4 py-3 text-right">{c.employee_count}</td>
                    <td className="px-4 py-3 text-right">{fmt(c.gross_salary)}</td>
                    <td className="px-4 py-3 text-right">{fmt(c.advance_amount)}</td>
                    <td className="px-4 py-3 text-right">{fmt(c.dharmado_amount)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{fmt(c.net_salary)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(c.status)}>{t(`salaryCycles.status_${c.status}`)}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/salary-cycles/${c.id}`}><Eye className="h-3 w-3" /></Link>
                        </Button>
                        {c.editable && (
                          <Button size="sm" variant="outline" asChild>
                            <Link to={`/salary-cycles/${c.id}/edit`}><Pencil className="h-3 w-3" /></Link>
                          </Button>
                        )}
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/salary-cycles/${c.id}/print`}><Printer className="h-3 w-3" /></Link>
                        </Button>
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
