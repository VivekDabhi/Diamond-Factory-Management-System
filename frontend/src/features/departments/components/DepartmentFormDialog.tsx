import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { departmentApi, departmentKeys } from '../api/departmentApi'
import { departmentSchema } from '../schemas/departmentSchema'
import type { DepartmentFormValues } from '../schemas/departmentSchema'
import type { Department } from '../types/department.types'
import { useAppError } from '@/hooks/useAppError'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  open: boolean
  onClose: () => void
  department?: Department
}

export function DepartmentFormDialog({ open, onClose, department }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: '', name_gu: '', active: true },
  })

  useEffect(() => {
    if (open) {
      reset(department ? { name: department.name, name_gu: department.name_gu, active: department.active } : { name: '', name_gu: '', active: true })
    }
  }, [open, department, reset])

  const mutation = useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      department ? departmentApi.update(department.id, values) : departmentApi.create(values),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: departmentKeys.lists() })
      void qc.invalidateQueries({ queryKey: departmentKeys.options() })
      onClose()
    },
    onError: (err) => {
      const appError = parseAppError(err)
      setError('root', { message: resolveMessage(appError) })
    },
  })

  const onSubmit = (values: DepartmentFormValues) => mutation.mutate(values)

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {department ? t('departments.edit') : t('departments.add')}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dept-name">{t('departments.name')}</Label>
            <Input id="dept-name" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.name.message ?? '')}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dept-name-gu">{t('departments.nameGu')}</Label>
            <Input id="dept-name-gu" {...register('name_gu')} />
            {errors.name_gu && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.name_gu.message ?? '')}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input id="dept-active" type="checkbox" {...register('active')} className="h-4 w-4" />
            <Label htmlFor="dept-active">{t('common.active')}</Label>
          </div>
          {errors.root && (
            <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
              {errors.root.message}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" disabled={isSubmitting}>{t('common.save')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
