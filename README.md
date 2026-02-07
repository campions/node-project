# ops-api

Operational API starter using Node.js 20+, Express, Apollo Server, and Prisma. The service exposes both REST and GraphQL endpoints for observability, asset, and KPI modules.

## Getting Started
1. Duplicate `.env.example` into `.env` and adjust values as needed.
2. Install dependencies (`npm install`).
3. Start Postgres locally via `docker-compose up -d postgres`.
4. Generate the Prisma client with `npm run prisma:generate`, run pending migrations with `npm run prisma:migrate`, and load deterministic fixtures using `npm run prisma:seed`.
5. Launch the development server with `npm run dev`.
6. Explore the interactive docs at `http://localhost:4000/docs` (raw spec at `/openapi.json`).

## Available Scripts
- `npm run dev` – Nodemon + tsx watcher running `src/server.ts`.
- `npm run build` – Compiles TypeScript sources into `dist/` using `tsconfig.build.json`.
- `npm start` – Runs the compiled server (`node dist/server.js`).
- `npm test` – Executes Jest + Supertest suites.
- `npm run lint` / `npm run format` – Lints or checks formatting.
- `npm run prisma:migrate` / `npm run prisma:generate` – Prisma workflows.

## Project Layout
```
src/
  app.ts              # Express application wiring
  server.ts           # HTTP bootstrapper
  config/             # Environment + runtime config helpers
  db/                 # Prisma client singleton
  modules/            # Domain modules (assets, kpis, config)
  rest/               # REST routes and handlers
  graphql/            # Apollo schema, resolvers, middleware
  middlewares/        # Shared Express middlewares
  utils/              # Cross-cutting helpers (logger, etc.)
tests/                # Jest + Supertest specs
prisma/               # Prisma schema & migrations
```

## Database & Docker
The included `docker-compose.yml` spins up a Postgres 16 container configured by standard env vars (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`). Data persists via the `postgres_data` volume.

### Prisma migrations & seed data
1. `npm run prisma:generate` – compile the Prisma Client after schema changes.
2. `npm run prisma:migrate` – apply the checked-in migration (`prisma/migrations/20240207120000_init`) to your local database. Add `-- --name <label>` when generating new migrations.
3. `npm run prisma:seed` – executes `prisma/seed.ts`, which wipes the tables and inserts:
   - 200 deterministic `Asset` rows covering all status/location permutations.
   - 6 `KpiSnapshot` rows with historical metrics.
   - A single `AppConfig` row that drives UI preferences.

Run the seed script whenever you need a predictable baseline dataset.

## REST Overview
- `GET /health` – liveness probe returning `{ ok: true }`.
- `GET /ready` – readiness probe validating DB connectivity.
- `GET/POST/PATCH/DELETE /api/assets` – asset catalog with filter/sort/pagination.
- `GET /api/config`, `PATCH /api/config` – runtime configuration.
- `GET /api/kpis`, `POST /api/kpis` – KPI snapshots.
- Interactive docs live at `http://localhost:4000/docs` (raw spec: `/openapi.json`).

## GraphQL
- Endpoint: `POST /graphql` (Apollo Server).
- Example query:
  ```graphql
  query Assets($limit: Int, $offset: Int) {
    assets(limit: $limit, offset: $offset) {
      total
      limit
      offset
      items {
        id
        name
        status
        score
      }
    }
    config {
      siteName
      refreshInterval
    }
  }
  ```
- Example mutation:
  ```graphql
  mutation UpdateConfig($patch: ConfigUpdateInput!) {
    updateConfig(patch: $patch) {
      siteName
      threshold
      enableAlerts
    }
  }
  ```

## API Documentation
- `GET /openapi.json` – raw OpenAPI 3 document with schemas/examples.
- `GET /docs` – Swagger UI powered by the same document for manual testing.

## Testing
1. Start the dedicated Postgres instance for tests: `docker-compose -f docker-compose.test.yml up -d postgres_test`.
2. Ensure `.env.test` points at the test database (defaults to `postgresql://ops:ops@localhost:5433/ops_test?schema=public`).
3. Run `npm test` to execute unit tests, REST/GraphQL integration tests (Supertest), and database-backed flows. Each suite resets the test schema, so runs are isolated.
