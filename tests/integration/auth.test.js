const { getAuthToken, seedRole } = require('../helpers/testSetup');
const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/modules/user/user.model');

describe('Auth & User endpoints', () => {
  let token, roleId;

  beforeEach(async () => {
    const auth = await getAuthToken();
    token = auth.token;
    roleId = auth.roleId;
  });

  /* ─── Register ─── */
  describe('POST /api/v1/users/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/v1/users/register')
        .send({
          name: 'New User',
          email: 'newuser@test.com',
          password: 'Test@12345',
          role: roleId,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('newuser@test.com');
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    it('should reject duplicate email', async () => {
      await request(app)
        .post('/api/v1/users/register')
        .send({ name: 'U1', email: 'dup@test.com', password: 'Test@12345', role: roleId });

      const res = await request(app)
        .post('/api/v1/users/register')
        .send({ name: 'U2', email: 'dup@test.com', password: 'Test@12345', role: roleId });

      expect(res.status).toBe(409);
    });

    it('should reject invalid email format', async () => {
      const res = await request(app)
        .post('/api/v1/users/register')
        .send({ name: 'Bad', email: 'not-an-email', password: 'Test@12345', role: roleId });

      expect(res.status).toBe(400);
    });
  });

  /* ─── Login ─── */
  describe('POST /api/v1/users/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/v1/users/register')
        .send({ name: 'Login User', email: 'login@test.com', password: 'Test@12345', role: roleId });
    });

    it('should login with correct credentials', async () => {
      const res = await request(app)
        .post('/api/v1/users/login')
        .send({ email: 'login@test.com', password: 'Test@12345' });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.email).toBe('login@test.com');
    });

    it('should reject wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/users/login')
        .send({ email: 'login@test.com', password: 'WrongPass1' });

      expect(res.status).toBe(401);
    });

    it('should reject non-existent email', async () => {
      const res = await request(app)
        .post('/api/v1/users/login')
        .send({ email: 'nope@test.com', password: 'Test@12345' });

      expect(res.status).toBe(401);
    });
  });

  /* ─── Refresh Token ─── */
  describe('POST /api/v1/users/refresh-token', () => {
    it('should refresh with valid refresh token', async () => {
      const reg = await request(app)
        .post('/api/v1/users/register')
        .send({ name: 'Refresh', email: 'refresh@test.com', password: 'Test@12345', role: roleId });

      const res = await request(app)
        .post('/api/v1/users/refresh-token')
        .send({ refreshToken: reg.body.data.refreshToken });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should reject invalid refresh token', async () => {
      const res = await request(app)
        .post('/api/v1/users/refresh-token')
        .send({ refreshToken: 'invalid-token-here' });

      expect(res.status).toBe(401);
    });
  });

  /* ─── Profile ─── */
  describe('GET /api/v1/users/profile', () => {
    it('should return current user profile', async () => {
      const res = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('name');
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).get('/api/v1/users/profile');
      expect(res.status).toBe(401);
    });
  });

  /* ─── List Users ─── */
  describe('GET /api/v1/users', () => {
    it('should list users with pagination', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('meta');
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /* ─── Logout ─── */
  describe('POST /api/v1/users/logout', () => {
    it('should logout successfully', async () => {
      const res = await request(app)
        .post('/api/v1/users/logout')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
    });
  });

  /* ─── Authorization ─── */
  describe('Authorization checks', () => {
    it('should reject user without proper permissions', async () => {
      const auth = await getAuthToken(['marketing.view']); // no user.view

      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${auth.token}`);

      expect(res.status).toBe(403);
    });
  });
});
