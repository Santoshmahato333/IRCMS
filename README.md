# IRCMS

IRCMS is a Next.js 14 app that serves both the frontend and backend API routes.

## Prerequisites

- Node.js 22+
- npm 10+
- PostgreSQL available locally, in Docker, or through a remote database

## PostgreSQL Connection

IRCMS uses Prisma, so the app connects to PostgreSQL through environment variables.

Set these values in `.env.local`:

```env
DATABASE_URL=postgresql://ircms_user:password@localhost:5432/ircms?schema=public
DIRECT_URL=postgresql://ircms_user:password@localhost:5432/ircms
JWT_SECRET=change-me-to-a-long-random-secret
```

If you are using Docker, one quick local database is:

```bash
docker run --name ircms-postgres ^
   -e POSTGRES_USER=ircms_user ^
   -e POSTGRES_PASSWORD=password ^
   -e POSTGRES_DB=ircms ^
   -p 5432:5432 ^
   -d postgres:16
```

If you are using a local PostgreSQL install, create the same database and user, then point both connection strings at that server.

You can verify the connection with Prisma:

```bash
npm run db:generate
npm run db:studio
```

## Setup

1. Install dependencies

   ```bash
   npm install
   ```

2. Create your environment file

   ```bash
   copy .env.example .env.local
   ```

3. Set at least these values in `.env.local`

   ```env
   DATABASE_URL=postgresql://ircms_user:password@localhost:5432/ircms
   DIRECT_URL=postgresql://ircms_user:password@localhost:5432/ircms
   JWT_SECRET=change-me-to-a-long-random-secret
   ```

4. Generate Prisma client and seed data

   ```bash
   npm run generate --workspace @ircms/db
   npm run db:seed
   ```

## Default Login

After seeding, you can log in with any of these accounts:

- Email: `admin002@gmail.com`, Password: `admin$002`
- Email: `manager002@gmail.com`, Password: `admin$002`
- Email: `compliance002@gmail.com`, Password: `admin$002`

The login page is at `http://localhost:3000/login`.

## Run the app

### Frontend + Backend together

The frontend and backend live in the same Next.js app:

```bash
npm run dev --workspace @ircms/web
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3000/api/*

Versioned API compatibility is also enabled:

- Prompt-style API: http://localhost:3000/api/v1/*

### Production build

```bash
npm run build --workspace @ircms/web
```

### Tests

```bash
npm run test --workspace @ircms/web
```

### Type check

```bash
npm run typecheck --workspace @ircms/web
```

## Notes

- There is no separate backend server in this repo. Next.js API routes under `apps/web/app/api` are the backend.
- Requests to `/api/v1/*` are rewritten to existing handlers under `/api/*` for prompt compatibility.
- The Prisma client must be generated before running the app if the database package changes.