import { Router } from 'express';
import { z } from 'zod';
import { listKpis, createKpiSnapshot } from '../modules/kpis/index.js';
import { ValidationError } from '../utils/errors.js';

const kpisRouter = Router();

const createSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  delta: z.number().int().nullable().optional(),
  unit: z.string().min(1).nullable().optional()
});

kpisRouter.get('/kpis', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number.parseInt(String(req.query.limit), 10) : undefined;
    const value = await listKpis(limit);
    res.json(value);
  } catch (error) {
    next(error);
  }
});

kpisRouter.post('/kpis', async (req, res, next) => {
  try {
    const payload = createSchema.parse(req.body);
    const snapshot = await createKpiSnapshot(payload);
    res.status(201).json(snapshot);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ValidationError('Invalid KPI payload', error.flatten()));
      return;
    }
    next(error);
  }
});

export default kpisRouter;
