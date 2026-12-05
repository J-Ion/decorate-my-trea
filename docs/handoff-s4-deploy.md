# S4 실서버 전환 안내서 (서버 담당용)

> 작성: 2026-12-04 · 기준: `main` `0400688` · 대상: 🛠 서버(민준)
> S4는 실서버 Vercel 프로젝트 `postech-tree`에 도메인 `postechtree.com`을 붙이는 작업입니다. 데모 프로젝트(`decorate-my-trea-demo`)는 손대지 않고 QA용으로 둡니다. 환경변수 목록의 기준은 [`spec.md`](../spec.md) 1.1입니다.

**지금 상태 (2026-12-04 확인)**
- `https://postech-tree.vercel.app`: 이미 실서버입니다. Supabase 환경변수가 들어가 있고, 데모 안내가 없으며 `/t/demo`는 404입니다.
- `https://decorate-my-trea-demo.vercel.app`: 데모 모드입니다.
- `postech-tree`는 처음에 포크 `J-Ion/decorate-my-trea`(11/26 커밋)에 연결되어 있었고, 2026-12-04에 팀 저장소 `kimking73/decorate-my-trea`의 `main`으로 바꿨습니다. 3번에서 Git 연결을 꼭 확인합니다.
- GitHub에는 Vercel 배포 기록이 없어, Git 연동은 Vercel에서 확인해야 합니다.

**순서를 지켜 주세요**: DB → 도메인 → 로그인 설정 → 환경변수 → 재배포 → 확인. 환경변수를 넣고 배포하는 순간 실서버가 되므로, DB가 먼저 준비되어 있어야 합니다.

키와 솔트 값은 문서·채팅·커밋에 적지 않습니다.

## 1. 먼저 정할 것 (팀)
- [x] 도메인: `postechtree.com` (가비아에서 구매 완료, 2026-12-04)
- [x] 대표 주소: `https://postechtree.com` (`www` 없음). `www.postechtree.com`은 대표 주소로 리디렉션합니다.

## 2. 운영 DB 마이그레이션
Supabase SQL Editor에서 합니다.

> ⚠️ 운영 DB에서 하면 안 되는 것
> - `scripts/test-rls.sql` 실행 (`public` 스키마를 지웁니다)
> - `app_config.reveal_at` 변경 (모든 트리의 편지가 한꺼번에 공개됩니다. README "공개 시각 테스트"도 운영 DB에서는 하지 않습니다)

- [ ] **확인** — 읽기만 하는 SQL입니다.

```sql
select m as migration, case when ok then 'OK' else '빠짐' end as status from (values
  ('0002', exists (select 1 from information_schema.columns where table_schema='public' and table_name='letters' and column_name='client_hash')),
  ('0003', exists (select 1 from information_schema.columns where table_schema='public' and table_name='trees' and column_name='is_open')),
  ('0004', has_table_privilege('service_role', 'public.trees', 'select')),
  ('0005', exists (select 1 from information_schema.columns where table_schema='public' and table_name='trees' and column_name='read_key')),
  ('0006', exists (select 1 from pg_constraint where conname='trees_chalkboard_professor_only')),
  ('0007', exists (select 1 from pg_proc where pronamespace='public'::regnamespace and proname='admin_update_special_tree')),
  ('0008', exists (select 1 from pg_indexes where schemaname='public' and indexname='letters_visible_tree_idx')),
  ('0009', exists (select 1 from pg_proc where pronamespace='public'::regnamespace and proname='admin_update_special_tree' and prosrc like '%gsit%')),
  ('0010', exists (select 1 from pg_proc where pronamespace='public'::regnamespace and proname='get_ornament_count')
       and exists (select 1 from pg_proc where pronamespace='public'::regnamespace and proname='submit_letter' and prosrc like '%tree_full%')),
  ('0011', exists (select 1 from pg_constraint where conname='trees_theme_known' and pg_get_constraintdef(oid) like '%charcoal%')
       and exists (select 1 from pg_constraint where conname='trees_tree_color_known' and pg_get_constraintdef(oid) like '%beige%'))
) as t(m, ok) order by m;
```

운영 DB에는 2026-12-04에 `0005`→`0011`을 순서대로 적용했고, 확인 SQL 10개가 모두 OK였습니다 (`plan.md` S4 진행 상황). 다시 할 때도 위 확인 SQL 결과를 기준으로 판단합니다.

- [ ] `0002`~`0004` 중 "빠짐"이 있으면 **멈추고** 원인을 먼저 확인합니다.
- [ ] `0005`~`0011` 중 "빠짐"이 있으면 **아래 7개를 순서대로 모두** 실행합니다. 나중 파일이 앞 파일의 함수를 다시 만들기 때문에, 빠진 것만 골라 넣으면 함수가 예전 버전으로 돌아갈 수 있습니다.
  1. `0005_professor_read_link.sql`
  2. `0006_s21_constraints_and_rpcs.sql`
  3. `0007_admin_update_special_tree.sql`
  4. `0008_letters_visible_index.sql`
  5. `0009_departments_hss_gift_gsit.sql`
  6. `0010_review_hardening.sql`
  7. `0011_theme_tree_color_ids.sql`
- [ ] 확인 SQL을 다시 돌려 모두 OK인지 봅니다. 이 SQL은 대표 항목만 보므로 "한 번이라도 적용됐는지"를 알려 줄 뿐, 파일 전체가 최신인지까지는 보장하지 않습니다.
- [ ] 공개 시각: `select reveal_at from public.app_config;` → `2026-12-24 15:00:00+00` (= 12/25 0시 KST)

로컬 Postgres 16에서 확인한 것 (2026-12-04): `test-rls.sql` 통과 뒤 `0005`~`0011`을 순서대로 다시 실행해도 오류 없음. `0005`·`0007`·`0009`~`0011`이 빠진 DB에서 위 SQL이 빠진 것을 찾고, 순서대로 실행한 뒤 모두 OK. 운영 DB에서는 실행하지 않았습니다.

## 3. Vercel 프로젝트와 도메인 — `postech-tree` 프로젝트에서
- [ ] Settings → Git: `kimking73/decorate-my-trea`가 연결되어 있고 Production 브랜치가 `main`인지 확인합니다. 연결되어 있지 않으면 PR Preview도 생기지 않습니다.
- [ ] Settings → Domains: `postechtree.com`과 `www.postechtree.com`을 추가하고, `www`는 `postechtree.com`으로 리디렉션하게 설정합니다.
- [ ] Vercel 화면에 나오는 DNS 레코드를 가비아 계정 주인에게 전달합니다. 가비아 DNS 관리에서 `@`와 `www`에 **화면에 나온 값 그대로** 넣고, 같은 호스트의 기존 주차·포워딩 레코드는 지웁니다. 네임서버는 가비아 기본값을 유지합니다.
- [ ] 도메인이 연결되고 HTTPS로 열리는지 확인합니다. 이 프로젝트는 이미 실서버라 연결되는 순간 실서버 화면이 보입니다. 공유 링크 주소는 5번에서 `NEXT_PUBLIC_SITE_URL`을 고칠 때까지 `postech-tree.vercel.app`으로 나옵니다.
- [ ] 데모 프로젝트(`decorate-my-trea-demo`)는 그대로 둡니다. 리디렉션하지 않습니다 (QA용).
- [ ] (7번 확인 뒤, 선택) `postech-tree.vercel.app`도 `postechtree.com`으로 리디렉션할지 정합니다. 주소가 둘이면 로그인 상태가 주소마다 따로 생깁니다. Supabase Redirect URLs의 `https://postech-tree.vercel.app/**`는 그대로 둡니다.

## 4. Supabase 로그인 설정
- [ ] Authentication → URL Configuration → Site URL: `https://postechtree.com`
- [ ] 같은 화면의 Redirect URLs에 `https://postechtree.com/**` 추가. 앱이 `/auth/callback?next=…`처럼 검색어가 붙은 주소를 보내므로 `**`를 씁니다.
- [ ] 로컬 개발용 주소(`http://localhost:3000/**`)가 있으면 그대로 둡니다.
- [ ] 카카오·구글 콘솔의 콜백은 `https://<project>.supabase.co/auth/v1/callback`이라 도메인이 바뀌어도 고칠 필요가 없습니다. 값이 맞는지만 확인합니다.
- [ ] 구글 OAuth 동의 화면이 "테스트" 상태면 등록한 테스트 사용자만 로그인됩니다. 공개 상태인지 확인합니다.

## 5. 환경변수 (Production에만) — `postech-tree` 프로젝트에서
이미 들어가 있는 값을 점검하고 `NEXT_PUBLIC_SITE_URL`만 바꿉니다. Settings → Environment Variables에서 아래 5개가 **Production에만** 체크되어 있는지 봅니다. Preview·Development에도 체크되어 있으면 PR 화면이 운영 DB에 편지를 쓸 수 있으니 Production만 남깁니다.

| 이름 | 값 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | service role 키. **서버 전용** — 이름 앞에 `NEXT_PUBLIC_`을 붙이지 않습니다 |
| `IP_HASH_SALT` | `openssl rand -hex 32` 결과. 오픈한 뒤에는 바꾸지 않습니다 (작성 제한 기록이 끊김) |
| `NEXT_PUBLIC_SITE_URL` | `https://postechtree.com` (끝에 `/` 없이) |

- [ ] 위 5개가 있습니다. 이름 철자를 확인했고, `IP_HASH_SALT`는 이미 있으면 바꾸지 않습니다.
- [ ] `NEXT_PUBLIC_SITE_URL`을 `https://postechtree.com`으로 바꿨습니다.
- [ ] `NEXT_PUBLIC_ENABLE_EMAIL_LOGIN`(테스트용)과 `DEMO_REVEAL_FAILURES`(데모용)는 넣지 않았습니다.
- [ ] **다시 배포했습니다.** 환경변수는 새 배포부터 적용되고, `NEXT_PUBLIC_` 값은 빌드할 때 들어갑니다.

## 6. PR Preview
- [ ] PR을 하나 열거나 새로 푸시해 Preview 주소가 생기는지 봅니다. 두 프로젝트가 모두 Git에 연결돼 있으면 PR마다 Preview가 두 개 생깁니다.
- [ ] 두 Preview 모두 `/login`에 "데모 모드" 안내가 보이는지 확인합니다. `postech-tree` 쪽에 안내가 없으면 그 프로젝트의 환경변수가 Preview에도 들어간 것입니다.
- [ ] Vercel에 로그인하지 않은 휴대폰에서 열리는지 봅니다. 로그인을 요구하면 Settings → Deployment Protection을 확인합니다.

## 7. 전환 확인
```bash
B=https://postechtree.com
for p in / /login /professors; do curl -s -o /dev/null -w "$p %{http_code}\n" "$B$p"; done   # 모두 200
curl -s "$B/login" | grep -q "데모 모드" && echo "아직 데모" || echo "데모 안내 없음"           # 데모 안내 없음
```
"데모 안내 없음"은 위에서 `/login`이 200일 때만 의미가 있습니다.

사람이 확인할 것 (휴대폰, 인스타·카톡 인앱 브라우저 포함):
- [ ] 카카오 로그인, 구글 로그인이 각각 되고 `postechtree.com`으로 돌아옵니다.
- [ ] 트리를 만들고 색·테마를 저장합니다.
- [ ] 다른 브라우저(로그인 안 함)에서 그 트리에 편지를 답니다.
- [ ] 주인 화면에서 12/25 전에는 편지 본문이 열리지 않습니다.
- [ ] 공유 링크가 `https://postechtree.com/t/…`로 복사됩니다.
- [ ] 만든 트리 주소의 링크 미리보기(`og:url`)가 `postechtree.com`입니다: `curl -s "$B/t/<slug>" | grep -o '<meta property="og:url"[^>]*>'`
- [ ] 홈의 트리·편지 숫자가 맞습니다. 편지를 달았는데 0이면 `0010`을 확인합니다 (최대 60초 캐시).
- [ ] 관리자 계정으로 `/admin`이 열리고, 교수님 트리 열람 링크가 만들어집니다 (`0005`).
- [ ] Vercel Logs에 `IP_HASH_SALT 가 설정되지 않음`, `createAdminClient` 오류가 없습니다.
- [ ] 확인용 트리·편지를 남길지 지울지 정합니다.

## 8. 문제가 생기면
| 증상 | 먼저 볼 것 |
| --- | --- |
| `/login`에 아직 "데모 모드" | Supabase 공개 변수 2개가 Production에 있는지, 그 뒤에 다시 배포했는지 |
| 로그인 뒤 다른 주소로 감 | 4번 Site URL·Redirect URLs |
| 로그인 뒤 `/login?error=1` | Vercel Logs의 `[auth/callback]`, 대표 주소와 다른 주소에서 시작했는지 |
| 편지 쓰기 503 | `SUPABASE_SERVICE_ROLE_KEY` 누락 |
| 편지 쓰기 500 | Vercel Logs의 `[letters] submit_letter`, 2번 마이그레이션 |
| 공유 링크가 예전 주소 | `NEXT_PUBLIC_SITE_URL`을 고치고 다시 배포 |

고치고 다시 배포하는 것이 기본입니다. 급하면 Vercel에서 직전 배포로 되돌릴 수 있습니다 (Instant Rollback). 다만 `NEXT_PUBLIC_SITE_URL` 같은 공개 값은 빌드할 때 들어가므로, 되돌린 배포는 예전 값을 씁니다.

## 9. (선택) 카카오톡 공유 (C11)
- [ ] Kakao Developers의 앱 설정에 웹 도메인 `https://postechtree.com`을 등록합니다. `NEXT_PUBLIC_KAKAO_JS_KEY`는 C11 코드가 들어갈 때 넣습니다.

## 10. 끝나면
- [ ] 타임라인에서 S4 완료 체크 → `plan.md` 동기화
- [ ] `spec.md` 1.1 도메인 행의 "연결은 S4"를 "연결됨 (S4, 날짜)"로 바꾸기
- [ ] 팀에 새 주소 공유. S4를 기다리던 작업: **S7** 관리자·교수님 트리, **S18** 부하 테스트, **C11** 카카오톡 공유, **T3** 베타 테스트
