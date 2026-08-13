import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { diamondRateApi, diamondRateKeys } from '../api/diamondRateApi'
import { diamondRateSchema } from '../schemas/diamondRateSchema'
import type { DiamondRateFormValues } from '../schemas/diamondRateSchema'
import { useAppError } from '@/hooks/useAppError'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Props {
  open: boolean
  onClose: () => void
}

export function DiamondRateFormDialog({ open, onClose }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: deptOptions = [] } = useQuery({
    queryKey: departmentKeys.options(),
    queryFn: departmentApi.options,
    enabled: open,
  })

  const { data: dtOptions = [] } = useQuery({
    queryKey: diamondTypeKeys.options(),
    queryFn: diamondTypeApi.options,
    enabled: open,
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DiamondRateFormValues>({
    resolver: zodResolver(diamondRateSchema),
    defaultValues: {
      department_id: '', diamond_type_id: '', rate: '',
      effective_from: '', effective_to: '', active: true,
    },
  })

  useEffect(() => {
    if (open) reset({ department_id: '', diamond_type_id: '', rate: '', effective_from: '', effective_to: '', active: true })
  }, [open, reset])

  const mutation = useMutation({
    mutationFn: (values: DiamondRateFormValues) => diamondRateApi.create(values),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: diamondRateKeys.lists() })
      onClose()
    },
    onError: (err) => {
      const appError = parseAppError(err)
      setError('root', { message: resolveMessage(appError) })
    },
  })

  const deptId = useWatch({ control, name: 'department_id' })
  const dtId   = useWatch({ control, name: 'diamond_type_id' })

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('diamondRates.add')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <Label>{t('diamondRates.department')}</Label>
            <Select value={deptId} onValueChange={(v) => setValue('department_id', v, { shouldValidate: true })}>
              <SelectTrigger><SelectValue placeholder={t('employees.selectDepartment')} /></SelectTrigger>
              <SelectContent>
                {deptOptions.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>{d.name_gu} — {d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department_id && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.department_id.message ?? '')}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('diamondRates.diamondType')}</Label>
            <Select value={dtId} onValueChange={(v) => setValue('diamond_type_id', v, { shouldValidate: true })}>
              <SelectTrigger><SelectValue placeholder={t('employees.selectDiamondType')} /></SelectTrigger>
              <SelectContent>
                {dtOptions.map((dt) => (
                  <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu} — {dt.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.diamond_type_id && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.diamond_type_id.message ?? '')}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rate-val">{t('diamondRates.rate')}</Label>
              <Input id="rate-val" type="number" step="0.0001" {...register('rate')} />
              {errors.rate && (
                <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.rate.message ?? '')}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="eff-from">{t('diamondRates.effectiveFrom')}</Label>
              <Input id="eff-from" type="date" {...register('effective_from')} />
              {errors.effective_from && (
                <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.effective_from.message ?? '')}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input id="rate-active" type="checkbox" {...register('active')} className="h-4 w-4" />
            <Label htmlFor="rate-active">{t('common.active')}</Label>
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
