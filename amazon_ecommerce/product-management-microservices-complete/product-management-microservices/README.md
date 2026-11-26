# Product Management Microservices (Complete runnable starter)

A local Docker Compose project using React + Vite, NestJS API Gateway, NestJS Auth/Product/Category services, Express Inventory service, PostgreSQL and DynamoDB Local.

## Prerequisites
- Docker Desktop with Docker Compose v2
- 4-6 GB free RAM recommended
- Ports 3000, 5173, 5432 and 8000 available

No local Node.js installation is required when running the full stack with Docker.

## Run
1. Extract the ZIP and open a terminal in this folder.
2. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`; Git Bash/Linux/macOS: `cp .env.example .env`).
3. Change `JWT_SECRET` in `.env` to a long random secret.
4. Run: `docker compose up --build`
5. Open http://localhost:5173

First startup may take several minutes while images and npm dependencies are downloaded. Keep the terminal open. Use `docker compose up --build -d` to run in background.

## First use
- Select Register and create a user with a password of at least 8 characters.
- Sign in.
- Add products in the UI.
- Set inventory quantities in the product table. Inventory is stored in DynamoDB Local.
- Product and category records are stored in PostgreSQL.

The first registered account has role USER. For an ADMIN account, update the user's role in PostgreSQL after registration:

```sql
UPDATE users SET role='ADMIN' WHERE email='your-email@example.com';
```

Connect to the local database with `docker compose exec postgres psql -U app -d productdb` (adjust credentials if changed).

## Services and ports
| Component | Container port | Host URL |
|---|---:|---|
| React UI | 80 | http://localhost:5173 |
| NestJS API Gateway | 3000 | http://localhost:3000 |
| Auth service | 3001 | internal only |
| Product service | 3002 | internal only |
| Category service | 3003 | internal only |
| Express Inventory service | 3004 | internal only |
| PostgreSQL | 5432 | localhost:5432 |
| DynamoDB Local | 8000 | localhost:8000 |

Only the gateway is exposed for application APIs. Backend services communicate over the Compose network.

## API reference
All application APIs go through `http://localhost:3000`. For protected endpoints send `Authorization: Bearer <accessToken>`.

### Auth (public)
- `POST /auth/register` JSON: `{ "name":"Demo User", "email":"demo@example.com", "password":"Password123" }`
- `POST /auth/login` JSON: `{ "email":"demo@example.com", "password":"Password123" }`

### Products (JWT required)
- `GET /products?page=1&limit=10&search=phone`
- `GET /products/:id`
- `POST /products` JSON: `{ "name":"Phone", "sku":"PH-001", "price":599.99, "description":"Demo", "category_id":null }`
- `PUT /products/:id` JSON: fields to update
- `DELETE /products/:id`

### Categories (JWT required)
- `GET /categories`
- `POST /categories` JSON: `{ "name":"Electronics", "description":"Electronic goods" }`
- `PUT /categories/:id`
- `DELETE /categories/:id`

### Inventory (JWT required)
- `GET /inventory/:productId`
- `PUT /inventory/:productId` JSON: `{ "quantity":25 }`
- `POST /inventory/:productId/adjust` JSON: `{ "delta":-2 }` (prevents negative stock)

### Health
- `GET /health`

## Data ownership
- Auth service owns users table in PostgreSQL.
- Product service owns products table in PostgreSQL.
- Category service owns categories table in PostgreSQL.
- Inventory service owns Inventory table in DynamoDB.
- Services use the same local PostgreSQL instance for this training starter, but each service accesses only its own tables. For production, use separately managed databases/credentials and migrations.

## Useful commands
```bash
docker compose ps
docker compose logs -f gateway
docker compose logs -f product-service
docker compose down
# WARNING: this removes the PostgreSQL volume and all local database data
docker compose down -v
```

## Important security and production notes
This is a complete local learning starter, not a production-certified deployment. It includes password hashing (bcrypt), JWT issuance and gateway JWT verification, and internal-only backend ports. Before production:
- Add role-based authorization policies and enforce permissions in each service, not only at the gateway.
- Add DTO/schema validation, rate limiting, request size limits, security headers, refresh-token rotation and account lockout policies.
- Use a managed secrets store and strong unique JWT secret; never commit `.env`.
- Add database migrations, backups, monitoring, structured logs, tracing, TLS and CI/CD.
- Configure DynamoDB IAM least privilege and use AWS DynamoDB in deployed environments.
- Add integration/e2e tests and resilient service-to-service communication.

## Troubleshooting
- If ports are busy, stop the process using them or change host-side port mappings in `docker-compose.yml`.
- If the database schema was initialized with old settings, `docker compose down -v` recreates it but deletes all local data.
- Check startup errors with `docker compose logs -f <service>`.
- DynamoDB Local starts empty each time because this project uses in-memory mode. Change the command to persistent mode and mount a volume if you want local inventory data retained across restarts.
