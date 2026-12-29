import pg from 'pg';
const c=new pg.Client({connectionString:process.env.DATABASE_URL + (process.env.DATABASE_URL.includes('?')?'&':'?') + 'uselibpqcompat=true'});
await c.connect();
const q=async()=>{const s=await c.query(`select count(*) filter (where state='idle')::int idle, count(*) filter (where state='active')::int active, count(*)::int total from pg_stat_activity where usename='prisma_migration' and pid<>pg_backend_pid()`);return s.rows[0]};
console.log('t0', JSON.stringify(await q()));
await new Promise(r=>setTimeout(r,20000));
console.log('t+20s', JSON.stringify(await q()));
await c.end();
