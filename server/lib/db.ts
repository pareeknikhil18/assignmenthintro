/**
 * Database Connection Utility
 * Singleton pattern for Prisma client
 */

import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;

/**
 * Initialize Prisma client with middleware
 */
export function initializePrisma() {
  prisma.$use(async (params, next) => {
    const before = Date.now();
    const result = await next(params);
    const after = Date.now();

    if (process.env.NODE_ENV === 'development') {
      console.log(
        `[Prisma] ${params.model}.${params.action} took ${after - before}ms`
      );
    }

    return result;
  });

  return prisma;
}

export default prisma;
