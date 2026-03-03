const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');

describe('Customer endpoints', () => {
  let token;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
  });

  const validCustomer = {
    name: 'Raj Kumar',
    mobile: '9876543210',
    email: 'raj@test.com',
    address: { street: '123 MG Road', city: 'Mumbai', state: 'MH', pincode: '400001' },
  };

  /* ─── Create ─── */
  describe('POST /api/v1/customers', () => {
    it('should create a new customer', async () => {
      const res = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send(validCustomer);

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Raj Kumar');
      expect(res.body.data.mobile).toBe('9876543210');
    });

    it('should reject invalid mobile number', async () => {
      const res = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validCustomer, mobile: '12345' });

      expect(res.status).toBe(400);
    });

    it('should reject missing name', async () => {
      const res = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send({ mobile: '9876543210' });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List ─── */
  describe('GET /api/v1/customers', () => {
    it('should list customers with pagination', async () => {
      await request(app).post('/api/v1/customers').set('Authorization', `Bearer ${token}`).send(validCustomer);

      const res = await request(app)
        .get('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/customers/:id', () => {
    it('should get customer by id', async () => {
      const create = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send(validCustomer);

      const res = await request(app)
        .get(`/api/v1/customers/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('raj@test.com');
    });
  });

  /* ─── Update ─── */
  describe('PUT /api/v1/customers/:id', () => {
    it('should update customer details', async () => {
      const create = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send(validCustomer);

      const res = await request(app)
        .put(`/api/v1/customers/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Raj Kumar Updated', notes: 'VIP customer' });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Raj Kumar Updated');
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/customers/:id', () => {
    it('should soft-delete a customer', async () => {
      const create = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send(validCustomer);

      const res = await request(app)
        .delete(`/api/v1/customers/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
    });
  });

  /* ─── Search ─── */
  describe('GET /api/v1/customers/search', () => {
    it('should search customers by mobile', async () => {
      await request(app).post('/api/v1/customers').set('Authorization', `Bearer ${token}`).send(validCustomer);

      const res = await request(app)
        .get('/api/v1/customers/search?q=9876543210')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });
});
