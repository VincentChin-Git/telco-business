import { app } from './app.js';
import { prisma, redisClient } from './lib/index.js';

const PORT = Number(process.env.PORT ?? 3000);

async function bootstrap(): Promise<void> {
  try {
    // 1. Connect Redis
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }

    console.log('[Redis] Connected successfully');

    // 2. Connect PostgreSQL through Prisma
    await prisma.$connect();

    console.log('[PostgreSQL] Connected successfully');

    // 3. Start Express server
    app.listen(PORT, () => {
      console.log(`[API] Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('[API] Application startup failed:', error);

    await Promise.allSettled([
      redisClient.isOpen ? redisClient.quit() : Promise.resolve(),
      prisma.$disconnect(),
    ]);

    process.exit(1);
  }
}

bootstrap();

async function shutdown(): Promise<void> {
  console.log('[API] Shutting down...\n');

  await Promise.allSettled([
    redisClient.isOpen ? redisClient.quit() : Promise.resolve(),
    prisma.$disconnect(),
  ]);

  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
