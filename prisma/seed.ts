import { createHash } from 'node:crypto';
import { PrismaClient, Status, Language } from '@prisma/client';

const prisma = new PrismaClient();

function deterministicUuid(namespace: string, index: number): string {
  const hash = createHash('sha256').update(`${namespace}-${index}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
}

function buildAssets() {
  const statuses: Status[] = [Status.OK, Status.WARN, Status.ERROR];
  const locations = ['us-east-1', 'us-west-2', 'eu-central-1', 'eu-west-1', 'ap-south-1'];
  const baseDate = new Date('2025-01-01T00:00:00.000Z').getTime();
  const dayMs = 86_400_000;

  return Array.from({ length: 200 }, (_, index) => {
    const createdAt = new Date(baseDate + index * dayMs);
    return {
      id: deterministicUuid('asset', index),
      name: `Asset-${(index + 1).toString().padStart(3, '0')}`,
      status: statuses[index % statuses.length],
      location: locations[index % locations.length],
      score: 50 + (index % 50),
      createdAt,
      updatedAt: createdAt
    };
  });
}

function buildKpiSnapshots() {
  const definitions = [
    { label: 'uptime', value: '99.99', delta: 1, unit: 'percent' },
    { label: 'deploys', value: '120', delta: 5, unit: 'count' },
    { label: 'incidents', value: '2', delta: -1, unit: 'count' },
    { label: 'mttr', value: '42', delta: -3, unit: 'minutes' },
    { label: 'cpuLoad', value: '67', delta: 2, unit: 'percent' },
    { label: 'ticketsResolved', value: '340', delta: 12, unit: 'count' }
  ];
  const start = new Date('2025-02-01T00:00:00.000Z').getTime();
  const hour = 3_600_000;

  return definitions.map((definition, index) => ({
    id: deterministicUuid('kpi', index),
    ...definition,
    createdAt: new Date(start + index * hour)
  }));
}

function buildAppConfig() {
  return {
    id: deterministicUuid('config', 0),
    siteName: 'Ops Control Center',
    language: Language.en,
    refreshInterval: 30,
    enableAlerts: true,
    threshold: 75,
    updatedAt: new Date('2025-03-01T00:00:00.000Z')
  };
}

async function seed() {
  console.log('Seeding database...');
  await prisma.$transaction([
    prisma.asset.deleteMany(),
    prisma.kpiSnapshot.deleteMany(),
    prisma.appConfig.deleteMany()
  ]);

  const assets = buildAssets();
  const kpis = buildKpiSnapshots();
  const config = buildAppConfig();

  await prisma.asset.createMany({ data: assets });
  await prisma.kpiSnapshot.createMany({ data: kpis });
  await prisma.appConfig.create({ data: config });

  console.log('Seed completed successfully.');
}

seed()
  .catch((error) => {
    console.error('Seed failed', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
