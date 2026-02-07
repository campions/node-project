import { z } from 'zod';

export const kpiSchema = z.object({
  id: z.string().uuid(),
  label: z.string(),
  value: z.string(),
  delta: z.number().int().nullable(),
  unit: z.string().nullable(),
  createdAt: z.date()
});

export type KpiSnapshot = z.infer<typeof kpiSchema>;
