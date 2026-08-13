import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/useAuth'
import { useAppError } from '@/hooks/useAppError'
import { registerSchema } from '../schemas/registerSchema'
import type { RegisterFormValues } from '../schemas/registerSchema'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function RegisterCompanyPage() {
  const { register: registerCompany } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerCompany(values)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const appError = parseAppError(err)
      setError('root', { message: resolveMessage(appError) })
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[hsl(var(--background))] p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t('register.title')}</CardTitle>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('register.subtitle')}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">

            {/* Company Information */}
            <p className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
              {t('register.companySection')}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="company_name">{t('register.companyName')}</Label>
                <Input
                  id="company_name"
                  placeholder={t('register.companyNamePlaceholder')}
                  {...register('company_name')}
                />
                {errors.company_name && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.company_name.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="owner_name">{t('register.ownerName')}</Label>
                <Input
                  id="owner_name"
                  placeholder={t('register.ownerNamePlaceholder')}
                  {...register('owner_name')}
                />
                {errors.owner_name && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.owner_name.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="reg_email">{t('register.companyEmail')}</Label>
                <Input
                  id="reg_email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('register.emailPlaceholder')}
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.email.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mobile">{t('register.mobile')}</Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder={t('register.mobilePlaceholder')}
                  {...register('mobile')}
                />
                {errors.mobile && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.mobile.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="address">{t('register.address')}</Label>
                <Input
                  id="address"
                  placeholder={t('register.addressPlaceholder')}
                  {...register('address')}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="city">{t('register.city')}</Label>
                <Input
                  id="city"
                  placeholder={t('register.cityPlaceholder')}
                  {...register('city')}
                />
                {errors.city && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.city.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="state">{t('register.state')}</Label>
                <Input
                  id="state"
                  placeholder={t('register.statePlaceholder')}
                  {...register('state')}
                />
                {errors.state && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.state.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="gst_number">{t('register.gstNumber')}</Label>
                <Input
                  id="gst_number"
                  placeholder={t('register.gstNumberPlaceholder')}
                  {...register('gst_number')}
                />
              </div>
            </div>

            {/* Administrator */}
            <p className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
              {t('register.adminSection')}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="full_name">{t('register.fullName')}</Label>
                <Input
                  id="full_name"
                  autoComplete="name"
                  placeholder={t('register.fullNamePlaceholder')}
                  {...register('full_name')}
                />
                {errors.full_name && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.full_name.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder={t('auth.passwordPlaceholder')}
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.password.message ?? '')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="password_confirmation">{t('register.confirmPassword')}</Label>
                <Input
                  id="password_confirmation"
                  type="password"
                  autoComplete="new-password"
                  placeholder={t('register.confirmPasswordPlaceholder')}
                  {...register('password_confirmation')}
                />
                {errors.password_confirmation && (
                  <p className="text-xs text-[hsl(var(--destructive))]">
                    {t(errors.password_confirmation.message ?? '')}
                  </p>
                )}
              </div>
            </div>

            {errors.root && (
              <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
                {errors.root.message}
              </p>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? t('register.registering') : t('register.submit')}
            </Button>

            <p className="text-center text-sm text-[hsl(var(--muted-foreground))]">
              {t('register.alreadyHaveAccount')}{' '}
              <Link to="/login" className="font-medium text-[hsl(var(--primary))] hover:underline">
                {t('auth.signIn')}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
