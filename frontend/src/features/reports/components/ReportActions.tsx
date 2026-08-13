import { useTranslation } from 'react-i18next'
import { Printer, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ReportActionsProps {
  onExportCsv?: () => void
}

export function ReportActions({ onExportCsv }: ReportActionsProps) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-2 print:hidden">
      {onExportCsv && (
        <Button variant="outline" size="sm" onClick={onExportCsv}>
          <Download className="mr-1 h-4 w-4" />
          {t('reports.exportCsv')}
        </Button>
      )}
      <Button variant="outline" size="sm" onClick={() => window.print()}>
        <Printer className="mr-1 h-4 w-4" />
        {t('reports.print')}
      </Button>
    </div>
  )
}
