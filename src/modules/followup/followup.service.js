const followupRepository = require('./followup.repository');
const customerRepository = require('../customer/customer.repository');
const { NotFoundError, BadRequestError } = require('../../shared/utils/AppError');
const { buildPaginationOptions, buildDateRangeFilter } = require('../../shared/utils/queryHelpers');

class FollowupService {
  async createFollowup(data) {
    const customer = await customerRepository.findById(data.customer);
    if (!customer) throw new BadRequestError('Customer not found');
    return followupRepository.create(data);
  }

  async getFollowupById(id) {
    const followup = await followupRepository.findById(id);
    if (!followup) throw new NotFoundError('Followup not found');
    return followup;
  }

  async getAllFollowups(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.status) filter.status = query.status;
    if (query.customer) filter.customer = query.customer;
    if (query.createdBy) filter.createdBy = query.createdBy;

    const dateFilter = buildDateRangeFilter('nextFollowupDate', query.startDate, query.endDate);
    Object.assign(filter, dateFilter);

    const [data, total] = await Promise.all([
      followupRepository.findAll(filter, { skip, limit, sort }),
      followupRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async getFollowupsByCustomer(customerId, query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const [data, total] = await Promise.all([
      followupRepository.findByCustomer(customerId, { skip, limit, sort }),
      followupRepository.countByCustomer(customerId),
    ]);
    return { data, total, page, limit };
  }

  async updateFollowup(id, data) {
    const followup = await followupRepository.updateById(id, data);
    if (!followup) throw new NotFoundError('Followup not found');
    return followup;
  }

  async deleteFollowup(id) {
    const followup = await followupRepository.softDelete(id);
    if (!followup) throw new NotFoundError('Followup not found');
    return followup;
  }

  async getUpcomingFollowups(query) {
    const { skip, limit, page } = buildPaginationOptions(query);
    const daysAhead = parseInt(query.daysAhead, 10) || 7;
    const data = await followupRepository.getUpcoming(daysAhead, { skip, limit });
    const total = data.length < limit ? skip + data.length : skip + limit + 1;
    return { data, total, page, limit };
  }
}

module.exports = new FollowupService();
