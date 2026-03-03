const { ForbiddenError } = require('../utils/AppError');

/**
 * Authorization middleware factory.
 * Checks if authenticated user has required permission(s).
 * @param  {...string} requiredPermissions - e.g. 'order.create', 'order.edit'
 */
const authorize = (...requiredPermissions) => {
  return (req, _res, next) => {
    if (!req.user) {
      throw new ForbiddenError('Access denied');
    }

    const userPermissions = req.user.permissions || [];

    // Super admin bypass
    if (userPermissions.includes('*')) {
      return next();
    }

    const hasPermission = requiredPermissions.every((perm) =>
      userPermissions.includes(perm)
    );

    if (!hasPermission) {
      throw new ForbiddenError(
        `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`
      );
    }

    next();
  };
};

module.exports = authorize;
