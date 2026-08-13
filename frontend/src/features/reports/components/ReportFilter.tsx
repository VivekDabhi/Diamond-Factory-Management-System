import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { ApiSuccessResponse } from '@/types/api.types'
import type { ReportFilters } from '../types/report.types'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'

interface Option { id: number; name: string; name_gu?: string }

interface ReportFilterProps {
  filters: ReportFilters
  onChange: (f: Partial<ReportFilters>) => void
  onReset: () => void
  show?: {
    dates?: boolean
    department?: boolean
    employee?: boolean
    diamondType?: boolean
    paymentMethod?: boolean
    status?: boolean
    search?: boolean
  }
}

export function ReportFilter({ filters, onChange, onReset, show = {} }: ReportFilterProps) {
  const { t } = useTranslation()

  const { data: departments = [] } = useQuery({
    queryKey: ['options', 'departments'],
    queryFn: async () => {
      const res = await apiClient.get<ApiSuccessResponse<Option[]>>('/departments/options')
      return res.data.data
    },
    enabled: !!show.department,
    staleTime: 60_000,
  })

  const { data: employees = [] } = useQuery({
    queryKey: ['options', 'employees'],
    queryFn: async () => {
      const res = await apiClient.get<ApiSuccessResponse<Option[]>>('/employees/options')
      return res.data.data
    },
    enabled: !!show.employee,
    staleTime: 60_000,
  })

  const { data: diamondTypes = [] } = useQuery({
    queryKey: ['options', 'diamond-types'],
    queryFn: async () => {
      const res = await apiClient.get<ApiSuccessResponse<Option[]>>('/diamond_types/options')
      return res.data.data
    },
    enabled: !!show.diamondType,
    staleTime: 60_000,
  })

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {show.dates && (
        <>
          <input
            type="date"
            value={filters.from_date ?? ''}
            onChange={e => onChange({ from_date: e.target.value || undefined, page: 1 })}
            className="h-9 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm"
            placeholder={t('reports.fromDate')}
          />
          <input
            type="date"
            value={filters.to_date ?? ''}
            onChange={e => onChange({ to_date: e.target.value || undefined, page: 1 })}
            className="h-9 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm"
            placeholder={t('reports.toDate')}
          />
        </>
      )}

      {show.department && (
        <Select value={filters.department_id ?? 'all'} onValueChange={v => onChange({ department_id: v === 'all' ? undefined : v, page: 1 })}>
          <SelectTrigger className="h-9 w-44">
            <SelectValue placeholder={t('reports.allDepartments')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('reports.allDepartments')}</SelectItem>
            {departments.map(d => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
      )}

      {show.employee && (
        <Select value={filters.employee_id ?? 'all'} onValueChange={v => onChange({ employee_id: v === 'all' ? undefined : v, page: 1 })}>
          <SelectTrigger className="h-9 w-48">
            <SelectValue placeholder={t('reports.allEmployees')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('reports.allEmployees')}</SelectItem>
            {employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}
          </SelectContent>
        </Select>
      )}

      {show.diamondType && (
        <Select value={filters.diamond_type_id ?? 'all'} onValueChange={v => onChange({ diamond_type_id: v === 'all' ? undefined : v, page: 1 })}>
          <SelectTrigger className="h-9 w-44">
            <SelectValue placeholder={t('reports.allDiamondTypes')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('reports.allDiamondTypes')}</SelectItem>
            {diamondTypes.map(d => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
      )}

      {show.paymentMethod && (
        <Select value={filters.payment_method ?? 'all'} onValueChange={v => onChange({ payment_method: v === 'all' ? undefined : v, page: 1 })}>
          <SelectTrigger className="h-9 w-36">
            <SelectValue placeholder={t('reports.allMethods')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('reports.allMethods')}</SelectItem>
            <SelectItem value="cash">{t('salaryPayments.cash')}</SelectItem>
            <SelectItem value="bank">{t('salaryPayments.bank')}</SelectItem>
            <SelectItem value="upi">{t('salaryPayments.upi')}</SelectItem>
          </SelectContent>
        </Select>
      )}

      {show.status && (
        <Select value={filters.status ?? 'all'} onValueChange={v => onChange({ status: v === 'all' ? undefined : v, page: 1 })}>
          <SelectTrigger className="h-9 w-36">
            <SelectValue placeholder={t('common.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="pending">{t('salaryPayments.status_pending')}</SelectItem>
            <SelectItem value="partial">{t('salaryPayments.status_partial')}</SelectItem>
            <SelectItem value="paid">{t('salaryPayments.status_paid')}</SelectItem>
          </SelectContent>
        </Select>
      )}

      {show.search && (
        <Input
          className="h-9 w-48"
          placeholder={t('common.search')}
          value={filters.search ?? ''}
          onChange={e => onChange({ search: e.target.value || undefined, page: 1 })}
        />
      )}

      <Button variant="outline" size="sm" onClick={onReset} className="h-9">
        {t('reports.clearFilters')}
      </Button>
    </div>
  )
}
