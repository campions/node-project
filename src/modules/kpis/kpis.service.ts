import { z } from 'zod';
import kpisRepo from './kpis.repo.js';
import { mapKpiToDTO, type KpiSnapshotDto } from './dtos/kpi.dto.js';

const limitSchema = z.number().int().min(1).max(50).default(6);

const kpiSnapshotCreateSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  delta: z.number().int().nullable().optional(),
  unit: z.string().min(1).nullable().optional()
});

export type KpiSnapshotCreateInput = z.infer<typeof kpiSnapshotCreateSchema>;

export async function listKpis(limit?: number): Promise<KpiSnapshotDto[]> {
  const safeLimit = limitSchema.parse(limit ?? undefined);
  const records = await kpisRepo.listLatest(safeLimit);
  return records.map(mapKpiToDTO);
}

export async function createKpiSnapshot(
  payload: KpiSnapshotCreateInput
): Promise<KpiSnapshotDto> {
  const data = kpiSnapshotCreateSchema.parse(payload);
  const record = await kpisRepo.createSnapshot(data);
  return mapKpiToDTO(record);
}
