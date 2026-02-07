import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import env from './config/env.js';
import registerRestRoutes from './rest/index.js';
import { registerGraphQL } from './graphql/server.js';
import { errorHandler, requestLogger } from './middlewares/index.js';
import { NotFoundError } from './utils/errors.js';
import logger from './utils/logger.js';

let openapiDocument: Record<string, unknown> | null = null;
const openapiPath = path.resolve(process.cwd(), 'openapi.json');
try {
  const spec = readFileSync(openapiPath, 'utf-8');
  openapiDocument = JSON.parse(spec);
} catch (error) {
  logger.warn({ error, openapiPath }, 'Failed to load OpenAPI spec');
}

export async function createApp() {
  const app = express();

  app.set('trust proxy', true);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors());
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  registerRestRoutes(app);
  await registerGraphQL(app);

  if (openapiDocument) {
    app.get('/openapi.json', (_req, res) => {
      res.json(openapiDocument);
    });
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));
  } else {
    app.get('/openapi.json', (_req, res) => {
      res.status(503).json({ message: 'OpenAPI spec unavailable' });
    });
    app.get('/docs', (_req, res) => {
      res.status(503).json({ message: 'OpenAPI spec unavailable' });
    });
  }

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      env: env.NODE_ENV,
      service: 'ops-api'
    });
  });

  app.use((_req, _res, next) => {
    next(new NotFoundError('Route not found'));
  });

  app.use(errorHandler);

  return app;
}
