-- =========================================================
-- 0016 — 학생 트리 목록 숨기기 (2026-12-07, spec.md 5.3)
--   anon 키로 `GET /rest/v1/trees?select=slug,owner_name` 한 번이면 모든 학생의 이름·트리 주소가 나왔다.
--   테이블 직접 조회는 내 트리·관리자·열린 교수님/특별 트리만. 학생 트리는 주소로 get_tree_by_slug()(0015)만.
-- ⚠️ 배포 순서: 0015 적용 → 새 앱 배포(getTreeBySlug 가 RPC 를 부름) → 이 파일.
--   예전 앱은 trees 를 slug 로 직접 읽으므로, 예전 앱이 도는 동안 이 파일을 적용하면 남의 학생 트리가 404 가 된다.
--   앱을 예전 버전으로 되돌릴 때는 아래 "되돌리기"를 먼저 실행한다.
-- 재실행해도 안전하다.
--
-- 되돌리기 (0006 정책):
--   drop policy if exists "trees readable" on public.trees;
--   create policy "trees readable" on public.trees for select
--     using (kind = 'user' or is_open or auth.uid() = owner_id or public.is_admin());
-- =========================================================

drop policy if exists "trees readable" on public.trees;
create policy "trees readable" on public.trees for select
  using (
    (kind <> 'user' and is_open)
    or owner_id = (select auth.uid())
    or (select public.is_admin())
  );
