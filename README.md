# ERP Backend

Production-ready, scalable ERP backend built with Node.js, Express, MongoDB, and Redis.

## Architecture

- **Clean Architecture** with Repository + Service + Controller pattern
- **RBAC** (Role-Based Access Control) with JWT authentication
- **API Versioning** (`/api/v1/`)
- **Stateless servers** for horizontal scaling
- **Redis** caching for dashboard aggregations
- **MongoDB** indexes for high-performance queries

## Modules

| Module | Endpoints |
|--------|-----------|
| Users | Register, Login, Refresh Token, CRUD |
| Roles & Permissions | CRUD with permission arrays |
| Resources | CRUD, Module-action permissions mapping |
| Customers | CRUD, Search by mobile/name |
| Marketing Spend | CRUD, Filter by date/platform, Aggregation by platform |
| Products | CRUD, Shopify webhook sync, Variants management |
| Orders | CRUD, Shopify fulfilled sync, EBITDA calculation, Dashboard |
| Followups | CRUD, Upcoming followups, Customer history |

## Quick Start

### Prerequisites
- Node.js >= 20.x
- MongoDB 7.x
- Redis 7.x

### Local Development

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env

# Seed roles & admin user
npm run seed:roles

# Start development server
npm run dev
```

### Docker

```bash
# Start all services
docker-compose up -d --build

# Seed roles (after services are up)
docker exec -it erp-api node src/scripts/seedRoles.js

# Stop
docker-compose down
```

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/users/register` | Register new user |
| POST | `/users/login` | Login |
| POST | `/users/refresh-token` | Refresh JWT |
| POST | `/users/logout` | Logout |

### Marketing Spend
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/marketing` | Create entry |
| GET | `/marketing` | List (with date/platform filter) |
| GET | `/marketing/:id` | Get by ID |
| PUT | `/marketing/:id` | Update |
| DELETE | `/marketing/:id` | Delete |
| GET | `/marketing/by-platform` | Aggregation by platform |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List (Shopify + Manual) |
| GET | `/products/:id` | Get with variants |
| PUT | `/products/:id` | Update |
| DELETE | `/products/:id` | Delete |
| POST | `/products/:productId/variants` | Add variant |
| POST | `/products/webhook/shopify` | Shopify webhook |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders` | Create order |
| GET | `/orders` | List with filters |
| GET | `/orders/:id` | Get with items |
| PUT | `/orders/:id` | Update (recalculates EBITDA) |
| DELETE | `/orders/:id` | Delete |
| GET | `/orders/dashboard` | Revenue, EBITDA, COD vs Prepaid |
| POST | `/orders/webhook/shopify` | Shopify fulfilled orders |

### Followups
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/followups` | Create followup |
| GET | `/followups` | List |
| GET | `/followups/upcoming` | Upcoming followups |
| GET | `/followups/customer/:customerId` | Customer history |

### Resources
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/resources` | Create resource |
| GET | `/resources` | List resources |
| GET | `/resources/:id` | Get by ID |
| PUT | `/resources/:id` | Update |
| DELETE | `/resources/:id` | Delete |
| GET | `/resources/permissions` | All permissions |

## API Documentation

Swagger UI available at: `http://localhost:5000/api-docs`

## Default Admin Credentials

```
Email: admin@erp.com
Password: Admin@123456
```
**⚠️ Change in production!**

## Project Structure

```
src/
├── config/
│   ├── index.js          # Environment config
│   ├── database.js       # MongoDB connection
│   ├── redis.js          # Redis connection
│   └── swagger.js        # API documentation
├── modules/
│   ├── user/             # Authentication & user management
│   ├── role/             # RBAC roles & permissions
│   ├── customer/         # Customer profiles
│   ├── marketing/        # Marketing spend tracking
│   ├── product/          # Products + Variants + Shopify sync
│   ├── order/            # Orders + Items + EBITDA + Dashboard
│   ├── followup/         # Customer followups
│   └── resource/         # Resource & permission management
├── shared/
│   ├── middleware/        # Auth, validation, error handling, rate limit
│   ├── utils/            # Logger, helpers, cache, response format
│   ├── constants/        # Enums and constants
│   └── validators/       # Common validation schemas
├── scripts/
│   └── seedRoles.js      # Database seeding
├── app.js                # Express app setup
└── server.js             # Server entry point
```

Each module follows: `model → repository → service → controller → routes → validation`

## Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
```

---

## Production Deployment Notes

### 1. Environment Security
- Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET` (min 64 chars)
- Use environment-specific `.env` files
- Never commit `.env` to version control
- Use secrets manager (AWS Secrets Manager, Vault) in production

### 2. MongoDB Production
- Use MongoDB Atlas or self-managed replica set (min 3 nodes)
- Enable authentication
- Create application-specific database user with minimal privileges
- Set `maxPoolSize` based on expected concurrency
- Enable audit logging

### 3. Redis Production
- Use Redis Sentinel or Redis Cluster for HA
- Set `requirepass` for authentication
- Configure `maxmemory-policy` (allkeys-lru recommended)
- Use separate Redis instances for cache vs. sessions if needed

### 4. Horizontal Scaling
- Deploy behind a load balancer (Nginx, AWS ALB)
- Run multiple API containers (stateless design)
- Use PM2 cluster mode or Kubernetes HorizontalPodAutoscaler
- Session/auth is JWT-based (no sticky sessions needed)

### 5. Monitoring
- Integrate with APM (Datadog, New Relic, or Prometheus + Grafana)
- Set up alerts for error rates, response times, CPU/memory
- Use structured logging (Winston) piped to ELK/CloudWatch

### 6. CI/CD
- Run lint + tests in CI pipeline
- Build Docker image and push to registry
- Deploy with rolling updates (zero-downtime)

---

## Scalability Architecture (100k+ Users)

```
                    ┌─────────────────┐
                    │   Load Balancer  │
                    │  (Nginx / ALB)   │
                    └────────┬────────┘
                             │
            ┌────────────────┼────────────────┐
            │                │                │
     ┌──────▼──────┐  ┌─────▼──────┐  ┌─────▼──────┐
     │  API Node 1 │  │ API Node 2 │  │ API Node N │
     │  (Stateless) │  │ (Stateless) │  │ (Stateless) │
     └──────┬──────┘  └─────┬──────┘  └─────┬──────┘
            │                │                │
     ┌──────▼────────────────▼────────────────▼──────┐
     │              MongoDB Replica Set               │
     │  (Primary + Secondary + Arbiter)               │
     │  - Read preference: secondaryPreferred         │
     │  - Write concern: majority                     │
     └───────────────────────────────────────────────┘
            │
     ┌──────▼───────────────────────────────────────┐
     │              Redis Cluster / Sentinel          │
     │  - Dashboard cache (TTL: 2min)                │
     │  - Rate limiting counters                     │
     │  - Session-less (JWT)                         │
     └───────────────────────────────────────────────┘
```

### Key Scalability Decisions

1. **Stateless API servers** — No server-side sessions; JWT tokens carry auth state
2. **MongoDB indexes** — Compound indexes on all frequently queried fields
3. **Redis caching** — Dashboard aggregations cached with short TTL (2 min)
4. **Pagination everywhere** — Capped at 100 items per page, cursor-based available
5. **lean() queries** — Returns plain JS objects instead of Mongoose documents
6. **Projection** — Select only needed fields to reduce payload
7. **Aggregation pipelines** — Server-side computation for dashboard stats
8. **Connection pooling** — MongoDB pool of 50 connections per node
9. **Rate limiting** — 100 req/15min globally, 20 req/15min on auth endpoints
10. **Async error handling** — No try-catch overhead; centralized error middleware
11. **Docker** — Multi-stage build with non-root user, health checks
12. **Compression** — gzip response compression for reduced bandwidth
