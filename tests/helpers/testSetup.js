/**
 * Shared test utilities for integration tests.
 *
 * Every integration test file should:
 *   require('./helpers/testSetup');   // at the very top
 *
 * This wires up beforeAll / afterAll / afterEach hooks automatically.
 */

const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const TEST_DB_URI = process.env.MONGO_TEST_URI || 'mongodb://localhost:27017/erp_test';

/* ───────── DB lifecycle ───────── */

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_DB_URI);
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.db.dropDatabase();
    await mongoose.connection.close();
  }
});

afterEach(async () => {
  if (mongoose.connection.readyState !== 0) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
});

/* ───────── Helpers ───────── */

const Role = require('../../src/modules/role/role.model');
const User = require('../../src/modules/user/user.model');
const config = require('../../src/config');

/**
 * Seed an admin role + user and return a valid JWT access token.
 * Optionally supply custom permissions.
 */
async function getAuthToken(permissions = ['*']) {
  const role = await Role.create({
    name: `admin_${Date.now()}`,
    description: 'Test admin role',
    permissions,
  });

  const hashed = await bcrypt.hash('Test@12345', 12);
  const user = await User.collection.insertOne({
    name: 'Test Admin',
    email: `admin_${Date.now()}@test.com`,
    password: hashed,
    role: role._id,
    isActive: true,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const payload = {
    id: user.insertedId.toString(),
    email: `admin_${Date.now()}@test.com`,
    role: role.name,
    permissions,
  };

  const token = jwt.sign(payload, config.jwt.secret, { expiresIn: '1h' });

  return { token, userId: user.insertedId.toString(), roleId: role._id.toString(), role };
}

/**
 * Seed a role and return it.
 */
async function seedRole(overrides = {}) {
  return Role.create({
    name: `role_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    description: 'Test role',
    permissions: ['*'],
    ...overrides,
  });
}

module.exports = { getAuthToken, seedRole };
