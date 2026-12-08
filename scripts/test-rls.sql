-- 로컬 Postgres 에서 Supabase 환경을 흉내 내 RLS·권한을 검증하는 스크립트
\set ON_ERROR_STOP on
-- 사용법: createdb treetest && psql -d treetest -f scripts/test-rls.sql  (빈 DB 에서만 실행!)
drop schema if exists auth cascade; drop schema public cascade; create schema public;
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  -- Supabase 의 서버 역할. 0002 의 submit_letter() 는 이 역할만 실행할 수 있다
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end $$;
create schema auth;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}', email text, email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
grant usage on schema public, auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated;
-- 실서버와 같은 기본 권한만 준다. 테이블 권한(SELECT·INSERT·UPDATE…)은 마이그레이션이 직접 준다.
-- (Supabase 프로젝트에서 확인한 값: REFERENCES·TRIGGER·TRUNCATE. 여기서 ALL 로 주면
--  실서버에서만 권한이 모자라는 경우를 테스트가 놓친다 — 0004 가 그 구멍을 메웠다)
alter default privileges in schema public grant references, trigger, truncate on tables to anon, authenticated, service_role;
\i supabase/migrations/0001_init.sql
\i supabase/migrations/0002_submit_letter.sql
-- 0003 이전에 만든 교수님 트리 (운영 DB 에 이미 있는 트리 흉내) — 0003 이 닫아야 한다
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000c');
insert into public.trees (id, owner_id, slug, title, owner_name, kind) values
 ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-00000000000c', 'prof-old', '예전 교수님 트리', '예전 교수님', 'professor'),
 ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-00000000000c', 'user-old', '예전 일반 트리', '예전 학생', 'user');
\i supabase/migrations/0003_professor_open_likes_tree_color.sql
\echo '--- 0003 이전 트리: 교수님 트리는 닫히고 일반 트리는 열린 채'
do $$ begin
  if (select is_open from public.trees where slug = 'prof-old') then raise exception 'SHOULD CLOSE old professor tree'; end if;
  if not (select is_open from public.trees where slug = 'user-old') then raise exception 'SHOULD KEEP user tree open'; end if;
  raise notice 'ok: old professor tree closed, user tree open';
end $$;
\i supabase/migrations/0004_table_grants.sql
\i supabase/migrations/0005_professor_read_link.sql

-- 0006 이전에 REST 로 직접 넣은 값처럼, 일반 트리에 chalkboard 가 저장돼 있는 상태를 흉내 낸다.
-- 0006 는 이 값을 지우지 않고 기본 테마로 되돌린 뒤 제약을 건다.
update public.trees set theme = 'chalkboard' where slug = 'user-old';
\i supabase/migrations/0006_s21_constraints_and_rpcs.sql
\echo '--- 0006: 일반 트리에 저장돼 있던 chalkboard 를 기본 테마로 되돌린다'
do $$ begin
  if (select theme from public.trees where slug = 'user-old') <> 'classic' then
    raise exception 'SHOULD RESET user tree chalkboard to classic';
  end if;
  raise notice 'ok: user tree chalkboard reset to classic';
end $$;

insert into auth.users (id, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a', '{"name":"주인"}'),
 ('00000000-0000-0000-0000-00000000000b', '{"name":"남"}');
insert into public.trees (id, owner_id, slug, title) values
 ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'owner-tree', '주인 트리');
-- 교수님 트리: 하나는 허락 대기(is_open=false), 하나는 열림
insert into public.trees (id, owner_id, slug, title, owner_name, kind, department, is_open) values
 ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', 'prof-kim', '김 교수님 트리', '김 교수님', 'professor', 'cse', false),
 ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000a', 'prof-lee', '이 교수님 트리', '이 교수님', 'professor', 'math', true);
insert into public.letters (tree_id, ornament_type, nickname, content, is_confession) values
 ('10000000-0000-0000-0000-000000000001', 'ball', '친구1', '메리크리스마스', false),
 ('10000000-0000-0000-0000-000000000001', 'heart', '몰래', '좋아해', true);

\echo '--- 프로필 트리거 (auth.users INSERT → profiles)'
select id, display_name from public.profiles order by id;

\echo '--- 공개 전: 주인 SELECT (0 이어야 함)'
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
select count(id) from public.letters;
\echo '--- 내 프로필 (자기 행 1 · 남의 행 0)'
select count(id) from public.profiles where id = '00000000-0000-0000-0000-00000000000a';
select count(id) from public.profiles where id = '00000000-0000-0000-0000-00000000000b';
\echo '--- 공개 전: 장식 RPC (고백 여부 컬럼이 없어야 함, 닉네임 그대로)'
select * from public.get_ornaments('10000000-0000-0000-0000-000000000001');
select * from public.get_stats();
\echo '--- anon 직접 INSERT (실패해야 함)'
reset role; set role anon;
do $$ begin
  insert into public.letters (tree_id, ornament_type, content) values ('10000000-0000-0000-0000-000000000001','ball','x');
  raise exception 'SHOULD NOT INSERT';
exception when insufficient_privilege then raise notice 'ok: insert denied';
end $$;
\echo '--- anon claim_code 조회 (실패해야 함)'
do $$ begin perform claim_code from public.trees; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: claim_code hidden'; end $$;
\echo '--- anon 공개 시각 SELECT (1행, 공개 시각 표시용)'
select count(id) from public.app_config;
\echo '--- 일반 유저가 professor 트리 생성 (실패해야 함)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin insert into public.trees (owner_id, slug, title, kind) values ('00000000-0000-0000-0000-00000000000b','prof-x','x','professor');
  raise exception 'SHOULD FAIL';
exception when insufficient_privilege then raise notice 'ok: professor tree denied'; end $$;
\echo '--- 주인이 자기 트리 생성 (성공해야 함 — 0004 권한 보정)'
do $$ begin
  insert into public.trees (id, owner_id, slug, title, owner_name)
  values ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-00000000000b', 'b-tree', '내 트리', '나');
  raise notice 'ok: tree created by owner';
end $$;
\echo '--- 트리를 만들 때 claim_code·is_open 지정 (실패해야 함 — INSERT 는 컬럼 단위)'
do $$ begin insert into public.trees (owner_id, slug, title, claim_code) values ('00000000-0000-0000-0000-00000000000b','b-tree-2','x','GUESSED1');
  raise exception 'SHOULD FAIL';
exception when insufficient_privilege then raise notice 'ok: claim_code insert denied'; end $$;
do $$ begin insert into public.trees (owner_id, slug, title, is_open) values ('00000000-0000-0000-0000-00000000000b','b-tree-3','x',false);
  raise exception 'SHOULD FAIL';
exception when insufficient_privilege then raise notice 'ok: is_open insert denied'; end $$;
\echo '--- 일반 유저가 is_admin 수정 (실패해야 함)'
do $$ begin update public.profiles set is_admin = true; raise exception 'ESCALATED';
exception when insufficient_privilege then raise notice 'ok: is_admin locked'; end $$;

-- =========================================================
-- 0003: 허락 상태 · 하트 · 트리 색 (spec.md 4.6 · 4.7)
-- =========================================================
\echo '--- 하트: 비로그인(anon)은 실행 불가'
reset role; set role anon;
do $$ begin
  perform public.toggle_professor_like('10000000-0000-0000-0000-000000000002');
  raise exception 'SHOULD NOT LIKE';
exception when insufficient_privilege then raise notice 'ok: anon cannot like'; end $$;
\echo '--- 하트: 목록은 anon 도 조회 (누가 눌렀는지는 없음)'
select slug, is_open, like_count, liked_by_me from public.list_professors();

\echo '--- 하트: 로그인 사용자 1인 1개, 다시 누르면 취소'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare v jsonb;
begin
  v := public.toggle_professor_like('10000000-0000-0000-0000-000000000002');
  if (v ->> 'liked')::boolean is not true or (v ->> 'like_count')::int <> 1 then
    raise exception 'expected liked=true count=1, got %', v;
  end if;
  v := public.toggle_professor_like('10000000-0000-0000-0000-000000000002');
  if (v ->> 'liked')::boolean is not false or (v ->> 'like_count')::int <> 0 then
    raise exception 'expected liked=false count=0 (cancel), got %', v;
  end if;
  v := public.toggle_professor_like('10000000-0000-0000-0000-000000000002');
  if (v ->> 'liked')::boolean is not true or (v ->> 'like_count')::int <> 1 then
    raise exception 'expected liked=true count=1 again, got %', v;
  end if;
  raise notice 'ok: 1인 1하트 (토글)';
  -- 교수님 트리가 아니면 하트 없음
  v := public.toggle_professor_like('10000000-0000-0000-0000-000000000001');
  if (v ->> 'error') is distinct from 'not_found' then raise exception 'expected not_found, got %', v; end if;
  raise notice 'ok: 일반 트리에는 하트 없음';
end $$;
\echo '--- 누른 사람 비공개: professor_likes 직접 조회 불가 · RPC 반환에 user_id 없음'
do $$ begin perform 1 from public.professor_likes; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: likes table hidden'; end $$;
do $$ begin
  if exists (select 1 from pg_proc
             where proname = 'list_professors' and pronamespace = 'public'::regnamespace
               and pg_get_function_result(oid) like '%user_id%') then
    raise exception 'LEAK: list_professors returns who liked';
  end if;
  raise notice 'ok: list_professors has no liker column';
end $$;
select slug, is_open, like_count, liked_by_me from public.list_professors();

\echo '--- 트리 색: 주인은 tree_color 를 바꾸고, is_open 은 못 바꾼다'
do $$ begin
  update public.trees set tree_color = 'snow', theme = 'night' where id = '10000000-0000-0000-0000-000000000004';
  raise notice 'ok: tree_color·theme saved';
end $$;
do $$ begin
  update public.trees set is_open = false where id = '10000000-0000-0000-0000-000000000004';
  raise exception 'SHOULD NOT CHANGE is_open';
exception when insufficient_privilege then raise notice 'ok: is_open locked for owner'; end $$;
-- 남의 트리는 RLS 로 0행 (권한은 있어도 바뀌지 않는다)
update public.trees set tree_color = 'pink' where id = '10000000-0000-0000-0000-000000000001';
select slug, tree_color, theme, is_open from public.trees where id = '10000000-0000-0000-0000-000000000004';

\echo '--- 허락 대기 트리는 편지를 받지 않는다'
reset role; set role service_role;
do $$
declare v jsonb;
begin
  v := public.submit_letter('10000000-0000-0000-0000-000000000002', 'ball', '친구', '몰래', false, 'ip-p1', 'client-p1');
  if (v ->> 'error') is distinct from 'tree_not_found' then
    raise exception 'expected tree_not_found for closed tree, got %', v;
  end if;
  raise notice 'ok: 닫힌 트리는 tree_not_found';
  v := public.submit_letter('10000000-0000-0000-0000-000000000003', 'ball', '친구', '열린 트리', false, 'ip-p2', 'client-p2');
  if (v ->> 'ok')::boolean is not true then
    raise exception 'expected ok for open tree, got %', v;
  end if;
  raise notice 'ok: 열린 트리는 저장';
end $$;

\echo '--- 일반 사용자는 트리를 열 수 없다 (관리자만)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  perform public.admin_set_tree_open('10000000-0000-0000-0000-000000000002', true);
  raise exception 'SHOULD NOT OPEN';
exception when raise_exception then raise notice 'ok: non-admin cannot open tree'; end $$;

\echo '--- 관리자는 트리를 열 수 있고, 그 뒤에는 편지가 저장된다'
reset role; update public.profiles set is_admin = true where id = '00000000-0000-0000-0000-00000000000a';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  perform public.admin_set_tree_open('10000000-0000-0000-0000-000000000002', true);
  raise notice 'ok: admin opened tree';
end $$;
select slug, title, kind, department, is_open, like_count from public.admin_list_special_trees();
reset role; set role service_role;
do $$
declare v jsonb;
begin
  v := public.submit_letter('10000000-0000-0000-0000-000000000002', 'ball', '친구', '이제 쓸 수 있어요', false, 'ip-p3', 'client-p3');
  if (v ->> 'ok')::boolean is not true then
    raise exception 'expected ok after open, got %', v;
  end if;
  raise notice 'ok: 열린 뒤에는 저장';
end $$;

\echo '--- 0003 을 다시 실행해도 관리자가 연 교수님 트리는 다시 닫히지 않는다'
reset role;
\i supabase/migrations/0003_professor_open_likes_tree_color.sql
do $$ begin
  if not (select is_open from public.trees where id = '10000000-0000-0000-0000-000000000002') then
    raise exception 'SHOULD STAY OPEN after re-running 0003';
  end if;
  raise notice 'ok: re-run 0003 keeps opened tree open';
end $$;
-- 0003 은 admin_list_special_trees() 를 다시 만들어 0005 의 read_key 를 빼므로 0005 도 다시 실행한다
-- (운영 DB 에서도 0003 을 다시 돌렸다면 0005 를 이어서 돌린다. 0005 는 재실행해도 안전)
\i supabase/migrations/0005_professor_read_link.sql

-- =========================================================
-- 0005: 교수님 비밀 열람 링크 (spec.md 4.6 · 5.3) — 공개 전
-- 키는 세션 설정 test.read_key 에 담아 역할을 바꿔도 쓴다
-- =========================================================
\echo '--- 열람 키: 비관리자·anon 은 발급 불가'
reset role;
-- 숨김 편지 (열람 링크에도 나오면 안 됨)
insert into public.letters (tree_id, ornament_type, nickname, content, hidden, reported) values
 ('10000000-0000-0000-0000-000000000003', 'ball', '숨김', '숨긴 편지', true, true);
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  perform public.admin_issue_read_key('10000000-0000-0000-0000-000000000003');
  raise exception 'SHOULD NOT ISSUE';
exception when raise_exception then raise notice 'ok: non-admin cannot issue read key'; end $$;
reset role; set role anon;
do $$ begin
  perform public.admin_issue_read_key('10000000-0000-0000-0000-000000000003');
  raise exception 'SHOULD NOT ISSUE';
exception when insufficient_privilege then raise notice 'ok: anon cannot issue read key'; end $$;

\echo '--- 열람 키: 관리자는 교수님 트리에만 발급, 다시 발급하면 이전 키 무효'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  perform public.admin_issue_read_key('10000000-0000-0000-0000-000000000001');
  raise exception 'SHOULD NOT ISSUE for user tree';
exception when raise_exception then
  if sqlerrm <> 'not found' then raise; end if;
  raise notice 'ok: user tree has no read key';
end $$;
select set_config('test.old_key', public.admin_issue_read_key('10000000-0000-0000-0000-000000000003'), false) is not null as issued;
select set_config('test.read_key', public.admin_issue_read_key('10000000-0000-0000-0000-000000000003'), false) is not null as reissued;
do $$ begin
  if char_length(current_setting('test.read_key')) < 32 then raise exception 'key too short'; end if;
  if current_setting('test.read_key') = current_setting('test.old_key') then raise exception 'reissue returned same key'; end if;
  if public.check_read_key('prof-lee', current_setting('test.old_key')) then raise exception 'OLD KEY STILL VALID'; end if;
  if not public.check_read_key('prof-lee', current_setting('test.read_key')) then raise exception 'NEW KEY INVALID'; end if;
  raise notice 'ok: reissue invalidates old key';
end $$;
\echo '--- 열람 키: 관리자 목록에는 보인다'
select slug, read_key is not null as has_key from public.admin_list_special_trees() order by slug;

\echo '--- 열람 키: 관리자도 컬럼을 직접 읽거나 바꾸지 못한다 (함수로만)'
do $$ begin perform read_key from public.trees; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: read_key hidden (admin direct select)'; end $$;
do $$ begin update public.trees set read_key = 'guessed-key-0000000' where id = '10000000-0000-0000-0000-000000000003';
  raise exception 'SHOULD NOT UPDATE';
exception when insufficient_privilege then raise notice 'ok: read_key update denied'; end $$;

\echo '--- 열람 키: 일반 유저·anon 은 read_key 컬럼을 못 읽고, 직접 넣지도 못한다'
set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin perform read_key from public.trees; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: read_key hidden (authenticated)'; end $$;
do $$ begin insert into public.trees (owner_id, slug, title, read_key) values ('00000000-0000-0000-0000-00000000000b','b-tree-4','x','guessed-key-0000000');
  raise exception 'SHOULD FAIL';
exception when insufficient_privilege then raise notice 'ok: read_key insert denied'; end $$;
do $$ begin update public.trees set read_key = 'guessed-key-0000000' where id = '10000000-0000-0000-0000-000000000004';
  raise exception 'SHOULD NOT UPDATE';
exception when insufficient_privilege then raise notice 'ok: read_key update denied (owner)'; end $$;
reset role; set role anon;
do $$ begin perform read_key from public.trees; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: read_key hidden (anon)'; end $$;

\echo '--- 열람 키: 공개 전에는 맞는 키여도 본문 0건 (키 확인만 true)'
do $$ begin
  if not public.check_read_key('prof-lee', current_setting('test.read_key')) then raise exception 'key should be valid'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key'))) <> 0 then
    raise exception 'LEAK: letters before reveal';
  end if;
  raise notice 'ok: 0 letters before reveal';
end $$;
\echo '--- 열람 키: 빈 키·null·짧은 키·틀린 키는 거부'
do $$ begin
  if public.check_read_key('prof-lee', '') or coalesce(public.check_read_key('prof-lee', null), false)
     or public.check_read_key('prof-lee', 'short') or public.check_read_key('prof-lee', 'wrong-key-wrong-key-wrong-key-00') then
    raise exception 'bad key accepted';
  end if;
  -- 키가 없는 교수님 트리(prof-kim)에 null 키로 맞추기
  if coalesce(public.check_read_key('prof-kim', null), false) then raise exception 'null key matched null read_key'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-kim', null)) <> 0 then raise exception 'null key returned letters'; end if;
  raise notice 'ok: empty/null/short/wrong key rejected';
end $$;

-- =========================================================
-- 0006: 칠판 테마 제약 · 관리자 특별 트리 생성 RPC · 허락 대기 slug 숨김 (spec.md 4.6 · 4.7)
--   0003 을 다시 실행하면 list_professors()·admin_set_tree_open() 이 예전 정의로 돌아가므로,
--   최신 정의(0006)를 여기서 다시 적용한다 — 재실행해도 안전한지도 함께 확인된다.
-- =========================================================
\echo '--- 0006 다시 적용 (0003 재실행 뒤에도 최신 정의가 남는다)'
reset role;
\i supabase/migrations/0006_s21_constraints_and_rpcs.sql

\echo '--- 0006: 일반 트리 주인이 theme=chalkboard 로 바꾸기 (실패해야 함 — check 제약)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare v_theme text;
begin
  select theme into v_theme from public.trees where id = '10000000-0000-0000-0000-000000000004';
  begin
    update public.trees set theme = 'chalkboard' where id = '10000000-0000-0000-0000-000000000004';
  exception when check_violation then
    raise notice 'ok: chalkboard denied on user tree';
  end;
  if (select theme from public.trees where id = '10000000-0000-0000-0000-000000000004') <> v_theme then
    raise exception 'SHOULD NOT SAVE chalkboard on user tree';
  end if;
end $$;

\echo '--- 0006: 교수님 트리는 chalkboard 를 그대로 쓸 수 있다 (제약은 일반 트리만)'
reset role; update public.trees set theme = 'chalkboard' where id = '10000000-0000-0000-0000-000000000003';
do $$ begin
  if (select theme from public.trees where id = '10000000-0000-0000-0000-000000000003') <> 'chalkboard' then
    raise exception 'SHOULD ALLOW chalkboard on professor tree';
  end if;
  raise notice 'ok: chalkboard allowed on professor tree';
end $$;

\echo '--- 0006: admin_create_special_tree — 일반 사용자는 만들 수 없다'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare v jsonb;
begin
  v := public.admin_create_special_tree('남의 교수님 트리', '남 교수님', 'prof-evil');
  if (v ->> 'error') is distinct from 'not_allowed' then raise exception 'expected not_allowed, got %', v; end if;
  if exists (select 1 from public.trees where slug = 'prof-evil') then raise exception 'SHOULD NOT CREATE'; end if;
  raise notice 'ok: non-admin cannot create special tree';
end $$;

\echo '--- 0006: admin_create_special_tree — anon 은 실행 권한이 없다'
reset role; set role anon;
do $$ begin
  perform public.admin_create_special_tree('교수님 트리', '교수님', 'prof-anon');
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: anon cannot create special tree'; end $$;

\echo '--- 0006: 관리자가 만들면 허락 대기(is_open=false)로 만들어진다'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$
declare
  v jsonb;
  r record;
begin
  v := public.admin_create_special_tree('새 교수님 트리', '새 교수님', 'prof-new', 'professor', 'chalkboard', 'cse', '한 학기 동안 감사했습니다');
  if (v ->> 'ok')::boolean is not true then raise exception 'expected ok, got %', v; end if;
  select slug, kind, theme, is_open, owner_id, department, description into r
    from public.trees where id = (v ->> 'id')::uuid;
  if r.slug <> 'prof-new' then raise exception 'slug lost: %', r.slug; end if;
  if r.is_open then raise exception 'SHOULD CREATE CLOSED (허락 대기)'; end if;
  if r.kind <> 'professor' or r.theme <> 'chalkboard' then raise exception 'wrong kind/theme: % / %', r.kind, r.theme; end if;
  if r.owner_id <> '00000000-0000-0000-0000-00000000000a' then raise exception 'owner should be the admin who made it'; end if;
  if r.department <> 'cse' then raise exception 'department lost'; end if;
  if r.description <> '한 학기 동안 감사했습니다' then raise exception 'description lost'; end if;
  raise notice 'ok: 관리자가 만든 교수님 트리는 허락 대기로 시작 (made by %)', v ->> 'slug';
end $$;

\echo '--- 0006: admin_create_special_tree — 잘못된 입력은 코드로 돌려준다'
do $$
declare v jsonb;
begin
  v := public.admin_create_special_tree('', '이름', 'prof-x1');
  if (v ->> 'error') is distinct from 'invalid_title' then raise exception 'expected invalid_title, got %', v; end if;
  v := public.admin_create_special_tree('제목', '', 'prof-x2');
  if (v ->> 'error') is distinct from 'invalid_owner_name' then raise exception 'expected invalid_owner_name, got %', v; end if;
  v := public.admin_create_special_tree('제목', '이름', 'BAD SLUG');
  if (v ->> 'error') is distinct from 'invalid_slug' then raise exception 'expected invalid_slug, got %', v; end if;
  v := public.admin_create_special_tree('제목', '이름', 'prof-new');
  if (v ->> 'error') is distinct from 'slug_taken' then raise exception 'expected slug_taken, got %', v; end if;
  v := public.admin_create_special_tree('제목', '이름', null, 'user');
  if (v ->> 'error') is distinct from 'invalid_kind' then raise exception 'expected invalid_kind, got %', v; end if;
  v := public.admin_create_special_tree('제목', '이름', 'prof-x3', 'professor', 'nope');
  if (v ->> 'error') is distinct from 'invalid_theme' then raise exception 'expected invalid_theme, got %', v; end if;
  v := public.admin_create_special_tree('제목', '이름', 'prof-x4', 'professor', 'chalkboard', 'nope');
  if (v ->> 'error') is distinct from 'invalid_department' then raise exception 'expected invalid_department, got %', v; end if;
  if (select count(*) from public.trees where slug like 'prof-x%') <> 0 then raise exception 'SHOULD NOT CREATE on invalid input'; end if;
  raise notice 'ok: 잘못된 입력은 error 코드로 (예외 문장 노출 없음)';
end $$;

\echo '--- 0006: list_professors() 는 허락 대기 트리의 slug 를 숨긴다'
reset role; set role anon;
do $$
declare
  r record;
  v_open int := 0;
  v_closed int := 0;
begin
  for r in select slug, is_open from public.list_professors() loop
    if r.is_open then
      if r.slug is null then raise exception 'open tree must keep its slug'; end if;
      v_open := v_open + 1;
    else
      if r.slug is not null then raise exception 'LEAK: closed tree slug %', r.slug; end if;
      v_closed := v_closed + 1;
    end if;
  end loop;
  if v_open = 0 or v_closed = 0 then
    raise exception 'need both open and closed professor trees (open %, closed %)', v_open, v_closed;
  end if;
  raise notice 'ok: 닫힌 트리 slug 숨김 (열림 % · 닫힘 %)', v_open, v_closed;
end $$;
select slug, is_open, like_count, liked_by_me from public.list_professors();

\echo '--- 0006: admin_set_tree_open 은 일반 트리를 대상으로 하지 않는다'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$
declare v_before boolean;
begin
  select is_open into v_before from public.trees where id = '10000000-0000-0000-0000-000000000004';
  begin
    perform public.admin_set_tree_open('10000000-0000-0000-0000-000000000004', not v_before);
  exception when others then
    raise notice 'ok: 일반 트리는 admin_set_tree_open 대상이 아님 (%)', sqlerrm;
  end;
  if (select is_open from public.trees where id = '10000000-0000-0000-0000-000000000004') <> v_before then
    raise exception 'SHOULD NOT CHANGE is_open of a user tree';
  end if;
end $$;

\echo '--- 0006: 관리자는 새 교수님 트리를 열 수 있다 (허락 받은 뒤)'
do $$
begin
  perform public.admin_set_tree_open((select id from public.trees where slug = 'prof-new'), true);
  if not (select is_open from public.trees where slug = 'prof-new') then
    raise exception 'SHOULD OPEN the professor tree';
  end if;
  raise notice 'ok: 관리자가 교수님 트리를 열었다';
end $$;

\echo '--- 0006: 닫힌 트리는 목록에서 slug 가 null, 열면 slug 가 다시 보인다'
reset role; update public.trees set is_open = false where slug = 'prof-new';
set role anon;
select slug, is_open from public.list_professors() where owner_name = '새 교수님';
do $$ begin
  if (select slug from public.list_professors() where owner_name = '새 교수님') is not null then
    raise exception 'LEAK: closed tree slug';
  end if;
  raise notice 'ok: 다시 닫으면 slug 가 다시 숨는다';
end $$;

\echo '--- 0006 을 다시 실행해도 열린 트리·제약이 그대로다'
reset role;
\i supabase/migrations/0006_s21_constraints_and_rpcs.sql
do $$ begin
  if not (select is_open from public.trees where id = '10000000-0000-0000-0000-000000000002') then
    raise exception 'SHOULD KEEP opened professor tree open after re-running 0006';
  end if;
  if not exists (select 1 from pg_constraint where conname = 'trees_chalkboard_professor_only') then
    raise exception 'chalkboard constraint missing after re-run';
  end if;
  raise notice 'ok: re-run 0006 keeps trees open and the constraint in place';
end $$;

-- =========================================================
-- 0006: 허락 대기 트리는 테이블에서도 주인·관리자만 (spec.md 4.6)
--   list_professors() 의 slug 숨김과 별개로, 앱이 쓰는 anon·authenticated 키로 trees 를
--   직접 조회했을 때(REST: GET /rest/v1/trees?kind=eq.professor&is_open=eq.false&select=slug)
--   닫힌 트리가 보이지 않는지 역할마다 확인한다.
-- =========================================================
\echo '--- 0006: anon 이 trees 를 직접 읽어도 허락 대기 트리 주소는 없다'
-- 앞 절에서 남은 JWT sub 가 있으면 auth.uid() 가 맞아떨어져 행이 보인다. 실제 anon 키처럼 sub 를 비운다.
reset role; set request.jwt.sub = ''; set role anon;
\echo '   (리뷰 지적의 쿼리 모양 그대로: kind=professor · is_open=false · select=slug)'
select count(*) as closed_slugs_seen_by_anon from public.trees where kind = 'professor' and is_open = false;
do $$ begin
  if exists (select 1 from public.trees where kind = 'professor' and is_open = false) then
    raise exception 'LEAK: anon sees a closed professor tree';
  end if;
  if exists (select 1 from public.trees where slug = 'prof-new') then
    raise exception 'LEAK: anon read a closed tree slug';
  end if;
  if not exists (select 1 from public.trees where slug = 'prof-lee' and is_open) then
    raise exception 'open professor tree must stay readable for anon';
  end if;
  if not exists (select 1 from public.trees where slug = 'user-old') then
    raise exception 'user tree must stay readable for anon';
  end if;
  raise notice 'ok: anon sees open·user trees only';
end $$;
select slug, kind, is_open from public.trees order by kind, slug;

\echo '--- 0006: 다른 로그인 사용자에게도 남의 닫힌 트리는 안 보인다 (내 트리는 보인다)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  if exists (select 1 from public.trees where slug in ('prof-new', 'prof-old')) then
    raise exception 'LEAK: other user sees a closed tree';
  end if;
  if not exists (select 1 from public.trees where slug = 'b-tree') then
    raise exception 'own tree must stay readable';
  end if;
  raise notice 'ok: 다른 사용자는 남의 닫힌 트리를 못 본다';
end $$;

\echo '--- 0006: 트리 주인은 자기 닫힌 트리를 주소로 볼 수 있다 (getTreeBySlug 의 주인 예외)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  if not exists (select 1 from public.trees where slug = 'prof-old' and not is_open) then
    raise exception 'owner must see own closed tree';
  end if;
  raise notice 'ok: 주인은 자기 닫힌 트리를 본다';
end $$;

\echo '--- 0006: 관리자는 닫힌 트리를 본다 (열어 주기 전에 확인)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if not exists (select 1 from public.trees where slug = 'prof-new' and not is_open) then
    raise exception 'admin must see closed tree';
  end if;
  raise notice 'ok: 관리자는 닫힌 트리를 본다';
end $$;

\echo '=== 공개 시각을 과거로 ==='
reset role; update public.app_config set reveal_at = now() - interval '1 minute';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
\echo '--- 공개 후: 주인 SELECT (2, 고백 여부 포함)'
select nickname, content, is_confession from public.letters
 where tree_id = '10000000-0000-0000-0000-000000000001' order by created_at;
\echo '--- 공개 후: 다른 유저 SELECT (0)'
set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
select count(id) from public.letters;
\echo '--- 공개 후: anon SELECT (권한 없음)'
reset role; set role anon;
do $$ begin perform 1 from public.letters; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: anon denied'; end $$;
select ornament_type, nickname from public.get_ornaments('10000000-0000-0000-0000-000000000001');

\echo '--- 공개 후 열람 키 (anon): 맞는 키만 본문 (숨김 제외), 틀린 키·이전 키·다른 트리는 0건'
do $$
declare n int;
begin
  select count(*) into n from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key'));
  if n <> 1 then raise exception 'expected 1 visible letter with key, got %', n; end if;
  if exists (select 1 from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key')) where content = '숨긴 편지') then
    raise exception 'LEAK: hidden letter';
  end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', 'wrong-key-wrong-key-wrong-key-00')) <> 0 then raise exception 'wrong key returned letters'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.old_key'))) <> 0 then raise exception 'old key returned letters'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', '')) <> 0 then raise exception 'empty key returned letters'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-kim', current_setting('test.read_key'))) <> 0 then raise exception 'key worked on other tree'; end if;
  raise notice 'ok: read key letters after reveal (anon)';
end $$;
select nickname, content, is_confession from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key'));
\echo '--- 공개 후 열람 키 (로그인한 다른 유저도 링크가 있으면 읽음)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key'))) <> 1 then
    raise exception 'expected 1 letter for authenticated with key';
  end if;
  raise notice 'ok: read key works for authenticated';
end $$;
\echo '--- 공개 후 열람 키: 닫힌(허락 대기) 트리는 0건'
reset role; update public.trees set is_open = false where id = '10000000-0000-0000-0000-000000000003';
set role anon;
do $$ begin
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key'))) <> 0 then
    raise exception 'closed tree returned letters';
  end if;
  raise notice 'ok: closed tree returns no letters';
end $$;
reset role; update public.trees set is_open = true where id = '10000000-0000-0000-0000-000000000003';

-- =========================================================
-- 0007: 관리자 교수님 트리 정보 수정 (spec.md 3장 · 2.3)
-- =========================================================
\echo '--- 0007 다시 적용 (재실행해도 안전)'
reset role;
\i supabase/migrations/0007_admin_update_special_tree.sql

\echo '--- 0007: anon 은 실행 권한이 없다'
reset role; set role anon;
do $$ begin
  perform public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '바꿈', '이 교수님', 'classic', 'math', null);
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: anon cannot update special tree'; end $$;

\echo '--- 0007: 일반 사용자는 고칠 수 없다 (not_allowed, 값 그대로)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare v jsonb;
begin
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '남이 바꾼 이름', '남', 'classic', 'cse', null);
  if (v ->> 'error') is distinct from 'not_allowed' then raise exception 'expected not_allowed, got %', v; end if;
  if (select title from public.trees where id = '10000000-0000-0000-0000-000000000003') <> '이 교수님 트리' then
    raise exception 'SHOULD NOT CHANGE title';
  end if;
  raise notice 'ok: non-admin cannot update special tree';
end $$;

\echo '--- 0007: 관리자는 교수님 트리 정보를 고칠 수 있다 (주소·상태는 그대로)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$
declare
  v jsonb;
  r record;
begin
  v := public.admin_update_special_tree(
    '10000000-0000-0000-0000-000000000003', '이 교수님께 드리는 트리', '이 교수님', 'classic', 'phys', '한 학기 동안 감사했습니다');
  if (v ->> 'ok')::boolean is not true then raise exception 'expected ok, got %', v; end if;
  select title, owner_name, theme, department, description, slug, is_open, kind into r
    from public.trees where id = '10000000-0000-0000-0000-000000000003';
  if r.title <> '이 교수님께 드리는 트리' then raise exception 'title not saved: %', r.title; end if;
  if r.owner_name <> '이 교수님' then raise exception 'owner_name not saved'; end if;
  if r.theme <> 'classic' then raise exception 'theme not saved: %', r.theme; end if;
  if r.department <> 'phys' then raise exception 'department not saved'; end if;
  if r.description <> '한 학기 동안 감사했습니다' then raise exception 'description not saved'; end if;
  if r.slug <> 'prof-lee' then raise exception 'slug SHOULD NOT CHANGE: %', r.slug; end if;
  if not r.is_open then raise exception 'is_open SHOULD NOT CHANGE'; end if;
  if r.kind <> 'professor' then raise exception 'kind SHOULD NOT CHANGE'; end if;
  raise notice 'ok: 관리자가 교수님 트리 정보를 고쳤다 (주소· 허락 상태 그대로)';
end $$;

\echo '--- 0007: 학과를 비우면 선택 안 함(null)으로 저장된다'
do $$
declare v jsonb;
begin
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '이 교수님께 드리는 트리', '이 교수님', 'classic', '', '');
  if (v ->> 'ok')::boolean is not true then raise exception 'expected ok, got %', v; end if;
  if (select department from public.trees where id = '10000000-0000-0000-0000-000000000003') is not null then
    raise exception 'SHOULD CLEAR department';
  end if;
  if (select description from public.trees where id = '10000000-0000-0000-0000-000000000003') is not null then
    raise exception 'SHOULD CLEAR description';
  end if;
  raise notice 'ok: 학과·설명을 비우면 null';
end $$;

\echo '--- 0007: 일반 학생 트리는 대상이 아니다'
do $$
declare v jsonb;
begin
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000004', '관리자가 바꾼 학생 트리', '학생', 'classic', null, null);
  if (v ->> 'error') is distinct from 'not_a_special_tree' then raise exception 'expected not_a_special_tree, got %', v; end if;
  if (select title from public.trees where id = '10000000-0000-0000-0000-000000000004') <> '내 트리' then
    raise exception 'SHOULD NOT CHANGE user tree';
  end if;
  raise notice 'ok: 일반 학생 트리는 고치지 않는다';
end $$;

\echo '--- 0007: 없는 트리·잘못된 입력은 코드로 돌려준다'
do $$
declare v jsonb; v_long text := repeat('가', 201);
begin
  v := public.admin_update_special_tree('20000000-0000-0000-0000-000000000009', '제목', '이름', 'classic', null, null);
  if (v ->> 'error') is distinct from 'not_found' then raise exception 'expected not_found, got %', v; end if;
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '', '이름', 'classic', null, null);
  if (v ->> 'error') is distinct from 'invalid_title' then raise exception 'expected invalid_title, got %', v; end if;
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '제목', '', 'classic', null, null);
  if (v ->> 'error') is distinct from 'invalid_owner_name' then raise exception 'expected invalid_owner_name, got %', v; end if;
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '제목', '이름', 'nope', null, null);
  if (v ->> 'error') is distinct from 'invalid_theme' then raise exception 'expected invalid_theme, got %', v; end if;
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '제목', '이름', 'classic', 'nope', null);
  if (v ->> 'error') is distinct from 'invalid_department' then raise exception 'expected invalid_department, got %', v; end if;
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '제목', '이름', 'classic', null, v_long);
  if (v ->> 'error') is distinct from 'invalid_description' then raise exception 'expected invalid_description, got %', v; end if;
  if (select title from public.trees where id = '10000000-0000-0000-0000-000000000003') <> '이 교수님께 드리는 트리' then
    raise exception 'SHOULD NOT CHANGE on invalid input';
  end if;
  raise notice 'ok: 잘못된 입력은 error 코드로 (예외 문장 노출 없음)';
end $$;

\echo '--- 0007: admin_list_special_trees 가 정보 수정 폼에 필요한 theme·description 을 돌려준다'
do $$
declare r record;
begin
  select theme, description into r from public.admin_list_special_trees() where slug = 'prof-lee';
  if r.theme is null then raise exception 'theme missing in admin_list_special_trees'; end if;
  raise notice 'ok: 목록에 theme·description 포함 (%)', r.theme;
end $$;

-- =========================================================
-- 0002 submit_letter(): service_role 만 실행 · 작성 제한 (spec.md 4.4 · 5.3)
-- =========================================================
\echo '--- submit_letter: anon 직접 호출 (실패해야 함)'
reset role; set role anon;
do $$ begin
  perform public.submit_letter('10000000-0000-0000-0000-000000000001'::uuid, 'ball', '친구', '내용', false, 'ip-x', 'client-x');
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: anon cannot submit'; end $$;

\echo '--- submit_letter: authenticated 직접 호출 (실패해야 함)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  perform public.submit_letter('10000000-0000-0000-0000-000000000001'::uuid, 'ball', '친구', '내용', false, 'ip-x', 'client-x');
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: authenticated cannot submit'; end $$;

\echo '--- 제한 테스트용 데이터: 어제(2시간 전) 10건 · 같은 IP 에서 방금 30건'
reset role;
insert into public.letters (tree_id, ornament_type, nickname, content, ip_hash, client_hash, created_at)
select '10000000-0000-0000-0000-000000000001', 'ball', '친구', '지난 편지 ' || g, 'ip-day', 'client-day', now() - interval '2 hours'
from generate_series(1, 10) g;
insert into public.letters (tree_id, ornament_type, nickname, content, ip_hash, client_hash, created_at)
select '10000000-0000-0000-0000-000000000001', 'ball', '친구', '몰린 편지 ' || g, 'ip-hot', 'client-hot-' || g, now()
from generate_series(1, 30) g;

\echo '--- submit_letter: service_role 은 저장, 제한은 거부'
set role service_role;
do $$
declare
  v_tree constant uuid := '10000000-0000-0000-0000-000000000001';
  v_res jsonb;
  v_ok int := 0;
  i int;
begin
  -- 1) 정상 저장 (id 반환)
  v_res := public.submit_letter(v_tree, 'heart', '친구', '메리 크리스마스', true, 'ip-a', 'client-a');
  if (v_res ->> 'ok')::boolean is not true or (v_res ->> 'id') is null then
    raise exception 'expected ok=true with id, got %', v_res;
  end if;
  raise notice 'ok: service_role 저장 %', v_res ->> 'id';

  -- 2) 같은 브라우저 분당 5 (위 1건 + 4건까지)
  for i in 2..5 loop
    v_res := public.submit_letter(v_tree, 'ball', '친구', '분당 ' || i, false, 'ip-a', 'client-a');
    if (v_res ->> 'ok')::boolean then v_ok := v_ok + 1; end if;
  end loop;
  if v_ok <> 4 then raise exception 'expected 4 more ok in a minute, got %', v_ok; end if;
  v_res := public.submit_letter(v_tree, 'ball', '친구', '여섯 번째', false, 'ip-a', 'client-a');
  if (v_res ->> 'error') is distinct from 'rate_client_minute' then
    raise exception 'expected rate_client_minute, got %', v_res;
  end if;
  raise notice 'ok: 같은 브라우저 분당 5 제한';

  -- 3) 같은 브라우저 트리당 하루 10 (client-day 는 지난 2시간 안에 이미 10건)
  v_res := public.submit_letter(v_tree, 'star', '친구', '열한 번째', false, 'ip-b', 'client-day');
  if (v_res ->> 'error') is distinct from 'rate_client_tree_day' then
    raise exception 'expected rate_client_tree_day, got %', v_res;
  end if;
  raise notice 'ok: 트리당 하루 10 제한';

  -- 4) 같은 IP 분당 30 (ip-hot 은 방금 30건)
  v_res := public.submit_letter(v_tree, 'star', '친구', 'IP 몰림', false, 'ip-hot', 'client-c');
  if (v_res ->> 'error') is distinct from 'rate_ip_minute' then
    raise exception 'expected rate_ip_minute, got %', v_res;
  end if;
  raise notice 'ok: 같은 IP 분당 30 제한';

  -- 5) 없는 트리
  v_res := public.submit_letter('20000000-0000-0000-0000-000000000009', 'ball', '친구', '내용', false, 'ip-e', 'client-e');
  if (v_res ->> 'error') is distinct from 'tree_not_found' then
    raise exception 'expected tree_not_found, got %', v_res;
  end if;
  raise notice 'ok: 없는 트리는 저장하지 않음';

  -- 6) 빈 편지
  v_res := public.submit_letter(v_tree, 'ball', '친구', '   ', false, 'ip-e', 'client-e');
  if (v_res ->> 'error') is distinct from 'invalid_content' then
    raise exception 'expected invalid_content, got %', v_res;
  end if;
  raise notice 'ok: 빈 편지는 저장하지 않음';
end $$;
reset role;
\echo '=== submit_letter 테스트 통과'

-- =========================================================
-- 0008: 숨김 제외 부분 인덱스 (spec.md 4.5 · 5.3)
-- =========================================================
\echo '--- 0008 적용, 다시 적용 (재실행해도 안전)'
reset role;
\i supabase/migrations/0008_letters_visible_index.sql
\i supabase/migrations/0008_letters_visible_index.sql
do $$ begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and tablename = 'letters' and indexname = 'letters_visible_tree_idx'
      and indexdef like '%WHERE (NOT hidden)%'
  ) then
    raise exception 'letters_visible_tree_idx missing or wrong predicate';
  end if;
  raise notice 'ok: letters_visible_tree_idx (where not hidden)';
end $$;
\echo '=== 0008 테스트 통과'

-- =========================================================
-- 0009: 학과 id 3개 추가 (hss · gift · gsit) — spec.md 2.2-4 · 5.3
-- =========================================================
\echo '--- 0009 적용, 다시 적용 (재실행해도 안전)'
reset role;
\i supabase/migrations/0009_departments_hss_gift_gsit.sql
\i supabase/migrations/0009_departments_hss_gift_gsit.sql

\echo '--- 0009: 관리자는 새 학과로 교수님 트리를 만들고 고칠 수 있다'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$
declare v jsonb; v_id uuid; d text;
begin
  foreach d in array array['hss', 'gift', 'gsit'] loop
    v := public.admin_create_special_tree('새 학과 트리', '새 교수님', 'prof-d9-' || d, 'professor', 'chalkboard', d, null);
    if (v ->> 'ok')::boolean is not true then raise exception 'create with % should be ok, got %', d, v; end if;
    v_id := (v ->> 'id')::uuid;
    if (select department from public.trees where id = v_id) <> d then raise exception 'department % not saved', d; end if;
  end loop;
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '이 교수님께 드리는 트리', '이 교수님', 'classic', 'gsit', null);
  if (v ->> 'ok')::boolean is not true then raise exception 'update to gsit should be ok, got %', v; end if;
  if (select department from public.trees where id = '10000000-0000-0000-0000-000000000003') <> 'gsit' then
    raise exception 'department gsit not saved';
  end if;
  -- 예전 학과 id 는 계속 허용, 모르는 id 는 계속 거절
  v := public.admin_update_special_tree('10000000-0000-0000-0000-000000000003', '이 교수님께 드리는 트리', '이 교수님', 'classic', 'grad', null);
  if (v ->> 'ok')::boolean is not true then raise exception 'existing id grad should stay valid, got %', v; end if;
  v := public.admin_create_special_tree('제목', '이름', 'prof-d9-x', 'professor', 'chalkboard', 'nope');
  if (v ->> 'error') is distinct from 'invalid_department' then raise exception 'expected invalid_department, got %', v; end if;
  raise notice 'ok: hss·gift·gsit 학과로 만들기·고치기';
end $$;
reset role;
delete from public.trees where slug like 'prof-d9-%';
\echo '=== 0009 테스트 통과'

\echo '--- 0009: 권한은 그대로 (일반 사용자 not_allowed, anon 실행 불가)'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare v jsonb;
begin
  v := public.admin_create_special_tree('제목', '이름', 'prof-x10', 'professor', 'classic', 'hss');
  if (v ->> 'error') is distinct from 'not_allowed' then raise exception 'expected not_allowed, got %', v; end if;
  raise notice 'ok: non-admin cannot create with new department';
end $$;
reset role; set role anon;
do $$ begin
  perform public.admin_create_special_tree('제목', '이름', 'prof-x11', 'professor', 'classic', 'hss');
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: anon cannot create special tree'; end $$;
reset role;
\echo '=== 0009 권한 테스트 통과'

-- =========================================================
-- 0010: 리뷰 후속 — 쓰기 상한 · 닫힌 트리 장식 · 초대 코드 회수 · 테마 제약
-- =========================================================
\echo '--- 0010 적용, 다시 적용 (재실행해도 안전)'
reset role;
update public.trees set claim_code = 'old-invite' where id = '10000000-0000-0000-0000-000000000002';
\i supabase/migrations/0010_review_hardening.sql
\i supabase/migrations/0010_review_hardening.sql
do $$ begin
  if not exists (select 1 from public.trees where claim_code = 'old-invite') then raise exception 'claim codes should be kept'; end if;
  raise notice 'ok: 초대 코드 값은 그대로';
end $$;

\echo '--- 0010: 허락 대기 트리의 장식은 주인·관리자만'
-- 앞 테스트에서 열어 둔 김 교수님 트리를 다시 허락 대기로
update public.trees set is_open = false where id = '10000000-0000-0000-0000-000000000002';
insert into public.letters (tree_id, ornament_type, nickname, content) values
 ('10000000-0000-0000-0000-000000000002', 'thanks', '닫힌트리닉', '감사합니다');
set role anon;
do $$ begin
  if exists (select 1 from public.get_ornaments('10000000-0000-0000-0000-000000000002')) then
    raise exception 'anon SHOULD NOT see ornaments of closed tree';
  end if;
  if public.get_ornament_count('10000000-0000-0000-0000-000000000002') <> 0 then
    raise exception 'anon SHOULD NOT count ornaments of closed tree';
  end if;
  if public.get_ornament_count('10000000-0000-0000-0000-000000000001') < 1 then
    raise exception 'anon should count ornaments of open tree';
  end if;
  raise notice 'ok: anon 은 닫힌 트리 장식 0개, 열린 트리는 셈';
end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  if exists (select 1 from public.get_ornaments('10000000-0000-0000-0000-000000000002')) then
    raise exception 'other user SHOULD NOT see ornaments of closed tree';
  end if;
  raise notice 'ok: 다른 사용자도 닫힌 트리 장식 0개';
end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if not exists (select 1 from public.get_ornaments('10000000-0000-0000-0000-000000000002')) then
    raise exception 'owner/admin should see ornaments of closed tree';
  end if;
  raise notice 'ok: 주인(관리자)은 닫힌 트리 장식을 봄';
end $$;
reset role; set role anon;
do $$ begin
  perform public.can_view_tree('10000000-0000-0000-0000-000000000001');
  raise exception 'SHOULD NOT CALL can_view_tree';
exception when insufficient_privilege then raise notice 'ok: can_view_tree 는 직접 호출 불가'; end $$;

\echo '--- 0010: 초대 코드 RPC 는 로그인 사용자도 실행 불가'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  perform public.claim_tree('old-invite');
  raise exception 'SHOULD NOT CALL claim_tree';
exception when insufficient_privilege then raise notice 'ok: claim_tree 실행 불가'; end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  perform public.admin_set_claim_code('10000000-0000-0000-0000-000000000002', 'x');
  raise exception 'SHOULD NOT CALL admin_set_claim_code';
exception when insufficient_privilege then raise notice 'ok: admin_set_claim_code 실행 불가 (관리자도)'; end $$;

\echo '--- 0010: 모르는 theme · tree_color 는 저장되지 않음'
do $$ begin
  update public.trees set theme = 'constructor' where id = '10000000-0000-0000-0000-000000000001';
  raise exception 'SHOULD REJECT unknown theme';
exception when check_violation then raise notice 'ok: 모르는 theme 거부'; end $$;
do $$ begin
  update public.trees set tree_color = 'toString' where id = '10000000-0000-0000-0000-000000000001';
  raise exception 'SHOULD REJECT unknown tree_color';
exception when check_violation then raise notice 'ok: 모르는 tree_color 거부'; end $$;
do $$ begin
  update public.trees set tree_color = 'gold', theme = 'snow' where id = '10000000-0000-0000-0000-000000000001';
  update public.trees set tree_color = null where id = '10000000-0000-0000-0000-000000000001';
  raise notice 'ok: 아는 id 와 null 은 저장';
end $$;

\echo '--- 0010: get_stats 트리 수는 열린 트리만'
reset role;
do $$ declare v bigint; begin
  select tree_count into v from public.get_stats();
  if v <> (select count(*) from public.trees where is_open) then raise exception 'tree_count should count open trees only: %', v; end if;
  raise notice 'ok: tree_count = 열린 트리 % 개', v;
end $$;

\echo '--- 0010: admin_list_special_trees 편지 수는 숨김 제외'
insert into public.letters (tree_id, ornament_type, nickname, content, hidden, reported) values
 ('10000000-0000-0000-0000-000000000002', 'thanks', '신고됨', '숨김 편지', true, true);
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ declare v bigint; begin
  select letter_count into v from public.admin_list_special_trees() where id = '10000000-0000-0000-0000-000000000002';
  if v <> (select count(*) from public.letters where tree_id = '10000000-0000-0000-0000-000000000002' and not hidden) then
    raise exception 'letter_count should exclude hidden: %', v;
  end if;
  raise notice 'ok: 숨김 편지 제외 (%)', v;
end $$;

\echo '--- 0010: submit_letter 새 제한'
reset role;
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000d');
insert into public.trees (id, owner_id, slug, title) values
 ('10000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-00000000000d', 'full-tree', '꽉 찬 트리');
-- 같은 IP 가 브라우저를 바꿔 가며 2시간 전 200건 (분당 제한에는 안 걸림)
insert into public.letters (tree_id, ornament_type, nickname, content, ip_hash, client_hash, created_at)
select '10000000-0000-0000-0000-000000000001', 'ball', '친구', 'IP 도배 ' || g, 'ip-tday', 'client-tday-' || g, now() - interval '2 hours'
from generate_series(1, 200) g;
-- 꽉 찬 트리: 1000건
insert into public.letters (tree_id, ornament_type, nickname, content, created_at)
select '10000000-0000-0000-0000-0000000000f1', 'ball', '친구', '편지 ' || g, now() - interval '3 days'
from generate_series(1, 1000) g;
set role service_role;
do $$
declare v_res jsonb; v_conf boolean;
begin
  v_res := public.submit_letter('10000000-0000-0000-0000-000000000001', 'ball', '친구', '201번째', false, 'ip-tday', 'client-tday-new');
  if (v_res ->> 'error') is distinct from 'rate_ip_tree_day' then raise exception 'expected rate_ip_tree_day, got %', v_res; end if;
  raise notice 'ok: 같은 IP 트리당 하루 200 제한 (쿠키를 바꿔도)';

  v_res := public.submit_letter('10000000-0000-0000-0000-0000000000f1', 'ball', '친구', '천한 번째', false, 'ip-full', 'client-full');
  if (v_res ->> 'error') is distinct from 'tree_full' then raise exception 'expected tree_full, got %', v_res; end if;
  raise notice 'ok: 트리당 1000개 상한';

  -- 교수님 트리(열림)에 고백 플래그를 보내도 고백으로 저장되지 않는다
  v_res := public.submit_letter('10000000-0000-0000-0000-000000000003', 'thanks', '학생', '감사해요', true, 'ip-conf', 'client-conf');
  if (v_res ->> 'ok')::boolean is not true then raise exception 'expected ok, got %', v_res; end if;
  select is_confession into v_conf from public.letters where id = (v_res ->> 'id')::uuid;
  if v_conf then raise exception 'professor tree letter SHOULD NOT be confession'; end if;
  -- 일반 트리는 그대로 고백 저장
  v_res := public.submit_letter('10000000-0000-0000-0000-000000000001', 'heart', '몰래', '좋아해', true, 'ip-conf2', 'client-conf2');
  select is_confession into v_conf from public.letters where id = (v_res ->> 'id')::uuid;
  if not v_conf then raise exception 'user tree confession should be kept'; end if;
  raise notice 'ok: 고백은 일반 트리만';
end $$;
reset role;
\echo '=== 0010 테스트 통과'

\echo '--- 0011: 테마·트리 색 id (D3, spec.md 4.7) — 새 id 저장, 예전 id 유지, 모르는 id 거부'
reset role;
-- 0011 이전에 저장된 모르는 값은 기본값으로 되돌린다 (제약을 걸 수 있게)
alter table public.trees drop constraint if exists trees_theme_known;
alter table public.trees drop constraint if exists trees_tree_color_known;
update public.trees set theme = 'constructor', tree_color = 'toString' where id = '10000000-0000-0000-0000-000000000008';
-- 예전 id 를 쓰던 트리 (retired 지만 그대로 남아야 한다)
update public.trees set theme = 'night', tree_color = 'navy' where id = '10000000-0000-0000-0000-000000000004';
\i supabase/migrations/0011_theme_tree_color_ids.sql
\i supabase/migrations/0011_theme_tree_color_ids.sql
do $$ begin
  if (select theme from public.trees where id = '10000000-0000-0000-0000-000000000008') <> 'classic'
     or (select tree_color from public.trees where id = '10000000-0000-0000-0000-000000000008') is not null then
    raise exception 'unknown theme/tree_color should be reset before constraint';
  end if;
  if (select theme from public.trees where id = '10000000-0000-0000-0000-000000000004') <> 'night'
     or (select tree_color from public.trees where id = '10000000-0000-0000-0000-000000000004') <> 'navy' then
    raise exception 'retired theme/tree_color SHOULD STAY';
  end if;
  raise notice 'ok: 모르는 값은 기본값으로, 예전(retired) 값은 그대로';
end $$;

reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare t text; c text;
begin
  foreach t in array array['classic', 'forest', 'magenta', 'charcoal'] loop
    foreach c in array array['green', 'beige', 'cream', 'gray'] loop
      update public.trees set theme = t, tree_color = c where id = '10000000-0000-0000-0000-000000000004';
    end loop;
  end loop;
  if (select theme || '/' || tree_color from public.trees where id = '10000000-0000-0000-0000-000000000004') <> 'charcoal/gray' then
    raise exception 'owner should save new theme/tree_color';
  end if;
  raise notice 'ok: 주인은 새 테마 4개·트리 색 4개를 저장';
end $$;
do $$ begin
  update public.trees set theme = 'aurora' where id = '10000000-0000-0000-0000-000000000004';
  raise exception 'SHOULD REJECT unknown theme';
exception when check_violation then raise notice 'ok: 모르는 theme 거부'; end $$;
do $$ begin
  update public.trees set tree_color = 'purple' where id = '10000000-0000-0000-0000-000000000004';
  raise exception 'SHOULD REJECT unknown tree_color';
exception when check_violation then raise notice 'ok: 모르는 tree_color 거부'; end $$;
do $$ begin
  update public.trees set theme = 'chalkboard' where id = '10000000-0000-0000-0000-000000000004';
  raise exception 'SHOULD REJECT chalkboard on user tree';
exception when check_violation then raise notice 'ok: 일반 트리 칠판은 계속 거부 (0006)'; end $$;
reset role;
\echo '=== 0011 테스트 통과'

\echo '--- 0012: 교수님 트리는 만들면 바로 열림 · 하트 중단 · 열기/닫기 (S7·D7, spec.md 4.6)'
reset role;
insert into public.professor_likes (tree_id, user_id) values
 ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000b') on conflict do nothing;
create temp table before_0012 as
  select (select count(*) from public.professor_likes) as likes,
         (select string_agg(slug || is_open::text, ',' order by slug) from public.trees) as opens;
\i supabase/migrations/0012_professor_open_on_create.sql
\i supabase/migrations/0012_professor_open_on_create.sql
do $$ begin
  if (select likes from before_0012) <> (select count(*) from public.professor_likes) or (select likes from before_0012) = 0 then
    raise exception 'professor_likes SHOULD STAY';
  end if;
  if (select opens from before_0012) <> (select string_agg(slug || is_open::text, ',' order by slug) from public.trees) then
    raise exception 'is_open of existing trees SHOULD STAY';
  end if;
  raise notice 'ok: 하트 값과 기존 트리의 is_open 은 그대로';
end $$;

set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ declare v jsonb; begin
  v := public.admin_create_special_tree('제목', '이름', 'prof-s7-evil');
  if v ->> 'error' is distinct from 'not_allowed' then raise exception 'non-admin SHOULD NOT create: %', v; end if;
  raise notice 'ok: 일반 사용자는 만들 수 없음';
end $$;
do $$ begin
  perform public.toggle_professor_like('10000000-0000-0000-0000-000000000003');
  raise exception 'SHOULD NOT CALL toggle_professor_like';
exception when insufficient_privilege then raise notice 'ok: 로그인 사용자도 하트 실행 불가'; end $$;
do $$ begin
  perform public.admin_set_tree_open('10000000-0000-0000-0000-000000000003', false);
  raise exception 'non-admin SHOULD NOT close';
exception when raise_exception then
  if sqlerrm <> 'not allowed' then raise; end if;
  raise notice 'ok: 일반 사용자는 닫을 수 없음';
end $$;

reset role; set role anon; set request.jwt.sub = '';
do $$ begin
  perform public.admin_create_special_tree('제목', '이름', 'prof-s7-anon');
  raise exception 'anon SHOULD NOT create';
exception when insufficient_privilege then raise notice 'ok: anon 은 만들기 실행 불가'; end $$;
do $$ begin
  if exists (select 1 from public.list_professors() where not is_open or slug is null) then raise exception 'LEAK: closed tree in list'; end if;
  if exists (select 1 from public.list_professors() where id = '10000000-0000-0000-0000-000000000002') then raise exception 'LEAK: closed prof-kim'; end if;
  if not exists (select 1 from public.list_professors() where slug = 'prof-lee') then raise exception 'open tree should be listed'; end if;
  raise notice 'ok: 목록은 열린 트리만';
end $$;

reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ declare v jsonb; first_slug text; begin
  v := public.admin_create_special_tree('S7 트리', 'S7 교수님', 'prof-s7', 'professor', 'chalkboard', 'hss');
  if (v ->> 'ok')::boolean is not true then raise exception 'admin should create: %', v; end if;
  if not (select is_open from public.trees where slug = 'prof-s7') then raise exception 'SHOULD CREATE OPEN'; end if;
  if not exists (select 1 from public.list_professors() where slug = 'prof-s7') then raise exception 'new tree should be listed'; end if;
  -- 만든 순서로 준다 (0010 그대로) — /admin 이 뒤집어 최근 만든 순으로 보인다
  select slug into first_slug from public.admin_list_special_trees() offset (select count(*) - 1 from public.admin_list_special_trees());
  if first_slug is distinct from 'prof-s7' then raise exception 'admin list should end with newest: %', first_slug; end if;
  raise notice 'ok: 관리자가 만들면 바로 열리고 목록 맨 끝(화면에서는 맨 위)';
end $$;

reset role; set role service_role;
do $$ declare v jsonb; begin
  v := public.submit_letter((select id from public.trees where slug = 'prof-s7'), 'thanks', '학생', '감사합니다', false, 'ip-s7', 'client-s7');
  if (v ->> 'ok')::boolean is not true then raise exception 'open tree should accept: %', v; end if;
end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
select public.admin_set_tree_open((select id from public.trees where slug = 'prof-s7'), false);
do $$ begin
  if exists (select 1 from public.list_professors() where slug = 'prof-s7') then raise exception 'closed tree SHOULD leave list'; end if;
  if not exists (select 1 from public.admin_list_special_trees() where slug = 'prof-s7' and not is_open) then raise exception 'admin should still see closed tree'; end if;
end $$;
reset role; set role service_role;
do $$ declare v jsonb; begin
  v := public.submit_letter((select id from public.trees where slug = 'prof-s7'), 'thanks', '학생', '닫힌 뒤', false, 'ip-s7b', 'client-s7b');
  if v ->> 'error' is distinct from 'tree_not_found' then raise exception 'closed tree SHOULD reject: %', v; end if;
  raise notice 'ok: 닫으면 목록에서 빠지고 편지 거부';
end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
select public.admin_set_tree_open((select id from public.trees where slug = 'prof-s7'), true);
do $$ begin
  if public.get_ornament_count((select id from public.trees where slug = 'prof-s7')) <> 1 then raise exception 'letter SHOULD STAY after reopen'; end if;
  raise notice 'ok: 다시 열면 편지가 그대로';
end $$;
reset role;
\echo '=== 0012 테스트 통과'

\echo '--- 0013: 숨긴 편지는 상한에서 빼기 · 같은 편지 다시 보내기 · 공개 전 신고 금지 · 관리자 테마 목록'
\i supabase/migrations/0013_audit_fixes.sql
\i supabase/migrations/0013_audit_fixes.sql
insert into public.trees (id, owner_id, slug, title, owner_name, kind, is_open) values
 ('10000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-00000000000a', 'audit-0013-tree', '꽉 찬 트리', '주인', 'special', true);
-- 신고로 숨긴 스팸 1000개
insert into public.letters (tree_id, ornament_type, nickname, content, hidden, reported)
select '10000000-0000-0000-0000-000000000013', 'ball', '스팸', '스팸 ' || i, true, true from generate_series(1, 1000) i;
set role service_role;
do $$ declare v jsonb; v2 jsonb; begin
  v := public.submit_letter('10000000-0000-0000-0000-000000000013', 'ball', '친구', '숨긴 편지는 안 셈', false, 'ip-13', 'client-13');
  if (v ->> 'ok')::boolean is not true then raise exception 'hidden letters SHOULD NOT count toward tree_full: %', v; end if;
  raise notice 'ok: 숨긴 편지 1000개가 있어도 새 편지를 받음';

  v := public.submit_letter('10000000-0000-0000-0000-000000000013', 'ball', '친구', '한 번만', false, 'ip-13b', 'client-13b', '30000000-0000-0000-0000-000000000013');
  v2 := public.submit_letter('10000000-0000-0000-0000-000000000013', 'ball', '친구', '한 번만', false, 'ip-13c', 'client-13c', '30000000-0000-0000-0000-000000000013');
  if (v2 ->> 'ok')::boolean is not true or v2 ->> 'id' <> v ->> 'id' then raise exception 'retry SHOULD return same id: % %', v, v2; end if;
  if (select count(*) from public.letters where content = '한 번만') <> 1 then raise exception 'retry SHOULD NOT duplicate'; end if;
  v := public.submit_letter('10000000-0000-0000-0000-000000000001', 'ball', '친구', '다른 트리', false, 'ip-13d', 'client-13d', '30000000-0000-0000-0000-000000000013');
  if v ->> 'error' is distinct from 'invalid_letter_id' then raise exception 'other tree id SHOULD be rejected: %', v; end if;
  raise notice 'ok: 같은 편지를 다시 보내도 한 장';
end $$;
reset role;
insert into public.letters (tree_id, ornament_type, nickname, content)
select '10000000-0000-0000-0000-000000000013', 'ball', '친구', '보이는 ' || i from generate_series(1, 998) i;
set role service_role;
do $$ declare v jsonb; begin
  v := public.submit_letter('10000000-0000-0000-0000-000000000013', 'ball', '친구', '1001번째', false, 'ip-13e', 'client-13e');
  if v ->> 'error' is distinct from 'tree_full' then raise exception 'visible 1000 SHOULD be full: %', v; end if;
  raise notice 'ok: 보이는 편지 1000개면 tree_full';
end $$;
reset role;
update public.app_config set reveal_at = now() + interval '1 day';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  perform public.report_letter((select id from public.letters where content = '한 번만'));
  raise exception 'SHOULD NOT report before reveal';
exception when raise_exception then
  if sqlerrm <> 'not revealed' then raise; end if;
  raise notice 'ok: 공개 전에는 신고 불가';
end $$;
reset role;
do $$ begin
  if (select hidden from public.letters where content = '한 번만') then raise exception 'letter SHOULD stay visible'; end if;
end $$;
update public.app_config set reveal_at = now() - interval '1 minute';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
select public.report_letter((select id from public.letters where content = '한 번만'));
do $$ declare v jsonb; begin
  v := public.admin_create_special_tree('숲 테마', '교수님', 'prof-forest', 'professor', 'forest');
  if (v ->> 'ok')::boolean is not true then raise exception 'forest theme SHOULD be accepted: %', v; end if;
  v := public.admin_update_special_tree((v ->> 'id')::uuid, '숲 테마', '교수님', 'charcoal');
  if (v ->> 'ok')::boolean is not true then raise exception 'charcoal theme SHOULD be accepted: %', v; end if;
  v := public.admin_create_special_tree('없는 테마', '교수님', 'prof-nope', 'professor', 'neon');
  if v ->> 'error' is distinct from 'invalid_theme' then raise exception 'unknown theme SHOULD be rejected: %', v; end if;
  raise notice 'ok: 공개 뒤 신고 가능 · 관리자 테마 목록이 앱과 같음';
end $$;
reset role;
\echo '=== 0013 테스트 통과'

\echo '--- 0014: 최적화 (정책·함수 모양과 결과는 그대로)'
reset role;
create temp table before_0014 as select * from public.get_stats();
grant select on before_0014 to anon, authenticated;
\i supabase/migrations/0014_perf.sql
\i supabase/migrations/0014_perf.sql
do $$ begin
  if (select row(s.*)::text from public.get_stats() s) <> (select row(b.*)::text from before_0014 b) then
    raise exception 'get_stats SHOULD be unchanged: % vs %', (select row(s.*)::text from public.get_stats() s), (select row(b.*)::text from before_0014 b);
  end if;
  raise notice 'ok: get_stats 결과 같음';
end $$;
-- 공개 전: 주인도 본문 0개 (정책을 다시 만든 뒤에도)
update public.app_config set reveal_at = now() + interval '1 day';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if exists (select 1 from public.letters where tree_id = '10000000-0000-0000-0000-000000000001') then raise exception 'LEAK after 0014: owner reads before reveal'; end if;
  raise notice 'ok: 0014 뒤에도 공개 전 본문 0개';
end $$;
reset role; update public.app_config set reveal_at = now() - interval '1 minute';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if not exists (select 1 from public.letters where tree_id = '10000000-0000-0000-0000-000000000001') then raise exception 'owner SHOULD read after reveal'; end if;
  if exists (select 1 from public.letters l join public.trees t on t.id = l.tree_id where t.owner_id <> '00000000-0000-0000-0000-00000000000a' and not l.reported) then
    raise exception 'LEAK after 0014: other trees letters';
  end if;
  raise notice 'ok: 0014 뒤 공개 후 내 트리 본문만';
end $$;
reset role; set role anon; set request.jwt.sub = '';
do $$ declare r record; begin
  select * into r from public.list_professors() limit 1;
  if r.like_count <> 0 or r.liked_by_me then raise exception 'likes SHOULD be 0/false: %', r; end if;
  if exists (select 1 from public.get_ornaments('10000000-0000-0000-0000-000000000002')) then raise exception 'LEAK after 0014: closed tree ornaments'; end if;
  raise notice 'ok: 교수님 목록 모양 그대로 · 닫힌 트리 장식 안 보임';
end $$;
reset role;
\echo '=== 0014 테스트 통과'

-- =========================================================
\echo '--- 0015: 주소로 트리 열기 RPC — 정책을 바꾸기 전에도 예전 앱(테이블 직접 조회)과 함께 동작'
\i supabase/migrations/0015_tree_by_slug_rpc.sql
\i supabase/migrations/0015_tree_by_slug_rpc.sql
reset role; set request.jwt.sub = ''; set role anon;
do $$ begin
  if not exists (select 1 from public.trees where slug = 'user-old') then raise exception 'old app: anon SHOULD still read user tree before 0016'; end if;
  if not exists (select 1 from public.get_tree_by_slug('user-old')) then raise exception 'anon SHOULD open a user tree by slug'; end if;
  raise notice 'ok: 0015 만 적용 — 예전 앱·새 앱 둘 다 학생 트리를 연다';
end $$;
reset role;
\echo '--- 0016: 학생 트리 목록은 긁을 수 없고, 주소 하나로만 연다'
\i supabase/migrations/0016_private_tree_list.sql
\i supabase/migrations/0016_private_tree_list.sql
reset role; set request.jwt.sub = ''; set role anon;
do $$ begin
  if exists (select 1 from public.trees where kind = 'user') then raise exception 'LEAK: anon lists user trees'; end if;
  if not exists (select 1 from public.trees where slug = 'prof-lee' and is_open) then
    raise exception 'open professor tree must stay readable for anon';
  end if;
  if not exists (select 1 from public.get_tree_by_slug('user-old')) then raise exception 'anon SHOULD open a user tree by slug'; end if;
  if exists (select 1 from public.get_tree_by_slug('prof-new')) then raise exception 'LEAK: anon opened a closed tree by slug'; end if;
  raise notice 'ok: anon 은 학생 트리 목록 못 봄 · 주소로는 열림 · 닫힌 트리는 안 열림';
end $$;
do $$ begin
  if not exists (select 1 from public.get_ornaments('10000000-0000-0000-0000-000000000001')) then raise exception 'ornaments SHOULD still list'; end if;
  if exists (select 1 from public.get_ornaments('10000000-0000-0000-0000-000000000001') where nickname <> '') then
    raise exception 'LEAK: get_ornaments returns nicknames';
  end if;
  raise notice 'ok: 장식 목록에 닉네임 없음';
end $$;
do $$ begin perform read_key from public.get_tree_by_slug('prof-lee'); raise exception 'LEAK: read_key';
exception when undefined_column then raise notice 'ok: get_tree_by_slug 에 read_key 없음'; end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  if not exists (select 1 from public.trees where slug = 'b-tree') then raise exception 'own tree must stay readable'; end if;
  if exists (select 1 from public.trees where kind = 'user' and owner_id is distinct from '00000000-0000-0000-0000-00000000000b') then
    raise exception 'LEAK: user lists other user trees';
  end if;
  raise notice 'ok: 로그인 사용자는 내 학생 트리만 목록으로 봄';
end $$;
set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if not exists (select 1 from public.trees where kind = 'user' and slug = 'b-tree') then raise exception 'admin SHOULD list all trees'; end if;
  raise notice 'ok: 관리자는 모든 트리를 봄';
end $$;
reset role;
\echo '=== 0015 · 0016 테스트 통과'

-- =========================================================
-- 0017: 교수님 열람에 학교 메일 인증 (S22, spec.md 4.6)
--   링크(키)만으로는 본문이 나오지 않고, 트리의 reader_email 과 같은 "확인된" 메일로 로그인해야 한다.
--   트리 주인(관리자)의 열람은 그대로.
-- =========================================================
\echo '--- 0017 적용 (두 번: 재실행 안전)'
reset role;
\i supabase/migrations/0017_professor_reader_email.sql
\i supabase/migrations/0017_professor_reader_email.sql
insert into auth.users (id, email, email_confirmed_at) values
 ('00000000-0000-0000-0000-00000000000e', 'Prof.Lee@postech.ac.kr', now()),   -- 교수님 (확인됨, 대문자 섞임)
 ('00000000-0000-0000-0000-00000000000f', 'prof.lee@postech.ac.kr', null);     -- 같은 주소지만 확인 안 됨
update auth.users set email = 'b@example.com', email_confirmed_at = now() where id = '00000000-0000-0000-0000-00000000000b';
update public.app_config set reveal_at = now() - interval '1 minute';
update public.trees set is_open = true where id = '10000000-0000-0000-0000-000000000003';
select set_config('test.visible17', (select count(*)::text from public.letters
  where tree_id = '10000000-0000-0000-0000-000000000003' and not hidden), false) is not null as counted;

set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
select set_config('test.k17', public.admin_issue_read_key('10000000-0000-0000-0000-000000000003'), false) is not null as issued;

\echo '--- 0017: 메일을 넣기 전에는 no_email, 본문 0건'
reset role; set request.jwt.sub = ''; set role anon;
do $$ begin
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'no_email' then raise exception 'expected no_email'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'))) <> 0 then
    raise exception 'LEAK: letters without reader_email';
  end if;
  if public.read_link_status('prof-lee', 'wrong-key-wrong-key-wrong-key-00') <> 'invalid' then raise exception 'expected invalid'; end if;
  if public.read_link_status('prof-lee', '') <> 'invalid' or public.read_link_status('prof-lee', null) <> 'invalid' then raise exception 'empty key should be invalid'; end if;
  if public.read_link_status('no-such-tree', current_setting('test.k17')) <> 'invalid' then raise exception 'other slug should be invalid'; end if;
  raise notice 'ok: no_email · invalid';
end $$;

\echo '--- 0017: anon·일반 사용자는 메일을 넣지 못한다'
do $$ begin
  perform public.admin_set_reader_email('10000000-0000-0000-0000-000000000003', 'x@example.com');
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: anon cannot set reader email'; end $$;
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  perform public.admin_set_reader_email('10000000-0000-0000-0000-000000000003', 'b@example.com');
  raise exception 'SHOULD NOT SET';
exception when raise_exception then
  if sqlerrm <> 'not allowed' then raise; end if;
  raise notice 'ok: user cannot set reader email';
end $$;

\echo '--- 0017: 관리자 — 잘못된 주소·일반 트리는 거부, 앞뒤 공백·대문자는 정리해 저장'
set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if public.admin_set_reader_email('10000000-0000-0000-0000-000000000003', 'not-an-email') ->> 'error' <> 'invalid_email' then raise exception 'expected invalid_email'; end if;
  if public.admin_set_reader_email('10000000-0000-0000-0000-000000000003', 'a b@x.com') ->> 'error' <> 'invalid_email' then raise exception 'expected invalid_email (space)'; end if;
  if public.admin_set_reader_email('10000000-0000-0000-0000-000000000001', 'x@example.com') ->> 'error' <> 'not_found' then raise exception 'user tree should be not_found'; end if;
  if not (public.admin_set_reader_email('10000000-0000-0000-0000-000000000003', '  Prof.LEE@Postech.ac.kr ') ->> 'ok')::boolean then raise exception 'save failed'; end if;
  if (select reader_email from public.admin_list_special_trees() where slug = 'prof-lee') <> 'prof.lee@postech.ac.kr' then
    raise exception 'reader_email not normalized in admin list';
  end if;
  raise notice 'ok: admin sets reader email (normalized)';
end $$;

\echo '--- 0017: reader_email 컬럼은 관리자·사용자·anon 모두 직접 읽거나 바꾸지 못한다'
do $$ begin perform reader_email from public.trees; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: reader_email hidden (admin direct select)'; end $$;
do $$ begin update public.trees set reader_email = 'x@example.com' where id = '10000000-0000-0000-0000-000000000003'; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: reader_email update denied'; end $$;
do $$ begin perform 1 from public.current_verified_email(); raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: current_verified_email not callable'; end $$;
reset role; set request.jwt.sub = ''; set role anon;
do $$ begin perform reader_email from public.trees; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: reader_email hidden (anon)'; end $$;
do $$ begin perform reader_email from public.get_tree_by_slug('prof-lee'); raise exception 'LEAK: reader_email';
exception when undefined_column then raise notice 'ok: get_tree_by_slug 에 reader_email 없음'; end $$;

\echo '--- 0017: 제약 — 일반 트리·대문자 주소는 저장할 수 없다'
reset role;
do $$ begin update public.trees set reader_email = 'x@example.com' where id = '10000000-0000-0000-0000-000000000001'; raise exception 'SHOULD VIOLATE';
exception when check_violation then raise notice 'ok: user tree cannot have reader_email'; end $$;
do $$ begin update public.trees set reader_email = 'X@example.com' where id = '10000000-0000-0000-0000-000000000003'; raise exception 'SHOULD VIOLATE';
exception when check_violation then raise notice 'ok: reader_email must be lowercase'; end $$;

\echo '--- 0017 공개 후: anon 은 링크가 맞아도 login, 본문 0건'
set request.jwt.sub = ''; set role anon;
do $$ begin
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'login' then raise exception 'expected login'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'))) <> 0 then
    raise exception 'LEAK: anon read letters with key only';
  end if;
  raise notice 'ok: anon with key gets login, no letters';
end $$;

\echo '--- 0017 공개 후: 다른 계정·확인 안 된 같은 주소는 wrong_account, 본문 0건'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'wrong_account' then raise exception 'expected wrong_account (other user)'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'))) <> 0 then
    raise exception 'LEAK: other user read letters with key';
  end if;
  raise notice 'ok: other user with key gets wrong_account';
end $$;
set request.jwt.sub = '00000000-0000-0000-0000-00000000000f';
do $$ begin
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'wrong_account' then raise exception 'expected wrong_account (unconfirmed)'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'))) <> 0 then
    raise exception 'LEAK: unconfirmed email read letters';
  end if;
  raise notice 'ok: unconfirmed email gets wrong_account';
end $$;

\echo '--- 0017 공개 후: 교수님 메일로 로그인하면 ok, 숨김 제외 본문 · 틀린 키·이전 키는 0건'
set request.jwt.sub = '00000000-0000-0000-0000-00000000000e';
do $$
declare n int;
begin
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'ok' then raise exception 'expected ok'; end if;
  select count(*) into n from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'));
  if n <> current_setting('test.visible17')::int or n = 0 then raise exception 'expected % letters, got %', current_setting('test.visible17'), n; end if;
  if exists (select 1 from public.get_letters_by_read_key('prof-lee', current_setting('test.k17')) where content = '숨긴 편지') then
    raise exception 'LEAK: hidden letter';
  end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.read_key'))) <> 0 then raise exception 'old key returned letters'; end if;
  if public.read_link_status('prof-lee', 'wrong-key-wrong-key-wrong-key-00') <> 'invalid' then raise exception 'wrong key should be invalid'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-kim', current_setting('test.k17'))) <> 0 then raise exception 'key worked on other tree'; end if;
  -- 교수님 계정이라도 테이블로는 못 읽는다 (주인이 아님)
  if exists (select 1 from public.letters where tree_id = '10000000-0000-0000-0000-000000000003') then
    raise exception 'LEAK: professor account reads letters table directly';
  end if;
  raise notice 'ok: professor email login reads letters';
end $$;

\echo '--- 0017 공개 후: 트리 주인(관리자)은 링크 없이도 그대로 읽는다 (6장 결정 유지)'
set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if (select count(*) from public.letters where tree_id = '10000000-0000-0000-0000-000000000003' and not hidden)
     <> current_setting('test.visible17')::int then
    raise exception 'owner admin SHOULD read professor letters';
  end if;
  raise notice 'ok: owner admin still reads';
end $$;

\echo '--- 0017: 닫힌 트리는 교수님 계정도 0건'
reset role; update public.trees set is_open = false where id = '10000000-0000-0000-0000-000000000003';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000e';
do $$ begin
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'))) <> 0 then
    raise exception 'closed tree returned letters';
  end if;
  raise notice 'ok: closed tree returns no letters';
end $$;
reset role; update public.trees set is_open = true where id = '10000000-0000-0000-0000-000000000003';

\echo '--- 0017 공개 전: 교수님 계정도 ok 이지만 본문 0건'
update public.app_config set reveal_at = now() + interval '1 day';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000e';
do $$ begin
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'ok' then raise exception 'expected ok before reveal'; end if;
  if (select count(*) from public.get_letters_by_read_key('prof-lee', current_setting('test.k17'))) <> 0 then
    raise exception 'LEAK: letters before reveal';
  end if;
  raise notice 'ok: before reveal no letters';
end $$;

\echo '--- 0017: 메일을 지우면 다시 no_email'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  if not (public.admin_set_reader_email('10000000-0000-0000-0000-000000000003', '  ') ->> 'ok')::boolean then raise exception 'clear failed'; end if;
  if public.read_link_status('prof-lee', current_setting('test.k17')) <> 'no_email' then raise exception 'expected no_email after clear'; end if;
  raise notice 'ok: cleared reader email';
end $$;
reset role;
\echo '=== 0017 테스트 통과'

-- =========================================================
-- 0018: 교수님 트리 비공개 요청 (S23, spec.md 4.6)
--   로그인한 학생만 요청, 마감 뒤 거부, 이름·수는 관리자만 본다.
-- =========================================================
\echo '--- 0018 적용 (두 번: 재실행 안전)'
reset role;
\i supabase/migrations/0018_professor_requests.sql
\i supabase/migrations/0018_professor_requests.sql
update public.app_config set request_until = now() + interval '1 day';

\echo '--- 0018: anon 은 요청할 수 없고, 열려 있는지만 안다'
set request.jwt.sub = ''; set role anon;
do $$ begin
  if not public.professor_requests_open() then raise exception 'should be open'; end if;
  perform public.request_professor_tree('김교수', null);
  raise exception 'SHOULD NOT CALL';
exception when insufficient_privilege then raise notice 'ok: anon cannot request'; end $$;
do $$ begin perform 1 from public.professor_requests; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: anon cannot read requests'; end $$;

\echo '--- 0018: 학생 요청 — 이름 정리·같은 이름 한 번·잘못된 입력 거부'
reset role; set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare r jsonb;
begin
  if not (public.request_professor_tree('  홍 길동 교수님 ', 'phys') ->> 'ok')::boolean then raise exception 'request failed'; end if;
  if not (public.request_professor_tree('홍길동', 'phys') ->> 'ok')::boolean then raise exception 'repeat request failed'; end if;
  if public.request_professor_tree('이몽룡', null) ->> 'error' <> 'invalid_department' then raise exception 'missing dept accepted'; end if;
  if public.request_professor_tree('이몽룡', '') ->> 'error' <> 'invalid_department' then raise exception 'empty dept accepted'; end if;
  if public.request_professor_tree('a', 'phys') ->> 'error' <> 'invalid_name' then raise exception 'short name accepted'; end if;
  if public.request_professor_tree('<script>', 'phys') ->> 'error' <> 'invalid_name' then raise exception 'symbols accepted'; end if;
  if public.request_professor_tree('교수님', 'phys') ->> 'error' <> 'invalid_name' then raise exception 'title-only accepted'; end if;
  if public.request_professor_tree('이몽룡', 'grad') ->> 'error' <> 'invalid_department' then raise exception 'retired dept accepted'; end if;
  if public.request_professor_tree('이몽룡', 'nope') ->> 'error' <> 'invalid_department' then raise exception 'bad dept accepted'; end if;
  raise notice 'ok: student requests normalized and validated';
end $$;
do $$ begin perform 1 from public.professor_requests; raise exception 'LEAK';
exception when insufficient_privilege then raise notice 'ok: student cannot read requests table'; end $$;
do $$ begin perform 1 from public.admin_list_professor_requests(); raise exception 'LEAK';
exception when raise_exception then
  if sqlerrm <> 'not allowed' then raise; end if;
  raise notice 'ok: student cannot list requests';
end $$;
do $$ begin perform public.admin_set_request_status('홍길동', 'phys', 'asked'); raise exception 'SHOULD NOT SET';
exception when raise_exception then
  if sqlerrm <> 'not allowed' then raise; end if;
  raise notice 'ok: student cannot set status';
end $$;
do $$ begin perform public.admin_delete_professor_request('홍길동', 'phys'); raise exception 'SHOULD NOT DELETE';
exception when raise_exception then
  if sqlerrm <> 'not allowed' then raise; end if;
  raise notice 'ok: student cannot delete';
end $$;

\echo '--- 0018: 한 학생은 10명까지'
do $$
declare i int;
begin
  for i in 1..9 loop
    if not (public.request_professor_tree('교수' || chr(44032 + i) || '가', 'math') ->> 'ok')::boolean then raise exception 'request % failed', i; end if;
  end loop;
  if public.request_professor_tree('열한번째', 'math') ->> 'error' <> 'too_many' then raise exception 'expected too_many'; end if;
  if not (public.request_professor_tree('홍길동', 'phys') ->> 'ok')::boolean then raise exception 'existing name should still be ok'; end if;
  raise notice 'ok: 10 per student';
end $$;

\echo '--- 0018: 다른 학생도 같은 교수님 요청 → 이름+학과로 묶임 · 학과가 다른 동명이인은 따로'
set request.jwt.sub = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  if not (public.request_professor_tree('홍길동교수', 'phys') ->> 'ok')::boolean then raise exception 'request failed'; end if;
  if not (public.request_professor_tree('이몽룡', 'cse') ->> 'ok')::boolean then raise exception 'request failed'; end if;
  -- 학과가 다른 같은 이름(동명이인)은 같은 학생도 따로 요청할 수 있고, 관리자 목록에서도 따로 센다
  if not (public.request_professor_tree('홍길동', 'life') ->> 'ok')::boolean then raise exception 'other-dept same name failed'; end if;
end $$;
set request.jwt.sub = '00000000-0000-0000-0000-00000000000a';
select name, department, request_count, status from public.admin_list_professor_requests() limit 4;
do $$ begin
  if (select request_count from public.admin_list_professor_requests() where name_key = '홍길동' and department = 'phys') <> 2 then raise exception 'expected 2 requests for 홍길동 phys'; end if;
  if (select request_count from public.admin_list_professor_requests() where name_key = '홍길동' and department = 'life') <> 1 then raise exception 'expected 1 request for 홍길동 life'; end if;
  if (select name_key || '/' || department from public.admin_list_professor_requests() limit 1) <> '홍길동/phys' then raise exception 'most requested should be first'; end if;
  raise notice 'ok: admin sees grouped counts';
end $$;

\echo '--- 0018: 관리자 표시 — 거절은 목록 아래로, 빈 값은 지움'
do $$ begin
  perform public.admin_set_request_status('홍길동', 'phys', 'declined');
  if (select status from public.admin_list_professor_requests() where name_key = '홍길동' and department = 'phys') <> 'declined' then raise exception 'status not set'; end if;
  if (select status from public.admin_list_professor_requests() where name_key = '홍길동' and department = 'life') is not null then raise exception 'status leaked to other dept'; end if;
  if (select name_key || '/' || department from (select name_key, department, row_number() over () rn from public.admin_list_professor_requests()) x order by rn desc limit 1) <> '홍길동/phys' then
    raise exception 'declined should sort last';
  end if;
  perform public.admin_set_request_status('홍길동', 'phys', '');
  if (select status from public.admin_list_professor_requests() where name_key = '홍길동' and department = 'phys') is not null then raise exception 'status not cleared'; end if;
  begin
    perform public.admin_set_request_status('홍길동', 'phys', 'weird');
    raise exception 'SHOULD REJECT';
  exception when raise_exception then
    if sqlerrm <> 'invalid status' then raise; end if;
  end;
  perform public.admin_delete_professor_request('이몽룡', 'cse');
  if exists (select 1 from public.admin_list_professor_requests() where name_key = '이몽룡') then raise exception 'not deleted'; end if;
  raise notice 'ok: admin marks and deletes';
end $$;

\echo '--- 0018: 마감 뒤에는 거부'
reset role; update public.app_config set request_until = now() - interval '1 minute';
set role authenticated; set request.jwt.sub = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  if public.professor_requests_open() then raise exception 'should be closed'; end if;
  if public.request_professor_tree('성춘향', 'phys') ->> 'error' <> 'closed' then raise exception 'expected closed'; end if;
  raise notice 'ok: closed after deadline';
end $$;
reset role; update public.app_config set request_until = '2026-12-17 00:00:00+09';
\echo '=== 0018 테스트 통과'
