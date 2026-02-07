import http from 'node:http';
import env from './config/env.js';
import logger from './utils/logger.js';
import { createApp } from './app.js';
import './db/prisma.js';

async function bootstrap() {
  const app = await createApp();
  const server = http.createServer(app);
  const port = env.PORT ?? 4000;

  server.listen(port, () => {
    logger.info({ port }, 'ops-api listening');
  });

  const shutdownSignals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  shutdownSignals.forEach((signal) => {
    process.on(signal, () => {
      logger.info({ signal }, 'Shutting down gracefully');
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });
  });
}

bootstrap().catch((error) => {
  logger.error({ error }, 'Failed to start server');
  process.exit(1);
});
