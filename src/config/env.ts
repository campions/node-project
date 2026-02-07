import dotenv from 'dotenv';
import { z } from 'zod';
import packageJson from '../../package.json' assert { type: 'json' };

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .default('postgresql://ops:ops@localhost:5432/ops?schema=public'),
  POSTGRES_USER: z.string().default('ops'),
  POSTGRES_PASSWORD: z.string().default('ops'),
  POSTGRES_DB: z.string().default('ops'),
  POSTGRES_PORT: z.coerce.number().default(5432),
  LOG_LEVEL: z.string().optional()
});

const env = envSchema.parse(process.env);

export type Env = typeof env;

export const appInfo = {
  name: packageJson.name as string,
  version: packageJson.version as string
};

export default env;
