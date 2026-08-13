import { z } from 'zod'

export const registerSchema = z
  .object({
    company_name:          z.string().min(1, 'register.companyNameRequired'),
    owner_name:            z.string().min(1, 'register.ownerNameRequired'),
    email:                 z.string().min(1, 'register.emailRequired').email('register.emailInvalid'),
    mobile:                z.string().min(1, 'register.mobileRequired'),
    address:               z.string().optional(),
    city:                  z.string().min(1, 'register.cityRequired'),
    state:                 z.string().min(1, 'register.stateRequired'),
    gst_number:            z.string().optional(),
    full_name:             z.string().min(1, 'register.fullNameRequired'),
    password:              z.string().min(8, 'register.passwordMin'),
    password_confirmation: z.string().min(1, 'register.passwordConfirmationRequired'),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'register.passwordMismatch',
    path: ['password_confirmation'],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
