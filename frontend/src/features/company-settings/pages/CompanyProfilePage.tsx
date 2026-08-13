import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { companySettingsApi } from '../api/companySettingsApi'
import { companySettingsKeys } from '../queryKeys'
import { profileSchema, type ProfileFormValues } from '../schemas/settingsSchemas'
import { SettingsCard } from '../components/SettingsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { useAuth } from '@/features/auth/context/useAuth'

export default function CompanyProfilePage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { updateCompany } = useAuth()

  const { data, isLoading } = useQuery({
    queryKey: companySettingsKeys.profile(),
    queryFn:  companySettingsApi.getProfile,
  })

  const { register, handleSubmit, formState: { errors, isSubmitting }, setError, reset } =
    useForm<ProfileFormValues>({
      resolver: zodResolver(profileSchema),
      values: data ? {
        name:       data.name       ?? '',
        name_gu:    data.name_gu    ?? '',
        owner_name: data.owner_name ?? '',
        email:      data.email      ?? '',
        mobile:     data.mobile     ?? '',
        address:    data.address    ?? '',
        city:       data.city       ?? '',
        state:      data.state      ?? '',
        pincode:    data.pincode    ?? '',
        country:    data.country    ?? '',
        gst_number: data.gst_number ?? '',
      } : undefined,
    })

  const mutation = useMutation({
    mutationFn: companySettingsApi.updateProfile,
    onSuccess: (updated) => {
      qc.setQueryData(companySettingsKeys.profile(), updated)
      updateCompany({ name: updated.name, name_gu: updated.name_gu })
      reset(updated as ProfileFormValues)
    },
    onError: () => setError('root', { message: t('settings.saveFailed') }),
  })

  if (isLoading) return <p className="p-6 text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{t('settings.profile.title')}</h1>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="flex flex-col gap-6">
        <SettingsCard title={t('settings.profile.companyInfo')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('settings.profile.name')} error={t(errors.name?.message ?? '')}>
              <Input {...register('name')} />
            </Field>
            <Field label={t('settings.profile.nameGu')} error={t(errors.name_gu?.message ?? '')}>
              <Input {...register('name_gu')} />
            </Field>
            <Field label={t('settings.profile.ownerName')} error={t(errors.owner_name?.message ?? '')}>
              <Input {...register('owner_name')} />
            </Field>
            <Field label={t('settings.profile.email')} error={t(errors.email?.message ?? '')}>
              <Input type="email" {...register('email')} />
            </Field>
            <Field label={t('settings.profile.mobile')} error={t(errors.mobile?.message ?? '')}>
              <Input {...register('mobile')} />
            </Field>
            <Field label={t('settings.profile.gstNumber')}>
              <Input {...register('gst_number')} />
            </Field>
          </div>
        </SettingsCard>

        <SettingsCard title={t('settings.profile.addressInfo')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('settings.profile.address')} className="sm:col-span-2">
              <Input {...register('address')} />
            </Field>
            <Field label={t('settings.profile.city')} error={t(errors.city?.message ?? '')}>
              <Input {...register('city')} />
            </Field>
            <Field label={t('settings.profile.state')} error={t(errors.state?.message ?? '')}>
              <Input {...register('state')} />
            </Field>
            <Field label={t('settings.profile.pincode')}>
              <Input {...register('pincode')} />
            </Field>
            <Field label={t('settings.profile.country')}>
              <Input {...register('country')} />
            </Field>
          </div>
        </SettingsCard>

        {errors.root && (
          <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
            {errors.root.message}
          </p>
        )}

        {mutation.isSuccess && (
          <p className="text-sm text-green-600">{t('settings.saveSuccess')}</p>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting || mutation.isPending}>
            {mutation.isPending ? t('settings.saving') : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, error, children, className }: {
  label: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-[hsl(var(--destructive))]">{error}</p>}
    </div>
  )
}
