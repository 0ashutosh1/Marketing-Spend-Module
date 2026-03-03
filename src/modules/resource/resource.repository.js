const Resource = require('./resource.model');

class ResourceRepository {
  async create(data) {
    return Resource.create(data);
  }

  async findById(id) {
    return Resource.findById(id).populate('createdBy', 'name email').lean();
  }

  async findBySlug(slug) {
    return Resource.findOne({ slug }).lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}) {
    const query = Resource.find(filter).populate('createdBy', 'name email').lean();
    if (sort) query.sort(sort);
    if (skip !== undefined) query.skip(skip);
    if (limit !== undefined) query.limit(limit);
    return query;
  }

  async countDocuments(filter = {}) {
    return Resource.countDocuments(filter);
  }

  async updateById(id, data) {
    return Resource.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('createdBy', 'name email')
      .lean();
  }

  async softDelete(id) {
    return Resource.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async getAllPermissions() {
    const resources = await Resource.find({ isDeleted: false, isActive: true }).lean();
    const permissions = [];
    for (const resource of resources) {
      for (const action of resource.actions) {
        permissions.push(`${resource.module}.${action}`);
      }
    }
    return permissions;
  }
}

module.exports = new ResourceRepository();
