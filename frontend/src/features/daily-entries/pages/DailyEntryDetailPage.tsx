import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Pencil, Printer, Lock } from 'lucide-react'
import { dailyEntryApi } from '../api/dailyEntryApi'
import { dailyEntryKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export default function DailyEntryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const entryId = Number(id)
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: entry, isLoading, isError, error } = useQuery({
    queryKey: dailyEntryKeys.detail(entryId),
    queryFn: () => dailyEntryApi.get(entryId),
    enabled: !!entryId,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!entry) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{t('dailyEntries.title')} — {entry.entry_date}</h1>
          {entry.locked ? (
            <Badge variant="secondary" className="gap-1">
              <Lock className="h-3 w-3" />
              {t('dailyEntries.locked')}
            </Badge>
          ) : (
            <Badge variant="success">{t('dailyEntries.editable')}</Badge>
          )}
        </div>
        <div className="flex gap-2">
          {!entry.locked && (
            <Button size="sm" variant="outline" asChild>
              <Link to={`/daily-entries/${entry.id}/edit`}>
                <Pencil className="h-4 w-4" />
                {t('common.edit')}
              </Link>
            </Button>
          )}
          <Button size="sm" variant="outline" asChild>
            <Link to={`/daily-entries/${entry.id}/print`}>
              <Printer className="h-4 w-4" />
              {t('dailyEntries.print')}
            </Link>
          </Button>
        </div>
      </div>

      {/* Info */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border p-3">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.department')}</p>
          <p className="mt-1 font-medium">{entry.department.name_gu}</p>
        </div>
        <div className="rounded-lg border p-3">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.diamondType')}</p>
          <p className="mt-1 font-medium">{entry.diamond_type.name_gu}</p>
        </div>
        <div className="rounded-lg border p-3">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.createdBy')}</p>
          <p className="mt-1 font-medium">{entry.created_by.name}</p>
        </div>
        {entry.notes && (
          <div className="rounded-lg border p-3">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.notes')}</p>
            <p className="mt-1 font-medium">{entry.notes}</p>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.totalEmployees')}</p>
            <p className="mt-1 text-2xl font-bold">{entry.summary.total_employees}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.totalPieces')}</p>
            <p className="mt-1 text-2xl font-bold">{entry.summary.total_pieces}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('dailyEntries.totalAmount')}</p>
            <p className="mt-1 text-2xl font-bold">₹{Number(entry.summary.total_amount).toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Items table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.employeeNumber')}</th>
              <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.employeeName')}</th>
              <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.village')}</th>
              <th className="px-4 py-3 text-right font-medium">{t('dailyEntries.pieces')}</th>
              <th className="px-4 py-3 text-right font-medium">{t('dailyEntries.rate')}</th>
              <th className="px-4 py-3 text-right font-medium">{t('dailyEntries.amount')}</th>
              <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.remarks')}</th>
            </tr>
          </thead>
          <tbody>
            {entry.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">
                  {t('common.noRecords')}
                </td>
              </tr>
            ) : (
              entry.items.map((item) => (
                <tr key={item.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                  <td className="px-4 py-3 font-medium">{item.employee.employee_number}</td>
                  <td className="px-4 py-3">{item.employee.name}</td>
                  <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{item.employee.village ?? '—'}</td>
                  <td className="px-4 py-3 text-right">{item.pieces}</td>
                  <td className="px-4 py-3 text-right">₹{Number(item.rate).toFixed(4)}</td>
                  <td className="px-4 py-3 text-right font-medium">₹{Number(item.amount).toFixed(2)}</td>
                  <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{item.notes ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
