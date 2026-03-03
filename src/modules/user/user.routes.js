const { Router } = require('express');
const controller = require('./user.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const { authLimiter } = require('../../shared/middleware/rateLimiter');
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateUserSchema,
} = require('./user.validation');
const { objectIdSchema } = require('../../shared/validators/common');

const router = Router();

// Public routes (with auth rate limiting)
router.post('/register', authLimiter, validate(registerSchema), controller.register);
router.post('/login', authLimiter, validate(loginSchema), controller.login);
router.post('/refresh-token', validate(refreshTokenSchema), controller.refreshToken);

// Protected routes
router.use(authenticate);

router.post('/logout', controller.logout);
router.get('/profile', controller.getProfile);

// Admin user management
router
  .route('/')
  .get(authorize('user.view'), controller.getAllUsers);

router
  .route('/:id')
  .get(authorize('user.view'), validate(objectIdSchema), controller.getUserById)
  .put(authorize('user.edit'), validate({ ...objectIdSchema, ...updateUserSchema }), controller.updateUser)
  .delete(authorize('user.delete'), validate(objectIdSchema), controller.deleteUser);

module.exports = router;
