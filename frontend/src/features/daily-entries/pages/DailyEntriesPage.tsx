import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, Eye, Pencil, Printer, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { dailyEntryApi } from '../api/dailyEntryApi'
import { dailyEntryKeys } from '../queryKeys'
import type { DailyEntryFilters } from '../types/dailyEntry.types'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { useDebounce } from '@/hooks/useDebounce'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function DailyEntriesPage() {
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState<DailyEntryFilters>({
    from_date: '', to_date: '', department_id: '', diamond_type_id: '', search: '', page: 1,
  })
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput)

  const queryFilters = { ...filters, search: debouncedSearch }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: dailyEntryKeys.list(queryFilters),
    queryFn: () => dailyEntryApi.list(queryFilters),
  })

  const { data: deptOptions = [] } = useQuery({
    queryKey: departmentKeys.options(),
    queryFn: departmentApi.options,
  })

  const { data: dtOptions = [] } = useQuery({
    queryKey: diamondTypeKeys.options(),
    queryFn: diamondTypeApi.options,
  })

  const entries = data?.data ?? []
  const meta = data?.meta

  const handleSearchChange = (v: string) => {
    setSearchInput(v)
    setFilters((f) => ({ ...f, page: 1 }))
  }

  const clearFilters = () => {
    setFilters({ from_date: '', to_date: '', department_id: '', diamond_type_id: '', search: '', page: 1 })
    setSearchInput('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('dailyEntries.title')}</h1>
        <Button asChild size="sm">
          <Link to="/daily-entries/new">
            <Plus className="h-4 w-4" />
            {t('dailyEntries.add')}
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          type="date"
          className="w-40"
          value={filters.from_date}
          onChange={(e) => setFilters((f) => ({ ...f, from_date: e.target.value, page: 1 }))}
          placeholder={t('dailyEntries.fromDate')}
        />
        <Input
          type="date"
          className="w-40"
          value={filters.to_date}
          onChange={(e) => setFilters((f) => ({ ...f, to_date: e.target.value, page: 1 }))}
          placeholder={t('dailyEntries.toDate')}
        />
        <Select
          value={filters.department_id || 'all'}
          onValueChange={(v) => setFilters((f) => ({ ...f, department_id: v === 'all' ? '' : v, page: 1 }))}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('dailyEntries.department')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {deptOptions.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name_gu}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select
          value={filters.diamond_type_id || 'all'}
          onValueChange={(v) => setFilters((f) => ({ ...f, diamond_type_id: v === 'all' ? '' : v, page: 1 }))}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('dailyEntries.diamondType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {dtOptions.map((dt) => <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu}</SelectItem>)}
          </SelectContent>
        </Select>
        <Input
          className="w-52"
          placeholder={t('dailyEntries.searchEmployee')}
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <Button size="sm" variant="outline" onClick={clearFilters}>
          {t('dailyEntries.clearFilters')}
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
                  <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.entryDate')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.department')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.diamondType')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('dailyEntries.totalEmployees')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('dailyEntries.totalPieces')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('dailyEntries.totalAmount')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">
                      {t('common.noRecords')}
                    </td>
                  </tr>
                ) : (
                  entries.map((e) => (
                    <tr key={e.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                      <td className="px-4 py-3 font-medium">{e.entry_date}</td>
                      <td className="px-4 py-3">{e.department.name_gu}</td>
                      <td className="px-4 py-3">{e.diamond_type.name_gu}</td>
                      <td className="px-4 py-3 text-right">{e.total_employees}</td>
                      <td className="px-4 py-3 text-right">{e.total_pieces}</td>
                      <td className="px-4 py-3 text-right font-medium">₹{Number(e.total_amount).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        {e.locked ? (
                          <Badge variant="secondary" className="gap-1">
                            <Lock className="h-3 w-3" />
                            {t('dailyEntries.locked')}
                          </Badge>
                        ) : (
                          <Badge variant="success">{t('dailyEntries.editable')}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" asChild>
                            <Link to={`/daily-entries/${e.id}`}>
                              <Eye className="h-3 w-3" />
                              {t('dailyEntries.view')}
                            </Link>
                          </Button>
                          {!e.locked && (
                            <Button size="sm" variant="outline" asChild>
                              <Link to={`/daily-entries/${e.id}/edit`}>
                                <Pencil className="h-3 w-3" />
                                {t('common.edit')}
                              </Link>
                            </Button>
                          )}
                          <Button size="sm" variant="outline" asChild>
                            <Link to={`/daily-entries/${e.id}/print`}>
                              <Printer className="h-3 w-3" />
                              {t('dailyEntries.print')}
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-[hsl(var(--muted-foreground))]">
                {t('common.page')} {meta.current_page} / {meta.total_pages}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={meta.current_page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>
                  {t('common.previous')}
                </Button>
                <Button size="sm" variant="outline" disabled={meta.current_page >= meta.total_pages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>
                  {t('common.next')}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
