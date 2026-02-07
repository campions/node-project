import { z } from 'zod';
import { kpiSchema } from '../kpis.schema.js';

const trendValues = ['up', 'down', 'flat'] as const;

export const kpiSnapshotDtoSchema = z.object({
  id: z.string().uuid(),
  label: z.string(),
  value: z.string(),
  delta: z.number().int().nullable(),
  unit: z.string().nullable(),
  createdAt: z.string().datetime(),
  valueNumber: z.number().nullable(),
  trend: z.enum(trendValues)
});

export type KpiSnapshotDto = z.infer<typeof kpiSnapshotDtoSchema>;

export function mapKpiToDTO(record: unknown): KpiSnapshotDto {
  const base = kpiSchema.parse(record);
  const numericValue = Number.parseFloat(base.value);
  const valueNumber = Number.isFinite(numericValue) ? numericValue : null;
  const delta = base.delta ?? 0;
  const trend = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';

  return kpiSnapshotDtoSchema.parse({
    ...base,
    delta: base.delta ?? null,
    unit: base.unit ?? null,
    createdAt: base.createdAt.toISOString(),
    valueNumber,
    trend
  });
}
