import { useTranslation } from 'react-i18next'
import { useAuth } from '@/features/auth/context/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StatCard {
  labelKey: string
  value: string
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const { user } = useAuth()

  const stats: StatCard[] = [
    { labelKey: 'dashboard.todayEntry',   value: '—' },
    { labelKey: 'dashboard.totalArtisans', value: '—' },
    { labelKey: 'dashboard.pendingSalary', value: '—' },
    { labelKey: 'dashboard.monthlyWork',   value: '—' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[hsl(var(--foreground))]">
          {t('dashboard.title')}
        </h1>
        <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          {t('dashboard.welcome', { name: user?.first_name ?? '' })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.labelKey}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
                {t(stat.labelKey)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-[hsl(var(--foreground))]">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
