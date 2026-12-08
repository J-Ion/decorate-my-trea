-- =========================================================
-- 0018 — 교수님 트리 비공개 요청 (S23, spec.md 3장 · 4.6 · 5.3 · 6장, 2026-12-08)
--
-- 학생이 /professors 에서 교수님 이름과 학과(필수)를 적어 트리를 열어 달라고 요청한다.
-- 로그인한 학생만, app_config.request_until(기본 12/16 23:59 KST) 전까지.
-- 요청한 이름·요청 수는 관리자만 본다 — 허락 전 교수님 이름을 공개하지 않는다 (12/3 결정 유지).
-- 테이블은 RLS 를 켜고 정책·권한 없이 두고, 아래 security definer 함수로만 접근한다.
-- 재실행해도 안전하다.
-- =========================================================

alter table public.app_config add column if not exists request_until timestamptz not null default '2026-12-17 00:00:00+09';

create table if not exists public.professor_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 20),
  name_key text not null check (char_length(name_key) between 2 and 20),
  department text not null,
  created_at timestamptz not null default now(),
  -- 같은 학생이 같은 이름을 학과별로 한 번씩 (학과가 다른 동명이인을 따로 요청할 수 있게)
  unique (user_id, name_key, department)
);
create index if not exists professor_requests_name_key_idx on public.professor_requests (name_key);

-- 관리자 표시는 이름 + 학과마다 (학과가 다르면 다른 교수님)
create table if not exists public.professor_request_status (
  name_key text not null,
  department text not null,
  status text not null check (status in ('asked', 'declined', 'created')),
  updated_at timestamptz not null default now(),
  primary key (name_key, department)
);

alter table public.professor_requests enable row level security;
alter table public.professor_request_status enable row level security;
revoke all on public.professor_requests, public.professor_request_status from public, anon, authenticated;
grant select, insert, update, delete on public.professor_requests, public.professor_request_status to service_role;

-- ---------- 요청을 받는 중인지 (화면에서 카드를 숨기려고. 실제 거부는 request_professor_tree 가 한다) ----------
create or replace function public.professor_requests_open()
returns boolean
language sql stable security definer set search_path = public as $$
  select now() < (select request_until from public.app_config limit 1);
$$;

revoke all on function public.professor_requests_open() from public, anon, authenticated, service_role;
grant execute on function public.professor_requests_open() to anon, authenticated, service_role;

-- ---------- 학생: 요청 ----------
create or replace function public.request_professor_tree(p_name text, p_department text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_name text;
  v_key text;
  v_dept text := nullif(btrim(coalesce(p_department, '')), '');
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'login_required');
  end if;
  if not public.professor_requests_open() then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;
  -- 공백을 하나로, 끝의 "교수님"·"교수"를 뗀다
  v_name := regexp_replace(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), '\s*(교수님|교수)$', '');
  if char_length(v_name) not between 2 and 20 or v_name !~ '^[가-힣A-Za-z .-]+$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_name');
  end if;
  v_key := lower(replace(v_name, ' ', ''));
  if char_length(v_key) < 2 then
    return jsonb_build_object('ok', false, 'error', 'invalid_name');
  end if;
  -- lib/constants.ts DEPARTMENTS 의 고를 수 있는 학과 (retired 제외)
  if v_dept is null or v_dept not in (
    'mueunjae', 'math', 'phys', 'chem', 'life', 'mse', 'me', 'ime', 'ee', 'cse',
    'cheme', 'cite', 'semi', 'ai', 'hss', 'gift', 'gsit'
  ) then
    return jsonb_build_object('ok', false, 'error', 'invalid_department');
  end if;
  if not exists (select 1 from public.professor_requests where user_id = v_uid and name_key = v_key and department = v_dept)
     and (select count(*) from public.professor_requests where user_id = v_uid) >= 10 then
    return jsonb_build_object('ok', false, 'error', 'too_many');
  end if;
  insert into public.professor_requests (user_id, name, name_key, department)
  values (v_uid, v_name, v_key, v_dept)
  on conflict (user_id, name_key, department) do update set name = excluded.name;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.request_professor_tree(text, text) from public, anon, authenticated, service_role;
grant execute on function public.request_professor_tree(text, text) to authenticated, service_role;

comment on function public.request_professor_tree(text, text) is '학생: 교수님 트리 비공개 요청 — spec.md 4.6 (S23)';

-- ---------- 관리자: 요청 목록 (이름 + 학과로 묶어 요청 수 많은 순 · 표시한 것은 아래로) ----------
-- 학과가 다르면 다른 교수님으로 따로 센다 (학과가 다른 동명이인이 섞이지 않게).
drop function if exists public.admin_list_professor_requests();
create or replace function public.admin_list_professor_requests()
returns table (name_key text, name text, department text, request_count bigint, status text, last_requested_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  return query
    select r.name_key,
           mode() within group (order by r.name),
           r.department,
           count(*),
           s.status,
           max(r.created_at)
    from public.professor_requests r
    left join public.professor_request_status s on s.name_key = r.name_key and s.department = r.department
    group by r.name_key, r.department, s.status
    order by (s.status in ('declined', 'created')) nulls first, count(*) desc, max(r.created_at) desc;
end;
$$;

revoke all on function public.admin_list_professor_requests() from public, anon, authenticated, service_role;
grant execute on function public.admin_list_professor_requests() to authenticated, service_role;

-- ---------- 관리자: 표시 (asked · declined · created, 빈 값은 지움) ----------
create or replace function public.admin_set_request_status(p_name_key text, p_department text, p_status text)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_status text := nullif(btrim(coalesce(p_status, '')), '');
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  if v_status is null then
    delete from public.professor_request_status where name_key = p_name_key and department = p_department;
  elsif v_status in ('asked', 'declined', 'created') then
    insert into public.professor_request_status (name_key, department, status) values (p_name_key, p_department, v_status)
    on conflict (name_key, department) do update set status = excluded.status, updated_at = now();
  else
    raise exception 'invalid status';
  end if;
end;
$$;

revoke all on function public.admin_set_request_status(text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.admin_set_request_status(text, text, text) to authenticated, service_role;

-- ---------- 관리자: 장난·비속어 요청을 이름 + 학과째 지움 ----------
create or replace function public.admin_delete_professor_request(p_name_key text, p_department text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  delete from public.professor_requests where name_key = p_name_key and department = p_department;
  delete from public.professor_request_status where name_key = p_name_key and department = p_department;
end;
$$;

revoke all on function public.admin_delete_professor_request(text, text) from public, anon, authenticated, service_role;
grant execute on function public.admin_delete_professor_request(text, text) to authenticated, service_role;
