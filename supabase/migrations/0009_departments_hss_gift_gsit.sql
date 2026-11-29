-- =========================================================
-- 0009 — D4: 학과 3개 추가 (인문사회학부 hss · 친환경소재대학원 gift · 정보통신대학원 gsit)
--   spec.md 5.3 · lib/constants.ts DEPARTMENTS
-- 관리자 특별 트리 만들기(0006)·고치기(0007) RPC 의 학과 허용 목록에 새 id 를 넣는다.
-- 목록만 바뀌고 나머지 본문·권한은 0006·0007 과 같다. 선택지에서 뺀 grad·etc 는
-- 이미 저장된 트리가 있을 수 있어 그대로 받는다.
-- 재실행해도 안전하게 작성 (create or replace). 0006·0007 을 다시 돌리면 목록이 옛것으로
-- 돌아가므로 그 뒤에 이 파일을 다시 돌린다.
-- =========================================================

-- ---------- 1) 특별 트리 만들기 (0006 과 같고 학과 목록만 바뀜) ----------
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
       false) -- 허락 대기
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
  is '관리자: 교수님·특별 트리를 허락 대기(is_open = false)로 만든다 — spec.md 3장 · 4.6';

-- ---------- 2) 특별 트리 정보 수정 (0007 과 같고 학과 목록만 바뀜) ----------
create or replace function public.admin_update_special_tree(
  p_tree_id uuid,
  p_title text,
  p_owner_name text,
  p_theme text,
  p_department text default null,
  p_description text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text;
  v_title text := btrim(coalesce(p_title, ''));
  v_owner_name text := btrim(coalesce(p_owner_name, ''));
  v_theme text := nullif(btrim(coalesce(p_theme, '')), '');
  v_department text := nullif(btrim(coalesce(p_department, '')), '');
  v_description text := nullif(btrim(coalesce(p_description, '')), '');
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'error', 'not_allowed');
  end if;

  select t.kind into v_kind from public.trees t where t.id = p_tree_id;
  if v_kind is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if v_kind = 'user' then
    return jsonb_build_object('ok', false, 'error', 'not_a_special_tree');
  end if;

  -- 입력 규칙은 0001 의 테이블 제약·0006 의 RPC 와 같다
  if v_title = '' or char_length(v_title) > 30 then
    return jsonb_build_object('ok', false, 'error', 'invalid_title');
  end if;
  if v_owner_name = '' or char_length(v_owner_name) > 20 then
    return jsonb_build_object('ok', false, 'error', 'invalid_owner_name');
  end if;
  if v_theme is null or v_theme not in ('classic', 'snow', 'pink', 'night', 'postech', 'chalkboard') then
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

  update public.trees
     set title = v_title,
         owner_name = v_owner_name,
         theme = v_theme,
         department = v_department,
         description = v_description
   where id = p_tree_id;

  return jsonb_build_object('ok', true, 'id', p_tree_id);
end;
$$;

revoke all on function public.admin_update_special_tree(uuid, text, text, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.admin_update_special_tree(uuid, text, text, text, text, text)
  to authenticated;

comment on function public.admin_update_special_tree(uuid, text, text, text, text, text)
  is '관리자: 교수님·특별 트리 이름·주인 이름·테마·학과·설명 수정 (일반 트리·주소는 바꾸지 않음) — spec.md 3장 · 4.6';
