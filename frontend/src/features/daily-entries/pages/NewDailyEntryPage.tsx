import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { dailyEntryApi } from '../api/dailyEntryApi'
import { dailyEntryKeys } from '../queryKeys'
import type { EligibleEmployee } from '../types/dailyEntry.types'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { useAppError } from '@/hooks/useAppError'
import { useDebounce } from '@/hooks/useDebounce'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface EmployeeRow {
  employee: EligibleEmployee
  pieces: string
  notes: string
}

export default function NewDailyEntryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const today = new Date()
  const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const [entryDate, setEntryDate] = useState(localToday)
  const [departmentId, setDepartmentId] = useState('')
  const [diamondTypeId, setDiamondTypeId] = useState('')
  const [notes, setNotes] = useState('')
  const [rowOverrides, setRowOverrides] = useState<Map<number, { pieces: string; notes: string }>>(new Map())
  const [tableSearch, setTableSearch] = useState('')
  const [submitError, setSubmitError] = useState('')
  const firstPiecesRef = useRef<HTMLInputElement>(null)

  // Debounce entryDate so the rate query doesn't fire on every intermediate
  // date-picker change event (which causes heavy re-renders blocking the UI)
  const debouncedEntryDate = useDebounce(entryDate, 300)
  const debouncedTableSearch = useDebounce(tableSearch, 200)

  const { data: deptOptions = [] } = useQuery({
    queryKey: departmentKeys.options(),
    queryFn: departmentApi.options,
  })

  const { data: dtOptions = [] } = useQuery({
    queryKey: diamondTypeKeys.options(),
    queryFn: diamondTypeApi.options,
  })

  const deptIdNum = departmentId ? Number(departmentId) : 0
  const dtIdNum = diamondTypeId ? Number(diamondTypeId) : 0
  const canLoadEmployees = deptIdNum > 0 && dtIdNum > 0

  const { data: eligibleEmployees = [], isLoading: loadingEmployees } = useQuery({
    queryKey: ['eligible_for_create', deptIdNum, dtIdNum],
    queryFn: () => dailyEntryApi.eligibleEmployeesForCreate(deptIdNum, dtIdNum),
    enabled: canLoadEmployees,
  })

  const { data: rateData, error: rateError } = useQuery({
    queryKey: ['applicable_rate', deptIdNum, dtIdNum, debouncedEntryDate],
    queryFn: () => dailyEntryApi.applicableRate(deptIdNum, dtIdNum, debouncedEntryDate),
    enabled: canLoadEmployees && !!debouncedEntryDate,
    retry: false,
  })

  const rows: EmployeeRow[] = canLoadEmployees
    ? eligibleEmployees.map((emp) => {
        const ov = rowOverrides.get(emp.id)
        return { employee: emp, pieces: ov?.pieces ?? '', notes: ov?.notes ?? '' }
      })
    : []

  // Focus first pieces input when rows first populate
  const prevRowsLength = useRef(0)
  useEffect(() => {
    if (rows.length > 0 && prevRowsLength.current === 0) {
      setTimeout(() => firstPiecesRef.current?.focus(), 50)
    }
    prevRowsLength.current = rows.length
  }, [rows.length])

const setPieces = useCallback((empId: number, val: string) => {
    setRowOverrides((prev) => {
      const next = new Map(prev)
      const ov = next.get(empId) ?? { pieces: '', notes: '' }
      next.set(empId, { ...ov, pieces: val })
      return next
    })
  }, [])

  const setRowNotes = useCallback((empId: number, val: string) => {
    setRowOverrides((prev) => {
      const next = new Map(prev)
      const ov = next.get(empId) ?? { pieces: '', notes: '' }
      next.set(empId, { ...ov, notes: val })
      return next
    })
  }, [])

  const rate = rateData?.rate ? Number(rateData.rate) : 0
  const hasRate = !!rateData?.rate

  const activeRows = rows.filter((r) => Number(r.pieces) > 0)
  const totalPieces = activeRows.reduce((s, r) => s + Number(r.pieces), 0)
  const estimatedAmount = hasRate ? totalPieces * rate : 0

  const filteredRows = debouncedTableSearch
    ? rows.filter(
        (r) =>
          r.employee.employee_number.toLowerCase().includes(debouncedTableSearch.toLowerCase()) ||
          r.employee.name.toLowerCase().includes(debouncedTableSearch.toLowerCase()),
      )
    : rows

  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof dailyEntryApi.create>[0]) => dailyEntryApi.create(payload),
    onSuccess: (entry) => {
      void qc.invalidateQueries({ queryKey: dailyEntryKeys.lists() })
      navigate(`/daily-entries/${entry.id}`)
    },
    onError: (err) => {
      setSubmitError(resolveMessage(parseAppError(err)))
    },
  })

  const handleSubmit = () => {
    setSubmitError('')
    if (!entryDate)     { setSubmitError(t('dailyEntries.entryDateRequired')); return }
    if (!departmentId)  { setSubmitError(t('dailyEntries.departmentRequired')); return }
    if (!diamondTypeId) { setSubmitError(t('dailyEntries.diamondTypeRequired')); return }
    if (activeRows.length === 0) { setSubmitError(t('dailyEntries.atLeastOneEmployee')); return }
    if (!hasRate)       { setSubmitError(t('dailyEntries.noApplicableRate')); return }

    createMutation.mutate({
      entry_date:      entryDate,
      department_id:   Number(departmentId),
      diamond_type_id: Number(diamondTypeId),
      notes:           notes || undefined,
      items: activeRows.map((r) => ({
        employee_id: r.employee.id,
        pieces:      Number(r.pieces),
        notes:       r.notes || undefined,
      })),
    })
  }

  const noRateError = canLoadEmployees && debouncedEntryDate && !rateData && rateError

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('dailyEntries.add')}</h1>
      </div>

      {/* Header fields */}
      <div className="rounded-lg border p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="entry-date">{t('dailyEntries.entryDate')}</Label>
            <Input
              id="entry-date"
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('dailyEntries.department')}</Label>
            <Select value={departmentId} onValueChange={(val) => { setRowOverrides(new Map()); setDiamondTypeId(''); setDepartmentId(val) }}>
              <SelectTrigger>
                <SelectValue placeholder={t('employees.selectDepartment')} />
              </SelectTrigger>
              <SelectContent>
                {deptOptions.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>{d.name_gu} — {d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('dailyEntries.diamondType')}</Label>
            <Select value={diamondTypeId} onValueChange={setDiamondTypeId}>
              <SelectTrigger>
                <SelectValue placeholder={t('employees.selectDiamondType')} />
              </SelectTrigger>
              <SelectContent>
                {dtOptions.map((dt) => (
                  <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu} — {dt.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">{t('dailyEntries.notes')}</Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('dailyEntries.notesPlaceholder')}
            />
          </div>
        </div>
      </div>

      {/* Rate info / error */}
      {canLoadEmployees && debouncedEntryDate && (
        <div className="flex items-center gap-3">
          {hasRate && (
            <span className="rounded-md bg-[hsl(var(--muted))] px-3 py-1.5 text-sm">
              {t('dailyEntries.ratePreview')}: <strong>₹{Number(rateData!.rate).toFixed(4)}</strong>
            </span>
          )}
          {noRateError && (
            <span className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-1.5 text-sm text-[hsl(var(--destructive))]">
              {t('dailyEntries.noApplicableRate')}
            </span>
          )}
        </div>
      )}

      {/* Employee table */}
      {canLoadEmployees && (
        <>
          <div className="flex items-center justify-between gap-3">
            <Input
              className="max-w-xs"
              placeholder={t('dailyEntries.searchEmployee')}
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
            />
            <div className="flex gap-4 text-sm">
              <span className="text-[hsl(var(--muted-foreground))]">
                {t('dailyEntries.selectedEmployees')}: <strong>{activeRows.length}</strong>
              </span>
              <span className="text-[hsl(var(--muted-foreground))]">
                {t('dailyEntries.totalPieces')}: <strong>{totalPieces}</strong>
              </span>
              {hasRate && (
                <span className="text-[hsl(var(--muted-foreground))]">
                  {t('dailyEntries.estimatedAmount')}: <strong>₹{estimatedAmount.toFixed(2)}</strong>
                </span>
              )}
            </div>
          </div>

          {loadingEmployees ? (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">{t('common.loading')}</p>
          ) : filteredRows.length === 0 ? (
            <p className="rounded-lg border px-4 py-8 text-center text-sm text-[hsl(var(--muted-foreground))]">
              {t('dailyEntries.noEmployeesAvailable')}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-[hsl(var(--muted)/0.5)]">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium w-28">{t('dailyEntries.employeeNumber')}</th>
                    <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.employeeName')}</th>
                    <th className="px-4 py-3 text-left font-medium w-28">{t('dailyEntries.village')}</th>
                    <th className="px-4 py-3 text-left font-medium w-32">{t('dailyEntries.pieces')}</th>
                    <th className="px-4 py-3 text-right font-medium w-28">{t('dailyEntries.ratePreview')}</th>
                    <th className="px-4 py-3 text-right font-medium w-28">{t('dailyEntries.amountPreview')}</th>
                    <th className="px-4 py-3 text-left font-medium">{t('dailyEntries.remarks')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, idx) => {
                    const piecesNum = Number(row.pieces)
                    const amt = hasRate && piecesNum > 0 ? (piecesNum * rate).toFixed(2) : ''
                    return (
                      <tr key={row.employee.id} className="border-t hover:bg-[hsl(var(--muted)/0.2)]">
                        <td className="px-4 py-2 font-medium">{row.employee.employee_number}</td>
                        <td className="px-4 py-2">{row.employee.name}</td>
                        <td className="px-4 py-2 text-[hsl(var(--muted-foreground))]">{row.employee.village ?? '—'}</td>
                        <td className="px-4 py-2">
                          <Input
                            ref={idx === 0 ? firstPiecesRef : undefined}
                            type="number"
                            min="0"
                            className="w-24 h-8 text-center"
                            value={row.pieces}
                            onChange={(e) => setPieces(row.employee.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                const inputs = document.querySelectorAll<HTMLInputElement>('input[data-pieces]')
                                const cur = Array.from(inputs).findIndex((el) => el === e.currentTarget)
                                inputs[cur + 1]?.focus()
                              }
                            }}
                            data-pieces="true"
                          />
                        </td>
                        <td className="px-4 py-2 text-right text-[hsl(var(--muted-foreground))]">
                          {hasRate ? `₹${Number(rateData!.rate).toFixed(4)}` : '—'}
                        </td>
                        <td className="px-4 py-2 text-right font-medium">
                          {amt ? `₹${amt}` : '—'}
                        </td>
                        <td className="px-4 py-2">
                          <Input
                            className="h-8"
                            value={row.notes}
                            onChange={(e) => setRowNotes(row.employee.id, e.target.value)}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {submitError && (
        <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
          {submitError}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate('/daily-entries')}>
          {t('common.cancel')}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={createMutation.isPending || !canLoadEmployees || activeRows.length === 0}
        >
          {createMutation.isPending ? t('common.loading') : t('dailyEntries.saveAll')}
        </Button>
      </div>
    </div>
  )
}
