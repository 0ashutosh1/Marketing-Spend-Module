const jwt = require('jsonwebtoken');
const config = require('../../config');
const userRepository = require('./user.repository');
const roleRepository = require('../role/role.repository');
const {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  BadRequestError,
} = require('../../shared/utils/AppError');
const { buildPaginationOptions } = require('../../shared/utils/queryHelpers');

class UserService {
  /**
   * Generate access + refresh token pair.
   */
  _generateTokens(user, role) {
    const payload = {
      id: user._id || user.id,
      email: user.email,
      role: role.name,
      permissions: role.permissions,
    };

    const accessToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expire,
    });

    const refreshToken = jwt.sign({ id: payload.id }, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpire,
    });

    return { accessToken, refreshToken };
  }

  async register(data) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    // Validate role exists
    const role = await roleRepository.findById(data.role);
    if (!role) throw new BadRequestError('Invalid role ID');

    const user = await userRepository.create(data);
    const tokens = this._generateTokens(user, role);

    await userRepository.updateRefreshToken(user._id, tokens.refreshToken);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: { name: role.name, permissions: role.permissions },
      },
      ...tokens,
    };
  }

  async login(email, password) {
    const user = await userRepository.findByEmail(email, true);
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const role = user.role;
    const tokens = this._generateTokens(user, role);

    await userRepository.updateRefreshToken(user._id, tokens.refreshToken);
    await userRepository.updateById(user._id, { lastLogin: new Date() });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: { name: role.name, permissions: role.permissions },
      },
      ...tokens,
    };
  }

  async refreshToken(token) {
    if (!token) throw new UnauthorizedError('Refresh token required');

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.refreshSecret);
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const user = await userRepository.findById(decoded.id);
    if (!user) throw new UnauthorizedError('User not found');

    const role = await roleRepository.findById(
      typeof user.role === 'object' ? user.role._id : user.role
    );
    if (!role) throw new UnauthorizedError('Role not found');

    const tokens = this._generateTokens(user, role);
    await userRepository.updateRefreshToken(user._id || user.id, tokens.refreshToken);

    return tokens;
  }

  async logout(userId) {
    await userRepository.updateRefreshToken(userId, null);
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async getAllUsers(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      userRepository.findAll(filter, { skip, limit, sort }),
      userRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateUser(id, data) {
    // Prevent password update through this method
    delete data.password;
    const user = await userRepository.updateById(id, data);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async deleteUser(id) {
    const user = await userRepository.softDelete(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }
}

module.exports = new UserService();
