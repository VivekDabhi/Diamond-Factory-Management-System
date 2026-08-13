import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { diamondRateApi, diamondRateKeys } from '../api/diamondRateApi'
import { rateReplaceSchema } from '../schemas/diamondRateSchema'
import type { RateReplaceFormValues } from '../schemas/diamondRateSchema'
import type { DiamondRate } from '../types/diamondRate.types'
import { useAppError } from '@/hooks/useAppError'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  open: boolean
  onClose: () => void
  rate: DiamondRate
}

export function RateReplaceDialog({ open, onClose, rate }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RateReplaceFormValues>({
    resolver: zodResolver(rateReplaceSchema),
    defaultValues: { rate: '', effective_from: '' },
  })

  useEffect(() => {
    if (open) reset({ rate: '', effective_from: '' })
  }, [open, reset])

  const mutation = useMutation({
    mutationFn: (values: RateReplaceFormValues) => diamondRateApi.replace(rate.id, values),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: diamondRateKeys.lists() })
      void qc.invalidateQueries({ queryKey: diamondRateKeys.history({}) })
      onClose()
    },
    onError: (err) => {
      const appError = parseAppError(err)
      setError('root', { message: resolveMessage(appError) })
    },
  })

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('diamondRates.changeRate')}</DialogTitle>
        </DialogHeader>

        <div className="rounded-md bg-[hsl(var(--muted)/0.5)] p-3 text-sm space-y-1">
          <p><span className="font-medium">{t('diamondRates.department')}:</span> {rate.department.name_gu}</p>
          <p><span className="font-medium">{t('diamondRates.diamondType')}:</span> {rate.diamond_type.name_gu}</p>
          <p><span className="font-medium">{t('diamondRates.currentRate')}:</span> {rate.rate}</p>
          <p><span className="font-medium">{t('diamondRates.effectiveFrom')}:</span> {rate.effective_from}</p>
        </div>

        <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('diamondRates.replaceNote')}</p>

        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-rate">{t('diamondRates.newRate')}</Label>
            <Input id="new-rate" type="number" step="0.0001" {...register('rate')} />
            {errors.rate && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.rate.message ?? '')}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-eff-from">{t('diamondRates.newEffectiveFrom')}</Label>
            <Input id="new-eff-from" type="date" {...register('effective_from')} />
            {errors.effective_from && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.effective_from.message ?? '')}</p>
            )}
          </div>
          {errors.root && (
            <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
              {errors.root.message}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" disabled={isSubmitting}>{t('diamondRates.changeRate')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
