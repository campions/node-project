import { z } from 'zod';

export const languageValues = ['en', 'ro', 'de'] as const;

export const appConfigSchema = z.object({
  id: z.string().uuid(),
  siteName: z.string(),
  language: z.enum(languageValues),
  refreshInterval: z.number().int(),
  enableAlerts: z.boolean(),
  threshold: z.number().int(),
  updatedAt: z.date()
});

export type AppConfig = z.infer<typeof appConfigSchema>;
