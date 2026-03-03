const Customer = require('./customer.model');

class CustomerRepository {
  async create(data) {
    return Customer.create(data);
  }

  async findById(id, populate = '') {
    let query = Customer.findById(id);
    if (populate) query = query.populate(populate);
    return query.lean();
  }

  async findByMobile(mobile) {
    return Customer.findOne({ mobile }).lean();
  }

  async findByShopifyId(shopifyCustomerId) {
    return Customer.findOne({ shopifyCustomerId }).lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}, projection = '') {
    return Customer.find(filter)
      .select(projection)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countDocuments(filter = {}) {
    return Customer.countDocuments(filter);
  }

  async updateById(id, data) {
    return Customer.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async softDelete(id) {
    return Customer.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async search(searchTerm, { skip, limit }) {
    const regex = new RegExp(searchTerm, 'i');
    const filter = {
      isDeleted: false,
      $or: [{ name: regex }, { mobile: regex }],
    };
    const [data, total] = await Promise.all([
      Customer.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);
    return { data, total };
  }

  async upsertByShopifyId(shopifyCustomerId, data) {
    return Customer.findOneAndUpdate(
      { shopifyCustomerId },
      { $set: data },
      { new: true, upsert: true, runValidators: true }
    ).lean();
  }
}

module.exports = new CustomerRepository();
