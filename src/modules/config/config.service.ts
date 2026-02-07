import { z } from 'zod';
import configRepo from './config.repo.js';
import { languageValues, appConfigSchema, type AppConfig } from './config.schema.js';
import { mapConfigToDTO, type AppConfigDto } from './dtos/config.dto.js';
import { NotFoundError } from '../../utils/errors.js';

const configUpdateSchema = z
  .object({
    siteName: z.string().min(3).optional(),
    language: z.enum(languageValues).optional(),
    refreshInterval: z.number().int().min(5).max(300).optional(),
    enableAlerts: z.boolean().optional(),
    threshold: z.number().int().min(0).max(100).optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Update payload must include at least one property'
  });

export type ConfigUpdateInput = z.infer<typeof configUpdateSchema>;

export async function getAppConfig(): Promise<AppConfigDto> {
  const config = await configRepo.get();

  if (!config) {
    throw new NotFoundError('Application configuration has not been seeded');
  }

  return mapConfigToDTO(config);
}

export async function updateAppConfig(patch: ConfigUpdateInput): Promise<AppConfigDto> {
  const data = configUpdateSchema.parse(patch);
  const updated = await configRepo.update(data);
  return mapConfigToDTO(updated);
}

export function validateConfig(input: unknown): AppConfig {
  return appConfigSchema.parse(input);
}
