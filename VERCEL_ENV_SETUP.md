# Vercel Environment Variables Setup

OneCircle now runs on **Prisma Postgres**. The app connects with the standard PostgreSQL
connection string from your Prisma Postgres dashboard.

## Add These Environment Variables to Vercel:

1. Go to: https://vercel.com/dashboard
2. Select your project
3. Click "Settings" → "Environment Variables"
4. Add these variables:

```
DATABASE_URL = postgres://<user>:<password>@db.prisma.io:5432/postgres?sslmode=require
JWT_SECRET = <a long random secret>
NEXT_PUBLIC_API_URL = https://your-domain.example
```

Optional:

```
DIRECT_URL = postgres://<user>:<password>@db.prisma.io:5432/postgres?sslmode=require   # used by Prisma CLI migrations when the app URL is a pooled one
```

`DATABASE_URL` must use the `postgres://` (or `postgresql://`) scheme. Prisma Postgres
offers both a **pooled** connection string (for the running app) and a **direct** one
(for CLI commands such as `prisma migrate deploy`) — either works for `DATABASE_URL`;
if you set `DIRECT_URL`, the Prisma CLI uses it automatically.

## Applying the schema

The schema and migration live in `prisma/`. To apply them to the database:

```
pnpm db:migrate    # prisma migrate deploy
```

## Important:
- Make sure Production environment is selected when adding variables
- All variables must be added before deployment
- After adding, click "Redeploy" to rebuild with new variables
