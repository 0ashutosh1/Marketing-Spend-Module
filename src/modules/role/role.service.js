const roleRepository = require('./role.repository');
const { NotFoundError, ConflictError } = require('../../shared/utils/AppError');
const { buildPaginationOptions } = require('../../shared/utils/queryHelpers');

class RoleService {
  async createRole(data) {
    const existing = await roleRepository.findByName(data.name);
    if (existing) {
      throw new ConflictError(`Role "${data.name}" already exists`);
    }
    return roleRepository.create(data);
  }

  async getRoleById(id) {
    const role = await roleRepository.findById(id);
    if (!role) throw new NotFoundError('Role not found');
    return role;
  }

  async getAllRoles(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    const [data, total] = await Promise.all([
      roleRepository.findAll(filter, { skip, limit, sort }),
      roleRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateRole(id, data) {
    const role = await roleRepository.updateById(id, data);
    if (!role) throw new NotFoundError('Role not found');
    return role;
  }

  async deleteRole(id) {
    const role = await roleRepository.softDelete(id);
    if (!role) throw new NotFoundError('Role not found');
    return role;
  }
}

module.exports = new RoleService();
