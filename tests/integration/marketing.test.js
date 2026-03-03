const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');

describe('Marketing Spend endpoints', () => {
  let token;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
  });

  const validEntry = {
    platform: 'Meta',
    amount: 5000,
    date: '2026-03-01',
    description: 'Facebook campaign Q1',
    campaignName: 'Spring Sale 2026',
  };

  /* ─── Create ─── */
  describe('POST /api/v1/marketing', () => {
    it('should create a marketing spend entry', async () => {
      const res = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send(validEntry);

      expect(res.status).toBe(201);
      expect(res.body.data.platform).toBe('Meta');
      expect(res.body.data.amount).toBe(5000);
    });

    it('should reject invalid platform', async () => {
      const res = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validEntry, platform: 'TikTok' });

      expect(res.status).toBe(400);
    });

    it('should reject negative amount', async () => {
      const res = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validEntry, amount: -100 });

      expect(res.status).toBe(400);
    });

    it('should reject missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send({ platform: 'Meta' });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List with filters ─── */
  describe('GET /api/v1/marketing', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/marketing').set('Authorization', `Bearer ${token}`).send(validEntry);
      await request(app).post('/api/v1/marketing').set('Authorization', `Bearer ${token}`)
        .send({ ...validEntry, platform: 'Google', amount: 3000 });
    });

    it('should list all entries', async () => {
      const res = await request(app)
        .get('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBe(2);
    });

    it('should filter by platform', async () => {
      const res = await request(app)
        .get('/api/v1/marketing?platform=Meta')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.every((e) => e.platform === 'Meta')).toBe(true);
    });

    it('should filter by date range', async () => {
      const res = await request(app)
        .get('/api/v1/marketing?startDate=2026-03-01&endDate=2026-03-31')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/marketing/:id', () => {
    it('should get entry by id', async () => {
      const create = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send(validEntry);

      const res = await request(app)
        .get(`/api/v1/marketing/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.campaignName).toBe('Spring Sale 2026');
    });

    it('should 404 for non-existent entry', async () => {
      const res = await request(app)
        .get('/api/v1/marketing/aaaaaaaaaaaaaaaaaaaaaaaa')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  /* ─── Update ─── */
  describe('PUT /api/v1/marketing/:id', () => {
    it('should update an entry', async () => {
      const create = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send(validEntry);

      const res = await request(app)
        .put(`/api/v1/marketing/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: 7500 });

      expect(res.status).toBe(200);
      expect(res.body.data.amount).toBe(7500);
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/marketing/:id', () => {
    it('should soft-delete an entry', async () => {
      const create = await request(app)
        .post('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`)
        .send(validEntry);

      const del = await request(app)
        .delete(`/api/v1/marketing/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(del.status).toBe(200);

      // Should not appear in list
      const list = await request(app)
        .get('/api/v1/marketing')
        .set('Authorization', `Bearer ${token}`);

      expect(list.body.data.length).toBe(0);
    });
  });

  /* ─── Aggregation (by-platform) ─── */
  describe('GET /api/v1/marketing/by-platform', () => {
    it('should aggregate spending by platform', async () => {
      await request(app).post('/api/v1/marketing').set('Authorization', `Bearer ${token}`).send(validEntry);
      await request(app).post('/api/v1/marketing').set('Authorization', `Bearer ${token}`)
        .send({ ...validEntry, amount: 2000 });

      const res = await request(app)
        .get('/api/v1/marketing/by-platform')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
