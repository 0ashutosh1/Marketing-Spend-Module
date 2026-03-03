const { Router } = require('express');
const controller = require('./role.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const { createRoleSchema, updateRoleSchema } = require('./role.validation');
const { objectIdSchema } = require('../../shared/validators/common');

const router = Router();

router.use(authenticate);

router
  .route('/')
  .post(authorize('role.create'), validate(createRoleSchema), controller.createRole)
  .get(authorize('role.view'), controller.getAllRoles);

router
  .route('/:id')
  .get(authorize('role.view'), validate(objectIdSchema), controller.getRoleById)
  .put(authorize('role.edit'), validate({ ...objectIdSchema, ...updateRoleSchema }), controller.updateRole)
  .delete(authorize('role.delete'), validate(objectIdSchema), controller.deleteRole);

module.exports = router;
