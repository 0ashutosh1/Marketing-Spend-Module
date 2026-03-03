const User = require('./user.model');

class UserRepository {
  async create(data) {
    return User.create(data);
  }

  async findById(id, selectFields = '') {
    return User.findById(id).select(selectFields).populate('role', 'name permissions').lean();
  }

  async findByEmail(email, includePassword = false) {
    let query = User.findOne({ email: email.toLowerCase() }).populate('role', 'name permissions');
    if (includePassword) query = query.select('+password +refreshToken');
    return query;
  }

  async findAll(filter = {}, { skip, limit, sort } = {}) {
    return User.find(filter)
      .populate('role', 'name permissions')
      .select('-refreshToken')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countDocuments(filter = {}) {
    return User.countDocuments(filter);
  }

  async updateById(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('role', 'name permissions')
      .lean();
  }

  async updateRefreshToken(id, refreshToken) {
    return User.findByIdAndUpdate(id, { refreshToken }, { new: true });
  }

  async softDelete(id) {
    return User.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true });
  }
}

module.exports = new UserRepository();
