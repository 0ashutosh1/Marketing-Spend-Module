const { Router } = require('express');
const controller = require('./customer.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const { createCustomerSchema, updateCustomerSchema, searchCustomerSchema } = require('./customer.validation');
const { objectIdSchema } = require('../../shared/validators/common');

const router = Router();

router.use(authenticate);

router.get('/search', authorize('customer.view'), validate(searchCustomerSchema), controller.searchCustomers);

router
  .route('/')
  .post(authorize('customer.create'), validate(createCustomerSchema), controller.createCustomer)
  .get(authorize('customer.view'), controller.getAllCustomers);

router
  .route('/:id')
  .get(authorize('customer.view'), validate(objectIdSchema), controller.getCustomerById)
  .put(authorize('customer.edit'), validate({ ...objectIdSchema, ...updateCustomerSchema }), controller.updateCustomer)
  .delete(authorize('customer.delete'), validate(objectIdSchema), controller.deleteCustomer);

module.exports = router;
