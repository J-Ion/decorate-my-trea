-- =========================================================
-- 0015 — 주소로 트리 열기 RPC · 장식 닉네임 숨기기 (2026-12-07, spec.md 4.2 · 5.3)
--   1) get_tree_by_slug(): 주소(slug) 하나로 트리 하나를 연다. 새 앱의 getTreeBySlug 가 부른다.
--      0016 이 trees 테이블 직접 조회를 좁히기 전에 먼저 있어야 한다.
--   2) get_ornaments: 닉네임을 늘 빈 값으로 (공개 전 보낸 사람 노출 막기)
-- 정책은 바꾸지 않는다 — 예전 앱도 그대로 동작한다.
-- 배포 순서: 0015 적용 → 앱 배포 → 0016 적용 (끊기는 시간 없음).
-- 재실행해도 안전하다.
-- =========================================================

-- ---------- 1) 주소로 트리 하나 열기 ----------
-- 보이는 범위는 지금 정책(0006)과 같다: 학생 트리 · 열린 트리 · 내 트리 · 관리자.
-- 정확한 slug 한 개만 받으므로 목록을 긁을 수 없다. read_key·claim_code 는 돌려주지 않는다.
create or replace function public.get_tree_by_slug(p_slug text)
returns table (
  id uuid, owner_id uuid, slug text, title text, owner_name text, theme text, department text,
  kind text, description text, is_open boolean, tree_color text, created_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select t.id, t.owner_id, t.slug, t.title, t.owner_name, t.theme, t.department,
         t.kind, t.description, t.is_open, t.tree_color, t.created_at
  from public.trees t
  where t.slug = p_slug
    and (t.kind = 'user' or t.is_open or t.owner_id = auth.uid() or public.is_admin());
$$;
revoke all on function public.get_tree_by_slug(text) from public, anon, authenticated, service_role;
grant execute on function public.get_tree_by_slug(text) to anon, authenticated, service_role;

-- ---------- 2) 장식 목록에서 닉네임 숨기기 ----------
-- 장식 목록(get_ornaments)은 누구나 부를 수 있어 공개 전에도 보낸 사람 닉네임이 보였다 (고백 편지에 실명을 쓰면 드러남).
-- 화면은 트리 위에 닉네임을 그리지 않고, 편지 창의 "From. 닉네임"은 편지 목록(본문과 함께, 공개 뒤)에서 온다.
-- 그래서 닉네임은 늘 빈 문자열로 돌려준다. 반환 모양은 그대로라 예전 앱도 동작한다.
create or replace function public.get_ornaments(p_tree_id uuid)
returns table (id uuid, ornament_type text, nickname text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.ornament_type, ''::text, l.created_at
  from public.letters l
  where l.tree_id = p_tree_id and not l.hidden and (select public.can_view_tree(p_tree_id))
  order by l.created_at asc;
$$;
