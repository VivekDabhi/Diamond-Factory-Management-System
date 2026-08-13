import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/useAuth'
import { useAppError } from '@/hooks/useAppError'
import { loginSchema } from '../schemas/loginSchema'
import type { LoginFormValues } from '../schemas/loginSchema'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const LANG_KEY = 'app_language'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const appError = parseAppError(err)
      // Never reveal which specific field was wrong
      setError('root', { message: resolveMessage(appError) })
    }
  }

  const switchLanguage = (lang: 'gu' | 'en') => {
    i18n.changeLanguage(lang)
    localStorage.setItem(LANG_KEY, lang)
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[hsl(var(--background))] p-4">
      <div className="mb-4 flex gap-3 text-sm">
        <button
          type="button"
          onClick={() => switchLanguage('gu')}
          className={
            i18n.language === 'gu'
              ? 'font-semibold text-[hsl(var(--primary))]'
              : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
          }
        >
          {t('language.gu')}
        </button>
        <span className="text-[hsl(var(--border))]">|</span>
        <button
          type="button"
          onClick={() => switchLanguage('en')}
          className={
            i18n.language === 'en'
              ? 'font-semibold text-[hsl(var(--primary))]'
              : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
          }
        >
          {t('language.en')}
        </button>
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t('auth.signIn')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="company_code">{t('auth.companyCode')}</Label>
              <Input
                id="company_code"
                autoComplete="organization"
                placeholder={t('auth.companyCodePlaceholder')}
                {...register('company_code')}
              />
              {errors.company_code && (
                <p className="text-xs text-[hsl(var(--destructive))]">
                  {t(errors.company_code.message ?? '')}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="username">{t('auth.username')}</Label>
              <Input
                id="username"
                autoComplete="username"
                placeholder={t('auth.usernamePlaceholder')}
                {...register('username')}
              />
              {errors.username && (
                <p className="text-xs text-[hsl(var(--destructive))]">
                  {t(errors.username.message ?? '')}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder={t('auth.passwordPlaceholder')}
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-[hsl(var(--destructive))]">
                  {t(errors.password.message ?? '')}
                </p>
              )}
            </div>

            {errors.root && (
              <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
                {errors.root.message}
              </p>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? t('auth.signingIn') : t('auth.signIn')}
            </Button>

            <p className="text-center text-sm text-[hsl(var(--muted-foreground))]">
              {t('register.noAccount')}{' '}
              <Link to="/register" className="font-medium text-[hsl(var(--primary))] hover:underline">
                {t('register.createCompany')}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
