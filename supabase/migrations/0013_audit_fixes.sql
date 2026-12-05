-- =========================================================
-- 0013 — 전체 점검 후속 (2026-12-05, spec.md 4.4 · 4.5 · 5.3)
--   1) submit_letter: 트리 전체 상한(1000)에서 숨긴(신고) 편지는 세지 않는다
--      · p_letter_id(선택): 응답을 못 받고 다시 보낸 같은 편지는 한 번만 저장한다
--   2) report_letter: 공개 전에는 신고(숨기기)할 수 없다 — 관리자 신고함으로 본문이 미리 새지 않게
--   3) 관리자 트리 만들기·수정 RPC 의 테마 목록을 0011 제약(trees_theme_known)과 맞춘다
-- 배포 순서: 이 파일을 운영 DB 에 먼저 적용한 뒤 앱을 배포한다
--   (새 앱은 p_letter_id 를 보낸다. 예전 앱은 p_letter_id 없이 불러도 그대로 동작한다).
-- 재실행해도 안전하다.
-- =========================================================

-- ---------- 1) submit_letter ----------
-- 인자가 하나 늘어 예전 7개짜리를 지우고 다시 만든다 (같은 이름이 두 개면 PostgREST 가 고르지 못한다)
drop function if exists public.submit_letter(uuid, text, text, text, boolean, text, text);

create or replace function public.submit_letter(
  p_tree_id uuid,
  p_ornament_type text,
  p_nickname text,
  p_content text,
  p_is_confession boolean,
  p_ip_hash text,
  p_client_hash text,
  p_letter_id uuid default null -- 클라이언트가 편지 한 장마다 만드는 id. 다시 보내도 같은 값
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
  c_ip_per_tree_day constant integer := 200;    -- 같은 IP: 트리당 하루 200 (쿠키를 버려도 남는 제한)
  c_tree_total constant integer := 1000;        -- 트리 하나에 달 수 있는 편지 수 (숨긴 편지 제외)
  v_client_hash text := nullif(p_client_hash, '');
  v_ip_hash text := nullif(p_ip_hash, '');
  v_nickname text := btrim(coalesce(p_nickname, ''));
  v_content text := btrim(coalesce(p_content, ''));
  v_kind text;
  v_id uuid;
  v_count integer;
begin
  select t.kind into v_kind from public.trees t where t.id = p_tree_id and t.is_open;
  if p_tree_id is null or v_kind is null then
    return jsonb_build_object('ok', false, 'error', 'tree_not_found');
  end if;

  -- 이미 저장된 편지를 다시 보낸 경우: 제한에 세지 않고 성공으로 돌려준다
  -- (장식 id 는 공개되므로 남의 id 를 보내도 아무것도 저장·노출되지 않을 뿐이다)
  if p_letter_id is not null and exists (
    select 1 from public.letters l where l.id = p_letter_id and l.tree_id = p_tree_id
  ) then
    return jsonb_build_object('ok', true, 'id', p_letter_id);
  end if;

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

  -- 숨긴 편지까지 세면 스팸을 신고해도 트리가 꽉 찬 채로 남는다
  select count(*) into v_count from public.letters l where l.tree_id = p_tree_id and not l.hidden;
  if v_count >= c_tree_total then
    return jsonb_build_object('ok', false, 'error', 'tree_full');
  end if;

  begin
    insert into public.letters
      (id, tree_id, ornament_type, nickname, content, is_confession, ip_hash, client_hash)
    values
      (coalesce(p_letter_id, gen_random_uuid()), p_tree_id, btrim(p_ornament_type), v_nickname, v_content,
       coalesce(p_is_confession, false) and v_kind = 'user', p_ip_hash, p_client_hash)
    returning id into v_id;
  exception when unique_violation then
    -- 같은 id 가 동시에 두 번 온 경우(위 검사 사이에 끼어듦) 또는 다른 트리의 id
    if exists (select 1 from public.letters l where l.id = p_letter_id and l.tree_id = p_tree_id) then
      return jsonb_build_object('ok', true, 'id', p_letter_id);
    end if;
    return jsonb_build_object('ok', false, 'error', 'invalid_letter_id');
  end;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

revoke all on function public.submit_letter(uuid, text, text, text, boolean, text, text, uuid)
  from public, anon, authenticated;
grant execute on function public.submit_letter(uuid, text, text, text, boolean, text, text, uuid)
  to service_role;

-- ---------- 2) report_letter: 공개 뒤에만 ----------
-- 공개 전에 숨기면 주인은 읽지도 않고 지우게 되고, 관리자 신고함(reported 편지는 관리자가 읽음)으로 본문이 먼저 보인다
create or replace function public.report_letter(p_letter_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_revealed() then raise exception 'not revealed'; end if;
  update public.letters l set reported = true, hidden = true
  where l.id = p_letter_id
    and exists (select 1 from public.trees t where t.id = l.tree_id and t.owner_id = auth.uid());
  if not found then raise exception 'not allowed'; end if;
end;
$$;

-- ---------- 3) 관리자 RPC 테마 목록 ----------
-- 0006·0009·0012 의 목록에는 0011 에서 추가한 forest·magenta·charcoal 이 없다.
-- 함수 본문 전체를 다시 적지 않고, 저장된 정의에서 목록만 바꿔 다시 만든다 (권한·주석은 그대로 남는다).
do $$
declare
  f regprocedure;
  def text;
begin
  foreach f in array array[
    'public.admin_create_special_tree(text, text, text, text, text, text, text)'::regprocedure,
    'public.admin_update_special_tree(uuid, text, text, text, text, text)'::regprocedure
  ] loop
    def := pg_get_functiondef(f);
    if position('''forest''' in def) > 0 then continue; end if; -- 이미 바뀜 (재실행)
    if position('''postech'', ''chalkboard'')' in def) = 0 then
      raise exception '0013: % 의 테마 목록을 찾지 못함', f;
    end if;
    execute replace(def, '''postech'', ''chalkboard'')',
                         '''postech'', ''chalkboard'', ''forest'', ''magenta'', ''charcoal'')');
  end loop;
end $$;
