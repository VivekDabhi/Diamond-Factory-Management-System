import { z } from 'zod'

export const createSalaryAdvanceSchema = z.object({
  employee_id:  z.number().positive('Employee is required'),
  amount:       z.string().min(1, 'Amount is required').refine((v) => Number(v) > 0, 'Amount must be greater than 0'),
  advance_date: z.string().min(1, 'Advance date is required'),
  notes:        z.string().optional(),
})

export const updateSalaryAdvanceSchema = z.object({
  amount:       z.string().min(1, 'Amount is required').refine((v) => Number(v) > 0, 'Amount must be greater than 0'),
  advance_date: z.string().min(1, 'Advance date is required'),
  notes:        z.string().optional(),
})

export type CreateSalaryAdvanceFormValues = z.infer<typeof createSalaryAdvanceSchema>
export type UpdateSalaryAdvanceFormValues = z.infer<typeof updateSalaryAdvanceSchema>
