const { getRedisClient } = require('../../config/redis');
const logger = require('./logger');

const DEFAULT_TTL = 300; // 5 minutes

/**
 * Get cached value by key.
 */
const getCache = async (key) => {
  try {
    const client = getRedisClient();
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    logger.error('Redis GET error:', err.message);
    return null;
  }
};

/**
 * Set cache value with optional TTL.
 */
const setCache = async (key, value, ttl = DEFAULT_TTL) => {
  try {
    const client = getRedisClient();
    await client.setex(key, ttl, JSON.stringify(value));
  } catch (err) {
    logger.error('Redis SET error:', err.message);
  }
};

/**
 * Delete cache by key or pattern.
 */
const deleteCache = async (key) => {
  try {
    const client = getRedisClient();
    await client.del(key);
  } catch (err) {
    logger.error('Redis DEL error:', err.message);
  }
};

/**
 * Delete all keys matching a pattern.
 */
const deleteCachePattern = async (pattern) => {
  try {
    const client = getRedisClient();
    let cursor = '0';
    do {
      const [nextCursor, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } while (cursor !== '0');
  } catch (err) {
    logger.error('Redis pattern DEL error:', err.message);
  }
};

module.exports = { getCache, setCache, deleteCache, deleteCachePattern };
