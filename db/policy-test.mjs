import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const db = new PGlite()
await db.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;grant usage on schema auth to anon,authenticated;")
for(const f of ['001_foundation','002_seed']) await db.exec(readFileSync(new URL('./'+f+'.sql',import.meta.url),'utf8'))
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002'
await db.exec(`insert into auth.users values('${a}'),('${b}'); update public.user_roles set role='admin' where user_id='${a}';`)
async function as(role,id){await db.exec('reset role');if(id)await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]); await db.exec('set role '+role)}
const read=async(q)=>(await db.query(q)).rows
await as('authenticated',a)
await db.exec(`insert into learning_activity values('${a}','lesson-check',10,now());insert into content_entries(kind,title,body,published) values('Lesson','Visible','Body',true),('Quiz','Private','Body',false)`)
assert.equal((await read('select * from audit_logs')).length,2)
assert.equal((await read('select * from content_entries')).length,2)
await as('authenticated',b)
assert.equal((await read('select * from learning_activity')).length,0)
assert.equal((await read('select * from profiles')).length,1)
assert.equal((await read('select * from audit_logs')).length,0)
assert.equal((await read('select * from content_entries')).length,1)
await assert.rejects(()=>db.exec(`insert into learning_activity values('${a}','forged',10,now())`))
await assert.rejects(()=>db.exec("update user_roles set role='admin'"))
await assert.rejects(()=>db.exec("insert into content_entries(kind,title,body) values('Quiz','No','Publish')"))
await db.exec(`insert into learning_activity(user_id,activity_key,xp) values('${b}','mine',20) on conflict(user_id,activity_key) do nothing`)
await db.exec("select public.delete_my_account()")
await as('anon')
assert.equal((await read('select * from content_entries')).length,1)
await assert.rejects(()=>db.exec('select * from profiles'))
await assert.rejects(()=>db.exec('select public.delete_my_account()'))
await db.exec('reset role')
assert.equal((await read('select * from auth.users')).length,1)
assert.equal((await read('select * from learning_activity')).length,1)
assert.equal((await read('select * from lesson_progress')).length,0)
await db.close()
console.log('Migration and seed passed; Assertions covered public reads, private records, admin writes, audit and account deletion.')
