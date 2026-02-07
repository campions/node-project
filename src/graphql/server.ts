import { randomUUID } from 'node:crypto';
import express, { type Express, type Request } from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import type { ContextFunction } from '@apollo/server';
import { ZodError } from 'zod';
import logger from '../utils/logger.js';
import { resolvers } from './resolvers.js';
import { typeDefs } from './schema.js';
import { AppError, ValidationError, InternalError, isAppError } from '../utils/errors.js';

export interface GraphQLContext {
  requestId: string;
  ip?: string;
}

const context: ContextFunction<[{ req: Request }], GraphQLContext> = async ({ req }) => ({
  requestId: (req.headers['x-request-id'] as string) ?? randomUUID(),
  ip: req.ip
});

export async function registerGraphQL(app: Express): Promise<void> {
  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    formatError: (formattedError, error) => {
      const original = error.originalError;
      let appError: AppError;

      if (original instanceof ZodError) {
        appError = new ValidationError('Validation failed', original.flatten());
      } else if (isAppError(original)) {
        appError = original;
      } else {
        logger.error({ error: original ?? error }, 'Unhandled GraphQL error');
        appError = new InternalError();
      }

      return {
        message: appError.message,
        locations: formattedError.locations,
        path: formattedError.path,
        extensions: {
          ...formattedError.extensions,
          code: appError.code,
          ...(appError.details !== undefined ? { details: appError.details } : {})
        }
      };
    }
  });

  await server.start();
  app.use('/graphql', express.json(), expressMiddleware(server, { context }));
  logger.info('GraphQL endpoint ready at /graphql');
}
