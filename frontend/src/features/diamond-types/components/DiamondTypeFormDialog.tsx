import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { diamondTypeApi, diamondTypeKeys } from '../api/diamondTypeApi'
import { diamondTypeSchema } from '../schemas/diamondTypeSchema'
import type { DiamondTypeFormValues } from '../schemas/diamondTypeSchema'
import type { DiamondType } from '../types/diamondType.types'
import { useAppError } from '@/hooks/useAppError'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  open: boolean
  onClose: () => void
  diamondType?: DiamondType
}

export function DiamondTypeFormDialog({ open, onClose, diamondType }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DiamondTypeFormValues>({
    resolver: zodResolver(diamondTypeSchema),
    defaultValues: { name: '', name_gu: '', active: true },
  })

  useEffect(() => {
    if (open) {
      reset(diamondType ? { name: diamondType.name, name_gu: diamondType.name_gu, active: diamondType.active } : { name: '', name_gu: '', active: true })
    }
  }, [open, diamondType, reset])

  const mutation = useMutation({
    mutationFn: (values: DiamondTypeFormValues) =>
      diamondType ? diamondTypeApi.update(diamondType.id, values) : diamondTypeApi.create(values),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: diamondTypeKeys.lists() })
      void qc.invalidateQueries({ queryKey: diamondTypeKeys.options() })
      onClose()
    },
    onError: (err) => {
      const appError = parseAppError(err)
      setError('root', { message: resolveMessage(appError) })
    },
  })

  const onSubmit = (values: DiamondTypeFormValues) => mutation.mutate(values)

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {diamondType ? t('diamondTypes.edit') : t('diamondTypes.add')}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dt-name">{t('diamondTypes.name')}</Label>
            <Input id="dt-name" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.name.message ?? '')}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dt-name-gu">{t('diamondTypes.nameGu')}</Label>
            <Input id="dt-name-gu" {...register('name_gu')} />
            {errors.name_gu && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.name_gu.message ?? '')}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input id="dt-active" type="checkbox" {...register('active')} className="h-4 w-4" />
            <Label htmlFor="dt-active">{t('common.active')}</Label>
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
