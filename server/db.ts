import { PrismaClient } from '@prisma/client';

// Mismo patrón que notaria: un solo PrismaClient cacheado en globalThis para
// sobrevivir hot reloads en desarrollo sin abrir conexiones de más.
const globalForPrisma = globalThis as unknown as { cumplePrisma?: PrismaClient };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPrisma(): PrismaClient {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error('DATABASE_URL is not configured');
  if (!globalForPrisma.cumplePrisma) {
    globalForPrisma.cumplePrisma = new PrismaClient({
      datasources: { db: { url } },
    });
  }
  return globalForPrisma.cumplePrisma;
}
