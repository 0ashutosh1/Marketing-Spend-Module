const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');

describe('Roles endpoints', () => {
  let token;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
  });

  /* ─── Create ─── */
  describe('POST /api/v1/roles', () => {
    it('should create a new role', async () => {
      const res = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'sales_agent',
          description: 'Can manage orders',
          permissions: ['order.view', 'order.create'],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('sales_agent');
      expect(res.body.data.permissions).toContain('order.view');
    });

    it('should reject duplicate role name', async () => {
      await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'duplicate_role', permissions: ['order.view'] });

      const res = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'duplicate_role', permissions: ['marketing.view'] });

      expect(res.status).toBe(409);
    });

    it('should reject missing name', async () => {
      const res = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({ permissions: ['order.view'] });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List ─── */
  describe('GET /api/v1/roles', () => {
    it('should list all roles', async () => {
      const res = await request(app)
        .get('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/roles/:id', () => {
    it('should get role by id', async () => {
      const create = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'viewer', permissions: ['order.view'] });

      const res = await request(app)
        .get(`/api/v1/roles/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('viewer');
    });

    it('should 404 for non-existent id', async () => {
      const res = await request(app)
        .get('/api/v1/roles/aaaaaaaaaaaaaaaaaaaaaaaa')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  /* ─── Update ─── */
  describe('PUT /api/v1/roles/:id', () => {
    it('should update role permissions', async () => {
      const create = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'updatable', permissions: ['order.view'] });

      const res = await request(app)
        .put(`/api/v1/roles/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ permissions: ['order.view', 'order.create', 'order.edit'] });

      expect(res.status).toBe(200);
      expect(res.body.data.permissions).toHaveLength(3);
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/roles/:id', () => {
    it('should soft-delete a role', async () => {
      const create = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'deletable', permissions: ['test.view'] });

      const res = await request(app)
        .delete(`/api/v1/roles/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);

      // Should not appear in list
      const list = await request(app)
        .get('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`);

      const found = list.body.data.find((r) => r.name === 'deletable');
      expect(found).toBeUndefined();
    });
  });
});
