const marketingRepository = require('./marketing.repository');
const { NotFoundError } = require('../../shared/utils/AppError');
const { buildPaginationOptions, buildDateRangeFilter } = require('../../shared/utils/queryHelpers');

class MarketingService {
  async createEntry(data) {
    return marketingRepository.create(data);
  }

  async getEntryById(id) {
    const entry = await marketingRepository.findById(id);
    if (!entry) throw new NotFoundError('Marketing spend entry not found');
    return entry;
  }

  async getAllEntries(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    // Platform filter
    if (query.platform) {
      filter.platform = query.platform;
    }

    // Date range filter
    const dateFilter = buildDateRangeFilter('date', query.startDate, query.endDate);
    Object.assign(filter, dateFilter);

    const [data, total] = await Promise.all([
      marketingRepository.findAll(filter, { skip, limit, sort }),
      marketingRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateEntry(id, data) {
    const entry = await marketingRepository.updateById(id, data);
    if (!entry) throw new NotFoundError('Marketing spend entry not found');
    return entry;
  }

  async deleteEntry(id) {
    const entry = await marketingRepository.softDelete(id);
    if (!entry) throw new NotFoundError('Marketing spend entry not found');
    return entry;
  }

  async getSpendByPlatform(startDate, endDate) {
    return marketingRepository.aggregateByPlatform(startDate, endDate);
  }

  async getTotalSpend(startDate, endDate) {
    return marketingRepository.getTotalSpend(startDate, endDate);
  }
}

module.exports = new MarketingService();
