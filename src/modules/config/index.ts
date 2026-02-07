import env, { appInfo } from '../../config/env.js';

export const runtimeConfig = {
  app: appInfo,
  database: {
    url: env.DATABASE_URL,
    user: env.POSTGRES_USER
  }
};

export * from './config.schema.js';
export * from './config.service.js';
export * from './config.repo.js';
export * from './dtos/config.dto.js';
