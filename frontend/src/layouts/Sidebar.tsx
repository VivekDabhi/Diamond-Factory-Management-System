import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import {
  LayoutDashboard,
  Users,
  Building2,
  Gem,
  List,
  ClipboardList,
  ArrowUpFromLine,
  Banknote,
  CreditCard,
  BarChart2,
  Settings,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  FileText,
  DollarSign,
  BookOpen,
  History,
  LayoutGrid,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
    isActive
      ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
      : 'text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]',
  )

export function SidebarContent() {
  const { t } = useTranslation()
  const location = useLocation()
  const [reportsOpen, setReportsOpen] = useState(location.pathname.startsWith('/reports'))
  const [settingsOpen, setSettingsOpen] = useState(location.pathname.startsWith('/settings'))

  const mainItems = [
    { key: 'nav.dashboard',     to: '/dashboard',       icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'nav.department',    to: '/departments',     icon: <Building2 className="h-4 w-4" /> },
    { key: 'nav.diamondTypes',  to: '/diamond-types',   icon: <Gem className="h-4 w-4" /> },
    { key: 'nav.employees',     to: '/employees',       icon: <Users className="h-4 w-4" /> },
    { key: 'nav.priceList',     to: '/diamond-rates',   icon: <List className="h-4 w-4" /> },
    { key: 'nav.dailyEntry',    to: '/daily-entries',   icon: <ClipboardList className="h-4 w-4" /> },
    { key: 'nav.withdrawal',    to: '/salary-advances', icon: <ArrowUpFromLine className="h-4 w-4" /> },
    { key: 'nav.salary',        to: '/salary-cycles',   icon: <Banknote className="h-4 w-4" /> },
    { key: 'nav.salaryPayment', to: '/salary-payments', icon: <CreditCard className="h-4 w-4" /> },
  ]

  const reportItems = [
    { key: 'nav.reports.dailyProduction',    to: '/reports/daily-production',    icon: <TrendingUp className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.employeeProduction', to: '/reports/employee-production',  icon: <Users className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.salaryRegister',     to: '/reports/salary-register',      icon: <FileText className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.salaryPayments',     to: '/reports/salary-payments',      icon: <DollarSign className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.salaryAdvances',     to: '/reports/salary-advances',      icon: <ArrowUpFromLine className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.employeeLedger',     to: '/reports/employee-ledger',      icon: <BookOpen className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.rateHistory',        to: '/reports/rate-history',         icon: <History className="h-3.5 w-3.5" /> },
    { key: 'nav.reports.departmentSummary',  to: '/reports/department-summary',   icon: <LayoutGrid className="h-3.5 w-3.5" /> },
  ]

  const settingsItems = [
    { key: 'nav.settings.profile',  to: '/settings/profile',  icon: <Building2 className="h-3.5 w-3.5" /> },
    { key: 'nav.settings.business', to: '/settings/business', icon: <List className="h-3.5 w-3.5" /> },
    { key: 'nav.settings.payroll',  to: '/settings/payroll',  icon: <Banknote className="h-3.5 w-3.5" /> },
    { key: 'nav.settings.print',    to: '/settings/print',    icon: <FileText className="h-3.5 w-3.5" /> },
  ]

  return (
    <nav className="flex flex-col gap-1 p-3">
      {mainItems.map(item => (
        <NavLink key={item.key} to={item.to} className={navLinkClass}>
          {item.icon}
          {t(item.key)}
        </NavLink>
      ))}

      {/* Reports section */}
      <button
        onClick={() => setReportsOpen(o => !o)}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] w-full"
      >
        <BarChart2 className="h-4 w-4" />
        <span className="flex-1 text-left">{t('nav.reports')}</span>
        {reportsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>

      {reportsOpen && (
        <div className="ml-4 flex flex-col gap-0.5 border-l border-[hsl(var(--border))] pl-2">
          {reportItems.map(item => (
            <NavLink key={item.key} to={item.to} className={navLinkClass}>
              {item.icon}
              {t(item.key)}
            </NavLink>
          ))}
        </div>
      )}

      {/* Settings section */}
      <button
        onClick={() => setSettingsOpen(o => !o)}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] w-full"
      >
        <Settings className="h-4 w-4" />
        <span className="flex-1 text-left">{t('nav.settings')}</span>
        {settingsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>

      {settingsOpen && (
        <div className="ml-4 flex flex-col gap-0.5 border-l border-[hsl(var(--border))] pl-2">
          {settingsItems.map(item => (
            <NavLink key={item.key} to={item.to} className={navLinkClass}>
              {item.icon}
              {t(item.key)}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  )
}

export function Sidebar() {
  const { company } = useAuth()

  return (
    <aside
      className="hidden w-[var(--sidebar-width)] shrink-0 border-r border-[hsl(var(--border))] md:flex md:flex-col"
      style={{ '--sidebar-width': '240px' } as React.CSSProperties}
    >
      <div className="flex h-14 items-center border-b border-[hsl(var(--border))] px-4">
        <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
          {company?.name_gu ?? company?.name}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <SidebarContent />
      </div>
    </aside>
  )
}
