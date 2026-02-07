import { Router } from 'express';
import { z, ZodError } from 'zod';
import { getAppConfig, updateAppConfig } from '../modules/config/index.js';
import { ValidationError } from '../utils/errors.js';

const configRouter = Router();

const patchSchema = z
  .object({
    siteName: z.string().min(3).optional(),
    language: z.enum(['en', 'ro', 'de']).optional(),
    refreshInterval: z.number().int().min(5).max(300).optional(),
    enableAlerts: z.boolean().optional(),
    threshold: z.number().int().min(0).max(100).optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided'
  });

configRouter.get('/config', async (_req, res, next) => {
  try {
    const config = await getAppConfig();
    res.json(config);
  } catch (error) {
    next(error);
  }
});

configRouter.patch('/config', async (req, res, next) => {
  try {
    const payload = patchSchema.parse(req.body);
    const config = await updateAppConfig(payload);
    res.json(config);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new ValidationError('Invalid config payload', error.flatten()));
      return;
    }
    next(error);
  }
});

export default configRouter;
