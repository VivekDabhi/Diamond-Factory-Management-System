import { z } from 'zod'

export const diamondTypeSchema = z.object({
  name:    z.string().min(1, 'diamondTypes.nameRequired'),
  name_gu: z.string().min(1, 'diamondTypes.nameGuRequired'),
  active:  z.boolean(),
})

export type DiamondTypeFormValues = z.infer<typeof diamondTypeSchema>
