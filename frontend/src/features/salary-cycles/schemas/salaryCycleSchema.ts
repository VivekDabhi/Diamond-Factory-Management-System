import { z } from 'zod'

export const salaryCycleSchema = z.object({
  department_id: z.number({ message: 'Department is required' }).int().positive('Department is required'),
  from_date: z.string().min(1, 'From date is required'),
  to_date: z.string().min(1, 'To date is required'),
}).refine((d) => d.from_date <= d.to_date, {
  message: 'To date must be on or after from date',
  path: ['to_date'],
})

export type SalaryCycleFormValues = z.infer<typeof salaryCycleSchema>

export const salaryAdjustmentSchema = z.object({
  bonus_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Must be a non-negative number').optional().or(z.literal('')),
  deduction_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Must be a non-negative number').optional().or(z.literal('')),
})

export type SalaryAdjustmentFormValues = z.infer<typeof salaryAdjustmentSchema>
