import { z } from 'zod'

export const paymentSchema = z.object({
  payment_date:   z.string().min(1),
  amount:         z.string().min(1).refine((v) => Number(v) > 0, { message: 'amount_positive' }),
  payment_method: z.enum(['cash', 'bank', 'upi']),
  notes:          z.string().optional(),
})

export type PaymentFormValues = z.infer<typeof paymentSchema>
