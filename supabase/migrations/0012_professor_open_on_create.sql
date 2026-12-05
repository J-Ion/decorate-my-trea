-- =========================================================
-- 0012 — S7·D7: 허락 받은 교수님만 트리를 만들고, 만들면 바로 열린다 (spec.md 3장 · 4.6 · 5.3)
--   1) admin_create_special_tree: is_open = true 로 생성 (나머지는 0009 와 같음)
--   2) list_professors: 열린 트리만, 이름순 (반환 모양은 그대로)
--   3) toggle_professor_like: 실행 권한 회수 (함수·professor_likes 값은 남긴다)
-- 이미 있는 트리의 is_open·편지·하트 값은 바꾸지 않는다. admin_set_tree_open(열기·닫기)은 그대로 쓴다.
-- 관리자 목록(admin_list_special_trees)은 바꾸지 않는다: 0010 처럼 만든 순서로 주고, /admin 이 뒤집어 최근 만든 순으로 보인다.
-- 재실행해도 안전하다. 0006·0009 를 다시 돌렸으면 이 파일도 다시 돌린다 (만들기가 다시 닫힌 트리로, 하트 권한이 되살아난다).
-- 주의: 0003 은 다시 돌리지 않는다 — 교수님 트리를 모두 닫고, 이 파일은 이미 있는 트리를 다시 열지 않는다.
-- =========================================================

-- ---------- 1) 특별 트리 만들기 ----------
create or replace function public.admin_create_special_tree(
  p_title text,
  p_owner_name text,
  p_slug text default null,
  p_kind text default 'professor',
  p_theme text default 'chalkboard',
  p_department text default null,
  p_description text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text := lower(btrim(coalesce(p_kind, '')));
  v_theme text := btrim(coalesce(p_theme, ''));
  v_title text := btrim(coalesce(p_title, ''));
  v_owner_name text := btrim(coalesce(p_owner_name, ''));
  v_slug text := nullif(btrim(lower(coalesce(p_slug, ''))), '');
  v_department text := nullif(btrim(coalesce(p_department, '')), '');
  v_description text := nullif(btrim(coalesce(p_description, '')), '');
  v_id uuid;
  v_created_slug text;
begin
  -- 관리자만. anon 에게는 실행 권한 자체를 주지 않지만, 함수를 직접 불러도 한 번 더 확인한다.
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'error', 'not_allowed');
  end if;

  if v_kind = '' then v_kind := 'professor'; end if;
  if v_kind not in ('professor', 'special') then
    return jsonb_build_object('ok', false, 'error', 'invalid_kind');
  end if;
  if v_theme = '' then v_theme := 'chalkboard'; end if;

  -- 입력 규칙은 0001 의 테이블 제약과 같다
  if v_title = '' or char_length(v_title) > 30 then
    return jsonb_build_object('ok', false, 'error', 'invalid_title');
  end if;
  if v_owner_name = '' or char_length(v_owner_name) > 20 then
    return jsonb_build_object('ok', false, 'error', 'invalid_owner_name');
  end if;
  -- 테마·학과는 앱이 아는 id 만 (lib/constants.ts 의 THEMES · DEPARTMENTS 와 같게 유지).
  -- 앱(readSpecialTreeForm)도 거르지만, 관리자가 RPC 를 직접 불러도 모르는 id 가 저장되지 않게 한다.
  if v_theme not in ('classic', 'snow', 'pink', 'night', 'postech', 'chalkboard') then
    return jsonb_build_object('ok', false, 'error', 'invalid_theme');
  end if;
  if v_department is not null and v_department not in (
    'mueunjae', 'math', 'phys', 'chem', 'life', 'mse', 'me', 'ime', 'ee', 'cse',
    'cheme', 'cite', 'semi', 'ai', 'hss', 'gift', 'gsit', 'grad', 'etc'
  ) then
    return jsonb_build_object('ok', false, 'error', 'invalid_department');
  end if;
  if v_description is not null and char_length(v_description) > 200 then
    return jsonb_build_object('ok', false, 'error', 'invalid_description');
  end if;
  if v_slug is not null and v_slug !~ '^[a-z0-9-]{4,40}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_slug');
  end if;

  -- 주소가 겹치면 앱이 새 주소로 다시 부를 수 있게 알려 준다 (사용자가 정한 주소면 앱이 그대로 안내)
  if v_slug is not null and exists (select 1 from public.trees t where t.slug = v_slug) then
    return jsonb_build_object('ok', false, 'error', 'slug_taken');
  end if;

  begin
    insert into public.trees
      (owner_id, slug, title, owner_name, theme, department, kind, description, is_open)
    values
      (auth.uid(),
       coalesce(v_slug, 'prof-' || substr(md5(random()::text || clock_timestamp()::text), 1, 6)),
       v_title, v_owner_name, v_theme, v_department, v_kind, v_description,
       true) -- 허락 받은 교수님만 만들므로 바로 연다
    returning id, slug into v_id, v_created_slug;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'slug_taken');
  end;

  return jsonb_build_object('ok', true, 'id', v_id, 'slug', v_created_slug);
end;
$$;

revoke all on function public.admin_create_special_tree(text, text, text, text, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.admin_create_special_tree(text, text, text, text, text, text, text)
  to authenticated;

comment on function public.admin_create_special_tree(text, text, text, text, text, text, text)
  is '관리자: 교수님·특별 트리를 바로 열린(is_open = true) 상태로 만든다 — spec.md 3장 · 4.6';

-- ---------- 2) 교수님 목록: 열린 트리만 ----------
-- 반환 모양을 그대로 두어 먼저 배포된 앱도 계속 동작한다. 가나다순 최종 정렬은 앱이 한다 (DB 정렬 규칙과 무관하게).
create or replace function public.list_professors()
returns table (
  id uuid, slug text, owner_name text, department text,
  is_open boolean, like_count bigint, liked_by_me boolean
)
language sql stable security definer set search_path = public as $$
  select t.id, t.slug, t.owner_name, t.department, t.is_open,
         (select count(*) from public.professor_likes l where l.tree_id = t.id),
         coalesce((select true from public.professor_likes l
                    where l.tree_id = t.id and l.user_id = auth.uid()), false)
  from public.trees t
  where t.kind = 'professor' and t.is_open
  order by t.owner_name, t.created_at;
$$;

revoke all on function public.list_professors() from public, anon, authenticated, service_role;
grant execute on function public.list_professors() to anon, authenticated, service_role;

comment on function public.list_professors() is '열린 교수님 트리 목록 (이름순) — spec.md 4.6';

-- ---------- 3) 하트 중단 ----------
revoke all on function public.toggle_professor_like(uuid) from public, anon, authenticated, service_role;
