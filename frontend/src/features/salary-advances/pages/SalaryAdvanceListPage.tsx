import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, Eye, Pencil, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import { salaryAdvanceApi } from '../api/salaryAdvanceApi'
import { salaryAdvanceKeys } from '../queryKeys'
import type { SalaryAdvanceListFilters } from '../types/salaryAdvance.types'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { useDebounce } from '@/hooks/useDebounce'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function SalaryAdvanceListPage() {
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState<SalaryAdvanceListFilters>({
    from_date: '', to_date: '', employee_id: '', department_id: '',
    diamond_type_id: '', allocation_status: 'all', search: '', page: 1,
  })
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput)
  const queryFilters = { ...filters, search: debouncedSearch }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryAdvanceKeys.list(queryFilters),
    queryFn: () => salaryAdvanceApi.list(queryFilters),
  })

  const { data: summaryData } = useQuery({
    queryKey: salaryAdvanceKeys.summary(queryFilters),
    queryFn: () => salaryAdvanceApi.summary(queryFilters),
  })

  const { data: deptOptions = [] } = useQuery({ queryKey: departmentKeys.options(), queryFn: departmentApi.options })
  const { data: dtOptions = [] } = useQuery({ queryKey: diamondTypeKeys.options(), queryFn: diamondTypeApi.options })
  const { data: empOptions = [] } = useQuery({
    queryKey: ['employee_options'],
    queryFn: salaryAdvanceApi.employeeOptions,
  })

  const advances = data?.data ?? []
  const meta = data?.meta

  const setFilter = <K extends keyof SalaryAdvanceListFilters>(key: K, val: SalaryAdvanceListFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: val, page: 1 }))

  const clearFilters = () => {
    setFilters({ from_date: '', to_date: '', employee_id: '', department_id: '', diamond_type_id: '', allocation_status: 'all', search: '', page: 1 })
    setSearchInput('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('salaryAdvances.title')}</h1>
        <Button asChild size="sm">
          <Link to="/salary-advances/new"><Plus className="h-4 w-4" />{t('salaryAdvances.add')}</Link>
        </Button>
      </div>

      {summaryData && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.totalAdvanceAmount')}</p>
            <p className="mt-1 text-xl font-bold">₹{Number(summaryData.total_advance_amount).toFixed(2)}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{summaryData.total_advances_count} {t('salaryAdvances.advances')}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.allocatedAmount')}</p>
            <p className="mt-1 text-xl font-bold">₹{Number(summaryData.allocated_amount).toFixed(2)}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{summaryData.allocated_advances_count} {t('salaryAdvances.allocated')}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.remainingAmount')}</p>
            <p className="mt-1 text-xl font-bold">₹{Number(summaryData.remaining_amount).toFixed(2)}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.unallocated')}</p>
            <p className="mt-1 text-xl font-bold">{summaryData.unallocated_advances_count}</p>
          </CardContent></Card>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Input type="date" className="w-40" value={filters.from_date}
          onChange={(e) => setFilter('from_date', e.target.value)} placeholder={t('salaryAdvances.fromDate')} />
        <Input type="date" className="w-40" value={filters.to_date}
          onChange={(e) => setFilter('to_date', e.target.value)} placeholder={t('salaryAdvances.toDate')} />
        <Select value={filters.employee_id || 'all'} onValueChange={(v) => setFilter('employee_id', v === 'all' ? '' : v)}>
          <SelectTrigger className="w-52"><SelectValue placeholder={t('salaryAdvances.employee')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {empOptions.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.employee_number} — {e.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filters.department_id || 'all'} onValueChange={(v) => setFilter('department_id', v === 'all' ? '' : v)}>
          <SelectTrigger className="w-44"><SelectValue placeholder={t('salaryAdvances.department')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {deptOptions.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name_gu}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filters.diamond_type_id || 'all'} onValueChange={(v) => setFilter('diamond_type_id', v === 'all' ? '' : v)}>
          <SelectTrigger className="w-44"><SelectValue placeholder={t('salaryAdvances.diamondType')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {dtOptions.map((dt) => <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filters.allocation_status} onValueChange={(v) => setFilter('allocation_status', v)}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="allocated">{t('salaryAdvances.allocated')}</SelectItem>
            <SelectItem value="unallocated">{t('salaryAdvances.unallocated')}</SelectItem>
          </SelectContent>
        </Select>
        <Input className="w-52" placeholder={t('salaryAdvances.searchEmployee')}
          value={searchInput} onChange={(e) => { setSearchInput(e.target.value); setFilters((f) => ({ ...f, page: 1 })) }} />
        <Button size="sm" variant="outline" onClick={clearFilters}>{t('salaryAdvances.clearFilters')}</Button>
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
                  <th className="px-4 py-3 text-left font-medium">{t('salaryAdvances.employeeNumber')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryAdvances.employeeName')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryAdvances.village')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('salaryAdvances.department')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryAdvances.advanceAmount')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryAdvances.allocatedAmount')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('salaryAdvances.remainingAmount')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {advances.length === 0 ? (
                  <tr><td colSpan={10} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.noAdvancesFound')}</td></tr>
                ) : advances.map((a) => (
                  <tr key={a.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                    <td className="px-4 py-3 font-medium">{a.advance_date}</td>
                    <td className="px-4 py-3">{a.employee.employee_number}</td>
                    <td className="px-4 py-3">{a.employee.name}</td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{a.employee.village ?? '—'}</td>
                    <td className="px-4 py-3">{a.department.name_gu}</td>
                    <td className="px-4 py-3 text-right font-medium">₹{Number(a.amount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">₹{Number(a.allocated_amount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">₹{Number(a.remaining_amount).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      {a.allocated
                        ? <Badge variant="secondary">{t('salaryAdvances.allocated')}</Badge>
                        : <Badge variant="success">{t('salaryAdvances.unallocated')}</Badge>}
                    </td>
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
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/employees/${a.employee.id}/salary-advances`}><History className="h-3 w-3" /></Link>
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
