const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ERP Backend API',
      version: '1.0.0',
      description: 'Production-ready ERP backend with Marketing Spend, Products, Orders, Followups, and Customer management.',
      contact: {
        name: 'ERP Support',
      },
    },
    servers: [
      {
        url: '/api/v1',
        description: 'API v1',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        // ─── Error Response ──────────────
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: { type: 'array', items: { type: 'object' } },
          },
        },
        // ─── Pagination Meta ─────────────
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
        // ─── User ────────────────────────
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'object' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password', 'role'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            role: { type: 'string', description: 'Role ObjectId' },
          },
        },
        // ─── Role ────────────────────────
        Role: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            permissions: { type: 'array', items: { type: 'string' } },
            isActive: { type: 'boolean' },
          },
        },
        // ─── Customer ────────────────────
        Customer: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            mobile: { type: 'string' },
            email: { type: 'string' },
            address: {
              type: 'object',
              properties: {
                street: { type: 'string' },
                city: { type: 'string' },
                state: { type: 'string' },
                pincode: { type: 'string' },
                country: { type: 'string' },
              },
            },
          },
        },
        // ─── Marketing Spend ─────────────
        MarketingSpend: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            platform: { type: 'string', enum: ['Meta', 'Amazon', 'Flipkart', 'Google', 'Other'] },
            amount: { type: 'number' },
            date: { type: 'string', format: 'date' },
            description: { type: 'string' },
            campaignName: { type: 'string' },
            createdBy: { type: 'object' },
          },
        },
        // ─── Product ─────────────────────
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string' },
            sourceType: { type: 'string', enum: ['shopify', 'manual'] },
            price: { type: 'number' },
            sku: { type: 'string' },
            inventory: { type: 'integer' },
            status: { type: 'string', enum: ['active', 'draft', 'archived'] },
          },
        },
        // ─── Order ───────────────────────
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            orderNumber: { type: 'string' },
            customer: { type: 'object' },
            status: { type: 'string' },
            paymentMode: { type: 'string', enum: ['COD', 'Prepaid', 'PartialCOD'] },
            totalAmount: { type: 'number' },
            actualCost: { type: 'number' },
            shippingCost: { type: 'number' },
            discount: { type: 'number' },
            marketingCost: { type: 'number' },
            ebitda: { type: 'number' },
          },
        },
        // ─── Dashboard ───────────────────
        Dashboard: {
          type: 'object',
          properties: {
            totalRevenue: { type: 'number' },
            totalEbitda: { type: 'number' },
            totalOrders: { type: 'integer' },
            avgOrderValue: { type: 'number' },
            paymentBreakdown: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  paymentMode: { type: 'string' },
                  count: { type: 'integer' },
                  totalAmount: { type: 'number' },
                },
              },
            },
          },
        },
        // ─── Followup ────────────────────
        Followup: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            customer: { type: 'object' },
            order: { type: 'object' },
            note: { type: 'string' },
            nextFollowupDate: { type: 'string', format: 'date-time' },
            status: { type: 'string', enum: ['pending', 'completed', 'missed', 'rescheduled'] },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/*/*.routes.js', './src/modules/*/*.controller.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
