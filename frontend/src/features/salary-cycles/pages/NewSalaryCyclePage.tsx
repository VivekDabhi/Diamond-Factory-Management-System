import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { salaryCycleApi } from '../api/salaryCycleApi'
import { salaryCycleKeys } from '../queryKeys'
import { salaryCycleSchema, type SalaryCycleFormValues } from '../schemas/salaryCycleSchema'
import type { SalaryCyclePreview } from '../types/salaryCycle.types'
import { salaryAdvanceKeys } from '@/features/salary-advances/queryKeys'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { useQuery } from '@tanstack/react-query'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

export default function NewSalaryCyclePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const [preview, setPreview] = useState<SalaryCyclePreview | null>(null)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [previewedValues, setPreviewedValues] = useState<SalaryCycleFormValues | null>(null)

  const { data: deptOptions = [] } = useQuery({ queryKey: departmentKeys.options(), queryFn: departmentApi.options })

  const { register, handleSubmit, control, formState: { errors } } = useForm<SalaryCycleFormValues>({
    resolver: zodResolver(salaryCycleSchema),
    defaultValues: { from_date: '', to_date: '' },
  })

  const watchedValues = useWatch({ control })

  const isPreviewStale = previewedValues !== null && (
    watchedValues.department_id !== previewedValues.department_id ||
    watchedValues.from_date !== previewedValues.from_date ||
    watchedValues.to_date !== previewedValues.to_date
  )

  const previewMutation = useMutation({
    mutationFn: (values: SalaryCycleFormValues) => salaryCycleApi.preview({
      department_id: values.department_id,
      from_date: values.from_date,
      to_date: values.to_date,
    }),
    onSuccess: (data, variables) => {
      setPreview(data)
      setPreviewError(null)
      setPreviewedValues(variables)
    },
    onError: (err) => {
      setPreview(null)
      setPreviewError(resolveMessage(parseAppError(err)))
    },
  })

  const generateMutation = useMutation({
    mutationFn: (values: SalaryCycleFormValues) => salaryCycleApi.create({
      department_id: values.department_id,
      from_date: values.from_date,
      to_date: values.to_date,
    }),
    onSuccess: (cycle) => {
      void qc.invalidateQueries({ queryKey: salaryCycleKeys.lists() })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.lists() })
      void qc.invalidateQueries({ queryKey: salaryAdvanceKeys.summary() })
      navigate(`/salary-cycles/${cycle.id}`)
    },
  })

  const onPreview = handleSubmit((values) => {
    setPreview(null)
    previewMutation.mutate(values)
  })

  const onGenerate = () => {
    if (!previewedValues) return
    generateMutation.mutate(previewedValues)
    setShowConfirm(false)
  }

  const generateError = generateMutation.error ? resolveMessage(parseAppError(generateMutation.error)) : null

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <h1 className="text-2xl font-semibold">{t('salaryCycles.generate')}</h1>

      <form onSubmit={onPreview} className="flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1.5 w-52">
          <Label>{t('salaryCycles.department')}</Label>
          <Controller name="department_id" control={control} render={({ field }) => (
            <Select value={field.value ? String(field.value) : ''} onValueChange={(v) => field.onChange(Number(v))}>
              <SelectTrigger><SelectValue placeholder={t('salaryCycles.selectDepartment')} /></SelectTrigger>
              <SelectContent>
                {deptOptions.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name_gu}</SelectItem>)}
              </SelectContent>
            </Select>
          )} />
          {errors.department_id && <p className="text-xs text-[hsl(var(--destructive))]">{errors.department_id.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="from_date">{t('salaryCycles.fromDate')}</Label>
          <Input id="from_date" type="date" className="w-40" {...register('from_date')} />
          {errors.from_date && <p className="text-xs text-[hsl(var(--destructive))]">{errors.from_date.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="to_date">{t('salaryCycles.toDate')}</Label>
          <Input id="to_date" type="date" className="w-40" {...register('to_date')} />
          {errors.to_date && <p className="text-xs text-[hsl(var(--destructive))]">{errors.to_date.message}</p>}
        </div>

        <Button type="submit" disabled={previewMutation.isPending}>
          {previewMutation.isPending ? t('common.loading') : t('salaryCycles.previewSalary')}
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate('/salary-cycles')}>{t('common.cancel')}</Button>
      </form>

      {previewError && (
        <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">{previewError}</p>
      )}

      {isPreviewStale && preview && (
        <p className="rounded-md bg-[hsl(var(--muted))] px-3 py-2 text-sm text-[hsl(var(--muted-foreground))]">
          {t('salaryCycles.previewStale')}
        </p>
      )}

      {preview && !isPreviewStale && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t('salaryCycles.previewTitle')}</h2>
            <Button
              onClick={() => setShowConfirm(true)}
              disabled={generateMutation.isPending || preview.employees.length === 0}
            >
              {t('salaryCycles.generateSalary')}
            </Button>
          </div>

          {generateError && (
            <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">{generateError}</p>
          )}

          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: t('salaryCycles.employees'), value: preview.summary.employee_count },
              { label: t('salaryCycles.grossSalary'), value: fmt(preview.summary.gross_salary) },
              { label: t('salaryCycles.advanceDeduction'), value: fmt(preview.summary.proposed_advance_amount) },
              { label: t('salaryCycles.netSalary'), value: fmt(preview.summary.net_salary) },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border p-3">
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p>
                <p className="mt-1 text-lg font-bold">{value}</p>
              </div>
            ))}
          </div>

          {preview.warnings.length > 0 && (
            <div className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
              {preview.warnings.map((w) => <p key={w}>{t(`salaryCycles.warning_${w}`, { defaultValue: w })}</p>)}
            </div>
          )}

          {/* Employee table */}
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--muted)/0.5)]">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empNo')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empName')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.totalPieces')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.grossSalary')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.advanceDeduction')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.dharmado')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.netSalary')}</th>
                  <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.warnings')}</th>
                </tr>
              </thead>
              <tbody>
                {preview.employees.length === 0 ? (
                  <tr><td colSpan={8} className="px-3 py-6 text-center text-[hsl(var(--muted-foreground))]">{t('salaryCycles.noProduction')}</td></tr>
                ) : preview.employees.map((e) => (
                  <tr key={e.employee.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                    <td className="px-3 py-2">{e.employee.employee_number}</td>
                    <td className="px-3 py-2">{e.employee.name}</td>
                    <td className="px-3 py-2 text-right">{e.total_pieces}</td>
                    <td className="px-3 py-2 text-right">{fmt(e.gross_salary)}</td>
                    <td className="px-3 py-2 text-right">{fmt(e.proposed_advance_amount)}</td>
                    <td className="px-3 py-2 text-right">{fmt(e.dharmado_amount)}</td>
                    <td className="px-3 py-2 text-right font-semibold">{fmt(e.net_salary)}</td>
                    <td className="px-3 py-2 text-xs text-[hsl(var(--muted-foreground))]">
                      {e.warnings.map((w) => <span key={w} className="mr-1">{t(`salaryCycles.warning_${w}`, { defaultValue: w })}</span>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('salaryCycles.generateConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('salaryCycles.generateConfirmDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={onGenerate} disabled={generateMutation.isPending}>
              {generateMutation.isPending ? t('common.loading') : t('salaryCycles.generateSalary')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
