import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { companySettingsApi } from '../api/companySettingsApi'
import { companySettingsKeys } from '../queryKeys'
import { payrollSettingsSchema, dharmadoSettingsSchema } from '../schemas/settingsSchemas'
import type { PayrollSettingsFormValues, DharmadoSettingsFormValues } from '../schemas/settingsSchemas'
import { SettingsCard } from '../components/SettingsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function PayrollSettingsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: companySettingsKeys.settings(),
    queryFn:  companySettingsApi.getSettings,
  })

  const payrollForm = useForm<PayrollSettingsFormValues>({
    resolver: zodResolver(payrollSettingsSchema),
    values: data ? {
      default_payment_method: data.default_payment_method as 'cash' | 'bank' | 'upi',
      allow_partial_payments: data.allow_partial_payments,
    } : undefined,
  })

  const dharmadoForm = useForm<DharmadoSettingsFormValues>({
    resolver: zodResolver(dharmadoSettingsSchema),
    values: data ? {
      dharmado_enabled:       data.dharmado_enabled,
      dharmado_rounding_base: data.dharmado_rounding_base,
    } : undefined,
  })

  const mutation = useMutation({
    mutationFn: companySettingsApi.updateSettings,
    onSuccess: (updated) => qc.setQueryData(companySettingsKeys.settings(), updated),
  })

  const dharmadoEnabled = useWatch({ control: dharmadoForm.control, name: 'dharmado_enabled' })
  const roundingBase    = useWatch({ control: dharmadoForm.control, name: 'dharmado_rounding_base' }) ?? 100
  const exampleGross    = 1234.56
  const dharmadoAmt     = roundingBase > 0
    ? Math.floor(exampleGross / roundingBase) * roundingBase - exampleGross
    : 0

  if (isLoading) return <p className="p-6 text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{t('settings.payroll.title')}</h1>

      {/* Payroll */}
      <form onSubmit={payrollForm.handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-4">
        <SettingsCard title={t('settings.payroll.paymentDefaults')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.payroll.defaultPaymentMethod')}</Label>
              <Controller
                control={payrollForm.control}
                name="default_payment_method"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">{t('salaryPayments.cash')}</SelectItem>
                      <SelectItem value="bank">{t('salaryPayments.bank')}</SelectItem>
                      <SelectItem value="upi">{t('salaryPayments.upi')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.payroll.allowPartialPayments')}</Label>
              <Controller
                control={payrollForm.control}
                name="allow_partial_payments"
                render={({ field }) => (
                  <Select value={String(field.value)} onValueChange={(v) => field.onChange(v === 'true')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">{t('common.active')}</SelectItem>
                      <SelectItem value="false">{t('common.inactive')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </SettingsCard>

        {mutation.isSuccess && <p className="text-sm text-green-600">{t('settings.saveSuccess')}</p>}
        <div className="flex justify-end">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? t('settings.saving') : t('common.save')}
          </Button>
        </div>
      </form>

      {/* Dharmado */}
      <form onSubmit={dharmadoForm.handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-4">
        <SettingsCard title={t('settings.dharmado.title')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.dharmado.enabled')}</Label>
              <Controller
                control={dharmadoForm.control}
                name="dharmado_enabled"
                render={({ field }) => (
                  <Select value={String(field.value)} onValueChange={(v) => field.onChange(v === 'true')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">{t('common.active')}</SelectItem>
                      <SelectItem value="false">{t('common.inactive')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {dharmadoEnabled && (
              <div className="flex flex-col gap-1.5">
                <Label>{t('settings.dharmado.roundingBase')}</Label>
                <Input type="number" min={1} {...dharmadoForm.register('dharmado_rounding_base', { valueAsNumber: true })} />
                {dharmadoForm.formState.errors.dharmado_rounding_base && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(dharmadoForm.formState.errors.dharmado_rounding_base.message ?? '')}
                  </p>
                )}
              </div>
            )}
          </div>

          {dharmadoEnabled && (
            <div className="mt-4 rounded-md bg-[hsl(var(--muted))] px-4 py-3 text-sm">
              <p className="font-medium mb-1">{t('settings.dharmado.preview')}</p>
              <p className="text-[hsl(var(--muted-foreground))]">
                {t('settings.dharmado.previewDesc', {
                  gross: exampleGross.toFixed(2),
                  base: roundingBase,
                  dharmado: Math.abs(dharmadoAmt).toFixed(2),
                })}
              </p>
            </div>
          )}
        </SettingsCard>

        <div className="flex justify-end">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? t('settings.saving') : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  )
}
