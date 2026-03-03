const { getAuthToken } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');

describe('Product endpoints', () => {
  let token;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
  });

  const validProduct = {
    title: 'Herbal Face Cream',
    sku: 'HFC-001',
    description: 'Natural herbal face cream 50ml',
    price: 499,
  };

  /* ─── Create ─── */
  describe('POST /api/v1/products', () => {
    it('should create a new product', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('Herbal Face Cream');
      expect(res.body.data.price).toBe(499);
    });

    it('should reject missing title', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${token}`)
        .send({ price: 499 });

      expect(res.status).toBe(400);
    });
  });

  /* ─── List ─── */
  describe('GET /api/v1/products', () => {
    it('should list products with pagination', async () => {
      await request(app).post('/api/v1/products').set('Authorization', `Bearer ${token}`).send(validProduct);

      const res = await request(app)
        .get('/api/v1/products')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
    });

    it('should filter by status', async () => {
      await request(app).post('/api/v1/products').set('Authorization', `Bearer ${token}`).send(validProduct);

      const res = await request(app)
        .get('/api/v1/products?status=active')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  /* ─── Get by ID ─── */
  describe('GET /api/v1/products/:id', () => {
    it('should get product with variants', async () => {
      const create = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);

      const res = await request(app)
        .get(`/api/v1/products/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Herbal Face Cream');
    });
  });

  /* ─── Update ─── */
  describe('PUT /api/v1/products/:id', () => {
    it('should update product', async () => {
      const create = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);

      const res = await request(app)
        .put(`/api/v1/products/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ price: 599, title: 'Herbal Face Cream Premium' });

      expect(res.status).toBe(200);
      expect(res.body.data.price).toBe(599);
    });
  });

  /* ─── Delete (soft) ─── */
  describe('DELETE /api/v1/products/:id', () => {
    it('should soft-delete a product', async () => {
      const create = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);

      const res = await request(app)
        .delete(`/api/v1/products/${create.body.data._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
    });
  });

  /* ─── Variant CRUD ─── */
  describe('Variant routes', () => {
    let productId;

    beforeEach(async () => {
      const create = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);
      productId = create.body.data._id;
    });

    it('should add a variant to a product', async () => {
      const res = await request(app)
        .post(`/api/v1/products/${productId}/variants`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: '100ml',
          sku: 'HFC-001-100',
          price: 799,
          inventory: 50,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('100ml');
    });

    it('should list variants for a product', async () => {
      await request(app)
        .post(`/api/v1/products/${productId}/variants`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '50ml', sku: 'HFC-001-50', price: 499, inventory: 100 });

      const res = await request(app)
        .get(`/api/v1/products/${productId}/variants`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });
});
