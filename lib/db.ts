import { Pool, types, type PoolClient } from 'pg';
import { after } from 'next/server';

// MySQL returned BIGINT/DECIMAL columns as JS numbers and the app relies on
// that (ids compared with ===, COUNT(*) rendered directly). Keep the same shape.
types.setTypeParser(types.builtins.INT8, (value) => Number(value));
types.setTypeParser(types.builtins.NUMERIC, (value) => Number(value));

// Tables whose primary key is not an auto-incrementing `id` column, so an
// INSERT into them cannot use RETURNING id to recover the new row id.
const TABLES_WITHOUT_ID = new Set([
  'active_status_exceptions',
  'blocks',
  'follows',
  'message_deletes',
  'message_deliveries',
  'conversation_participants',
  'story_views',
  'typing_status',
  'user_chat_pins',
  'user_profile_details',
]);

const globalForDb = globalThis as unknown as {
  __oneCirclePool?: Pool;
  __oneCircleInflight?: number;
  __oneCircleDrainPending?: boolean;
  __oneCircleDrainScheduledPool?: Pool;
};

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL || process.env.PRISMA_DATABASE_URL;
  if (!url) {
    throw new Error(
      'Database is not configured. Set DATABASE_URL to your Prisma Postgres connection string (starts with postgres://).'
    );
  }
  if (url.startsWith('prisma+postgres://')) {
    throw new Error(
      'DATABASE_URL uses the prisma+postgres:// scheme, which cannot be dialed directly. Copy the standard PostgreSQL connection string (starts with postgres://) from the Prisma Postgres dashboard.'
    );
  }
  if (!url.startsWith('postgres://') && !url.startsWith('postgresql://')) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection string (postgres://...).');
  }
  return url;
}

function createPool(): Pool {
  const connectionString = getDatabaseUrl();
  // libpq-compatible sslmode handling: `sslmode=require` (what Prisma Postgres
  // gives you) then maps to an encrypted connection without pinning a CA.
  const poolUrl = /[?&]uselibpqcompat=/.test(connectionString)
    ? connectionString
    : connectionString + (connectionString.includes('?') ? '&' : '?') + 'uselibpqcompat=true';

  // Vercel freezes serverless instances while they still hold open sockets,
  // so every warm function instance keeps its pool alive on the database
  // side. Prisma Postgres caps this role at 45 connections (50 max_connections
  // minus the superuser reserve), so a 10-connection pool per instance runs
  // the whole database dry after a handful of cold starts (53300 "too many
  // connections" / "remaining connection slots are reserved"). Keep serverless
  // pools tiny and let long-lived dev processes use a slightly larger one.
  const isServerless = Boolean(process.env.VERCEL);
  const pool = new Pool({
    connectionString: poolUrl,
    max: parseInt(process.env.DB_POOL_SIZE || (isServerless ? '2' : '5'), 10),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    keepAlive: true,
    allowExitOnIdle: true,
  });

  pool.on('error', (error) => {
    console.error('Database pool error:', error.message);
  });

  return pool;
}

function getPool(): Pool {
  if (!globalForDb.__oneCirclePool) {
    globalForDb.__oneCirclePool = createPool();
  }
  return globalForDb.__oneCirclePool;
}

/** Closes the shared pool (used by one-off scripts and health checks). */
export async function closePool() {
  const pool = globalForDb.__oneCirclePool;
  globalForDb.__oneCirclePool = undefined;
  globalForDb.__oneCircleDrainScheduledPool = undefined;
  if (pool) await pool.end();
}

// Vercel freezes a function instance the moment its response is sent, and a
// frozen process cannot fire the pool's idle timer — so every warm instance
// used to keep its sockets open on the database until it was eventually
// recycled. With a 45-connection cap for this role that only took a couple of
// deployments' worth of lambdas to exhaust. Scheduling the drain from
// `after()` runs it after the response is flushed but while the invocation is
// still alive, handing the connections back at the end of every request.
function schedulePoolDrain(pool: Pool) {
  if (!process.env.VERCEL) return;
  if (globalForDb.__oneCircleDrainScheduledPool === pool) return;
  globalForDb.__oneCircleDrainScheduledPool = pool;
  try {
    after(() => {
      void drainPoolWhenIdle();
    });
  } catch {
    // Outside a request scope (scripts, build steps): the process exit closes
    // the sockets instead.
    globalForDb.__oneCircleDrainScheduledPool = undefined;
  }
}

async function drainPoolWhenIdle() {
  if ((globalForDb.__oneCircleInflight || 0) > 0) {
    globalForDb.__oneCircleDrainPending = true;
    return;
  }
  globalForDb.__oneCircleDrainPending = false;
  const pool = globalForDb.__oneCirclePool;
  globalForDb.__oneCirclePool = undefined;
  globalForDb.__oneCircleDrainScheduledPool = undefined;
  if (pool) {
    try {
      await pool.end();
    } catch {
      // Pool is already closed.
    }
  }
}

/**
 * Translates the MySQL-flavoured SQL used across the app into PostgreSQL:
 * backtick-quoted identifiers become double-quoted identifiers and `?`
 * placeholders become `$1, $2, ...`. Quoted strings and comments are copied
 * verbatim so a literal `?` inside them is never treated as a placeholder.
 */
export function toPostgresSql(sql: string): { text: string; placeholders: number } {
  let out = '';
  let placeholder = 0;
  let i = 0;
  const len = sql.length;

  while (i < len) {
    const ch = sql[i];

    if (ch === "'") {
      out += ch;
      i++;
      while (i < len) {
        const c = sql[i];
        out += c;
        if (c === "'") {
          if (sql[i + 1] === "'") {
            out += "'";
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (ch === '"') {
      out += ch;
      i++;
      while (i < len) {
        out += sql[i];
        if (sql[i] === '"') {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (ch === '-' && sql[i + 1] === '-') {
      while (i < len && sql[i] !== '\n') out += sql[i++];
      continue;
    }

    if (ch === '/' && sql[i + 1] === '*') {
      out += '/*';
      i += 2;
      while (i < len && !(sql[i] === '*' && sql[i + 1] === '/')) out += sql[i++];
      out += '*/';
      i += 2;
      continue;
    }

    if (ch === '`') {
      out += '"';
      i++;
      continue;
    }

    if (ch === '?') {
      placeholder += 1;
      out += `$${placeholder}`;
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  return { text: out, placeholders: placeholder };
}

function firstKeyword(sql: string): string {
  const stripped = sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ')
    .trim();
  const match = stripped.match(/^([a-zA-Z]+)/);
  return match ? match[1].toLowerCase() : '';
}

function normalizeError(error: any) {
  if (!error || typeof error !== 'object') return error;
  const pgCode = error.code;
  if (pgCode === '23505') {
    // Code that used to catch mysql2's duplicate-key error keeps working.
    error.pgCode = pgCode;
    error.code = 'ER_DUP_ENTRY';
    error.errno = 1062;
  } else if (pgCode === '23503') {
    error.pgCode = pgCode;
    error.code = 'ER_NO_REFERENCED_ROW_2';
    error.errno = 1452;
  }
  return error;
}

// Prisma Postgres rejects a new connection with SQLSTATE 53300 once the role
// is at its connection limit. That happens while the TCP connection is being
// established, before the query is sent, so the statement has definitely not
// run and retrying it cannot duplicate a write.
function isConnectionLimitError(error: any): boolean {
  if (!error) return false;
  if (error.code === '53300' || error.pgCode === '53300') return true;
  const message = String(error.message || '');
  return message.includes('too many connections') || message.includes('remaining connection slots');
}

type Queryable = Pick<PoolClient, 'query'>;

// Every flag column in the schema is a SMALLINT (0/1), and mysql2 used to
// convert JS booleans to 1/0 automatically. node-postgres instead sends a
// boolean as the text 'true'/'false', which PostgreSQL rejects when casting
// the bind parameter to smallint (22P02). Convert here so callers that pass
// booleans keep working exactly as they did on MySQL.
function toPgParams(values?: any[]): any[] {
  if (!values) return [];
  return values.map((value) => (typeof value === 'boolean' ? (value ? 1 : 0) : value));
}

async function runSql(client: Queryable, sql: string, values?: any[]): Promise<any> {
  if (values) {
    const badIdx = values.findIndex((v) => v === undefined);
    if (badIdx !== -1) {
      console.error('Query called with undefined bind param at index', badIdx, '\nSQL:', sql, '\nvalues:', values);
      throw new Error(`Bind parameter at index ${badIdx} is undefined. SQL: ${sql.slice(0, 120)}...`);
    }
  }

  const startedAt = Date.now();
  const { text: translated, placeholders } = toPostgresSql(sql.replace(/;\s*$/, ''));
  const params = toPgParams(values);

  if (placeholders !== params.length) {
    console.error(
      `[v0] Placeholder mismatch: SQL has ${placeholders} placeholders but got ${params.length} values\nSQL: ${sql.slice(0, 300)}`
    );
  }

  const keyword = firstKeyword(translated);

  const runOnce = async () => {
    let result;
    let output;

    if (keyword === 'insert') {
      const table = (translated.match(/^\s*insert\s+into\s+"?([a-zA-Z_][a-zA-Z0-9_]*)"?/i)?.[1] || '').toLowerCase();
      const hasReturning = /\breturning\b/i.test(translated);
      const wantsInsertId = !hasReturning && table && !TABLES_WITHOUT_ID.has(table);

      result = await client.query(wantsInsertId ? `${translated} RETURNING id` : translated, params);

      if (wantsInsertId) {
        output = {
          insertId: result.rows[0]?.id ?? 0,
          affectedRows: result.rowCount ?? 0,
          rows: result.rows,
        };
      } else if (hasReturning) {
        output = result.rows;
      } else {
        output = { insertId: 0, affectedRows: result.rowCount ?? 0, rows: result.rows };
      }
    } else if (keyword === 'update' || keyword === 'delete') {
      result = await client.query(translated, params);
      output = /\breturning\b/i.test(translated)
        ? result.rows
        : { insertId: 0, affectedRows: result.rowCount ?? 0, rows: result.rows };
    } else {
      result = await client.query(translated, params);
      output = result.rows;
    }

    const ms = Date.now() - startedAt;
    if (ms > 200) {
      // Cheap early-warning system: a query that's fine at dev-data volume
      // can become the slowest thing on the page once a table has real
      // rows. This doesn't replace EXPLAIN, but it tells you where to point it.
      console.warn(`[slow query] ${ms}ms :: ${translated.replace(/\s+/g, ' ').slice(0, 200)}`);
    }
    return output;
  };

  globalForDb.__oneCircleInflight = (globalForDb.__oneCircleInflight || 0) + 1;
  try {
    for (let attempt = 1; ; attempt++) {
      try {
        return await runOnce();
      } catch (rawError) {
        const error = normalizeError(rawError);
        if (isConnectionLimitError(error) && attempt < 3) {
          // A warm instance often frees a slot within a few hundred ms; waiting
          // and retrying keeps a busy moment from turning into "Couldn't load
          // this profile".
          await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
          continue;
        }
        console.error('Database query error:', error);
        console.error('SQL:', translated.slice(0, 500), '\nvalues:', params);
        throw error;
      }
    }
  } finally {
    globalForDb.__oneCircleInflight = Math.max(0, (globalForDb.__oneCircleInflight || 1) - 1);
    if (globalForDb.__oneCircleInflight === 0 && globalForDb.__oneCircleDrainPending) {
      void drainPoolWhenIdle();
    }
  }
}

export async function query(sql: string, values?: any[]): Promise<any> {
  const pool = getPool();
  schedulePoolDrain(pool);
  return runSql(pool, sql, values);
}

export async function queryUnprepared(sql: string, values?: any[]): Promise<any> {
  return query(sql, values);
}

export async function queryOne(sql: string, values?: any[]): Promise<any> {
  const results = await query(sql, values);
  return (results as any[])[0] || null;
}

/**
 * MySQL-style connection handle: each call resolves to `[result]` so code
 * written for mysql2's `execute()` destructuring keeps working.
 */
export async function getConnection() {
  const pool = getPool();
  schedulePoolDrain(pool);
  const client = await pool.connect();
  const wrap = async (sql: string, values?: any[]) => [await runSql(client, sql, values)] as [any];
  return {
    execute: wrap,
    query: wrap,
    beginTransaction: () => client.query('BEGIN'),
    commit: () => client.query('COMMIT'),
    rollback: () => client.query('ROLLBACK'),
    release: () => client.release(),
  };
}

export { getPool };
