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
import { listKpis, createKpiSnapshot, type KpiSnapshotCreateInput } from '../modules/kpis/index.js';
import { getAppConfig, updateAppConfig, type ConfigUpdateInput } from '../modules/config/index.js';
import { appInfo } from '../config/env.js';
import { NotFoundError } from '../utils/errors.js';

type AssetFilterOptions = NonNullable<AssetListOptions['filter']>;

interface AssetsQueryArgs {
  filter?: {
    q?: string | null;
    status?: AssetFilterOptions['status'] | null;
    location?: string | null;
  } | null;
  sortKey?: AssetListOptions['sortKey'];
  sortDir?: AssetListOptions['sortDir'];
  limit?: number | null;
  offset?: number | null;
}

function buildAssetOptions(args: AssetsQueryArgs = {}): AssetListOptions {
  const filterInput = args.filter ?? undefined;
  let filter: AssetFilterOptions | undefined;

  if (filterInput && (filterInput.q || filterInput.status || filterInput.location)) {
    filter = {
      search: filterInput.q ?? undefined,
      status: filterInput.status ?? undefined,
      location: filterInput.location ?? undefined
    };
  }

  return {
    filter,
    sortKey: args.sortKey ?? 'updatedAt',
    sortDir: args.sortDir ?? 'desc',
    limit: args.limit ?? 20,
    offset: args.offset ?? 0
  };
}

export const resolvers = {
  Query: {
    health: () => ({
      status: 'ok',
      service: appInfo.name,
      version: appInfo.version,
      timestamp: new Date().toISOString()
    }),
    assets: async (_parent: unknown, args: AssetsQueryArgs) => {
      return listAssetsWithMeta(buildAssetOptions(args));
    },
    asset: async (_parent: unknown, args: { id: string }) => {
      const asset = await getAssetById(args.id);
      return asset ?? null;
    },
    kpis: async (_parent: unknown, args: { limit?: number | null }) => {
      const records = await listKpis(args.limit ?? undefined);
      return records;
    },
    config: async () => {
      return getAppConfig();
    }
  },
  Mutation: {
    createAsset: async (_parent: unknown, args: { input: AssetCreateInput }) => {
      return createAsset(args.input);
    },
    updateAsset: async (_parent: unknown, args: { id: string; patch: AssetUpdateInput }) => {
      return updateAsset(args.id, args.patch);
    },
    deleteAsset: async (_parent: unknown, args: { id: string }) => {
      const asset = await getAssetById(args.id);
      if (!asset) {
        throw new NotFoundError('Asset not found');
      }
      await deleteAsset(args.id);
      return true;
    },
    updateConfig: async (_parent: unknown, args: { patch: ConfigUpdateInput }) => {
      return updateAppConfig(args.patch);
    },
    createKpiSnapshot: async (_parent: unknown, args: { input: KpiSnapshotCreateInput }) => {
      return createKpiSnapshot(args.input);
    }
  }
};
