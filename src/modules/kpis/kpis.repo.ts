import type { Prisma } from '@prisma/client';
import prisma from '../../db/prisma.js';

export type KpiSnapshotCreatePayload = Prisma.KpiSnapshotCreateInput;

async function listLatest(limit = 6) {
  const take = Math.max(1, Math.min(limit, 50));
  return prisma.kpiSnapshot.findMany({
    orderBy: { createdAt: 'desc' },
    take
  });
}

async function createSnapshot(payload: KpiSnapshotCreatePayload) {
  return prisma.kpiSnapshot.create({ data: payload });
}

export const kpisRepo = {
  listLatest,
  createSnapshot
};

export default kpisRepo;
