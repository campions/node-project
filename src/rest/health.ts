import type { NextFunction, Request, Response } from 'express';
import prisma from '../db/prisma.js';
import { AppError } from '../utils/errors.js';

export function healthHandler(_req: Request, res: Response): void {
  res.json({ ok: true });
}

export async function readinessHandler(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  } catch (error) {
    next(new AppError('Database not ready', 503, 'SERVICE_UNAVAILABLE', { error }));
  }
}
