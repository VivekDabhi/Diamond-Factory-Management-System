import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, History, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { diamondRateApi, diamondRateKeys } from '../api/diamondRateApi'
import { DiamondRateFormDialog } from '../components/DiamondRateFormDialog'
import { RateReplaceDialog } from '../components/RateReplaceDialog'
import type { DiamondRate, DiamondRateFilters } from '../types/diamondRate.types'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function DiamondRatesPage() {
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState<DiamondRateFilters>({
    department_id: '', diamond_type_id: '', active: 'all', effective_on: '', page: 1,
  })

  const [addOpen, setAddOpen] = useState(false)
  const [replacing, setReplacing] = useState<DiamondRate | undefined>()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: diamondRateKeys.list(filters),
    queryFn: () => diamondRateApi.list(filters),
  })

  const { data: deptOptions = [] } = useQuery({
    queryKey: departmentKeys.options(),
    queryFn: departmentApi.options,
  })

  const { data: dtOptions = [] } = useQuery({
    queryKey: diamondTypeKeys.options(),
    queryFn: diamondTypeApi.options,
  })

  const rates = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('diamondRates.title')}</h1>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline">
            <Link to="/diamond-rates/history">
              <History className="h-4 w-4" />
              {t('diamondRates.viewHistory')}
            </Link>
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            {t('diamondRates.add')}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select
          value={filters.department_id || 'all'}
          onValueChange={(v) => setFilters((f) => ({ ...f, department_id: v === 'all' ? '' : v, page: 1 }))}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('diamondRates.department')} />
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
            <SelectValue placeholder={t('diamondRates.diamondType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {dtOptions.map((dt) => <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu}</SelectItem>)}
          </SelectContent>
        </Select>

        <div className="flex gap-1">
          {(['all', 'true', 'false'] as const).map((v) => (
            <Button key={v} size="sm" variant={filters.active === v ? 'default' : 'outline'}
              onClick={() => setFilters((f) => ({ ...f, active: v, page: 1 }))}>
              {t(`common.${v === 'all' ? 'all' : v === 'true' ? 'active' : 'inactive'}`)}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="date"
            className="w-44"
            value={filters.effective_on}
            onChange={(e) => setFilters((f) => ({ ...f, effective_on: e.target.value, page: 1 }))}
          />
          {filters.effective_on && (
            <Button size="sm" variant="ghost" onClick={() => setFilters((f) => ({ ...f, effective_on: '', page: 1 }))}>
              ✕
            </Button>
          )}
        </div>
      </div>

      {isLoading && <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>}
      {isError && <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>}

      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted)/0.5)]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">{t('diamondRates.department')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('diamondRates.diamondType')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('diamondRates.rate')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('diamondRates.effectiveFrom')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('diamondRates.effectiveTo')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">
                      {t('common.noRecords')}
                    </td>
                  </tr>
                ) : (
                  rates.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                      <td className="px-4 py-3">{r.department.name_gu}</td>
                      <td className="px-4 py-3">{r.diamond_type.name_gu}</td>
                      <td className="px-4 py-3 font-medium">{r.rate}</td>
                      <td className="px-4 py-3">{r.effective_from}</td>
                      <td className="px-4 py-3">{r.effective_to ?? '—'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={r.active ? 'success' : 'secondary'}>
                          {r.active ? t('common.active') : t('common.inactive')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {r.active && (
                          <Button size="sm" variant="outline" onClick={() => setReplacing(r)}>
                            <RefreshCw className="h-3 w-3" />
                            {t('diamondRates.changeRate')}
                          </Button>
                        )}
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

      <DiamondRateFormDialog open={addOpen} onClose={() => setAddOpen(false)} />
      {replacing && (
        <RateReplaceDialog open={!!replacing} onClose={() => setReplacing(undefined)} rate={replacing} />
      )}
    </div>
  )
}
