import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { PaginationMeta } from '@/types/api.types'

interface ReportPaginationProps {
  meta: PaginationMeta
  onPageChange: (page: number) => void
}

export function ReportPagination({ meta, onPageChange }: ReportPaginationProps) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-between text-sm text-[hsl(var(--muted-foreground))] print:hidden">
      <span>{t('common.page')} {meta.current_page} / {meta.total_pages} ({meta.total_count})</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={meta.current_page <= 1} onClick={() => onPageChange(meta.current_page - 1)}>
          {t('common.previous')}
        </Button>
        <Button variant="outline" size="sm" disabled={meta.current_page >= meta.total_pages} onClick={() => onPageChange(meta.current_page + 1)}>
          {t('common.next')}
        </Button>
      </div>
    </div>
  )
}
