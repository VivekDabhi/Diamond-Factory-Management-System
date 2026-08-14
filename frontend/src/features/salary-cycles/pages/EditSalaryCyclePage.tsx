import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { salaryCycleApi } from '../api/salaryCycleApi'
import { salaryCycleKeys } from '../queryKeys'
import type { SalaryDetail, UpdateSalaryDetailRequest } from '../types/salaryCycle.types'
import { useAppError } from '@/hooks/useAppError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

const fmt = (v: string | number) => `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
const toNum = (v: string) => (v === '' ? 0 : Math.max(0, Number(v) || 0))

function statusVariant(s: string): 'default' | 'secondary' | 'success' | 'destructive' {
  if (s === 'finalized' || s === 'paid') return 'success'
  if (s === 'cancelled') return 'destructive'
  return 'secondary'
}

interface EditRowState {
  bonus_amount: string
  deduction_amount: string
  dharmado_amount: string
}

function calcNet(det: SalaryDetail, state: EditRowState): number {
  const gross    = Number(det.gross_salary)
  const advance  = Number(det.advance_amount)
  const bonus    = toNum(state.bonus_amount)
  const deduct   = toNum(state.deduction_amount)
  const dharmado = toNum(state.dharmado_amount)
  return Math.max(0, gross + bonus - deduct - advance - dharmado)
}

export default function EditSalaryCyclePage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editState, setEditState] = useState<EditRowState>({ bonus_amount: '', deduction_amount: '', dharmado_amount: '' })
  const [rowError, setRowError] = useState<string | null>(null)

  const { data: cycle, isLoading, isError, error } = useQuery({
    queryKey: salaryCycleKeys.detail(Number(id)),
    queryFn: () => salaryCycleApi.get(Number(id)),
    enabled: !!id,
  })

  const updateMutation = useMutation({
    mutationFn: ({ detailId, payload }: { detailId: number; payload: UpdateSalaryDetailRequest }) =>
      salaryCycleApi.updateDetail(Number(id), detailId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: salaryCycleKeys.detail(Number(id)) })
      void qc.invalidateQueries({ queryKey: salaryCycleKeys.lists() })
      setEditingId(null)
      setRowError(null)
    },
    onError: (err) => {
      setRowError(resolveMessage(parseAppError(err)))
    },
  })

  if (isLoading) return <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
  if (isError) return <p className="text-sm text-[hsl(var(--destructive))]">{resolveMessage(parseAppError(error))}</p>
  if (!cycle) return null

  const startEdit = (det: SalaryDetail) => {
    setEditingId(det.id)
    setEditState({
      bonus_amount:     det.bonus_amount     === '0.0' ? '' : det.bonus_amount,
      deduction_amount: det.deduction_amount === '0.0' ? '' : det.deduction_amount,
      dharmado_amount:  det.dharmado_amount  === '0.0' ? '' : det.dharmado_amount,
    })
    setRowError(null)
  }

  const saveEdit = (det: SalaryDetail) => {
    const dharmado = toNum(editState.dharmado_amount)
    const salaryBeforeDharmado =
      Number(det.gross_salary) + toNum(editState.bonus_amount) -
      toNum(editState.deduction_amount) - Number(det.advance_amount)

    if (dharmado > salaryBeforeDharmado) {
      setRowError(t('errors.invalid_salary_adjustment'))
      return
    }

    updateMutation.mutate({
      detailId: det.id,
      payload: {
        bonus_amount:     editState.bonus_amount     || '0',
        deduction_amount: editState.deduction_amount || '0',
        dharmado_amount:  editState.dharmado_amount  || '0',
      },
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t('salaryCycles.editDetail')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            {cycle.department?.name_gu} · {cycle.from_date} — {cycle.to_date}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={statusVariant(cycle.status)}>{t(`salaryCycles.status_${cycle.status}`)}</Badge>
          <Button variant="outline" size="sm" onClick={() => navigate(`/salary-cycles/${cycle.id}`)}>
            {t('common.cancel')}
          </Button>
        </div>
      </div>

      {!cycle.editable && (
        <p className="rounded-md bg-[hsl(var(--muted))] px-3 py-2 text-sm text-[hsl(var(--muted-foreground))]">
          {t('salaryCycles.notEditable')}
        </p>
      )}

      {rowError && (
        <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">{rowError}</p>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted)/0.5)]">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empNo')}</th>
              <th className="px-3 py-2 text-left font-medium">{t('salaryCycles.empName')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.grossSalary')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.advanceDeduction')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.bonusAmount')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.deductionAmount')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.dharmado')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('salaryCycles.netSalary')}</th>
              {cycle.editable && <th className="px-3 py-2 text-left font-medium">{t('common.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {cycle.salary_details.length === 0 ? (
              <tr><td colSpan={9} className="px-3 py-6 text-center text-[hsl(var(--muted-foreground))]">{t('common.noRecords')}</td></tr>
            ) : cycle.salary_details.map((det) => {
              const isEditing = editingId === det.id
              const previewNet = isEditing ? calcNet(det, editState) : null
              return (
                <tr key={det.id} className="border-t hover:bg-[hsl(var(--muted)/0.3)]">
                  <td className="px-3 py-2">{det.employee.employee_number}</td>
                  <td className="px-3 py-2">{det.employee.name}</td>
                  <td className="px-3 py-2 text-right">{fmt(det.gross_salary)}</td>
                  <td className="px-3 py-2 text-right">{fmt(det.advance_amount)}</td>
                  <td className="px-3 py-2 text-right">
                    {isEditing ? (
                      <Input
                        type="number" step="0.01" min="0" className="w-24 text-right"
                        value={editState.bonus_amount}
                        onChange={(e) => setEditState((s) => ({ ...s, bonus_amount: e.target.value }))}
                      />
                    ) : fmt(det.bonus_amount)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {isEditing ? (
                      <Input
                        type="number" step="0.01" min="0" className="w-24 text-right"
                        value={editState.deduction_amount}
                        onChange={(e) => setEditState((s) => ({ ...s, deduction_amount: e.target.value }))}
                      />
                    ) : fmt(det.deduction_amount)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {isEditing ? (
                      <Input
                        type="number" step="0.01" min="0" className="w-24 text-right"
                        placeholder="0"
                        value={editState.dharmado_amount}
                        onChange={(e) => setEditState((s) => ({ ...s, dharmado_amount: e.target.value }))}
                      />
                    ) : fmt(det.dharmado_amount)}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold">
                    {isEditing ? (
                      <span className="text-[hsl(var(--primary))]">{fmt(previewNet!)}</span>
                    ) : fmt(det.net_salary)}
                  </td>
                  {cycle.editable && (
                    <td className="px-3 py-2">
                      {isEditing ? (
                        <div className="flex gap-1">
                          <Button size="sm" onClick={() => saveEdit(det)} disabled={updateMutation.isPending}>
                            {t('common.save')}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => { setEditingId(null); setRowError(null) }}>
                            {t('common.cancel')}
                          </Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => startEdit(det)} disabled={editingId !== null}>
                          {t('common.edit')}
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
