const jwt = require('jsonwebtoken');
const config = require('../../config');
const { UnauthorizedError } = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Authentication middleware.
 * Verifies JWT from Authorization header (Bearer token).
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new UnauthorizedError('Access denied. No token provided.');
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded; // { id, email, role, permissions }
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
});

module.exports = authenticate;
