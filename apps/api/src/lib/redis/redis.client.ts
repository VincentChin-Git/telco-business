import { createClient } from 'redis';

export const redisClient = createClient({
  url: process.env.REDIS_URL ?? 'redis://redis:6379',
});

redisClient.on('error', (error: Error) => {
  console.error('[Redis] Client error:', error);
});

export async function connectRedis(): Promise<void> {
  if (redisClient.isOpen) {
    return;
  }

  await redisClient.connect();
}
