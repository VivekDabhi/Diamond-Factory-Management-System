import { z } from 'zod'

export const profileSchema = z.object({
  name:       z.string().min(1, 'settings.nameRequired'),
  name_gu:    z.string().min(1, 'settings.nameGuRequired'),
  owner_name: z.string().min(1, 'settings.ownerNameRequired'),
  email:      z.string().email('settings.emailInvalid').or(z.literal('')).optional(),
  mobile:     z.string().min(1, 'settings.mobileRequired'),
  address:    z.string().optional(),
  city:       z.string().min(1, 'settings.cityRequired'),
  state:      z.string().min(1, 'settings.stateRequired'),
  pincode:    z.string().optional(),
  country:    z.string().optional(),
  gst_number: z.string().optional(),
})

export const businessSettingsSchema = z.object({
  currency:             z.string().min(1),
  date_format:          z.string().min(1),
  timezone:             z.string().min(1),
  financial_year_start: z.number().int().min(1).max(12),
  financial_year_end:   z.number().int().min(1).max(12),
  default_language:     z.enum(['gu', 'en']),
  items_per_page:       z.number().int().min(5).max(200),
})

export const payrollSettingsSchema = z.object({
  default_payment_method: z.enum(['cash', 'bank', 'upi']),
  allow_partial_payments: z.boolean(),
})

export const dharmadoSettingsSchema = z.object({
  dharmado_enabled:       z.boolean(),
  dharmado_rounding_base: z.number().int().min(1, 'settings.roundingBaseMin'),
})

export const printSettingsSchema = z.object({
  print_footer:              z.string().optional(),
  authorized_signature_name: z.string().optional(),
  signature_title:           z.string().optional(),
  show_address:              z.boolean(),
  show_gst:                  z.boolean(),
})

export type ProfileFormValues          = z.infer<typeof profileSchema>
export type BusinessSettingsFormValues = z.infer<typeof businessSettingsSchema>
export type PayrollSettingsFormValues  = z.infer<typeof payrollSettingsSchema>
export type DharmadoSettingsFormValues = z.infer<typeof dharmadoSettingsSchema>
export type PrintSettingsFormValues    = z.infer<typeof printSettingsSchema>
