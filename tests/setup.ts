import { beforeAll, afterAll, beforeEach } from '@jest/globals';
import prisma from '../src/db/prisma.js';
import { resetDatabase } from './utils/test-db.js';

beforeAll(async () => {
  await prisma.$connect();
  await resetDatabase();
});

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});
