import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { paymentSchema, type PaymentFormValues } from '../schemas/paymentSchema'
import { salaryPaymentApi } from '../api/salaryPaymentApi'
import { salaryPaymentKeys } from '../queryKeys'
import { salaryCycleKeys } from '@/features/salary-cycles/queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Props {
  salaryDetailId: number
  salaryCycleId: number
  remainingAmount: string
  employeeName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function SalaryPaymentDialog({ salaryDetailId, salaryCycleId, remainingAmount, employeeName, open, onOpenChange }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()
  const [submitError, setSubmitError] = useState('')

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { payment_date: today(), amount: '', payment_method: 'cash', notes: '' },
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const method = watch('payment_method')

  const mutation = useMutation({
    mutationFn: (values: PaymentFormValues) =>
      salaryPaymentApi.create({
        salary_detail_id: salaryDetailId,
        amount:           values.amount,
        payment_date:     values.payment_date,
        payment_method:   values.payment_method,
        notes:            values.notes || undefined,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: salaryPaymentKeys.byCycle(salaryCycleId) })
      void qc.invalidateQueries({ queryKey: salaryPaymentKeys.paymentHistory(salaryDetailId) })
      void qc.invalidateQueries({ queryKey: salaryCycleKeys.detail(salaryCycleId) })
      reset({ payment_date: today(), amount: '', payment_method: 'cash', notes: '' })
      setSubmitError('')
      onOpenChange(false)
    },
    onError: (err) => setSubmitError(resolveMessage(parseAppError(err))),
  })

  const onSubmit = (values: PaymentFormValues) => {
    const amt = Number(values.amount)
    const rem = Number(remainingAmount)
    if (amt > rem) {
      setSubmitError(t('salaryPayments.exceedsRemaining'))
      return
    }
    setSubmitError('')
    mutation.mutate(values)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!mutation.isPending) { reset(); setSubmitError(''); onOpenChange(o) } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('salaryPayments.add')} — {employeeName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>{t('salaryPayments.paymentDate')}</Label>
            <Input type="date" {...register('payment_date')} />
            {errors.payment_date && <p className="text-xs text-[hsl(var(--destructive))]">{t('salaryPayments.paymentDateRequired')}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('salaryPayments.paymentAmount')} (બાકી: ₹{Number(remainingAmount).toFixed(2)})</Label>
            <Input type="number" step="0.01" min="0.01" {...register('amount')} />
            {errors.amount && <p className="text-xs text-[hsl(var(--destructive))]">{t('salaryPayments.amountRequired')}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('salaryPayments.paymentMethod')}</Label>
            <Select value={method} onValueChange={(v) => setValue('payment_method', v as 'cash' | 'bank' | 'upi')}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">{t('salaryPayments.cash')}</SelectItem>
                <SelectItem value="bank">{t('salaryPayments.bank')}</SelectItem>
                <SelectItem value="upi">{t('salaryPayments.upi')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('salaryPayments.notes')}</Label>
            <Input {...register('notes')} placeholder={t('salaryPayments.notesPlaceholder')} />
          </div>

          {submitError && <p className="text-sm text-[hsl(var(--destructive))]">{submitError}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? t('common.loading') : t('salaryPayments.pay')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
