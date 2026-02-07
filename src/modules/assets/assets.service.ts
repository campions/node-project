import { Status } from '@prisma/client';
import { z } from 'zod';
import assetsRepo, {
  type AssetListParams,
  type AssetSortKey,
  type SortDirection
} from './assets.repo.js';
import { type AssetDto, mapAssetToDTO } from './dtos/asset.dto.js';

const sortKeys = ['name', 'status', 'score', 'updatedAt', 'createdAt', 'location'] as const;
const sortDirections = ['asc', 'desc'] as const;

export const assetListParamsSchema = z
  .object({
    filter: z
      .object({
        status: z.nativeEnum(Status).optional(),
        location: z.string().min(1).optional(),
        search: z.string().trim().min(1).optional()
      })
      .optional(),
    sortKey: z.enum(sortKeys).optional(),
    sortDir: z.enum(sortDirections).optional(),
    limit: z.number().int().min(1).max(500).optional(),
    offset: z.number().int().min(0).optional()
  })
  .default({});

export const assetMutationSchema = z.object({
  name: z.string().min(2),
  status: z.nativeEnum(Status),
  location: z.string().min(1),
  score: z.number().int().min(0).max(100)
});

export const assetCreateSchema = assetMutationSchema;

export const assetUpdateSchema = assetMutationSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Update payload must include at least one property'
  });

export type AssetListOptions = z.infer<typeof assetListParamsSchema>;
export type AssetCreateInput = z.infer<typeof assetCreateSchema>;
export type AssetUpdateInput = z.infer<typeof assetUpdateSchema>;

function mapListParams(rawParams?: AssetListOptions): AssetListParams {
  const parsed = assetListParamsSchema.parse(rawParams ?? {});

  return {
    filter: parsed.filter,
    sortKey: (parsed.sortKey ?? 'updatedAt') as AssetSortKey,
    sortDir: (parsed.sortDir ?? 'desc') as SortDirection,
    limit: parsed.limit ?? 50,
    offset: parsed.offset ?? 0
  };
}

export async function listAssets(params?: AssetListOptions): Promise<AssetDto[]> {
  const normalizedParams = mapListParams(params);
  const records = await assetsRepo.list(normalizedParams);
  return records.map(mapAssetToDTO);
}

export async function listAssetsWithMeta(params?: AssetListOptions) {
  const normalizedParams = mapListParams(params);
  const [records, total] = await Promise.all([
    assetsRepo.list(normalizedParams),
    assetsRepo.count(normalizedParams.filter)
  ]);

  return {
    items: records.map(mapAssetToDTO),
    total,
    limit: normalizedParams.limit ?? 50,
    offset: normalizedParams.offset ?? 0
  };
}

export async function getAssetById(id: string): Promise<AssetDto | null> {
  const record = await assetsRepo.getById(id);
  return record ? mapAssetToDTO(record) : null;
}

export async function createAsset(payload: AssetCreateInput): Promise<AssetDto> {
  const data = assetCreateSchema.parse(payload);
  const record = await assetsRepo.create(data);
  return mapAssetToDTO(record);
}

export async function updateAsset(id: string, patch: AssetUpdateInput): Promise<AssetDto> {
  const data = assetUpdateSchema.parse(patch);
  const record = await assetsRepo.update(id, data);
  return mapAssetToDTO(record);
}

export async function deleteAsset(id: string): Promise<void> {
  await assetsRepo.delete(id);
}
