import { z } from 'zod'

export const employeeSchema = z.object({
  employee_number:  z.string().min(1, 'employees.employeeNumberRequired'),
  name:             z.string().min(1, 'employees.nameRequired'),
  mobile_number:    z.string().optional(),
  village:          z.string().optional(),
  department_id:    z.string().min(1, 'employees.departmentRequired'),
  diamond_type_id:  z.string().min(1, 'employees.diamondTypeRequired'),
  active:           z.boolean(),
})

export type EmployeeFormValues = z.infer<typeof employeeSchema>
