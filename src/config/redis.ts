import IORedis from 'ioredis';
import { config } from './index';
import { logger } from './logger';

/**
 * Create a new Redis connection.
 * BullMQ requires separate connections for the queue and worker,
 * so we export a factory function instead of a singleton.
 */
export function createRedisConnection(): IORedis {
  const connection = new IORedis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
  });

  connection.on('connect', () => {
    logger.info('Redis connected', { host: config.redis.host, port: config.redis.port });
  });

  connection.on('error', (err) => {
    logger.error('Redis connection error', { error: err.message });
  });

  return connection;
}
