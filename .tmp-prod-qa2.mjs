import pg from 'pg';
const BASE='https://www.onecircle.dev';
const ts=Date.now(); const email=`qa.conn.${ts}p@gmail.com`; const uname='qa_conn_'+ts.toString(36);
const conns=async(c)=>{const s=await c.query(`select count(*) filter (where state='idle')::int idle, count(*)::int total from pg_stat_activity where usename='prisma_migration' and pid<>pg_backend_pid()`);return s.rows[0]};
const db=new pg.Client({connectionString:process.env.DATABASE_URL + (process.env.DATABASE_URL.includes('?')?'&':'?') + 'uselibpqcompat=true'});
await db.connect();
console.log('conns before', JSON.stringify(await conns(db)));
const reg=await fetch(BASE+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:uname,displayName:'QA Conn',email,password:'QaProbe#2026',confirmPassword:'QaProbe#2026',birthday:'1990-01-01',gender:'prefer_not_to_say'})});
console.log('register', reg.status);
const lr=await fetch(BASE+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier:email,password:'QaProbe#2026'})});
const lj=await lr.json(); const cookie=lr.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
const uid=lj?.user?.id; console.log('login', lr.status, 'uid', uid);
const paths=[`/api/users/${uid}`,`/api/users/${uid}/summary`,`/api/users/${uid}/friends`,`/api/users/${uid}/posts`,`/api/users/${uid}/photos`,`/api/users/${uid}/social-links`,`/profile/${uname}`];
for(const p of paths){ const t=Date.now(); const r=await fetch(BASE+p,{headers:{Cookie:cookie}}); const txt=await r.text(); console.log(p, r.status, (Date.now()-t)+'ms', txt.length+'b', /Couldn't load this profile|too many connections|remaining connection slots/.test(txt)?'!!ERR':'ok'); }
const put=await fetch(`${BASE}/api/users/${uid}`,{method:'PUT',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({user:{display_name:'QA Conn',bio:'hi',is_private:false,accept_follow_requests:true},details:{workplace:'Acme',workplace_current:true,college_current:false,university_current:false,high_school_current:false,relationship_status:'single',birth_year_visible:true,birthday:'1990-01-01',gender:'male'}})});
console.log('PUT profile', put.status);
await new Promise(r=>setTimeout(r,1500));
console.log('conns after', JSON.stringify(await conns(db)));
console.log('CLEANUP_ID', uid);
