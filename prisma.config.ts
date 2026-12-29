import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Prisma CLI no longer reads .env files on its own, and Next.js keeps local
// values in .env.development.local.
config({ path: ['.env.development.local', '.env.local', '.env'], quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || '',
  },
});
