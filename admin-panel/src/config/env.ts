import { z } from 'zod'

const schema = z.object({
  VITE_API_BASE_URL: z.string().min(1),
})

const parsed = schema.safeParse(import.meta.env)
if (!parsed.success) throw new Error('Missing VITE_API_BASE_URL')

export const env = { apiBaseUrl: parsed.data.VITE_API_BASE_URL } as const
