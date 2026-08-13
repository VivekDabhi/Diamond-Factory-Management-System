import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { employeeApi, employeeKeys } from '../api/employeeApi'
import { employeeSchema } from '../schemas/employeeSchema'
import type { EmployeeFormValues } from '../schemas/employeeSchema'
import type { Employee } from '../types/employee.types'
import { useAppError } from '@/hooks/useAppError'
import { departmentApi, departmentKeys } from '@/features/departments/api/departmentApi'
import { diamondTypeApi, diamondTypeKeys } from '@/features/diamond-types/api/diamondTypeApi'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Props {
  open: boolean
  onClose: () => void
  employee?: Employee
}

export function EmployeeFormDialog({ open, onClose, employee }: Props) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { parseAppError, resolveMessage } = useAppError()

  const { data: deptOptions = [] } = useQuery({
    queryKey: departmentKeys.options(),
    queryFn: departmentApi.options,
    enabled: open,
  })

  const { data: dtOptions = [] } = useQuery({
    queryKey: diamondTypeKeys.options(),
    queryFn: diamondTypeApi.options,
    enabled: open,
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      employee_number: '',
      name: '',
      mobile_number: '',
      village: '',
      department_id: '',
      diamond_type_id: '',
      active: true,
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        employee
          ? {
              employee_number: employee.employee_number,
              name: employee.name,
              mobile_number: employee.mobile_number ?? '',
              village: employee.village ?? '',
              department_id: String(employee.department.id),
              diamond_type_id: String(employee.diamond_type.id),
              active: employee.active,
            }
          : {
              employee_number: '',
              name: '',
              mobile_number: '',
              village: '',
              department_id: '',
              diamond_type_id: '',
              active: true,
            },
      )
    }
  }, [open, employee, reset])

  const mutation = useMutation({
    mutationFn: (values: EmployeeFormValues) =>
      employee ? employeeApi.update(employee.id, values) : employeeApi.create(values),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: employeeKeys.lists() })
      onClose()
    },
    onError: (err) => {
      const appError = parseAppError(err)
      setError('root', { message: resolveMessage(appError) })
    },
  })

  const onSubmit = (values: EmployeeFormValues) => mutation.mutate(values)

  const deptId = useWatch({ control, name: 'department_id' })
  const dtId   = useWatch({ control, name: 'diamond_type_id' })

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{employee ? t('employees.edit') : t('employees.add')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="emp-number">{t('employees.employeeNumber')}</Label>
              <Input id="emp-number" {...register('employee_number')} />
              {errors.employee_number && (
                <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.employee_number.message ?? '')}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="emp-name">{t('employees.name')}</Label>
              <Input id="emp-name" {...register('name')} />
              {errors.name && (
                <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.name.message ?? '')}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="emp-mobile">{t('employees.mobileNumber')}</Label>
              <Input id="emp-mobile" {...register('mobile_number')} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="emp-village">{t('employees.village')}</Label>
              <Input id="emp-village" {...register('village')} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('employees.department')}</Label>
            <Select value={deptId} onValueChange={(v) => setValue('department_id', v, { shouldValidate: true })}>
              <SelectTrigger>
                <SelectValue placeholder={t('employees.selectDepartment')} />
              </SelectTrigger>
              <SelectContent>
                {deptOptions.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>{d.name_gu} — {d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department_id && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.department_id.message ?? '')}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t('employees.diamondType')}</Label>
            <Select value={dtId} onValueChange={(v) => setValue('diamond_type_id', v, { shouldValidate: true })}>
              <SelectTrigger>
                <SelectValue placeholder={t('employees.selectDiamondType')} />
              </SelectTrigger>
              <SelectContent>
                {dtOptions.map((dt) => (
                  <SelectItem key={dt.id} value={String(dt.id)}>{dt.name_gu} — {dt.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.diamond_type_id && (
              <p className="text-xs text-[hsl(var(--destructive))]">{t(errors.diamond_type_id.message ?? '')}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input id="emp-active" type="checkbox" {...register('active')} className="h-4 w-4" />
            <Label htmlFor="emp-active">{t('common.active')}</Label>
          </div>

          {errors.root && (
            <p className="rounded-md bg-[hsl(var(--destructive)/0.1)] px-3 py-2 text-sm text-[hsl(var(--destructive))]">
              {errors.root.message}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" disabled={isSubmitting}>{t('common.save')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
