import type { Prisma } from '@prisma/client';
import prisma from '../../db/prisma.js';

export type AppConfigUpdatePayload = Prisma.AppConfigUpdateInput;

async function get() {
  return prisma.appConfig.findFirst({
    orderBy: { updatedAt: 'desc' }
  });
}

async function update(payload: AppConfigUpdatePayload) {
  const current = await get();

  if (!current) {
    throw new Error('Application configuration not found');
  }

  return prisma.appConfig.update({
    where: { id: current.id },
    data: payload
  });
}

export const configRepo = {
  get,
  update
};

export default configRepo;
