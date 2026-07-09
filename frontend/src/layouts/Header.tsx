import { useState } from 'react'
import { Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/features/auth/context/useAuth'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { SidebarContent } from './Sidebar'

const LANG_KEY = 'app_language'

export function Header() {
  const { user, logout } = useAuth()
  const { t, i18n } = useTranslation()
  const [sheetOpen, setSheetOpen] = useState(false)

  const switchLanguage = (lang: 'gu' | 'en') => {
    i18n.changeLanguage(lang)
    localStorage.setItem(LANG_KEY, lang)
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4">
      {/* Mobile menu */}
      <div className="flex items-center gap-2 md:hidden">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0">
            <SheetHeader className="border-b border-[hsl(var(--border))] px-4 py-3">
              <SheetTitle className="text-sm font-semibold">બાપા સીતારામ ડાયમંડ</SheetTitle>
            </SheetHeader>
            <div onClick={() => setSheetOpen(false)}>
              <SidebarContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop spacer */}
      <div className="hidden md:block" />

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Language switcher */}
        <div className="flex items-center gap-2 text-sm">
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
          <span className="text-[hsl(var(--muted-foreground))]">|</span>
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

        {/* User name */}
        {user && (
          <span className="hidden text-sm text-[hsl(var(--muted-foreground))] sm:inline">
            {user.first_name} {user.last_name}
          </span>
        )}

        {/* Logout */}
        <Button variant="ghost" size="sm" onClick={logout}>
          {t('auth.signOut')}
        </Button>
      </div>
    </header>
  )
}
