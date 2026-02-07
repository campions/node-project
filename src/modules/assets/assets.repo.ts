import type { Prisma, Status } from '@prisma/client';
import prisma from '../../db/prisma.js';

export type AssetSortKey = 'name' | 'status' | 'score' | 'updatedAt' | 'createdAt' | 'location';
export type SortDirection = Prisma.SortOrder;

export interface AssetListFilter {
  status?: Status;
  location?: string;
  search?: string;
}

export interface AssetListParams {
  filter?: AssetListFilter;
  sortKey?: AssetSortKey;
  sortDir?: SortDirection;
  limit?: number;
  offset?: number;
}

export type AssetCreatePayload = Prisma.AssetCreateInput;
export type AssetUpdatePayload = Prisma.AssetUpdateInput;

function buildWhere(filter: AssetListFilter = {}): Prisma.AssetWhereInput {
  const where: Prisma.AssetWhereInput = {};

  if (filter.status) {
    where.status = filter.status;
  }

  if (filter.location) {
    where.location = filter.location;
  }

  if (filter.search?.trim()) {
    const term = filter.search.trim();
    const orConditions: Prisma.AssetWhereInput[] = [
      { name: { contains: term, mode: 'insensitive' } },
      { location: { contains: term, mode: 'insensitive' } }
    ];

    const normalizedStatus = term.toUpperCase();
    if ((['OK', 'WARN', 'ERROR'] as const).includes(normalizedStatus as Status)) {
      orConditions.push({ status: normalizedStatus as Status });
    }

    where.OR = orConditions;
  }

  return where;
}

function buildOrder(sortKey: AssetSortKey, sortDir: SortDirection): Prisma.AssetOrderByWithRelationInput {
  return { [sortKey]: sortDir } as Prisma.AssetOrderByWithRelationInput;
}

async function list(params: AssetListParams = {}) {
  const {
    filter,
    sortKey = 'updatedAt',
    sortDir = 'desc',
    limit = 50,
    offset = 0
  } = params;

  const take = Math.max(1, Math.min(limit, 500));
  const skip = Math.max(0, offset);

  return prisma.asset.findMany({
    where: buildWhere(filter),
    orderBy: buildOrder(sortKey, sortDir),
    take,
    skip
  });
}

async function getById(id: string) {
  return prisma.asset.findUnique({ where: { id } });
}

async function create(payload: AssetCreatePayload) {
  return prisma.asset.create({ data: payload });
}

async function updateRecord(id: string, patch: AssetUpdatePayload) {
  return prisma.asset.update({ where: { id }, data: patch });
}

async function deleteRecord(id: string) {
  return prisma.asset.delete({ where: { id } });
}

async function count(filter?: AssetListFilter) {
  return prisma.asset.count({ where: buildWhere(filter) });
}

export const assetsRepo = {
  list,
  getById,
  update: updateRecord,
  create,
  delete: deleteRecord,
  count
};

export default assetsRepo;
