import type { Express } from 'express';
import { Router } from 'express';
import { healthHandler, readinessHandler } from './health.js';
import assetsRouter from './assets.routes.js';
import configRouter from './config.routes.js';
import kpisRouter from './kpis.routes.js';

const restRouter = Router();
restRouter.get('/health', healthHandler);
restRouter.get('/ready', readinessHandler);

export default function registerRestRoutes(app: Express): void {
  app.use('/', restRouter);
  app.use('/api', assetsRouter);
  app.use('/api', configRouter);
  app.use('/api', kpisRouter);
}
