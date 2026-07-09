import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard,
  Users,
  Building2,
  Gem,
  List,
  ClipboardList,
  ArrowUpFromLine,
  Banknote,
  BarChart2,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  key: string
  to: string
  icon: React.ReactNode
  enabled: boolean
}

export function SidebarContent() {
  const { t } = useTranslation()

  const items: NavItem[] = [
    { key: 'nav.dashboard',    to: '/dashboard', icon: <LayoutDashboard className="h-4 w-4" />, enabled: true },
    { key: 'nav.artisan',      to: '/artisan',   icon: <Users className="h-4 w-4" />,           enabled: false },
    { key: 'nav.department',   to: '/dept',      icon: <Building2 className="h-4 w-4" />,       enabled: false },
    { key: 'nav.diamondTypes', to: '/diamonds',  icon: <Gem className="h-4 w-4" />,             enabled: false },
    { key: 'nav.priceList',    to: '/prices',    icon: <List className="h-4 w-4" />,            enabled: false },
    { key: 'nav.dailyEntry',   to: '/entry',     icon: <ClipboardList className="h-4 w-4" />,   enabled: false },
    { key: 'nav.withdrawal',   to: '/withdrawal',icon: <ArrowUpFromLine className="h-4 w-4" />, enabled: false },
    { key: 'nav.salary',       to: '/salary',    icon: <Banknote className="h-4 w-4" />,        enabled: false },
    { key: 'nav.reports',      to: '/reports',   icon: <BarChart2 className="h-4 w-4" />,       enabled: false },
    { key: 'nav.settings',     to: '/settings',  icon: <Settings className="h-4 w-4" />,        enabled: false },
  ]

  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((item) =>
        item.enabled ? (
          <NavLink
            key={item.key}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                  : 'text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]',
              )
            }
          >
            {item.icon}
            {t(item.key)}
          </NavLink>
        ) : (
          <span
            key={item.key}
            className="flex cursor-not-allowed items-center gap-3 rounded-md px-3 py-2 text-sm text-[hsl(var(--muted-foreground))] opacity-50"
            title={t('common.comingSoon')}
          >
            {item.icon}
            {t(item.key)}
          </span>
        ),
      )}
    </nav>
  )
}

export function Sidebar() {
  return (
    <aside
      className="hidden w-[var(--sidebar-width)] shrink-0 border-r border-[hsl(var(--border))] md:flex md:flex-col"
      style={{ '--sidebar-width': '240px' } as React.CSSProperties}
    >
      <div className="flex h-14 items-center border-b border-[hsl(var(--border))] px-4">
        <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
          બાપા સીતારામ ડાયમંડ
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <SidebarContent />
      </div>
    </aside>
  )
}
