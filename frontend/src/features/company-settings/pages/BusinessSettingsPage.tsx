import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { companySettingsApi } from '../api/companySettingsApi'
import { companySettingsKeys } from '../queryKeys'
import { businessSettingsSchema, type BusinessSettingsFormValues } from '../schemas/settingsSchemas'
import { SettingsCard } from '../components/SettingsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function BusinessSettingsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: companySettingsKeys.settings(),
    queryFn:  companySettingsApi.getSettings,
  })

  const { register, handleSubmit, setValue, control, formState: { errors, isSubmitting }, setError, reset } =
    useForm<BusinessSettingsFormValues>({
      resolver: zodResolver(businessSettingsSchema),
      values: data ? {
        currency:             data.currency,
        date_format:          data.date_format,
        timezone:             data.timezone,
        financial_year_start: data.financial_year_start,
        financial_year_end:   data.financial_year_end,
        default_language:     data.default_language as 'gu' | 'en',
        items_per_page:       data.items_per_page,
      } : undefined,
    })

  const mutation = useMutation({
    mutationFn: companySettingsApi.updateSettings,
    onSuccess: (updated) => {
      qc.setQueryData(companySettingsKeys.settings(), updated)
      reset(updated as BusinessSettingsFormValues)
    },
    onError: () => setError('root', { message: t('settings.saveFailed') }),
  })

  const defaultLanguage   = useWatch({ control, name: 'default_language' })
  const currency          = useWatch({ control, name: 'currency' })
  const dateFormat        = useWatch({ control, name: 'date_format' })
  const fyStart           = useWatch({ control, name: 'financial_year_start' })
  const fyEnd             = useWatch({ control, name: 'financial_year_end' })

  if (isLoading) return <p className="p-6 text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{t('settings.business.title')}</h1>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-6">
        <SettingsCard title={t('settings.business.localization')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.language')}</Label>
              <Select value={defaultLanguage} onValueChange={(v) => setValue('default_language', v as 'gu' | 'en')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gu">{t('language.gu')}</SelectItem>
                  <SelectItem value="en">{t('language.en')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.currency')}</Label>
              <Select value={currency} onValueChange={(v) => setValue('currency', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="INR">INR — Indian Rupee</SelectItem>
                  <SelectItem value="USD">USD — US Dollar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.dateFormat')}</Label>
              <Select value={dateFormat} onValueChange={(v) => setValue('date_format', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.timezone')}</Label>
              <Input {...register('timezone')} />
            </div>
          </div>
        </SettingsCard>

        <SettingsCard title={t('settings.business.financialYear')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.fyStart')}</Label>
              <Select value={String(fyStart)} onValueChange={(v) => setValue('financial_year_start', Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m, i) => <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.fyEnd')}</Label>
              <Select value={String(fyEnd)} onValueChange={(v) => setValue('financial_year_end', Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m, i) => <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.business.itemsPerPage')}</Label>
              <Input type="number" min={5} max={200} {...register('items_per_page', { valueAsNumber: true })} />
              {errors.items_per_page && <p className="text-xs text-[hsl(var(--destructive))]">{errors.items_per_page.message}</p>}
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

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
