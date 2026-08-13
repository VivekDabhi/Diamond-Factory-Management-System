import { useTranslation } from 'react-i18next'
import type { ReportFilters } from '../types/report.types'

interface Column<T> {
  key: string
  label: string
  sortKey?: string
  render?: (row: T) => React.ReactNode
  className?: string
  footerValue?: string | number
}

interface ReportTableProps<T> {
  columns: Column<T>[]
  data: T[]
  filters: ReportFilters
  onSort: (sort: string, direction: 'asc' | 'desc') => void
  loading?: boolean
  footerLabel?: string
}

export function ReportTable<T extends Record<string, unknown>>({
  columns, data, filters, onSort, loading, footerLabel,
}: ReportTableProps<T>) {
  const { t } = useTranslation()

  const handleSort = (col: Column<T>) => {
    if (!col.sortKey) return
    const newDir = filters.sort === col.sortKey && filters.direction === 'desc' ? 'asc' : 'desc'
    onSort(col.sortKey, newDir)
  }

  const hasFooter = columns.some(c => c.footerValue !== undefined)

  return (
    <div className="overflow-x-auto rounded-md border border-[hsl(var(--border))]">
      <table className="w-full text-sm">
        <thead className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
          <tr>
            {columns.map(col => (
              <th
                key={col.key}
                className={`px-3 py-2 text-left font-medium ${col.sortKey ? 'cursor-pointer select-none hover:text-[hsl(var(--foreground))]' : ''} ${col.className ?? ''}`}
                onClick={() => handleSort(col)}
              >
                {col.label}
                {col.sortKey && filters.sort === col.sortKey && (
                  <span className="ml-1">{filters.direction === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-8 text-center text-[hsl(var(--muted-foreground))]">
                {t('common.loading')}
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-8 text-center text-[hsl(var(--muted-foreground))]">
                {t('common.noRecords')}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={i} className="border-t border-[hsl(var(--border))] hover:bg-[hsl(var(--accent)/0.4)]">
                {columns.map(col => (
                  <td key={col.key} className={`px-3 py-2 ${col.className ?? ''}`}>
                    {col.render ? col.render(row) : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
        {hasFooter && (
          <tfoot className="border-t-2 border-[hsl(var(--border))] bg-[hsl(var(--muted))] font-semibold">
            <tr>
              {columns.map((col, i) => (
                <td key={col.key} className={`px-3 py-2 ${col.className ?? ''}`}>
                  {i === 0 ? (footerLabel ?? t('reports.total')) : col.footerValue !== undefined ? col.footerValue : ''}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
