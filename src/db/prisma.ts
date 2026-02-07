import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const prismaClient = global.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prismaClient;
}

prismaClient
  .$connect()
  .then(() => logger.info('Database connection established'))
  .catch((error) => logger.error({ error }, 'Database connection failed'));

export default prismaClient;
