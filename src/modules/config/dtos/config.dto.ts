import { z } from 'zod';
import { appConfigSchema } from '../config.schema.js';

export const appConfigDtoSchema = z.object({
  id: z.string().uuid(),
  siteName: z.string(),
  language: z.enum(['en', 'ro', 'de']),
  refreshInterval: z.number().int(),
  enableAlerts: z.boolean(),
  threshold: z.number().int(),
  updatedAt: z.string().datetime()
});

export type AppConfigDto = z.infer<typeof appConfigDtoSchema>;

export function mapConfigToDTO(record: unknown): AppConfigDto {
  const config = appConfigSchema.parse(record);
  return appConfigDtoSchema.parse({
    ...config,
    updatedAt: config.updatedAt.toISOString()
  });
}
