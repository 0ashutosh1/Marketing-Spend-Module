const Followup = require('./followup.model');

class FollowupRepository {
  async create(data) {
    return Followup.create(data);
  }

  async findById(id) {
    return Followup.findById(id)
      .populate('customer', 'name mobile email')
      .populate('order', 'orderNumber totalAmount')
      .populate('createdBy', 'name email')
      .lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}) {
    return Followup.find(filter)
      .populate('customer', 'name mobile email')
      .populate('order', 'orderNumber totalAmount')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countDocuments(filter = {}) {
    return Followup.countDocuments(filter);
  }

  async findByCustomer(customerId, { skip, limit, sort } = {}) {
    return Followup.find({ customer: customerId, isDeleted: false })
      .populate('order', 'orderNumber totalAmount')
      .populate('createdBy', 'name email')
      .sort(sort || { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countByCustomer(customerId) {
    return Followup.countDocuments({ customer: customerId, isDeleted: false });
  }

  async updateById(id, data) {
    return Followup.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('customer', 'name mobile email')
      .populate('order', 'orderNumber totalAmount')
      .populate('createdBy', 'name email')
      .lean();
  }

  async softDelete(id) {
    return Followup.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async getUpcoming(daysAhead = 7, { skip, limit } = {}) {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + daysAhead);

    return Followup.find({
      isDeleted: false,
      status: 'pending',
      nextFollowupDate: { $gte: now, $lte: future },
    })
      .populate('customer', 'name mobile email')
      .populate('order', 'orderNumber')
      .sort({ nextFollowupDate: 1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }
}

module.exports = new FollowupRepository();
