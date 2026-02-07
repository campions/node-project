import prisma from '../../src/db/prisma.js';
import { Status } from '@prisma/client';

export async function resetDatabase() {
  await prisma.$transaction([
    prisma.asset.deleteMany(),
    prisma.kpiSnapshot.deleteMany(),
    prisma.appConfig.deleteMany()
  ]);

  await prisma.appConfig.create({
    data: {
      siteName: 'Ops Control Center',
      language: 'en',
      refreshInterval: 30,
      enableAlerts: true,
      threshold: 75
    }
  });
}

export async function createTestAsset(overrides: Partial<{ name: string; status: Status; location: string; score: number }> = {}) {
  return prisma.asset.create({
    data: {
      name: overrides.name ?? `Asset-${Math.random().toString(16).slice(2, 8)}`,
      status: overrides.status ?? Status.OK,
      location: overrides.location ?? 'us-east-1',
      score: overrides.score ?? 80
    }
  });
}

export async function createTestKpi(overrides: Partial<{ label: string; value: string; delta: number | null; unit: string | null }> = {}) {
  return prisma.kpiSnapshot.create({
    data: {
      label: overrides.label ?? `metric-${Math.random().toString(16).slice(2, 6)}`,
      value: overrides.value ?? '42',
      delta: overrides.delta ?? 0,
      unit: overrides.unit ?? 'count'
    }
  });
}
