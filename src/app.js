const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');

const config = require('./config');
const logger = require('./shared/utils/logger');
const errorHandler = require('./shared/middleware/errorHandler');
const { globalLimiter } = require('./shared/middleware/rateLimiter');
const { NotFoundError } = require('./shared/utils/AppError');

// Route imports
const userRoutes = require('./modules/user/user.routes');
const roleRoutes = require('./modules/role/role.routes');
const customerRoutes = require('./modules/customer/customer.routes');
const marketingRoutes = require('./modules/marketing/marketing.routes');
const productRoutes = require('./modules/product/product.routes');
const orderRoutes = require('./modules/order/order.routes');
const followupRoutes = require('./modules/followup/followup.routes');
const resourceRoutes = require('./modules/resource/resource.routes');

// Swagger
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();

// ─── Security Middleware ─────────────────────────
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(hpp());
app.use(mongoSanitize());

// ─── Body Parsing ────────────────────────────────
// Raw body for Shopify webhook HMAC verification
app.use('/api/v1/products/webhook/shopify', express.raw({ type: 'application/json' }));
app.use('/api/v1/orders/webhook/shopify', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Compression ─────────────────────────────────
app.use(compression());

// ─── Logging ─────────────────────────────────────
if (config.env !== 'test') {
  app.use(
    morgan('combined', {
      stream: { write: (message) => logger.http(message.trim()) },
    })
  );
}

// ─── Rate Limiting ───────────────────────────────
app.use('/api/', globalLimiter);

// ─── Health Check ────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'ERP Backend is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
  });
});

// ─── API Documentation ──────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'ERP API Documentation',
  customCss: '.swagger-ui .topbar { display: none }',
}));

// ─── API Routes (v1) ────────────────────────────
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/users`, userRoutes);
app.use(`${API_PREFIX}/roles`, roleRoutes);
app.use(`${API_PREFIX}/customers`, customerRoutes);
app.use(`${API_PREFIX}/marketing`, marketingRoutes);
app.use(`${API_PREFIX}/products`, productRoutes);
app.use(`${API_PREFIX}/orders`, orderRoutes);
app.use(`${API_PREFIX}/followups`, followupRoutes);
app.use(`${API_PREFIX}/resources`, resourceRoutes);

// ─── 404 Handler ─────────────────────────────────
app.all('*', (req, _res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});

// ─── Global Error Handler ────────────────────────
app.use(errorHandler);

module.exports = app;
