-- =========================================================
-- 0010 — 전체 코드 리뷰 후속 (2026-11-30)
--   1) submit_letter: IP 기준 트리당 하루 상한 · 트리당 전체 상한 · 고백은 일반 트리만
--   2) get_ornaments: 허락 대기 트리는 주인·관리자만 · 개수만 세는 get_ornament_count 추가
--   3) get_stats: 허락 대기 트리는 트리 수에서 뺀다
--   4) admin_list_special_trees: 편지 수에서 숨김(신고) 편지를 뺀다
--   5) 쓰지 않는 초대 코드 RPC(claim_tree · admin_set_claim_code) 실행 권한 회수 (함수와 코드 값은 남긴다)
--   6) trees.theme · trees.tree_color 는 앱이 아는 id 만 (lib/constants.ts 와 같게)
-- 재실행해도 안전하게 작성 (create or replace / drop ... if exists).
-- =========================================================

-- ---------- 1) submit_letter ----------
-- 쿠키(anon_id)는 클라이언트가 버리면 새로 발급되므로 브라우저 기준 제한만으로는 막을 수 없다.
-- IP 기준으로도 트리당 하루 상한을 두고, 트리 하나에 달 수 있는 전체 개수도 묶는다
-- (장식 목록·편지 목록을 한 번에 받는 화면이 감당할 수 있는 크기).
-- 전체 상한은 트리 잠금 없이 센다: 동시 요청 몇 건이 넘칠 수 있는 느슨한 상한이고,
-- 공개 순간이 아니라 쓰는 기간에 트리 하나의 쓰기를 줄 세우지 않기 위해서다.
create or replace function public.submit_letter(
  p_tree_id uuid,
  p_ornament_type text,
  p_nickname text,
  p_content text,
  p_is_confession boolean,
  p_ip_hash text,
  p_client_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c_client_per_minute constant integer := 5;    -- 같은 브라우저: 분당 5
  c_client_per_tree_day constant integer := 10; -- 같은 브라우저: 트리당 하루 10
  c_ip_per_minute constant integer := 30;       -- 같은 IP: 분당 30 (캠퍼스 공용 IP 고려)
  c_ip_per_tree_day constant integer := 200;    -- 같은 IP: 트리당 하루 200 (쿠키를 버려도 남는 제한. 캠퍼스 공용 IP 때문에 넉넉하게, 베타에서 확인 후 확정)
  c_tree_total constant integer := 1000;        -- 트리 하나에 달 수 있는 편지 수
  v_client_hash text := nullif(p_client_hash, '');
  v_ip_hash text := nullif(p_ip_hash, '');
  v_nickname text := btrim(coalesce(p_nickname, ''));
  v_content text := btrim(coalesce(p_content, ''));
  v_kind text;
  v_id uuid;
  v_count integer;
begin
  -- 없는 트리 · 허락 대기 트리 (잘못된 uuid 는 호출 전에 API 가 400/404 로 거른다)
  select t.kind into v_kind from public.trees t where t.id = p_tree_id and t.is_open;
  if p_tree_id is null or v_kind is null then
    return jsonb_build_object('ok', false, 'error', 'tree_not_found');
  end if;

  -- 입력은 API 에서 먼저 검증하지만, 함수를 직접 부른 경우에도 DB 제약과 같은 규칙을 지킨다
  if v_content = '' or char_length(v_content) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'invalid_content');
  end if;
  if p_ornament_type is null or btrim(p_ornament_type) = '' or char_length(p_ornament_type) > 30 then
    return jsonb_build_object('ok', false, 'error', 'invalid_ornament');
  end if;
  if v_nickname = '' then
    v_nickname := '익명의 산타';
  elsif char_length(v_nickname) > 20 then
    v_nickname := left(v_nickname, 20);
  end if;

  -- 같은 브라우저·같은 IP 의 동시 요청을 줄 세운다: 세는 사이에 다른 요청이 끼어들어 제한을 넘지 못하게.
  -- 두 잠금을 항상 같은 순서(브라우저 → IP)로 잡아 교착을 피한다.
  if v_client_hash is not null then
    perform pg_advisory_xact_lock(hashtext('tree:client:' || v_client_hash));
  end if;
  if v_ip_hash is not null then
    perform pg_advisory_xact_lock(hashtext('tree:ip:' || v_ip_hash));
  end if;

  if v_client_hash is not null then
    select count(*) into v_count
    from public.letters l
    where l.client_hash = v_client_hash and l.created_at >= now() - interval '1 minute';
    if v_count >= c_client_per_minute then
      return jsonb_build_object('ok', false, 'error', 'rate_client_minute');
    end if;

    select count(*) into v_count
    from public.letters l
    where l.client_hash = v_client_hash
      and l.tree_id = p_tree_id
      and l.created_at >= now() - interval '1 day';
    if v_count >= c_client_per_tree_day then
      return jsonb_build_object('ok', false, 'error', 'rate_client_tree_day');
    end if;
  end if;

  if v_ip_hash is not null then
    select count(*) into v_count
    from public.letters l
    where l.ip_hash = v_ip_hash and l.created_at >= now() - interval '1 minute';
    if v_count >= c_ip_per_minute then
      return jsonb_build_object('ok', false, 'error', 'rate_ip_minute');
    end if;

    select count(*) into v_count
    from public.letters l
    where l.ip_hash = v_ip_hash
      and l.tree_id = p_tree_id
      and l.created_at >= now() - interval '1 day';
    if v_count >= c_ip_per_tree_day then
      return jsonb_build_object('ok', false, 'error', 'rate_ip_tree_day');
    end if;
  end if;

  select count(*) into v_count from public.letters l where l.tree_id = p_tree_id;
  if v_count >= c_tree_total then
    return jsonb_build_object('ok', false, 'error', 'tree_full');
  end if;

  insert into public.letters
    (tree_id, ornament_type, nickname, content, is_confession, ip_hash, client_hash)
  values
    (p_tree_id, btrim(p_ornament_type), v_nickname, v_content,
     -- 고백 편지는 일반(학생) 트리에만 (교수님 트리 화면에는 고백 선택이 없다)
     coalesce(p_is_confession, false) and v_kind = 'user', p_ip_hash, p_client_hash)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

revoke all on function public.submit_letter(uuid, text, text, text, boolean, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_letter(uuid, text, text, text, boolean, text, text)
  to service_role;

-- ---------- 2) 장식 목록 · 개수 ----------
-- 허락 대기 트리(is_open = false)는 getTreeBySlug 처럼 주인·관리자만 볼 수 있다.
-- list_professors 가 닫힌 트리 id 를 돌려주므로, 이 검사가 없으면 예전에 달린 장식·닉네임이 보인다.
create or replace function public.can_view_tree(p_tree_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.trees t
    where t.id = p_tree_id
      and (t.is_open or t.owner_id = auth.uid() or public.is_admin())
  );
$$;
revoke all on function public.can_view_tree(uuid) from public, anon, authenticated, service_role;

create or replace function public.get_ornaments(p_tree_id uuid)
returns table (id uuid, ornament_type text, nickname text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.ornament_type, l.nickname, l.created_at
  from public.letters l
  where l.tree_id = p_tree_id and not l.hidden and public.can_view_tree(p_tree_id)
  order by l.created_at asc;
$$;
revoke all on function public.get_ornaments(uuid) from public;
grant execute on function public.get_ornaments(uuid) to anon, authenticated, service_role;

-- 홈 "받은 편지 N개"처럼 개수만 필요한 화면용 (목록 전체를 받아 길이를 세지 않는다)
create or replace function public.get_ornament_count(p_tree_id uuid)
returns bigint language sql stable security definer set search_path = public as $$
  select count(*) from public.letters l
  where l.tree_id = p_tree_id and not l.hidden and public.can_view_tree(p_tree_id);
$$;
revoke all on function public.get_ornament_count(uuid) from public, anon, authenticated, service_role;
grant execute on function public.get_ornament_count(uuid) to anon, authenticated, service_role;

-- ---------- 3) get_stats: 트리 수는 보이는 트리만 ----------
create or replace function public.get_stats()
returns table (tree_count bigint, letter_count bigint, confession_count bigint, today_count bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.trees where is_open),
    (select count(*) from public.letters where not hidden),
    (select count(*) from public.letters where is_confession and not hidden),
    (select count(*) from public.letters
      where not hidden and created_at >= date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul');
$$;

-- ---------- 4) admin_list_special_trees: 편지 수는 숨김 제외 ----------
-- 반환 타입은 0007 과 같아 create or replace 로 바꿀 수 있다 (권한도 유지된다).
create or replace function public.admin_list_special_trees()
returns table (
  id uuid, slug text, title text, owner_name text, kind text, claim_code text,
  letter_count bigint, department text, is_open boolean, like_count bigint, read_key text,
  theme text, description text
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  return query
    select t.id, t.slug, t.title, t.owner_name, t.kind, t.claim_code,
           (select count(*) from public.letters l where l.tree_id = t.id and not l.hidden),
           t.department, t.is_open,
           (select count(*) from public.professor_likes pl where pl.tree_id = t.id),
           t.read_key, t.theme, t.description
    from public.trees t
    where t.kind <> 'user'
    order by t.created_at;
end;
$$;

-- ---------- 5) 초대 코드 RPC 회수 (T9: 비밀 열람 링크로 대체, spec.md 4.6) ----------
-- 화면에서는 이미 뺐지만 PostgREST 로 직접 부를 수 있었다. 함수와 claim_code 값은 남기고 실행 권한만 거둔다 (spec.md 6장).
revoke all on function public.claim_tree(text) from public, anon, authenticated;
revoke all on function public.admin_set_claim_code(uuid, text) from public, anon, authenticated;

-- ---------- 6) 테마 · 트리 색 id 제약 ----------
-- REST 로 모르는 id(예: "constructor")를 저장하면 트리 화면이 깨진다. 이미 저장된 모르는 값은
-- 지우지 않고 기본값으로 되돌린 뒤 제약을 건다. id 를 늘릴 때는 lib/constants.ts 와 이 제약을 함께 고친다.
-- forest·magenta·charcoal, beige·cream·gray 는 PR #35(0011)의 새 id: 먼저 저장된 새 색을 이 파일이 되돌리지 않게 미리 넣어 둔다.
update public.trees set theme = 'classic'
  where theme not in ('classic', 'forest', 'magenta', 'charcoal', 'chalkboard', 'snow', 'pink', 'night', 'postech');
update public.trees set tree_color = null
  where tree_color is not null and tree_color not in ('green', 'beige', 'cream', 'gray', 'red', 'snow', 'gold', 'pink', 'navy');

alter table public.trees drop constraint if exists trees_theme_known;
alter table public.trees add constraint trees_theme_known
  check (theme in ('classic', 'forest', 'magenta', 'charcoal', 'chalkboard', 'snow', 'pink', 'night', 'postech'));
alter table public.trees drop constraint if exists trees_tree_color_known;
alter table public.trees add constraint trees_tree_color_known
  check (tree_color is null or tree_color in ('green', 'beige', 'cream', 'gray', 'red', 'snow', 'gold', 'pink', 'navy'));
