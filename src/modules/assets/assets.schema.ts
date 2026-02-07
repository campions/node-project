import { z } from 'zod';

const statusValues = ['OK', 'WARN', 'ERROR'] as const;

export const assetSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  status: z.enum(statusValues),
  location: z.string(),
  score: z.number().int(),
  updatedAt: z.date(),
  createdAt: z.date()
});

export type Asset = z.infer<typeof assetSchema>;
