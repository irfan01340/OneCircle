import { getPool } from './db';

interface CheckResult {
  connected: boolean;
  message: string;
  dbVersion?: string;
  tables?: string[];
  error?: string;
  details?: Record<string, any>;
}

export async function checkDatabaseConnection(): Promise<CheckResult> {
  try {
    const pool = getPool();
    const versionResult = await pool.query('SELECT version() AS version');
    const dbVersion = versionResult.rows[0]?.version || 'Unknown';

    const tablesResult = await pool.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
    );
    const tableNames = tablesResult.rows.map((t: any) => t.table_name);

    // Check critical tables
    const criticalTables = ['users', 'posts', 'comments'];
    const missingTables = criticalTables.filter(
      (t) => !tableNames.includes(t)
    );

    return {
      connected: true,
      message: 'Database connection successful',
      dbVersion,
      tables: tableNames,
      details: {
        database: process.env.DATABASE_URL ? 'DATABASE_URL' : undefined,
        totalTables: tableNames.length,
        criticalTablesOK: missingTables.length === 0,
        missingTables: missingTables.length > 0 ? missingTables : [],
      },
    };
  } catch (error: any) {
    console.error('[DB Checker] Connection failed:', error.message);
    return {
      connected: false,
      message: 'Database connection failed',
      error: error.message,
      details: {
        database: process.env.DATABASE_URL ? 'DATABASE_URL' : undefined,
      },
    };
  }
}

export async function testDatabaseOperations(): Promise<CheckResult> {
  try {
    const pool = getPool();

    const users = await pool.query('SELECT COUNT(*)::int AS count FROM users');
    const posts = await pool.query('SELECT COUNT(*)::int AS count FROM posts');
    const comments = await pool.query('SELECT COUNT(*)::int AS count FROM comments');

    return {
      connected: true,
      message: 'Database operations test successful',
      details: {
        users: users.rows[0]?.count ?? 0,
        posts: posts.rows[0]?.count ?? 0,
        comments: comments.rows[0]?.count ?? 0,
      },
    };
  } catch (error: any) {
    return {
      connected: false,
      message: 'Database operations test failed',
      error: error.message,
    };
  }
}
