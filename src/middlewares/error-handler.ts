import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import logger from '../utils/logger.js';
import {
  AppError,
  ValidationError,
  InternalError,
  isAppError
} from '../utils/errors.js';

const errorResponse = (error: AppError) => ({
  code: error.code,
  message: error.message,
  ...(error.details !== undefined ? { details: error.details } : {})
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  let appError: AppError;

  if (err instanceof ZodError) {
    appError = new ValidationError('Validation failed', err.flatten());
  } else if (isAppError(err)) {
    appError = err;
  } else {
    logger.error({ err }, 'Unhandled application error');
    appError = new InternalError();
  }

  if (appError instanceof ValidationError) {
    logger.warn({ err: appError }, 'Validation error');
  } else if (!(appError instanceof InternalError)) {
    logger.warn({ err: appError }, 'Application error');
  }

  res.status(appError.statusCode).json(errorResponse(appError));
}
