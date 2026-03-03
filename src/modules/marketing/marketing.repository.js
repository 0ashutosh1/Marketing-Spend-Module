const MarketingSpend = require('./marketing.model');

class MarketingRepository {
  async create(data) {
    return MarketingSpend.create(data);
  }

  async findById(id) {
    return MarketingSpend.findById(id).populate('createdBy', 'name email').lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}) {
    return MarketingSpend.find(filter)
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countDocuments(filter = {}) {
    return MarketingSpend.countDocuments(filter);
  }

  async updateById(id, data) {
    return MarketingSpend.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('createdBy', 'name email')
      .lean();
  }

  async softDelete(id) {
    return MarketingSpend.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  /**
   * Aggregation: total spend by platform within date range.
   */
  async aggregateByPlatform(startDate, endDate) {
    const match = { isDeleted: false };
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    return MarketingSpend.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$platform',
          totalSpend: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalSpend: -1 } },
      {
        $project: {
          platform: '$_id',
          totalSpend: 1,
          count: 1,
          _id: 0,
        },
      },
    ]);
  }

  /**
   * Total marketing spend in a date range.
   */
  async getTotalSpend(startDate, endDate) {
    const match = { isDeleted: false };
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const result = await MarketingSpend.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    return result[0]?.total || 0;
  }
}

module.exports = new MarketingRepository();
