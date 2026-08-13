import { z } from 'zod'

export const diamondRateSchema = z.object({
  department_id:   z.string().min(1, 'diamondRates.departmentRequired'),
  diamond_type_id: z.string().min(1, 'diamondRates.diamondTypeRequired'),
  rate:            z.string().min(1, 'diamondRates.rateRequired'),
  effective_from:  z.string().min(1, 'diamondRates.effectiveFromRequired'),
  effective_to:    z.string().optional(),
  active:          z.boolean(),
})

export type DiamondRateFormValues = z.infer<typeof diamondRateSchema>

export const rateReplaceSchema = z.object({
  rate:           z.string().min(1, 'diamondRates.rateRequired'),
  effective_from: z.string().min(1, 'diamondRates.effectiveFromRequired'),
})

export type RateReplaceFormValues = z.infer<typeof rateReplaceSchema>
