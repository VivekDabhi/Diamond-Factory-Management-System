import { z } from 'zod'

export const loginSchema = z.object({
  company_code: z.string().min(1, 'auth.companyCodeRequired'),
  username: z.string().min(1, 'auth.usernameRequired'),
  password: z.string().min(1, 'auth.passwordRequired'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
