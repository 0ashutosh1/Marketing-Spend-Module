const { Router } = require('express');
const controller = require('./followup.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const { createFollowupSchema, updateFollowupSchema, filterFollowupSchema } = require('./followup.validation');
const { objectIdSchema, objectIdParam } = require('../../shared/validators/common');

const router = Router();

router.use(authenticate);

router.get('/upcoming', authorize('followup.view'), validate(filterFollowupSchema), controller.getUpcomingFollowups);
router.get('/customer/:customerId', authorize('followup.view'), validate(objectIdParam('customerId')), controller.getFollowupsByCustomer);

router
  .route('/')
  .post(authorize('followup.create'), validate(createFollowupSchema), controller.createFollowup)
  .get(authorize('followup.view'), validate(filterFollowupSchema), controller.getAllFollowups);

router
  .route('/:id')
  .get(authorize('followup.view'), validate(objectIdSchema), controller.getFollowupById)
  .put(authorize('followup.edit'), validate({ ...objectIdSchema, ...updateFollowupSchema }), controller.updateFollowup)
  .delete(authorize('followup.delete'), validate(objectIdSchema), controller.deleteFollowup);

module.exports = router;
