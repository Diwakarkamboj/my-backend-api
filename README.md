# Orders Management REST API

A production-structured RESTful backend service built with **Node.js, TypeScript, Express, Zod, Prisma ORM, and PostgreSQL**, containerized with a **multi-stage Docker build** and verified with an **automated Vitest + Supertest integration suite**.

---

## Tech Stack & Engineering Highlights

* **Runtime & Language:** Node.js 20, TypeScript (strict compilation to `dist/`)
* **Framework & Validation:** Express.js with runtime schema validation via **Zod** (`400 Bad Request` field-level error reporting & malformed JSON handling)
* **Database & ORM:** PostgreSQL 17 with **Prisma ORM** (UUID primary keys, typed queries, automated schema migrations)
* **Containerization:**
  * Two-stage `Dockerfile` (`builder` + slim `runner`) running as a non-root `node` user
  * `docker-compose.yml` orchestrating API + PostgreSQL with `pg_isready` health checks, `.env` variable substitution, named volume persistence (`postgres_data`), and automatic `prisma migrate deploy` on startup
* **Automated & Manual API Testing:**
  * **Vitest + Supertest** (`src/app.ts` decoupled from `src/index.ts` for port-conflict-free in-memory HTTP execution against PostgreSQL with `afterAll` test-data cleanup)
  * Version-controlled **Postman** collections and environments under `postman/`

---

## Project Structure

```text
my-backend-api/
├── postman/
│   ├── collections/             # Exported Postman request collections
│   ├── environments/            # Local & container environment configs
│   └── specs/                   # API specifications
├── prisma/
│   ├── migrations/              # Versioned PostgreSQL schema migrations
│   └── schema.prisma            # Order data model & datasource config
├── src/
│   ├── app.ts                   # Express app, routes, Zod validation & error middleware
│   ├── db.ts                    # Shared PrismaClient instance
│   └── index.ts                 # HTTP server entry point (port binding)
├── tests/
│   ├── health.test.ts           # Health endpoint smoke test
│   ├── orders.happy.test.ts     # End-to-end CRUD lifecycle integration tests
│   └── orders.negative.test.ts  # Edge-case guardrails (400, 404, 409)
├── .dockerignore
├── .env.example                 # Environment variable template
├── docker-compose.yml           # Multi-container API + Postgres orchestration
├── Dockerfile                   # Multi-stage production container build
├── package.json
└── tsconfig.json
```

---

## Quick Start (Docker Compose — Recommended)

Run the entire stack (PostgreSQL + auto-migrations + API server) with a single command:

1. **Create your local `.env` file from the template:**
   ```bash
   cp .env.example .env
   ```
   Default local credentials work out of the box:
   ```env
   POSTGRES_USER=admin
   POSTGRES_PASSWORD=secretpass
   POSTGRES_DB=orders_db
   DATABASE_URL="postgresql://admin:secretpass@localhost:5432/orders_db?schema=public"
   ```

2. **Build and start containers in detached mode:**
   ```bash
   docker compose up -d --build
   ```

3. **Verify container health and startup logs:**
   ```bash
   docker compose ps
   docker compose logs api
   ```
   The API will be live at **`http://localhost:3000`**.

4. **Stop containers (data persists in `postgres_data` volume):**
   ```bash
   docker compose down
   ```

---

## Local Development Setup (Without API Container)

Run the TypeScript server locally with hot-reload while keeping PostgreSQL in Docker:

```bash
# 1. Start only the PostgreSQL database container
docker compose up -d db

# 2. Install dependencies & generate Prisma Client
npm install
npx prisma generate

# 3. Apply database migrations
npx prisma migrate deploy

# 4. Start development server with tsx watch
npm run dev
```

---

## API Endpoints & Postman Collection

Import the collection from `postman/collections/` (or open this repository directly in the Postman VS Code extension) to test all endpoints interactively:

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service health and uptime check | `200` |
| `GET` | `/api/v1/orders` | Fetch all orders sorted by newest first | `200` |
| `GET` | `/api/v1/orders/:id` | Fetch a single order by UUID | `200`, `404` |
| `POST` | `/api/v1/orders` | Create a new order (blocks duplicate `PENDING` orders for same customer + item) | `201`, `400`, `409` |
| `PATCH` | `/api/v1/orders/:id` | Update order status (`PENDING`, `COMPLETED`, `CANCELLED`) | `200`, `400`, `404` |
| `DELETE` | `/api/v1/orders/:id` | Delete an order by UUID | `200`, `404` |

### Sample `POST /api/v1/orders` Request

```json
{
  "customerName": "Diwakar",
  "item": "Keychron Q1 Pro",
  "amount": 320
}
```

---

## Running Automated Tests

Ensure PostgreSQL is running (`docker compose up -d db`), then execute the Vitest + Supertest suite:

```bash
npm test
```

The test suite covers **12 automated tests across 3 suites**:
* **Smoke Test (`tests/health.test.ts`):** Verifies `/health` status and payload structure.
* **Happy-Path Integration (`tests/orders.happy.test.ts`):** Tests full `POST -> GET (list) -> GET (:id) -> PATCH -> DELETE` persistence against PostgreSQL.
* **Negative & Edge Cases (`tests/orders.negative.test.ts`):** Validates `400` Zod field errors, `400` malformed JSON handling, `409` duplicate `PENDING` order prevention, and `404` missing UUID responses.





###########################################################################
############################################################################
# my-backend-api

Day2
Install Express and its TS types
npm install express
npm install -D @types/express
Day3
TS Interface
Route Parameter(:id) with multiple reqs
Check 404 not found error
Day4
Create first post request 
Sending data from Postman and check the status using POST and GET
Day5
Added Zod input validation
Adding clean JSON error Hadling
Day6
Adding PostgreSQL database
Test in Dbeaver that PostgreSQL is Connected
Day7
Adding Prisma ORM to setup DB tables
Added dotenv to connect DB and Prisma
Day 8
Connected POST and GET endpoints and checked its respose
Complete CRUD with PATCH, DELETE, and 409 duplicate check"
Day9
Added .dockerignore, production build scripts, and Dockerfile
Day10
Multi-stage production Dockerfile with non-root user
Day11
Added docker-compose with healthcheck and auto-migrations
Day12
The container keeps restarting and the API is down—how would you debug this, step by step?
docker compose logs api --tail=25
Wrong Network hostname
P1000 means a network connection has been established, but the username/password is incorrect; P1001 means the container is unable to reach the DB server (due to an incorrect hostname, wrong port, or because the DB container is down).
Day13
Automated Testing & Poslish
Vitest aur Supertest install
Day14
Added database-backed happy-path CRUD integration tests
Day15
Handling negative edge cases, to handle server crash
Day16
Month 1 Blueprint Recap (Jo Ab Tumhare Portfolio Mein Hai)
Backend Core: Express + TypeScript (src/app.ts decoupled from src/index.ts), runtime Zod schema validation (400), malformed JSON middleware, aur duplicate PENDING order guardrails (409).

Database Layer: PostgreSQL 17 + Prisma ORM with UUIDs, versioned migrations, aur automated startup prisma migrate deploy.

DevOps & Container Security: Multi-stage Dockerfile (image size 623 MB se 392 MB), non-root node user, .env variable substitution, pg_isready healthchecks, aur P1000 / P1001 container failure troubleshooting.

Quality & Docs: Vitest + Supertest integration suite (12 tests with afterAll DB cleanup), version-controlled Postman collections, aur architecture-first README.md.