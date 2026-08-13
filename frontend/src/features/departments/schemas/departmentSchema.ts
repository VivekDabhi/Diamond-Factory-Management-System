import { z } from 'zod'

export const departmentSchema = z.object({
  name:    z.string().min(1, 'departments.nameRequired'),
  name_gu: z.string().min(1, 'departments.nameGuRequired'),
  active:  z.boolean(),
})

export type DepartmentFormValues = z.infer<typeof departmentSchema>
