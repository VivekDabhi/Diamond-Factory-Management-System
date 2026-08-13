import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, Pencil } from 'lucide-react'
import { employeeApi, employeeKeys } from '../api/employeeApi'
import { EmployeeFormDialog } from '../components/EmployeeFormDialog'
import type { Employee, EmployeeFilters } from '../types/employee.types'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { useDebounce } from '@/hooks/useDebounce'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

export default function EmployeesPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState<EmployeeFilters>({
    search: '', department_id: '', diamond_type_id: '', active: 'all', page: 1,
  })
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | undefined>()

  const queryFilters = { ...filters, search: debouncedSearch }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: employeeKeys.list(queryFilters),
    queryFn: () => employeeApi.list(queryFilters),
  })

  const { data: deptOptions = [] } = useQuery({
    queryKey: departmentKeys.options(),
    queryFn: departmentApi.options,
  })

  const { data: dtOptions = [] } = useQuery({
    queryKey: diamondTypeKeys.options(),
    queryFn: diamondTypeApi.options,
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      employeeApi.update(id, { active }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: employeeKeys.lists() }),
  })

  const handleSearchChange = (v: string) => {
    setSearchInput(v)
    setFilters((f) => ({ ...f, page: 1 }))
  }

  const openAdd = () => { setEditing(undefined); setDialogOpen(true) }
  const openEdit = (e: Employee) => { setEditing(e); setDialogOpen(true) }

  const employees = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('employees.title')}</h1>
        <Button onClick={openAdd} size="sm">
          <Plus className="h-4 w-4" />
          {t('employees.add')}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-xs"
          placeholder={t('common.search')}
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <Select
          value={filters.department_id || 'all'}
          onValueChange={(v) => setFilters((f) => ({ ...f, department_id: v === 'all' ? '' : v, page: 1 }))}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('employees.department')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {deptOptions.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>{d.name_gu}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.diamond_type_id || 'all'}
          onValueChange={(v) => setFilters((f) => ({ ...f, diamond_type_id: v === 'all' ? '' : v, page: 1 }))}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder={t('employees.diamondType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {dtOptions.map((dt) => (
              <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-1">
          {(['all', 'true', 'false'] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={filters.active === v ? 'default' : 'outline'}
              onClick={() => setFilters((f) => ({ ...f, active: v, page: 1 }))}
            >
              {t(`common.${v === 'all' ? 'all' : v === 'true' ? 'active' : 'inactive'}`)}
            </Button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>}
      {isError && (
        <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
      )}

      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted)/0.5)]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">{t('employees.employeeNumber')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('employees.name')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('employees.mobileNumber')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('employees.village')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('employees.department')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('employees.diamondType')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">
                      {t('common.noRecords')}
                    </td>
                  </tr>
                ) : (
                  employees.map((e) => (
                    <tr key={e.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                      <td className="px-4 py-3 font-medium">{e.employee_number}</td>
                      <td className="px-4 py-3">{e.name}</td>
                      <td className="px-4 py-3">{e.mobile_number ?? '—'}</td>
                      <td className="px-4 py-3">{e.village ?? '—'}</td>
                      <td className="px-4 py-3">{e.department.name_gu}</td>
                      <td className="px-4 py-3">{e.diamond_type.name_gu}</td>
                      <td className="px-4 py-3">
                        <Badge variant={e.active ? 'success' : 'secondary'}>
                          {e.active ? t('common.active') : t('common.inactive')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(e)}>
                            <Pencil className="h-3 w-3" />
                            {t('common.edit')}
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                {e.active ? t('common.deactivate') : t('common.activate')}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{t('common.confirm')}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {e.active ? t('employees.deactivateConfirm') : t('employees.activateConfirm')}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                <AlertDialogAction onClick={() => toggleMutation.mutate({ id: e.id, active: !e.active })}>
                                  {t('common.confirm')}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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

      <EmployeeFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} employee={editing} />
    </div>
  )
}
