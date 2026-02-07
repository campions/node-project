import { Router } from 'express';
import { z } from 'zod';
import { Status } from '@prisma/client';
import {
  listAssetsWithMeta,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
  type AssetListOptions,
  type AssetCreateInput,
  type AssetUpdateInput
} from '../modules/assets/index.js';
import { NotFoundError } from '../utils/errors.js';

const assetsRouter = Router();

const listQuerySchema = z.object({
  q: z.string().trim().min(1).optional(),
  sortKey: z.enum(['name', 'status', 'updatedAt', 'score']).optional(),
  sortDir: z.enum(['asc', 'desc']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0)
});

const assetMutationSchema = z.object({
  name: z.string().min(2),
  status: z.nativeEnum(Status),
  location: z.string().min(1),
  score: z.coerce.number().int().min(0).max(100)
});

const createSchema = assetMutationSchema;
const updateSchema = assetMutationSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required'
  });

function buildListOptions(query: z.infer<typeof listQuerySchema>): AssetListOptions {
  const filter: NonNullable<AssetListOptions['filter']> = {};

  if (query.q) {
    filter.search = query.q;
  }

  return {
    filter: Object.keys(filter).length ? filter : undefined,
    sortKey: query.sortKey,
    sortDir: query.sortDir,
    limit: query.limit,
    offset: query.offset
  };
}

assetsRouter.get('/assets', async (req, res, next) => {
  try {
    const parsedQuery = listQuerySchema.parse(req.query);
    const options = buildListOptions(parsedQuery);
    const result = await listAssetsWithMeta(options);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

assetsRouter.get('/assets/:id', async (req, res, next) => {
  try {
    const asset = await getAssetById(req.params.id);
    if (!asset) {
      throw new NotFoundError('Asset not found');
    }
    res.json(asset);
  } catch (error) {
    next(error);
  }
});

assetsRouter.post('/assets', async (req, res, next) => {
  try {
    const payload = createSchema.parse(req.body) as AssetCreateInput;
    const asset = await createAsset(payload);
    res.status(201).json(asset);
  } catch (error) {
    next(error);
  }
});

assetsRouter.patch('/assets/:id', async (req, res, next) => {
  try {
    const payload = updateSchema.parse(req.body) as AssetUpdateInput;
    const asset = await updateAsset(req.params.id, payload);
    res.json(asset);
  } catch (error) {
    next(error);
  }
});

assetsRouter.delete('/assets/:id', async (req, res, next) => {
  try {
    const asset = await getAssetById(req.params.id);
    if (!asset) {
      throw new NotFoundError('Asset not found');
    }
    await deleteAsset(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default assetsRouter;
