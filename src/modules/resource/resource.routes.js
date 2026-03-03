const express = require('express');
const router = express.Router();
const resourceController = require('./resource.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const {
  createResourceSchema,
  updateResourceSchema,
  getResourceByIdSchema,
  deleteResourceSchema,
  getAllResourcesSchema
} = require('./resource.validation');

router.use(authenticate);

router.get('/permissions', authorize('resource.view'), resourceController.getAllPermissions);

router
  .route('/')
  .get(authorize('resource.view'), validate(getAllResourcesSchema), resourceController.getAllResources)
  .post(authorize('resource.create'), validate(createResourceSchema), resourceController.createResource);

router
  .route('/:id')
  .get(authorize('resource.view'), validate(getResourceByIdSchema), resourceController.getResourceById)
  .put(authorize('resource.edit'), validate(updateResourceSchema), resourceController.updateResource)
  .delete(authorize('resource.delete'), validate(deleteResourceSchema), resourceController.deleteResource);

module.exports = router;
