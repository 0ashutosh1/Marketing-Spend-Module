const { Router } = require('express');
const controller = require('./marketing.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const { createMarketingSchema, updateMarketingSchema, filterMarketingSchema } = require('./marketing.validation');
const { objectIdSchema } = require('../../shared/validators/common');

const router = Router();

router.use(authenticate);

router.get('/by-platform', authorize('marketing.view'), controller.getSpendByPlatform);

router
  .route('/')
  .post(authorize('marketing.create'), validate(createMarketingSchema), controller.createEntry)
  .get(authorize('marketing.view'), validate(filterMarketingSchema), controller.getAllEntries);

router
  .route('/:id')
  .get(authorize('marketing.view'), validate(objectIdSchema), controller.getEntryById)
  .put(authorize('marketing.edit'), validate({ ...objectIdSchema, ...updateMarketingSchema }), controller.updateEntry)
  .delete(authorize('marketing.delete'), validate(objectIdSchema), controller.deleteEntry);

module.exports = router;
