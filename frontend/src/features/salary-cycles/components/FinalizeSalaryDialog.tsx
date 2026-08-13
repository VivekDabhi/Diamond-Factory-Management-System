import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { salaryCycleApi } from '../api/salaryCycleApi'
import { salaryCycleKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

// Import daily entry keys for invalidation after finalization
import { dailyEntryKeys } from '@/features/daily-entries/queryKeys'

interface Props {
  cycleId: number
}

export function FinalizeSalaryDialog({ cycleId }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()
  const [open, setOpen] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () => salaryCycleApi.finalize(cycleId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: salaryCycleKeys.detail(cycleId) })
      void qc.invalidateQueries({ queryKey: salaryCycleKeys.lists() })
      void qc.invalidateQueries({ queryKey: dailyEntryKeys.lists() })
      setOpen(false)
      setSubmitError(null)
    },
    onError: (err) => {
      setSubmitError(resolveMessage(parseAppError(err)))
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="sm">{t('salaryCycles.finalize')}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('salaryCycles.finalizeTitle')}</AlertDialogTitle>
          <AlertDialogDescription>{t('salaryCycles.finalizeDesc')}</AlertDialogDescription>
        </AlertDialogHeader>
        {submitError && (
          <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">{submitError}</p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={(e) => { e.preventDefault(); mutation.mutate() }} disabled={mutation.isPending}>
            {mutation.isPending ? t('common.loading') : t('salaryCycles.finalize')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
