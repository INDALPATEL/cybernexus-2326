-- Apply once in a new Supabase project, before 002_seed.sql.
begin;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default 'Learner' check (length(display_name) between 1 and 80)
);
create table public.user_roles (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('learner','admin'))
);
create function private.is_admin() returns boolean language sql stable security definer
set search_path = '' as $$
 select exists(select 1 from public.user_roles where user_id=(select auth.uid()) and role='admin')
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;
create function private.on_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id) values(new.id);
 insert into public.user_roles values(new.id,'learner');
 return new;
end $$;
revoke all on function private.on_signup() from public;
create trigger on_cybernexus_signup after insert on auth.users for each row execute function private.on_signup();
insert into public.profiles(id) select id from auth.users on conflict do nothing;
insert into public.user_roles select id,'learner' from auth.users on conflict do nothing;
create table public.courses(id text primary key, title text not null);
create table public.modules(id text primary key, course_id text not null references public.courses, title text not null);
create table public.lessons(id text primary key, module_id text not null references public.modules, title text not null);
create table public.skills(id text primary key, title text not null);
create table public.skill_prerequisites(skill_id text references public.skills, prerequisite text references public.skills, primary key(skill_id,prerequisite),check(skill_id<>prerequisite));
create table public.quizzes(id text primary key,lesson_id text not null references public.lessons);
create table public.quiz_questions(id text primary key, quiz_id text not null references public.quizzes,prompt text not null,choices jsonb not null check(jsonb_typeof(choices)='array'));
create table public.laboratories(id text primary key,title text not null);
create table public.missions(id text primary key,title text not null);
create table public.achievements(id text primary key,title text not null);
create table public.lesson_progress(user_id uuid references auth.users on delete cascade,lesson_id text references public.lessons, completed_at timestamptz not null default now(),primary key(user_id,lesson_id));
create table public.quiz_attempts(id bigint generated always as identity primary key,user_id uuid not null references auth.users on delete cascade,quiz_id text not null references public.quizzes,score int not null check(score between 0 and 100),created_at timestamptz not null default now());
create table public.lab_attempts(id bigint generated always as identity primary key,user_id uuid not null references auth.users on delete cascade,lab_id text not null references public.laboratories,passed boolean not null,created_at timestamptz not null default now());
create table public.mission_attempts(id bigint generated always as identity primary key,user_id uuid not null references auth.users on delete cascade,mission_id text not null references public.missions,passed boolean not null,created_at timestamptz not null default now());
create table public.user_achievements(user_id uuid references auth.users on delete cascade,achievement_id text references public.achievements,primary key(user_id,achievement_id));
-- The release syncs personal browser completion records. These are self-reported.
create table public.learning_activity(user_id uuid references auth.users on delete cascade,activity_key text check(length(activity_key) between 1 and 140),xp integer not null check(xp between 0 and 5000),created_at timestamptz not null default now(),primary key(user_id,activity_key));
create table public.bookmarks(user_id uuid references auth.users on delete cascade,topic text check(length(topic) between 1 and 200),primary key(user_id,topic));
create table public.study_plans(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,due date not null,objective text not null check(length(objective) between 1 and 1000));
create table public.portfolio_projects(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,title text not null check(length(title) between 1 and 180),details text not null check(length(details)<=16000));
create table public.security_reports(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,title text not null check(length(title) between 1 and 180),body text not null check(length(body)<=64000));
create table public.user_settings(user_id uuid primary key references auth.users on delete cascade,preferences jsonb not null default '{}' check(jsonb_typeof(preferences)='object' and octet_length(preferences::text)<8192));
create table public.content_entries(
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('Resource','Announcement','Lesson','Quiz','Mission','Laboratory','Portfolio')),
 title text not null check(length(trim(title)) between 1 and 140),
 body text not null check(length(trim(body)) between 1 and 12000),
 published boolean not null default false,
 updated_at timestamptz not null default now()
);
create table public.audit_logs(
 id bigint generated always as identity primary key,
 actor uuid references auth.users on delete set null,
 action text not null, entry_id uuid, created_at timestamptz not null default now()
);
create function private.audit_content() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit_logs(actor,action,entry_id) values(auth.uid(),TG_OP,case when TG_OP='DELETE' then old.id else new.id end);
 if TG_OP='DELETE' then return old; end if;
 new.updated_at=now();
 return new;
end $$;
revoke all on function private.audit_content() from public;
create trigger record_content_edit before insert or update or delete on public.content_entries for each row execute function private.audit_content();
create index content_published on public.content_entries(published,updated_at desc);
create index audit_recent on public.audit_logs(created_at desc);

-- Explicit grants override Supabase projects with differing default grants.
do $$
declare t text;
begin
 foreach t in array array['profiles','user_roles','audit_logs','content_entries','courses','modules','lessons','skills','skill_prerequisites','quizzes','quiz_questions','laboratories','missions','achievements','lesson_progress','quiz_attempts','lab_attempts','mission_attempts','user_achievements','learning_activity','bookmarks','study_plans','portfolio_projects','security_reports','user_settings'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
 end loop;
 foreach t in array array['lesson_progress','quiz_attempts','lab_attempts','mission_attempts','user_achievements','learning_activity','bookmarks','study_plans','portfolio_projects','security_reports','user_settings'] loop
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  execute format('create policy own_records on public.%I to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()))',t);
 end loop;
 foreach t in array array['courses','modules','lessons','skills','skill_prerequisites','quizzes','quiz_questions','laboratories','missions','achievements'] loop
  execute format('grant select on public.%I to anon,authenticated',t);
  execute format('create policy catalog_read on public.%I for select to anon,authenticated using (true)',t);
 end loop;
 foreach t in array array['quiz_attempts','lab_attempts','mission_attempts','study_plans','portfolio_projects','security_reports'] loop
  execute format('create index %I on public.%I(user_id)',t || '_owner', t);
 end loop;
end $$;
grant select,update(display_name) on public.profiles to authenticated;
create policy profile_read on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profile_edit on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
grant select on public.user_roles to authenticated;
create policy role_read on public.user_roles for select to authenticated using(user_id=(select auth.uid()));
grant select on public.audit_logs to authenticated;
create policy admin_audit_read on public.audit_logs for select to authenticated using((select private.is_admin()));
grant select on public.content_entries to anon,authenticated;
grant insert(kind,title,body,published),update(kind,title,body,published),delete on public.content_entries to authenticated;
create policy published_read on public.content_entries for select to anon,authenticated using(published);
create policy owner_content on public.content_entries for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));

create function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign-in required'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function public.delete_my_account() from public,anon;
grant execute on function public.delete_my_account() to authenticated;
commit;
