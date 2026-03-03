const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');

describe('Resource endpoints', () => {
  let token;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
  });

  const validResource = {
    name: 'Order Management',
    module: 'order',
    actions: ['create', 'view', 'edit', 'delete'],
    description: 'Full order management access',
  };

  /* ─── Create ─── */
  describe('POST /api/v1/resources', () => {
    it('should create a new resource', async () => {
      const res = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send(validResource);

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Order Management');
      expect(res.body.data.module).toBe('order');
      expect(res.body.data.actions).toHaveLength(4);
      expect(res.body.data.slug).toBeDefined();
    });

    it('should reject duplicate name', async () => {
      await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send(validResource);

      const res = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send(validResource);

      expect(res.status).toBe(409);
    });

    it('should reject invalid module', async () => {
      const res = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validResource, name: 'Unique', module: 'nonexistent' });

      expect(res.status).toBe(400);
    });

    it('should reject missing actions', async () => {
      const res = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'No Actions', module: 'order' });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List ─── */
  describe('GET /api/v1/resources', () => {
    it('should list resources with pagination', async () => {
      await request(app).post('/api/v1/resources').set('Authorization', `Bearer ${token}`).send(validResource);
      await request(app).post('/api/v1/resources').set('Authorization', `Bearer ${token}`)
        .send({ ...validResource, name: 'Customer Management', module: 'customer' });

      const res = await request(app)
        .get('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBe(2);
    });

    it('should filter by module', async () => {
      await request(app).post('/api/v1/resources').set('Authorization', `Bearer ${token}`).send(validResource);
      await request(app).post('/api/v1/resources').set('Authorization', `Bearer ${token}`)
        .send({ ...validResource, name: 'User Management', module: 'user' });

      const res = await request(app)
        .get('/api/v1/resources?module=order')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.every((r) => r.module === 'order')).toBe(true);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/resources/:id', () => {
    it('should get resource by id', async () => {
      const create = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send(validResource);

      const res = await request(app)
        .get(`/api/v1/resources/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Order Management');
    });

    it('should 404 for non-existent id', async () => {
      const res = await request(app)
        .get('/api/v1/resources/aaaaaaaaaaaaaaaaaaaaaaaa')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  /* ─── Update ─── */
  describe('PUT /api/v1/resources/:id', () => {
    it('should update resource actions', async () => {
      const create = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send(validResource);

      const res = await request(app)
        .put(`/api/v1/resources/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ actions: ['view'], isActive: false });

      expect(res.status).toBe(200);
      expect(res.body.data.actions).toHaveLength(1);
      expect(res.body.data.isActive).toBe(false);
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/resources/:id', () => {
    it('should soft-delete a resource', async () => {
      const create = await request(app)
        .post('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`)
        .send(validResource);

      const del = await request(app)
        .delete(`/api/v1/resources/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(del.status).toBe(200);

      const list = await request(app)
        .get('/api/v1/resources')
        .set('Authorization', `Bearer ${token}`);

      expect(list.body.data.length).toBe(0);
    });
  });

  /* ─── Permissions ─── */
  describe('GET /api/v1/resources/permissions', () => {
    it('should return all permission strings', async () => {
      await request(app).post('/api/v1/resources').set('Authorization', `Bearer ${token}`).send(validResource);

      const res = await request(app)
        .get('/api/v1/resources/permissions')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
