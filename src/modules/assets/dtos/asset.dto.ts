import { z } from 'zod';
import { assetSchema } from '../assets.schema.js';

export const assetDtoSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  status: z.enum(['OK', 'WARN', 'ERROR']),
  location: z.string(),
  score: z.number().int(),
  updatedAt: z.string().datetime(),
  createdAt: z.string().datetime()
});

export type AssetDto = z.infer<typeof assetDtoSchema>;

export function mapAssetToDTO(record: unknown): AssetDto {
  const asset = assetSchema.parse(record);
  return assetDtoSchema.parse({
    ...asset,
    updatedAt: asset.updatedAt.toISOString(),
    createdAt: asset.createdAt.toISOString()
  });
}
