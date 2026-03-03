module.exports = {
  PLATFORMS: ['Meta', 'Amazon', 'Flipkart', 'Google', 'Other'],
  SOURCE_TYPES: ['shopify', 'manual'],
  PAYMENT_MODES: ['COD', 'Prepaid', 'PartialCOD'],
  ORDER_STATUSES: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'],
  FOLLOWUP_STATUSES: ['pending', 'completed', 'missed', 'rescheduled'],
  RESOURCE_MODULES: ['marketing', 'product', 'order', 'customer', 'followup', 'user', 'role', 'resource'],
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  CACHE_TTL: {
    SHORT: 60,       // 1 minute
    MEDIUM: 300,     // 5 minutes
    LONG: 900,       // 15 minutes
    DASHBOARD: 120,  // 2 minutes
  },
};
