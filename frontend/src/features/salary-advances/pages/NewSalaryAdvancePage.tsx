import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { salaryAdvanceApi } from '../api/salaryAdvanceApi'
import { salaryAdvanceKeys } from '../queryKeys'
import { createSalaryAdvanceSchema, type CreateSalaryAdvanceFormValues } from '../schemas/salaryAdvanceSchema'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function NewSalaryAdvancePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const today = new Date()
  const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const { data: empOptions = [], isLoading: loadingEmps } = useQuery({
    queryKey: ['employee_options'],
    queryFn: salaryAdvanceApi.employeeOptions,
  })

  const { register, handleSubmit, control, formState: { errors } } = useForm<CreateSalaryAdvanceFormValues>({
    resolver: zodResolver(createSalaryAdvanceSchema),
    defaultValues: { advance_date: localDate, amount: '', notes: '' },
  })

  const mutation = useMutation({
    mutationFn: (values: CreateSalaryAdvanceFormValues) =>
      salaryAdvanceApi.create({ employee_id: values.employee_id, amount: values.amount, advance_date: values.advance_date, notes: values.notes || undefined }),
    onSuccess: (advance) => {
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.lists() })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.summary() })
      navigate(`/salary-advances/${advance.id}`)
    },
  })

  const onSubmit = handleSubmit((values) => mutation.mutate(values))
  const submitError = mutation.error ? resolveMessage(parseAppError(mutation.error)) : null

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <h1 className="text-2xl font-semibold">{t('salaryAdvances.add')}</h1>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>{t('salaryAdvances.employee')}</Label>
          <Controller name="employee_id" control={control} render={({ field }) => (
            <Select value={field.value ? String(field.value) : ''} onValueChange={(v) => field.onChange(Number(v))}>
              <SelectTrigger><SelectValue placeholder={t('salaryAdvances.searchEmployee')} /></SelectTrigger>
              <SelectContent>
                {loadingEmps
                  ? <SelectItem value="0" disabled>{t('common.loading')}</SelectItem>
                  : empOptions.map((e) => (
                    <SelectItem key={e.id} value={String(e.id)}>
                      {e.employee_number} — {e.name}{e.village ? ` (${e.village})` : ''}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          )} />
          {errors.employee_id && <p className="text-xs text-[hsl(var(--destructive))]">{errors.employee_id.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="amount">{t('salaryAdvances.advanceAmount')}</Label>
          <Input id="amount" type="number" step="0.01" min="0.01" {...register('amount')} />
          {errors.amount && <p className="text-xs text-[hsl(var(--destructive))]">{errors.amount.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="advance_date">{t('salaryAdvances.advanceDate')}</Label>
          <Input id="advance_date" type="date" {...register('advance_date')} />
          {errors.advance_date && <p className="text-xs text-[hsl(var(--destructive))]">{errors.advance_date.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notes">{t('salaryAdvances.notes')}</Label>
          <Input id="notes" {...register('notes')} placeholder={t('salaryAdvances.notesPlaceholder')} />
        </div>

        {submitError && (
          <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">{submitError}</p>
        )}

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => navigate('/salary-advances')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? t('common.loading') : t('common.save')}</Button>
        </div>
      </form>
    </div>
  )
}
