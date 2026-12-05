-- =========================================================
-- 0014 — 최적화 (2026-12-05, spec.md 4.5 · 5.3). 규칙·반환 모양은 바꾸지 않는다 (예전 앱도 그대로 동작).
--   1) 편지 읽기 정책: is_revealed()·auth.uid()·is_admin() 을 (select …) 로 감싸 쿼리마다 한 번만 계산
--      (감싸지 않으면 Postgres 가 행마다 함수를 부를 수 있다 — 0시 주인 화면은 트리당 최대 1000행)
--   2) get_ornaments·get_ornament_count: can_view_tree() 도 쿼리마다 한 번
--   3) get_stats: letters 를 세 번 훑던 것을 한 번에
--   4) list_professors·admin_list_special_trees: 화면에서 뺀 하트 집계를 그만 센다 (같은 칸에 0·false)
--   5) 관리자 신고함용 부분 인덱스
-- 재실행해도 안전하다.
-- =========================================================

-- ---------- 1) 편지 읽기 정책 ----------
drop policy if exists "owner reads after reveal" on public.letters;
create policy "owner reads after reveal" on public.letters for select to authenticated
  using (
    (not hidden and (select public.is_revealed())
      and exists (select 1 from public.trees t where t.id = tree_id and t.owner_id = (select auth.uid())))
    or (reported and (select public.is_admin()))
  );

-- ---------- 2) 장식 목록·개수 ----------
create or replace function public.get_ornaments(p_tree_id uuid)
returns table (id uuid, ornament_type text, nickname text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.ornament_type, l.nickname, l.created_at
  from public.letters l
  where l.tree_id = p_tree_id and not l.hidden and (select public.can_view_tree(p_tree_id))
  order by l.created_at asc;
$$;

create or replace function public.get_ornament_count(p_tree_id uuid)
returns bigint language sql stable security definer set search_path = public as $$
  select count(*) from public.letters l
  where l.tree_id = p_tree_id and not l.hidden and (select public.can_view_tree(p_tree_id));
$$;

-- ---------- 3) 홈 통계 ----------
create or replace function public.get_stats()
returns table (tree_count bigint, letter_count bigint, confession_count bigint, today_count bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.trees where is_open),
    count(*) filter (where not l.hidden),
    count(*) filter (where l.is_confession and not l.hidden),
    count(*) filter (where not l.hidden
      and l.created_at >= date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')
  from public.letters l;
$$;

-- ---------- 4) 하트 집계 그만 세기 (하트는 2026-12-03 화면에서 뺌, 0012 에서 누르기 권한 회수) ----------
create or replace function public.list_professors()
returns table (
  id uuid, slug text, owner_name text, department text,
  is_open boolean, like_count bigint, liked_by_me boolean
)
language sql stable security definer set search_path = public as $$
  select t.id, t.slug, t.owner_name, t.department, t.is_open, 0::bigint, false
  from public.trees t
  where t.kind = 'professor' and t.is_open
  order by t.owner_name, t.created_at;
$$;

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
           t.department, t.is_open, 0::bigint,
           t.read_key, t.theme, t.description
    from public.trees t
    where t.kind <> 'user'
    order by t.created_at;
end;
$$;

-- ---------- 5) 관리자 신고함 (getReportedLetters: reported 편지를 최근 순으로) ----------
create index if not exists letters_reported_idx on public.letters (created_at) where reported;
