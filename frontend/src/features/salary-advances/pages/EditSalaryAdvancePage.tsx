import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { salaryAdvanceApi } from '../api/salaryAdvanceApi'
import { salaryAdvanceKeys } from '../queryKeys'
import { updateSalaryAdvanceSchema, type UpdateSalaryAdvanceFormValues } from '../schemas/salaryAdvanceSchema'
import type { SalaryAdvance } from '../types/salaryAdvance.types'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

function EditForm({ advance }: { advance: SalaryAdvance }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const { register, handleSubmit, formState: { errors } } = useForm<UpdateSalaryAdvanceFormValues>({
    resolver: zodResolver(updateSalaryAdvanceSchema),
    defaultValues: { amount: advance.amount, advance_date: advance.advance_date, notes: advance.notes ?? '' },
  })

  const mutation = useMutation({
    mutationFn: (values: UpdateSalaryAdvanceFormValues) =>
      salaryAdvanceApi.update(advance.id, { amount: values.amount, advance_date: values.advance_date, notes: values.notes || undefined }),
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.detail(advance.id) })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.lists() })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.summary() })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.employeeHistory(advance.employee.id) })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.employeeSummary(advance.employee.id) })
      navigate(`/salary-advances/${updated.id}`)
    },
  })

  const submitError = mutation.error ? resolveMessage(parseAppError(mutation.error)) : null

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="flex flex-col gap-4 max-w-lg">
      <div className="rounded-lg border p-3 text-sm">
        <span className="text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.employee')}: </span>
        <strong>{advance.employee.employee_number} — {advance.employee.name}</strong>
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
        <Button type="button" variant="outline" onClick={() => navigate(`/salary-advances/${advance.id}`)}>{t('common.cancel')}</Button>
        <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? t('common.loading') : t('common.save')}</Button>
      </div>
    </form>
  )
}

export default function EditSalaryAdvancePage() {
  const { id } = useParams<{ id: string }>()
  const advanceId = Number(id)
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: advance, isLoading, isError, error } = useQuery({
    queryKey: salaryAdvanceKeys.detail(advanceId),
    queryFn: () => salaryAdvanceApi.get(advanceId),
    enabled: !!advanceId,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!advance) return null

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t('salaryAdvances.edit')}</h1>

      {!advance.editable ? (
        <div className="flex flex-col gap-3 max-w-lg">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{t('salaryAdvances.allocated')}</Badge>
            <span className="text-sm text-[hsl(var(--muted-foreground))]">{t('salaryAdvances.cannotEditAllocated')}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              [t('salaryAdvances.employee'), `${advance.employee.employee_number} — ${advance.employee.name}`],
              [t('salaryAdvances.advanceDate'), advance.advance_date],
              [t('salaryAdvances.advanceAmount'), `₹${Number(advance.amount).toFixed(2)}`],
              [t('salaryAdvances.allocatedAmount'), `₹${Number(advance.allocated_amount).toFixed(2)}`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border p-3">
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p>
                <p className="mt-1 font-medium">{value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EditForm key={advance.id} advance={advance} />
      )}
    </div>
  )
}
