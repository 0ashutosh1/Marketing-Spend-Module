const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');
const Customer = require('../../src/modules/customer/customer.model');

describe('Order endpoints', () => {
  let token, userId, customerId;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
    userId = auth.userId;

    // Create a test customer
    const cust = await Customer.create({
      name: 'Order Customer',
      mobile: '9876543210',
      createdBy: userId,
    });
    customerId = cust._id.toString();
  });

  const makeOrder = (overrides = {}) => ({
    orderNumber: `ORD-${Date.now()}`,
    customer: customerId,
    status: 'pending',
    paymentMode: 'Prepaid',
    totalAmount: 1500,
    actualCost: 500,
    shippingCost: 100,
    discount: 50,
    marketingCost: 100,
    ...overrides,
  });

  /* ─── Create ─── */
  describe('POST /api/v1/orders', () => {
    it('should create an order with EBITDA calculated', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrder());

      expect(res.status).toBe(201);
      expect(res.body.data.totalAmount).toBe(1500);
      // EBITDA = 1500 - 500 - 100 - 50 - 100 = 750
      expect(res.body.data.ebitda).toBe(750);
    });

    it('should reject missing customer', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({ orderNumber: 'ORD-FAIL', totalAmount: 100, paymentMode: 'COD' });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List ─── */
  describe('GET /api/v1/orders', () => {
    it('should list orders with pagination', async () => {
      await request(app).post('/api/v1/orders').set('Authorization', `Bearer ${token}`).send(makeOrder());

      const res = await request(app)
        .get('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
    });

    it('should filter by status', async () => {
      await request(app).post('/api/v1/orders').set('Authorization', `Bearer ${token}`)
        .send(makeOrder({ status: 'delivered' }));

      const res = await request(app)
        .get('/api/v1/orders?status=delivered')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.every((o) => o.status === 'delivered')).toBe(true);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/orders/:id', () => {
    it('should get order with populated customer', async () => {
      const create = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrder());

      const res = await request(app)
        .get(`/api/v1/orders/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.orderNumber).toBeDefined();
    });
  });

  /* ─── Update & EBITDA recalculation ─── */
  describe('PUT /api/v1/orders/:id', () => {
    it('should update order and recalculate EBITDA', async () => {
      const create = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrder());

      const res = await request(app)
        .put(`/api/v1/orders/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ totalAmount: 2000 });

      expect(res.status).toBe(200);
      // EBITDA = 2000 - 500 - 100 - 50 - 100 = 1250
      expect(res.body.data.ebitda).toBe(1250);
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/orders/:id', () => {
    it('should soft-delete an order', async () => {
      const create = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrder());

      const res = await request(app)
        .delete(`/api/v1/orders/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
    });
  });

  /* ─── Order Items ─── */
  describe('Order Item CRUD', () => {
    let orderId;

    beforeEach(async () => {
      const create = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrder());
      orderId = create.body.data._id;
    });

    it('should add an item to an order', async () => {
      const res = await request(app)
        .post(`/api/v1/orders/${orderId}/items`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Herbal Cream', quantity: 2, unitPrice: 499 });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('Herbal Cream');
    });

    it('should list items for an order', async () => {
      await request(app)
        .post(`/api/v1/orders/${orderId}/items`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Item A', quantity: 1, unitPrice: 200 });

      const res = await request(app)
        .get(`/api/v1/orders/${orderId}/items`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /* ─── Dashboard ─── */
  describe('GET /api/v1/orders/dashboard', () => {
    it('should return dashboard data', async () => {
      await request(app).post('/api/v1/orders').set('Authorization', `Bearer ${token}`)
        .send(makeOrder({ status: 'delivered' }));

      const res = await request(app)
        .get('/api/v1/orders/dashboard')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
    });
  });
});
