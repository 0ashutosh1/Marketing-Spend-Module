/**
 * Build pagination and sorting options from query params.
 * @param {Object} query - Express query object
 * @returns {{ page, limit, skip, sort }}
 */
const buildPaginationOptions = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;

  let sort = { createdAt: -1 };
  if (query.sortBy) {
    const order = query.sortOrder === 'asc' ? 1 : -1;
    sort = { [query.sortBy]: order };
  }

  return { page, limit, skip, sort };
};

/**
 * Build date range filter for MongoDB query.
 */
const buildDateRangeFilter = (field, startDate, endDate) => {
  const filter = {};
  if (startDate || endDate) {
    filter[field] = {};
    if (startDate) filter[field].$gte = new Date(startDate);
    if (endDate) filter[field].$lte = new Date(endDate);
  }
  return filter;
};

module.exports = { buildPaginationOptions, buildDateRangeFilter };
