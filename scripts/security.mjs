import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

let handler, calls = 0;
vm.runInNewContext(readFileSync('supabase/functions/fetch-sources/index.ts','utf8'), {
  Deno: {serve: fn => { handler = fn; }}, Response,
  fetch: () => { calls++; return Response.redirect('http://127.0.0.1/'); }
});
for (const url of ['https://redirect.example/', 'http://127.0.0.1/']) {
  assert.equal((await handler(new Request('https://example.test',{method:'POST',body:JSON.stringify({urls:[url]})}))).status,403);
}
assert.equal(calls,0);

const db = new PGlite();
try {
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; grant usage on schema auth to public;
    create function auth.uid() returns uuid language sql stable as
    $$select nullif(current_setting('app.uid', true),'')::uuid$$;`);
  for (const path of readdirSync('supabase/migrations').sort()) {
    await db.exec(readFileSync('supabase/migrations/'+path,'utf8'));
  }
  const alice = '00000000-0000-4000-8000-000000000001';
  const bob = '00000000-0000-4000-8000-000000000002';
  await db.exec(`set role authenticated; set app.uid = '${alice}'`);
  const id = (await db.query("insert into checks(answer_text) values ('synthetic') returning id")).rows[0].id;
  const inserts = [`insert into sources(check_id,label,kind) values ('${id}','A','text')`,
    `insert into claims(check_id,idx,kind,text) values ('${id}',0,'claim','test')`];
  for (const sql of inserts) await db.exec(sql);
  for (const [role,user,count] of [['authenticated',alice,1],['authenticated',bob,0],['anon','',0]]) {
    await db.exec(`set role ${role}; set app.uid = '${user}'`);
    for (const table of ['checks','sources','claims']) {
      assert.equal((await db.query('select * from '+table)).rows.length,count);
    }
    if (!count) for (const sql of inserts) await assert.rejects(db.exec(sql), {code:'42501'});
  }
  await assert.rejects(db.exec("insert into checks(answer_text) values ('anon')"),{code:'42501'});
  console.log('PASS: owner, stranger, anonymous, child writes, no network or redirects');
} finally { await db.close(); }
