import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Printer } from 'lucide-react'
import { salaryCycleApi } from '../api/salaryCycleApi'
import { salaryCycleKeys } from '../queryKeys'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

interface PrintDetail {
  employee_number: string
  name: string
  village: string | null
  total_pieces: number
  gross_salary: string
  advance_amount: string
  bonus_amount: string
  deduction_amount: string
  salary_before_dharmado: string
  dharmado_amount: string
  net_salary: string
}

interface PrintData {
  print_generated_at: string
  company: { name: string; name_gu: string }
  salary_cycle: {
    id: number
    from_date: string
    to_date: string
    status: string
    generated_at: string | null
    department: { id: number; name: string; name_gu: string } | null
    created_by: { id: number; name: string }
  }
  dharmado_config: { enabled: boolean; rounding_base: number }
  salary_details: PrintDetail[]
  summary: {
    employee_count: number
    total_pieces: number
    gross_salary: string
    advance_amount: string
    bonus_amount: string
    deduction_amount: string
    dharmado_amount: string
    net_salary: string
  }
}

export default function SalaryCyclePrintPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const { parseAppError, resolveMessage } = useAppError()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: salaryCycleKeys.printSummary(Number(id)),
    queryFn: () => salaryCycleApi.printSummary(Number(id)),
    enabled: !!id,
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!data) return null

  const p = data as PrintData
  const s = p.summary

  return (
    <div className="flex flex-col gap-4 p-4 print:p-0">
      <div className="flex justify-end print:hidden">
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-1" />{t('salaryCycles.print')}
        </Button>
      </div>

      <div className="text-center">
        <h1 className="text-xl font-bold">{p.company.name_gu}</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">{p.company.name}</p>
        <h2 className="mt-2 text-lg font-semibold">{t('salaryCycles.printTitle')}</h2>
        <p className="text-sm">{p.salary_cycle.department?.name_gu} · {p.salary_cycle.from_date} — {p.salary_cycle.to_date}</p>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">{t('common.status')}: {t(`salaryCycles.status_${p.salary_cycle.status}`)}</p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empNo')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empName')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.village')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.totalPieces')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.grossSalary')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.advanceDeduction')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.dharmado')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.netSalary')}</th>
            </tr>
          </thead>
          <tbody>
            {p.salary_details.map((d, i) => (
              <tr key={i} className="border-t">
                <td className="px-3 py-2">{d.employee_number}</td>
                <td className="px-3 py-2">{d.name}</td>
                <td className="px-3 py-2 text-[hsl(var(--muted-foreground))]">{d.village ?? '—'}</td>
                <td className="px-3 py-2 text-right">{d.total_pieces}</td>
                <td className="px-3 py-2 text-right">{fmt(d.gross_salary)}</td>
                <td className="px-3 py-2 text-right">{fmt(d.advance_amount)}</td>
                <td className="px-3 py-2 text-right">{fmt(d.dharmado_amount)}</td>
                <td className="px-3 py-2 text-right font-semibold">{fmt(d.net_salary)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 font-semibold">
            <tr>
              <td colSpan={3} className="px-3 py-2">{t('salaryCycles.total')} ({s.employee_count})</td>
              <td className="px-3 py-2 text-right">{s.total_pieces}</td>
              <td className="px-3 py-2 text-right">{fmt(s.gross_salary)}</td>
              <td className="px-3 py-2 text-right">{fmt(s.advance_amount)}</td>
              <td className="px-3 py-2 text-right">{fmt(s.dharmado_amount)}</td>
              <td className="px-3 py-2 text-right">{fmt(s.net_salary)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex justify-between text-xs text-[hsl(var(--muted-foreground))] print:mt-4">
        <span>{t('salaryCycles.createdBy')}: {p.salary_cycle.created_by.name}</span>
        {p.salary_cycle.generated_at && (
          <span>{t('salaryCycles.generatedAt')}: {new Date(p.salary_cycle.generated_at).toLocaleDateString()}</span>
        )}
        <span>{t('salaryCycles.printGeneratedAt')}: {new Date(p.print_generated_at).toLocaleString()}</span>
      </div>
    </div>
  )
}
