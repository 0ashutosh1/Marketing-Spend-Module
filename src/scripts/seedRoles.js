/**
 * Seed script for roles and initial admin user.
 * Run: node src/scripts/seedRoles.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const Role = require('../modules/role/role.model');
const User = require('../modules/user/user.model');

const ALL_PERMISSIONS = [
  // Marketing
  'marketing.create', 'marketing.view', 'marketing.edit', 'marketing.delete',
  // Product
  'product.create', 'product.view', 'product.edit', 'product.delete',
  // Order
  'order.create', 'order.view', 'order.edit', 'order.delete',
  // Customer
  'customer.create', 'customer.view', 'customer.edit', 'customer.delete',
  // Followup
  'followup.create', 'followup.view', 'followup.edit', 'followup.delete',
  // User
  'user.create', 'user.view', 'user.edit', 'user.delete',
  // Role
  'role.create', 'role.view', 'role.edit', 'role.delete',
  // Resource
  'resource.create', 'resource.view', 'resource.edit', 'resource.delete',
];

const roles = [
  {
    name: 'superadmin',
    description: 'Super administrator with all permissions',
    permissions: ['*'],
  },
  {
    name: 'admin',
    description: 'Administrator with full module access',
    permissions: ALL_PERMISSIONS,
  },
  {
    name: 'manager',
    description: 'Manager with view and edit permissions',
    permissions: [
      'marketing.create', 'marketing.view', 'marketing.edit',
      'product.view', 'product.edit',
      'order.create', 'order.view', 'order.edit',
      'customer.create', 'customer.view', 'customer.edit',
      'followup.create', 'followup.view', 'followup.edit',
      'user.view',
    ],
  },
  {
    name: 'sales',
    description: 'Sales team member',
    permissions: [
      'order.create', 'order.view', 'order.edit',
      'customer.create', 'customer.view', 'customer.edit',
      'followup.create', 'followup.view', 'followup.edit',
      'product.view',
    ],
  },
  {
    name: 'viewer',
    description: 'Read-only access',
    permissions: [
      'marketing.view',
      'product.view',
      'order.view',
      'customer.view',
      'followup.view',
    ],
  },
];

const seedRoles = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/erp_db';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Seed roles
    for (const roleData of roles) {
      const existing = await Role.findOne({ name: roleData.name });
      if (existing) {
        await Role.findByIdAndUpdate(existing._id, roleData);
        console.log(`  Updated role: ${roleData.name}`);
      } else {
        await Role.create(roleData);
        console.log(`  Created role: ${roleData.name}`);
      }
    }

    // Create default superadmin user if not exists
    const superadminRole = await Role.findOne({ name: 'superadmin' });
    const existingAdmin = await User.findOne({ email: 'admin@erp.com' });

    if (!existingAdmin && superadminRole) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@erp.com',
        password: 'Admin@123456',
        role: superadminRole._id,
      });
      console.log('\n  Created default admin user:');
      console.log('    Email: admin@erp.com');
      console.log('    Password: Admin@123456');
      console.log('    ⚠️  CHANGE THIS PASSWORD IN PRODUCTION!');
    } else {
      console.log('\n  Admin user already exists');
    }

    console.log('\nSeed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedRoles();
