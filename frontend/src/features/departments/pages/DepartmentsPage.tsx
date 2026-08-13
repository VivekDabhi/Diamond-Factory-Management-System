import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, Pencil } from 'lucide-react'
import { departmentApi, departmentKeys } from '../api/departmentApi'
import { DepartmentFormDialog } from '../components/DepartmentFormDialog'
import type { Department, DepartmentFilters } from '../types/department.types'
import { useDebounce } from '@/hooks/useDebounce'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

export default function DepartmentsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const [filters, setFilters] = useState<DepartmentFilters>({ search: '', active: 'all', page: 1 })
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Department | undefined>()

  const queryFilters = { ...filters, search: debouncedSearch }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: departmentKeys.list(queryFilters),
    queryFn: () => departmentApi.list(queryFilters),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      departmentApi.update(id, { active }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: departmentKeys.lists() })
      void qc.invalidateQueries({ queryKey: departmentKeys.options() })
    },
  })

  const handleSearchChange = (v: string) => {
    setSearchInput(v)
    setFilters((f) => ({ ...f, page: 1 }))
  }

  const handleActiveFilter = (v: string) => {
    setFilters((f) => ({ ...f, active: v, page: 1 }))
  }

  const openAdd = () => { setEditing(undefined); setDialogOpen(true) }
  const openEdit = (d: Department) => { setEditing(d); setDialogOpen(true) }

  const departments = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('departments.title')}</h1>
        <Button onClick={openAdd} size="sm">
          <Plus className="h-4 w-4" />
          {t('departments.add')}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-xs"
          placeholder={t('common.search')}
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <div className="flex gap-1">
          {(['all', 'true', 'false'] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={filters.active === v ? 'default' : 'outline'}
              onClick={() => handleActiveFilter(v)}
            >
              {t(`common.${v === 'all' ? 'all' : v === 'true' ? 'active' : 'inactive'}`)}
            </Button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>}
      {isError && (
        <p className="text-sm text-[hsl(var(--destructive))]">
          {resolveMessage(parseAppError(error))}
        </p>
      )}

      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted)/0.5)]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">{t('departments.nameGu')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('departments.name')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.status')}</th>
                  <th className="px-4 py-3 text-left font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {departments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">
                      {t('common.noRecords')}
                    </td>
                  </tr>
                ) : (
                  departments.map((d) => (
                    <tr key={d.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                      <td className="px-4 py-3 font-medium">{d.name_gu}</td>
                      <td className="px-4 py-3">{d.name}</td>
                      <td className="px-4 py-3">
                        <Badge variant={d.active ? 'success' : 'secondary'}>
                          {d.active ? t('common.active') : t('common.inactive')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(d)}>
                            <Pencil className="h-3 w-3" />
                            {t('common.edit')}
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                {d.active ? t('common.deactivate') : t('common.activate')}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{t('common.confirm')}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {d.active ? t('departments.deactivateConfirm') : t('departments.activateConfirm')}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => toggleMutation.mutate({ id: d.id, active: !d.active })}
                                >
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
                <Button
                  size="sm" variant="outline"
                  disabled={meta.current_page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                >
                  {t('common.previous')}
                </Button>
                <Button
                  size="sm" variant="outline"
                  disabled={meta.current_page >= meta.total_pages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                >
                  {t('common.next')}
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <DepartmentFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        department={editing}
      />
    </div>
  )
}
