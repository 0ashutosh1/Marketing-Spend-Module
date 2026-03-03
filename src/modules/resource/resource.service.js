const resourceRepository = require('./resource.repository');
const { NotFoundError, ConflictError } = require('../../shared/utils/AppError');
const { buildPaginationOptions } = require('../../shared/utils/queryHelpers');

class ResourceService {
  _generateSlug(name) {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }

  async createResource(data) {
    data.slug = data.slug || this._generateSlug(data.name);
    const existing = await resourceRepository.findBySlug(data.slug);
    if (existing) throw new ConflictError(`Resource with slug "${data.slug}" already exists`);
    return resourceRepository.create(data);
  }

  async getResourceById(id) {
    const resource = await resourceRepository.findById(id);
    if (!resource) throw new NotFoundError('Resource not found');
    return resource;
  }

  async getAllResources(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.module) filter.module = query.module;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { slug: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      resourceRepository.findAll(filter, { skip, limit, sort }),
      resourceRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateResource(id, data) {
    if (data.name && !data.slug) {
      data.slug = this._generateSlug(data.name);
    }
    const resource = await resourceRepository.updateById(id, data);
    if (!resource) throw new NotFoundError('Resource not found');
    return resource;
  }

  async deleteResource(id) {
    const resource = await resourceRepository.softDelete(id);
    if (!resource) throw new NotFoundError('Resource not found');
    return resource;
  }

  async getAllPermissions() {
    return resourceRepository.getAllPermissions();
  }
}

module.exports = new ResourceService();
