const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');
const Customer = require('../../src/modules/customer/customer.model');

describe('Followup endpoints', () => {
  let token, userId, customerId;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
    userId = auth.userId;

    const cust = await Customer.create({
      name: 'Followup Customer',
      mobile: '9123456789',
      createdBy: userId,
    });
    customerId = cust._id.toString();
  });

  const makeFollowup = (overrides = {}) => ({
    customer: customerId,
    note: 'Customer interested in premium plan',
    nextFollowupDate: '2026-03-10T10:00:00.000Z',
    status: 'pending',
    ...overrides,
  });

  /* ─── Create ─── */
  describe('POST /api/v1/followups', () => {
    it('should create a followup', async () => {
      const res = await request(app)
        .post('/api/v1/followups')
        .set('Authorization', `Bearer ${token}`)
        .send(makeFollowup());

      expect(res.status).toBe(201);
      expect(res.body.data.note).toBe('Customer interested in premium plan');
      expect(res.body.data.status).toBe('pending');
    });

    it('should reject missing customer', async () => {
      const res = await request(app)
        .post('/api/v1/followups')
        .set('Authorization', `Bearer ${token}`)
        .send({ note: 'No customer ref' });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List ─── */
  describe('GET /api/v1/followups', () => {
    it('should list followups with pagination', async () => {
      await request(app).post('/api/v1/followups').set('Authorization', `Bearer ${token}`).send(makeFollowup());

      const res = await request(app)
        .get('/api/v1/followups')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/followups/:id', () => {
    it('should get followup by id', async () => {
      const create = await request(app)
        .post('/api/v1/followups')
        .set('Authorization', `Bearer ${token}`)
        .send(makeFollowup());

      const res = await request(app)
        .get(`/api/v1/followups/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.note).toBeDefined();
    });
  });

  /* ─── Update ─── */
  describe('PUT /api/v1/followups/:id', () => {
    it('should update followup status', async () => {
      const create = await request(app)
        .post('/api/v1/followups')
        .set('Authorization', `Bearer ${token}`)
        .send(makeFollowup());

      const res = await request(app)
        .put(`/api/v1/followups/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'completed', note: 'Deal closed' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('completed');
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/followups/:id', () => {
    it('should soft-delete a followup', async () => {
      const create = await request(app)
        .post('/api/v1/followups')
        .set('Authorization', `Bearer ${token}`)
        .send(makeFollowup());

      const res = await request(app)
        .delete(`/api/v1/followups/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
    });
  });

  /* ─── Upcoming ─── */
  describe('GET /api/v1/followups/upcoming', () => {
    it('should list upcoming followups', async () => {
      // Create a followup with a future date
      await request(app).post('/api/v1/followups').set('Authorization', `Bearer ${token}`)
        .send(makeFollowup({ nextFollowupDate: '2026-04-01T10:00:00.000Z' }));

      const res = await request(app)
        .get('/api/v1/followups/upcoming')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /* ─── Customer History ─── */
  describe('GET /api/v1/followups/customer/:customerId', () => {
    it('should list followups for a customer', async () => {
      await request(app).post('/api/v1/followups').set('Authorization', `Bearer ${token}`).send(makeFollowup());
      await request(app).post('/api/v1/followups').set('Authorization', `Bearer ${token}`)
        .send(makeFollowup({ note: 'Second followup' }));

      const res = await request(app)
        .get(`/api/v1/followups/customer/${customerId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    });
  });
});
