-- =========================================================
-- 0017 — 교수님 열람에 학교 메일 인증 (S22, spec.md 4.6 · 5.3 · 6장, 2026-12-08)
--
-- 열람 링크(`/t/<slug>?key=…`)만 있으면 누구나 공개 후 편지를 읽을 수 있던 것을 막는다.
-- 관리자가 트리에 교수님 학교 메일(reader_email)을 넣고, 링크 + 그 메일로 로그인한 계정만 본문을 받는다.
-- 트리 주인(만든 관리자)의 열람은 그대로다 (letters RLS 는 바꾸지 않는다, 6장 결정).
--
-- 배포 순서: 이 파일을 먼저 적용하고 앱을 배포한다.
-- 0005·0007·0014 를 다시 돌리면 admin_list_special_trees·get_letters_by_read_key 가 옛 모양으로
-- 돌아가므로 이 파일도 다시 돌린다. 재실행해도 안전하다.
-- =========================================================

-- 교수님 메일. read_key 처럼 anon·authenticated 의 컬럼 권한(select·insert·update)에 넣지 않는다.
alter table public.trees add column if not exists reader_email text;

alter table public.trees drop constraint if exists trees_reader_email_valid;
alter table public.trees add constraint trees_reader_email_valid check (
  reader_email is null or (
    kind = 'professor'
    and reader_email = lower(reader_email)
    and char_length(reader_email) <= 254
    and reader_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  )
);

-- ---------- 지금 로그인한 계정의 확인된 메일 (소문자) ----------
-- 메일 인증·OAuth 로 확인된 주소만 쓴다. auth.users 는 security definer 로만 읽는다.
create or replace function public.current_verified_email()
returns text
language sql stable security definer set search_path = public as $$
  select lower(u.email) from auth.users u
  where u.id = auth.uid() and u.email is not null and u.email_confirmed_at is not null;
$$;

revoke all on function public.current_verified_email() from public, anon, authenticated, service_role;

-- ---------- 관리자: 교수님 메일 저장 (빈 값은 지움) ----------
create or replace function public.admin_set_reader_email(p_tree_id uuid, p_email text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_email text := nullif(lower(btrim(coalesce(p_email, ''))), '');
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  if v_email is not null and (char_length(v_email) > 254
      or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$') then
    return jsonb_build_object('ok', false, 'error', 'invalid_email');
  end if;
  update public.trees set reader_email = v_email
  where id = p_tree_id and kind = 'professor';
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.admin_set_reader_email(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.admin_set_reader_email(uuid, text) to authenticated, service_role;

comment on function public.admin_set_reader_email(uuid, text) is '관리자: 교수님 트리 열람 인증 메일 저장 — spec.md 4.6 (S22)';

-- ---------- 열람 링크 상태: invalid · no_email · login · wrong_account · ok ----------
-- 본문·고백 여부·메일 주소는 내보내지 않는다. 공개 전 화면(잠금·인증 카드)을 그리기 위한 것.
create or replace function public.read_link_status(p_slug text, p_key text)
returns text
language sql stable security definer set search_path = public as $$
  select case
    when t.id is null then 'invalid'
    when t.reader_email is null then 'no_email'
    when auth.uid() is null then 'login'
    when public.current_verified_email() is distinct from t.reader_email then 'wrong_account'
    else 'ok'
  end
  from (select 1) one
  left join public.trees t
    on coalesce(char_length(p_key) >= 16, false)
   and t.slug = p_slug and t.kind = 'professor'
   and t.read_key is not null and t.read_key = p_key;
$$;

revoke all on function public.read_link_status(text, text) from public, anon, authenticated, service_role;
grant execute on function public.read_link_status(text, text) to anon, authenticated, service_role;

comment on function public.read_link_status(text, text) is '교수님 열람 링크 상태 (키·메일 인증) — spec.md 4.6 (S22)';

-- ---------- 열람 키로 편지 본문 읽기: 키 + 교수님 메일로 로그인 + 공개 이후 + 열린 트리 ----------
create or replace function public.get_letters_by_read_key(p_slug text, p_key text)
returns table (id uuid, ornament_type text, nickname text, content text, is_confession boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.ornament_type, l.nickname, l.content, l.is_confession, l.created_at
  from public.letters l
  join public.trees t on t.id = l.tree_id
  where coalesce(char_length(p_key) >= 16, false)
    and t.slug = p_slug
    and t.kind = 'professor'
    and t.is_open
    and t.read_key is not null
    and t.read_key = p_key
    and t.reader_email is not null
    and t.reader_email = (select public.current_verified_email())
    and (select public.is_revealed())
    and not l.hidden
  order by l.created_at;
$$;

revoke all on function public.get_letters_by_read_key(text, text) from public, anon, authenticated, service_role;
grant execute on function public.get_letters_by_read_key(text, text) to anon, authenticated, service_role;

comment on function public.get_letters_by_read_key(text, text) is '교수님 열람 링크: 교수님 메일로 로그인했을 때 공개 후 편지 본문 (숨김 제외) — spec.md 4.6';

-- ---------- 관리자 목록에 교수님 메일을 더한다 (반환 타입이 바뀌므로 새로 만든다) ----------
drop function if exists public.admin_list_special_trees();
create or replace function public.admin_list_special_trees()
returns table (
  id uuid, slug text, title text, owner_name text, kind text, claim_code text,
  letter_count bigint, department text, is_open boolean, like_count bigint, read_key text,
  theme text, description text, reader_email text
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  return query
    select t.id, t.slug, t.title, t.owner_name, t.kind, t.claim_code,
           (select count(*) from public.letters l where l.tree_id = t.id and not l.hidden),
           t.department, t.is_open, 0::bigint,
           t.read_key, t.theme, t.description, t.reader_email
    from public.trees t
    where t.kind <> 'user'
    order by t.created_at;
end;
$$;

revoke all on function public.admin_list_special_trees() from public, anon, authenticated, service_role;
grant execute on function public.admin_list_special_trees() to authenticated, service_role;
