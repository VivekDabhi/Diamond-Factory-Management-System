import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { companySettingsApi } from '../api/companySettingsApi'
import { companySettingsKeys } from '../queryKeys'
import { printSettingsSchema, type PrintSettingsFormValues } from '../schemas/settingsSchemas'
import { SettingsCard } from '../components/SettingsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function PrintSettingsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: companySettingsKeys.settings(),
    queryFn:  companySettingsApi.getSettings,
  })

  const { register, handleSubmit, control, formState: { errors, isSubmitting }, setError, reset } =
    useForm<PrintSettingsFormValues>({
      resolver: zodResolver(printSettingsSchema),
      values: data ? {
        print_footer:              data.print_footer              ?? '',
        authorized_signature_name: data.authorized_signature_name ?? '',
        signature_title:           data.signature_title           ?? '',
        show_address:              data.show_address,
        show_gst:                  data.show_gst,
      } : undefined,
    })

  const mutation = useMutation({
    mutationFn: companySettingsApi.updateSettings,
    onSuccess: (updated) => {
      qc.setQueryData(companySettingsKeys.settings(), updated)
      reset(updated as PrintSettingsFormValues)
    },
    onError: () => setError('root', { message: t('settings.saveFailed') }),
  })

  if (isLoading) return <p className="p-6 text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{t('settings.print.title')}</h1>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-6">
        <SettingsCard title={t('settings.print.signature')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.print.authorizedSignatureName')}</Label>
              <Input {...register('authorized_signature_name')} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.print.signatureTitle')}</Label>
              <Input {...register('signature_title')} />
            </div>
          </div>
        </SettingsCard>

        <SettingsCard title={t('settings.print.display')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.print.showAddress')}</Label>
              <Controller
                control={control}
                name="show_address"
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
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.print.showGst')}</Label>
              <Controller
                control={control}
                name="show_gst"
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
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>{t('settings.print.footer')}</Label>
              <Input {...register('print_footer')} placeholder={t('settings.print.footerPlaceholder')} />
            </div>
          </div>
        </SettingsCard>

        {errors.root && (
          <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
            {errors.root.message}
          </p>
        )}
        {mutation.isSuccess && <p className="text-sm text-green-600">{t('settings.saveSuccess')}</p>}

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting || mutation.isPending}>
            {mutation.isPending ? t('settings.saving') : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  )
}
