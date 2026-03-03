const Role = require('./role.model');

class RoleRepository {
  async create(data) {
    return Role.create(data);
  }

  async findById(id) {
    return Role.findById(id).lean();
  }

  async findByName(name) {
    return Role.findOne({ name: name.toLowerCase() }).lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}) {
    const query = Role.find(filter).lean();
    if (sort) query.sort(sort);
    if (skip !== undefined) query.skip(skip);
    if (limit !== undefined) query.limit(limit);
    return query;
  }

  async countDocuments(filter = {}) {
    return Role.countDocuments(filter);
  }

  async updateById(id, data) {
    return Role.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async softDelete(id) {
    return Role.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true });
  }
}

module.exports = new RoleRepository();
