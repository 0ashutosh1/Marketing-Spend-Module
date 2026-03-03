const Redis = require('ioredis');
const config = require('./index');
const logger = require('../shared/utils/logger');

let redisClient = null;

const connectRedis = () => {
  if (redisClient) return redisClient;

  redisClient = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy(times) {
      if (times > 5) return null; // stop retrying after 5 attempts
      const delay = Math.min(times * config.redis.retryDelayMs, 3000);
      return delay;
    },
    lazyConnect: true,
  });

  redisClient.on('connect', () => {
    logger.info('Redis connected');
  });

  redisClient.on('error', (err) => {
    logger.error('Redis connection error:', err.message);
  });

  redisClient.on('close', () => {
    logger.warn('Redis connection closed');
  });

  redisClient.connect().catch((err) => {
    logger.error('Redis initial connect failed:', err.message);
  });

  return redisClient;
};

const getRedisClient = () => {
  if (!redisClient) {
    return connectRedis();
  }
  return redisClient;
};

module.exports = { connectRedis, getRedisClient };
