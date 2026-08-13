import { z } from 'zod'

export const dailyEntryHeaderSchema = z.object({
  entry_date:      z.string().min(1, 'dailyEntries.entryDateRequired'),
  department_id:   z.string().min(1, 'dailyEntries.departmentRequired'),
  diamond_type_id: z.string().min(1, 'dailyEntries.diamondTypeRequired'),
  notes:           z.string().optional(),
})

export type DailyEntryHeaderValues = z.infer<typeof dailyEntryHeaderSchema>

export const itemUpdateSchema = z.object({
  pieces: z.coerce.number().int().min(1, 'dailyEntries.piecesMin'),
  notes:  z.string().optional(),
})

export const addItemSchema = z.object({
  employee_id: z.number().int().min(1, 'dailyEntries.selectEmployee'),
  pieces:      z.coerce.number().int().min(1, 'dailyEntries.piecesMin'),
  notes:       z.string().optional(),
})

export type ItemUpdateValues = z.infer<typeof itemUpdateSchema>
