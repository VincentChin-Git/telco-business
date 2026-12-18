import { prisma, redisClient } from '@/lib';
import { seedCurrencies } from './currency.seed.js';
import { seedProducts } from './product.seed.js';

export async function runSeeds(): Promise<void> {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  console.log('[Redis] Connected successfully');

  // 2. Connect PostgreSQL through Prisma
  await prisma.$connect();

  console.log('[PostgreSQL] Connected successfully');

  console.log('[Seed] Starting database seeding...');

  await seedCurrencies();
  await seedProducts();

  console.log('[Seed] Database seeding completed.');
}

runSeeds();

export * from './product.list';
