# 포스텍 트리 — 구현 계획

> 마지막 갱신: 2026-12-08 (S23 교수님 트리 비공개 요청을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-08 (S22 교수님 열람 학교 메일 인증을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-08 (베타 테스트 30번 홈 공개 뒤 문구 수정을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-07 (내 트리 "인스타 스토리에 올리기" 버튼 이름·아이콘 변경, 링크 공유 창 없애기를 "타임라인에 아직 없는 작업"에 적음) · 2026-12-07 (C8 후속 편지 열기 연출을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-07 (배포 전 점검 수정을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-06 (버튼 딜레이 수정을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-06 (관리자 교수님 트리 화면 디자인 점검: `docs/review-admin-professor.md`, 후속 수정 항목을 "타임라인에 아직 없는 작업"에 적음 · 오픈 전 4건 고침, 브랜치 `task/admin-review-fixes`) · 2026-12-06 (이스터에그 손질 — 썰매 그림·포닉스 빨간 배경을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-04 (S7 코드·절차서: 남은 사람 몫과 `0012` 운영 적용을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-03 (D7 완료 체크, D7 후속 작업을 "타임라인에 아직 없는 작업"에 적음) · 2026-12-02 (D3 눈 입체감을 "타임라인에 아직 없는 작업"에 적음) · 2026-11-29 (D4 완료: public/ornaments 31개 (선택지에서 뺀 14개는 SVG 없음, 학과 3개 추가) · PR #30 리뷰: `0009` 운영 DB 적용을 "타임라인에 아직 없는 작업"에 적음 · C9 입력창 포커스 링 확인·저사양 폰 애니메이션 확인을 타임라인 F5·T3 할 일로 옮기고 "타임라인에 아직 없는 작업"에서 뺌 · 타임라인 동기화) · 2026-11-26 (데모 모드 편지 달기 404 수정 완료 — 타임라인에 아직 없는 작업에서 체크, 번호를 붙여 옮겨 주세요) · 2026-11-25 (S21 진행 — PR #17 머지(`0006` 칠판 테마 제약·`admin_create_special_tree`·허락 대기 트리 숨김, 리뷰 수정 5건), 남은 일·운영 DB 적용·관리자 편지 열람 결정을 "타임라인에 아직 없는 작업"에 적음 · 타임라인 동기화) · 2026-11-21 (타임라인에 없는 작업 추가: 토스트 표시 시간 버그 수정 · T9 리뷰: 미등록 T9 항목을 하나로 합침 · C13 리뷰: 데모 모드 편지 달기 404를 "타임라인에 아직 없는 작업"에 적음 · T9 결정 구현 — 교수님 비밀 열람 링크: 타임라인에 아직 없는 작업 3개(서버·프론트엔드·클라이언트, T9 완료 후보), 작업 가이드의 서버 액션·RPC·확정된 변경 · F6 완료: #10으로 main 반영, 데모 모드 375px에서 홈·로그인·404 확인. `/create`·`/me`·`/admin`은 데모 모드에서 로그인으로 넘어가 실서버 로그인 후 확인 필요 · F3 완료: next/font 자체 호스팅·framer-motion 제거 · 타임라인 링크를 실제 주소로 교체·동기화, 번호가 붙은 와이어프레임 작업을 미등록 목록에서 정리 · 와이어프레임 반영: 확정된 변경·타임라인에 아직 없는 작업) · 2026-11-20 (C2 실기기 확인 결과, 저사양 폰 확인은 베타로: docs/qa-c2-device.md) · 2026-11-17 (C2 자동 성능 측정·개선, 실기기 체크리스트: docs/qa-c2-device.md · 타임라인에 없는 작업 추가: 데모 주인 화면 미리보기 · 작업 가이드 중복 제거: 제약·명령어는 CLAUDE.md, 환경변수는 spec.md 1.1로)
> 🖼 화면 와이어프레임: [포스텍 트리 와이어프레임 (프론트엔드 화면)](https://claude.ai/artifact/48YKQPtn78agRoLiFXwSE5) — 화면별 데이터·액션은 spec.md 2.3
> 📅 **기준은 [타임라인 (간트 차트)](https://claude.ai/artifact/LVz71ybViGJ7xw6Ga1mD1Y)** 입니다. 사람은 타임라인을 보고 일하고, 작업 추가·일정·완료 체크도 타임라인에서 합니다.
> 이 문서의 작업 목록은 타임라인의 사본이라 **손으로 고치지 않습니다.** 타임라인을 바꾼 뒤 `node scripts/sync-plan.mjs <타임라인 HTML>`로 다시 만듭니다. 둘이 다르면 타임라인이 맞습니다.
> 표기: 🎨 디자인(D) · 🖥 프론트엔드(F) · 🛠 서버(S) · 📱 클라이언트(C) · 👥 공통(T) · 스펙은 [`spec.md`](./spec.md)

## Claude에게 맡기기
- 작업 번호로 요청합니다: "**S11 해줘**", "**C7 해줘**". Claude가 따르는 절차와 사람이 맡는 일은 `CLAUDE.md`의 "작업 번호로 요청받았을 때"에 있습니다.

## 마일스톤

| 날짜 | 마일스톤 | 완료 기준 |
| --- | --- | --- |
| 11/19 (목) | **M1 기반** | 🎨 핵심 시안(트리·장식·편지지) 공유 · 🛠 Supabase 실서버 연결 + 로그인 동작 + `submit_letter()`로 편지 저장 + CI 통과 · 🖥 실서버로 로그인 → 트리 생성 → 내 페이지 흐름 동작 |
| 11/26 (목) | **M2 디자인 반영 & 배포** | 📱 시안 반영 + 인앱 브라우저 이미지 저장 개선 · 🖥 홈·로그인·내 페이지·관리자 디자인 반영 · 🛠 Vercel 배포 URL(도메인)에서 전체 흐름 동작 |
| 11/29 (일) | **M3 베타** | 지인 10명 테스트 (인스타·카톡 인앱 브라우저, 학교망에서 작성 제한 확인 포함), 버그 수정 |
| 12/1 (화) | **M4 오픈** | 인스타 공지, 전구 점등 시작 |
| 12/24 (목) | 공개 리허설 | 테스트 트리로 `reveal_at` 조작해 열람 확인 후 원복 |
| 12/25 (금) 0시 | 편지 공개 | 모니터링 |

## 0. 지금까지 완료 (프로토타입)
- [x] Next.js + Tailwind 프로젝트 셋업, GitHub 연동 (`kimking73/decorate-my-trea`)
- [x] DB 스키마 + RLS + RPC, 로컬 Postgres RLS 테스트 통과
- [x] 카카오/구글 로그인 코드, 트리 생성(이름만), 내 페이지, 관리자 페이지
- [x] 익명 편지 API (검증·rate limit·금칙어)
- [x] 트리 화면, 편지 작성, 편지 모달, 공유, D-day 연출, 이스터에그
- [x] Supabase 없이 도는 데모 모드 (`/t/demo`, `/t/prof-demo`)

## 기술 스택 · 작업 가이드 (AI가 작업 전에 읽을 것)
> 이 절은 타임라인 마커 밖에 있어 동기화로 지워지지 않습니다. 코드를 **어떻게** 짜는지만 적습니다. 결정·규칙은 `spec.md`(1.1 스택·환경변수, 2장 역할·계약, 4~5장 규칙·API·DB), 꼭 지킬 제약·작업 절차·명령어·검증은 `CLAUDE.md`에만 있고 여기에 다시 적지 않습니다. (2026-11-14 코드 기준)

### 한눈에 보기
```
인앱 브라우저(인스타·카톡) ─▶ Vercel: Next.js 15 App Router (서버 컴포넌트 SSR)
   ├─ 페이지 조회: lib/data.ts ─▶ Supabase(anon key + 사용자 세션 쿠키) ─▶ Postgres RLS
   ├─ 폼 제출:   app/actions.ts (서버 액션) ─▶ 같은 세션 클라이언트 ─▶ RLS
   ├─ 편지 작성: components/WriteForm.tsx ─fetch─▶ app/api/letters (service role) ─▶ letters INSERT
   └─ 로그인:    LoginButtons(브라우저 클라이언트) ─▶ 카카오·구글 OAuth ─▶ /auth/callback ─▶ 세션 쿠키
```
별도 백엔드 서버는 없습니다. 서버 로직은 Next.js 서버 컴포넌트·서버 액션·Route Handler와 Postgres 함수(RPC)가 전부입니다.

### 버전 (`package.json`)
| 구분 | 패키지 | 버전 | 비고 |
| --- | --- | --- | --- |
| 프레임워크 | `next` | ^15.5 | App Router. `params`·`searchParams`·`cookies()`는 **Promise**라 `await` 필요 |
| UI | `react`, `react-dom` | ^19.3 | 폼은 `useActionState` + 서버 액션 |
| 언어 | `typescript` | ^6.0 | `strict`, 경로 별칭 `@/*` → 루트. `scripts/`는 타입 검사 제외 |
| 스타일 | `tailwindcss`, `@tailwindcss/postcss` | ^4.3 | v4: `tailwind.config` 없음. 토큰은 `app/globals.css`의 `@theme` |
| DB·인증 | `@supabase/ssr` ^0.12, `@supabase/supabase-js` ^2.118 | | 서버·브라우저 클라이언트 |
| 연출 | `canvas-confetti` ^1.9 | | `WriteForm.tsx`에서 사용 |
| 이미지 | `html-to-image` ^1.11 | | `ShareButtons.tsx`에서 동적 `import()` |
| 가드 | `server-only` | | 서버 전용 모듈 첫 줄에 `import "server-only"` |
| 린트 | `eslint` ^9 + `eslint-config-next` | | flat config(`eslint.config.mjs`), `next/core-web-vitals` + `next/typescript`, `scripts/**` 제외 |

로컬에 `node_modules`가 없으면 `npm install`부터 합니다. 새 의존성은 spec.md 1.1에 있는 것만 추가합니다.

### 디렉터리와 파일 역할 (소유는 spec.md 2.1)
| 경로 | 역할 | 실행 위치 |
| --- | --- | --- |
| `app/layout.tsx` | 루트 레이아웃, `metadata`·`viewport`, 폰트 (`next/font/google` Jua·Gowun Dodum → `--font-jua`·`--font-gowun-dodum`) | 서버 |
| `app/page.tsx` | 홈: 카운트다운·통계(`getStats`)·특별 트리 목록 | 서버 |
| `app/login/page.tsx` · `app/create` · `app/me` · `app/admin` | 로그인 / 트리 생성·이름 변경 / 내 페이지 / 관리자 | 서버 (+ 폼 컴포넌트는 클라이언트) |
| `app/t/[slug]/page.tsx` | 트리 보기. 주인이고 공개 이후면 `getLetters`(UI 분기일 뿐, 권한은 RLS), 아니면 장식만. `?dday=N`(개발·데모만), `?added` | 서버 → `TreeView` |
| `app/t/[slug]/write/page.tsx` | 장식 선택 + 편지 작성 (`WriteForm`) | 서버 → 클라이언트 |
| `app/actions.ts` | `"use server"` 서버 액션: `saveMyTree`, `adminCreateSpecialTree`, `adminResolve`, `adminSetTreeOpen`, `adminIssueReadLink`. 반환 타입 `FormState = { error?: string } \| undefined`, 성공 시 `redirect()` | 서버 |
| `app/api/letters/route.ts` | `POST` 익명 편지 저장 (로그인 불필요, service role) | 서버 |
| `app/auth/callback/route.ts` | OAuth `code` → 세션 교환 후 `next`로 이동 (`/`로 시작하는 경로만 허용, 기본 `/me`) | 서버 |
| `app/auth/signout/route.ts` | `POST` 로그아웃 → `/` (303) | 서버 |
| `middleware.ts` | 매 요청 세션 쿠키 갱신 (`auth.getUser()`). `api/`·정적 파일·이미지는 제외. 환경변수 없으면 통과 | Edge |
| `lib/data.ts` | `server-only` 조회 함수 + 타입 `Tree`·`OrnamentRow`·`Stats` + 데모 데이터 + `demoMode` | 서버 |
| `lib/supabase/server.ts` | `isConfigured`, `createClient()` (세션·RLS), `createAdminClient()` (service role) | 서버 |
| `lib/supabase/client.ts` | `"use client"` 브라우저 클라이언트 (로그인 버튼, 편지 신고) | 브라우저 |
| `lib/constants.ts` | `REVEAL_AT`(UI 표시용), `SITE_NAME`·`SITE_URL`, `ORNAMENTS`·`PROFESSOR_ORNAMENTS`·`DEPARTMENTS`·`THEMES`, `findOrnament`·`isValidOrnament`·`deptOrnament` | 공용 |
| `lib/season.ts` | `getSeason(now, revealAt, forcedDaysLeft)` → 전구 수(12/1~12/24 하루 1개, 총 24)·D-day, `parseForcedDday` | 공용 |
| `lib/moderation.ts` | `hasBannedWord()` 금칙어 | 서버 |
| `components/*.tsx` | 전부 `"use client"`. 트리 화면(`TreeScene`·`TreeView`·`WriteForm`·`LetterModal`·`Snow`·`Countdown`·`ShareButtons`)과 폼(`TreeForm`·`LoginButtons`·`ClaimForm`·`AdminCreateForm`) | 브라우저 |
| `supabase/migrations/0001_init.sql` | 스키마·RLS·RPC 전체. **SQL Editor로 적용** (Supabase CLI 안 씀) | DB |
| `scripts/test-rls.sql` | RLS 테스트. `auth` 스키마를 지우고 다시 만들므로 **빈 로컬 Postgres 전용** | DB |
| `scripts/sync-plan.mjs` | 타임라인 → plan.md 작업 목록 생성 | Node |
| `public/` | 정적 에셋. 장식 SVG는 `public/ornaments/<id>.svg` (**C4**) | 정적 |

### 데이터 접근 규칙 (어떤 클라이언트를 어디서 쓰나)
| 상황 | 사용 | 이유 |
| --- | --- | --- |
| 서버 컴포넌트에서 조회 | `lib/data.ts`의 함수 (내부에서 `createClient()`) | RLS가 사용자 권한대로 걸러 줌. 페이지에서 Supabase를 직접 부르지 않음 |
| 폼 제출·변경 | `app/actions.ts`의 서버 액션 (`createClient()`) | 권한은 RLS·RPC가 판단. 변경 후 `revalidatePath()` |
| 익명 편지 저장 | `app/api/letters` → `createAdminClient()` | `letters`는 anon·authenticated에 INSERT 권한이 없음 (의도된 설계) |
| 브라우저 | `lib/supabase/client.ts` — 로그인 시작(`LoginButtons`)과 주인의 편지 신고 `rpc("report_letter")`(`TreeView`)에서만 | 그 밖의 조회·변경은 브라우저에서 하지 않음 |

- **`select('*')` 금지**: `trees`는 컬럼 단위 권한(`claim_code` 숨김)이라 `*`가 실패합니다. `TREE_COLUMNS` 상수를 씁니다. `letters`도 필요한 컬럼만 고릅니다 (`ip_hash`·`client_hash`는 절대 내보내지 않음).
- **장식 목록은 RPC**: 방문자용 장식은 `rpc("get_ornaments", { p_tree_id })` — 본문·고백 여부를 뺀 `OrnamentRow`만 돌려줍니다. `letters`를 직접 조회해 장식을 만들지 않습니다.
- **편지 본문**: `getLetters()`는 RLS가 "트리 주인 + `is_revealed()` + 숨김 아님"일 때만 행을 돌려주고, 그 외에는 빈 배열입니다. 앱 코드에서 날짜로 거르지 않습니다.
- **기존 RPC**: `get_ornaments`, `get_stats`(트리·편지·고백·오늘 수), `report_letter`, `claim_tree(p_code)`→slug, `admin_set_claim_code`, `admin_resolve_report`, `admin_list_special_trees`, 헬퍼 `is_revealed()`·`is_admin()`. 교수님 열람 링크(0005, 0017): `admin_issue_read_key`, `admin_set_reader_email`, `read_link_status`(S22, 앱은 `check_read_key` 대신 이것), `get_letters_by_read_key`(교수님 메일로 로그인해야 본문) — `lib/data.ts`의 `getLettersByReadKey()`로만 부른다 (spec.md 4.6). 관리자 함수는 함수 안에서 `is_admin()`을 확인합니다.
- **새 `security definer` 함수**를 만들면 `revoke execute … from public, anon, authenticated` 후 필요한 역할에만 `grant`합니다 (spec.md 5.3).
- **DB 테이블**: `app_config`(단일 행, `reveal_at`), `profiles`(가입 시 트리거로 생성, `is_admin`은 사용자가 못 바꿈), `trees`(일반 유저 1인 1트리, slug `^[a-z0-9-]{4,40}$`), `letters`. 컬럼은 spec.md 5.3.

### 확정된 변경 (구현 전이면 현재 코드와 다름)
| 항목 | 지금 코드 | 바뀔 모습 | 작업 |
| --- | --- | --- | --- |
| 편지 저장 | API가 `count` 쿼리 2번 후 INSERT (동시 요청에 취약), IP만 기준 | `0002_submit_letter.sql`: `letters.client_hash` + `submit_letter(...)` 한 트랜잭션. API는 검증 → `anon_id` 쿠키(없으면 발급, httpOnly) → IP·브라우저 ID를 `IP_HASH_SALT`로 sha256 → RPC 1회 → 제한 오류를 `429`로 변환 | **S11**, **S12** |
| 작성 제한 | IP 기준 분당 5 · 트리당 하루 10 | 브라우저 분당 5 · 트리당 하루 10, IP 분당 30 (베타에서 조정) | **S11**, **S12** |
| 스토리 이미지 저장 | `html-to-image` → `<a download>` | 캡처는 그대로, `navigator.share({ files })` → 안 되면 이미지를 띄워 "길게 눌러 저장" | **C7** |
| OG | `metadata.openGraph` 텍스트만 | 정적 `app/opengraph-image.png` 1장 | **F2** |
| 장식 아이콘 | 이모지 (`Ornament.emoji`) | `public/ornaments/<id>.svg`, id는 그대로 | **C4** |
| CI | 없음 | GitHub Actions: lint · typecheck · build + Postgres 서비스 컨테이너에서 `test-rls.sql` | **S13** |
| 관측 | 없음 | Vercel Analytics, (선택) Sentry | **S15** |
| 카카오톡 공유 | 링크 복사·Web Share | (선택) Kakao JS SDK, `lib/kakao.ts` | **C11** |
| 교수님 편지 전달 | 없음 (트리 주인은 만든 관리자) | 관리자가 `/admin` 교수님 목록에서 비밀 열람 링크 발급 → 교수님은 `/t/<slug>?key=…`를 열고 학교 메일 6자리 코드로 인증해 12/25 0시부터 읽음 (S22, `0017`, `ReaderEmailLogin`). `0005`: `trees.read_key`, `admin_issue_read_key`·`check_read_key`·`get_letters_by_read_key`. `TreeView`에 `reader` prop (spec.md 4.6, 5.3) | **T9** |
| 교수님 트리 | 관리자 생성 → 초대 코드 → 교수님이 `/me`에서 입력. 홈에 교수님 트리 목록 | 허락 받은 교수님만 생성, 만들면 바로 열림(`0012`) → 학생이 `/professors`(이름순)에서 편지 → 허락 철회는 관리자 "트리 닫기". 하트·허락 대기 흐름은 S7에서 중단(`professor_likes` 값은 유지). 닫힌 트리는 `submit_letter()`·`getTreeBySlug()`에서 없는 트리 취급 (spec.md 4.6, 5.3) | **S20**, **S21**, **F7**, **F6**, **S7** |
| 내 트리 꾸미기 | 없음 (`theme`은 생성 시 `classic` 고정) | `/me/style`: `trees.tree_color` + `theme` 선택, `saveTreeStyle`, `TreeScene`에 `treeColor` prop (spec.md 4.7) | **D11**, **S20**, **S21**, **F8**, **C13** |
| 화면 구성 | 프로토타입 화면 | 와이어프레임대로: 홈 위쪽 3분기, 로그인 오류·인앱 안내, `/create` 이름 바꾸기 후 `/me`, `/me` 링크 복사·공유, `/admin` 탭 3개, 편지 쓰기 2단계, 공통 상태(404·권한 없음·`loading.tsx`·알림) (spec.md 3장, 5.1) | **F6**, **C13**, **F1** |

`POST /api/letters`의 요청·응답 형식은 바뀌지 않습니다 (spec.md 5.2). spec.md 1.1의 "필요해지면 추가"·"쓰지 않기로 한 것"에 있는 기술은 쓰지 않습니다.

### 인증
- 공급자: 카카오·구글 OAuth (`signInWithOAuth`, `redirectTo` = `/auth/callback?next=…`). 코드에는 이메일 OTP 로그인도 있음 (`signInWithOtp`).
- 세션은 쿠키. `middleware.ts`가 갱신하고, 서버 컴포넌트에서는 `createClient()`의 `setAll` 실패를 무시합니다 (정상).
- 로그인 필요 페이지는 서버에서 `getUser()`로 확인 후 `redirect("/login?next=…")`. `next`는 같은 사이트 상대 경로만 허용하고 아니면 `/` (spec.md 5.1)
- 관리자 = `profiles.is_admin = true` (대시보드에서 직접 지정). 화면 분기는 `getProfile()`, 실제 권한은 RLS·RPC.
- OAuth 앱 등록과 Supabase 리다이렉트 URL 설정은 사람이 합니다 (**S2**).

### 데모 모드
- `NEXT_PUBLIC_SUPABASE_URL`·`NEXT_PUBLIC_SUPABASE_ANON_KEY`가 없으면 `isConfigured = false` → `demoMode = true`.
- `lib/data.ts`가 데모 트리(`/t/demo`, `/t/prof-demo`)와 가짜 장식·통계를 돌려주고, `/api/letters`는 검증만 하고 `{ ok: true, demo: true }`.
- 새 조회 함수를 만들면 **데모 분기(`if (!isConfigured) return …`)도 함께** 넣어 데모 모드가 깨지지 않게 합니다.
- `?dday=N`(0~60)은 개발·데모 모드에서만 연출을 바꾸며 열람 권한과 무관합니다.

### 스타일·연출
- Tailwind v4 유틸리티 + `app/globals.css`의 공용 클래스: `.card`, `.btn` / `.btn-primary` / `.btn-light` / `.btn-ghost`, `.font-display`.
- 토큰(`@theme`): `--font-sans`(Gowun Dodum), `--font-display`(Jua), `--color-pine #1f7a45`, `--color-berry #c8102e`, `--color-cream #fff8ec`. 배경 `#0f2a44`. 디자인 확정(**D2**) 후 이 토큰을 바꿉니다.
- 애니메이션은 CSS `@keyframes`(`sway`, `pop-in`, `twinkle`, `sleigh`, `cry`, `shake`)와 `canvas-confetti`만 씁니다.
- 모바일 우선 (`min-h-dvh`, `maximumScale: 1`). 대부분 인앱 브라우저라 `download` 속성·팝업·서드파티 쿠키에 기대지 않습니다.
- 장식 id는 추가만 합니다 (CLAUDE.md 제약). 학과 장식은 `dept-<학과id>`.

### 코드 작성 규칙
- UI 문구·에러 메시지·주석은 한국어. 에러는 사용자에게 다정한 문장으로 (예: "루돌프가 숨 고르는 중이에요").
- 사용자 입력은 서버에서 다시 자르고 검증합니다 (`trim().slice(0, n)`, DB `check` 제약과 같은 길이).
- 마이그레이션은 새 번호 파일(`0002_…`)로 추가하고 기존 파일은 고치지 않습니다. 재실행해도 안전하게 `if not exists`·`create or replace`·`drop policy if exists`를 씁니다.

---

<!-- timeline:start -->
<!-- 타임라인에서 생성됨 (2026-12-08). 손으로 고치지 말고 타임라인을 고친 뒤 scripts/sync-plan.mjs를 실행하세요. -->

> 타임라인 동기화: 2026-12-08 · 작업 61개 중 46개 완료 · ⭐ 핵심 작업

## 🎨 디자인 · n0ttin
> 아이덴티티, 일러스트, 아이콘, 공유 이미지
### ~11/19 M1 시안·실서버
- [x] **D1** 에셋 전달 규칙 합의 · 11/13(금) ⭐
  - 아이콘 파일 이름을 장식 ID와 같게 맞춰요. 예: public/ornaments/ball-red.svg. 그래야 클라이언트가 코드에 바로 끼울 수 있어요.
  - 할 일
    - lib/constants.ts의 장식 ID 목록 공유 (기본 10, POSTECH 10, 학과 16, 교수님 4)
    - 장식 아이콘: public/ornaments/<장식ID>.svg
    - 포닉스: public/ponix.svg
    - SVG는 정사각 viewBox, 배경 투명
    - 색·폰트는 토큰 이름으로 전달 (--color-berry 등)
  - 산출물: 파일 이름 규칙 (plan.md에 기록)
  - 완료 기준: 디자인·클라이언트가 규칙을 확인함
- [x] **D2** 컬러·폰트·로고 확정 · 11/13(금)–11/16(월)
  - 현재 시안: 남색 배경 + 포스텍 레드, Jua / Gowun Dodum.
  - 할 일
    - 팔레트 4~6색
    - 제목·본문 폰트
    - 로고/타이틀 '포스텍 트리'
  - 산출물: 디자인 토큰 표, 로고 SVG
  - 완료 기준: 팀이 토큰 이름과 값에 합의
- [x] **D3** 트리 일러스트·D-day 단계 시안 · 11/14(토)–11/19(목) · 선행: D2
  - 12/1부터 전구가 하루 1개씩 켜지고 눈이 쌓이는 연출의 단계별 그림.
  - 할 일
    - 불 꺼진 트리 (12/1 이전)
    - 중간 (전구 절반, 눈 조금)
    - D-3 (선물 상자 등장)
    - 크리스마스 (전구 전부, 눈 수북)
  - 산출물: 단계별 시안 4장, 트리 SVG
  - 완료 기준: 클라이언트가 레이어 구조를 확인함
- [x] **D5** 편지지·봉투 디자인 · 11/17(화)–11/19(목) · 선행: D2
  - 할 일
    - 편지지 배경
    - 봉투 닫힘/열림
    - 고백 편지 변형 (공개 후 표시)
  - 산출물: 편지지·봉투 SVG
### ~11/26 M2 반영·배포
- [x] **D4** 장식 아이콘 SVG 세트 (40종) · 11/16(월)–11/21(토) · 선행: D1, D2
  - 현재 이모지를 대체. D1 파일 이름 규칙을 따라 전달.
  - 할 일
    - 기본 장식 10
    - POSTECH 장식 10
    - 학과 장식 16
    - 교수님 장식 4
  - 산출물: public/ornaments/*.svg 40개
  - 완료 기준: 파일 이름이 장식 ID와 모두 일치
- [x] **D7** 화면 디자인 (홈·로그인·내 페이지·관리자) · 11/19(목)–11/24(화) · 선행: D2
  - 할 일
    - 홈 (카운트다운, 고백 카운터, 통계)
    - 로그인
    - 내 페이지
    - 관리자
  - 산출물: 화면 시안
- [x] **D6** 포닉스 캐릭터 · 11/20(금)–11/22(일) · 선행: D2
  - 학교 공식 캐릭터를 쓰려면 사용 허락이 필요. 아니면 오리지널 불새.
  - 할 일
    - 기본 포즈
    - 탭했을 때 반응 포즈
  - 산출물: public/ponix.svg
- [x] **D8** 교수님 칠판 테마 · 11/22(일)–11/23(월) · 선행: D2
  - 할 일
    - 칠판 배경
    - 분필 장식
  - 산출물: 테마 시안
- [x] **D11** 트리 색·배경 테마 값 확정 · 11/22(일)–11/23(월) · 선행: D2
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). D2와 함께 정한다. spec.md 6장.
  - 할 일
    - 트리 색 후보
    - 배경 테마 후보
    - 토큰 이름·값
  - 산출물: 트리 색·테마 값 표
  - 완료 기준: 클라이언트·프론트엔드가 값을 확인함
- [x] **D9** OG 썸네일·스토리 캡처 영역 디자인 · 11/23(월)–11/25(수) · 선행: D3
  - 할 일
    - 링크 미리보기 1200×630 (모든 트리 공통 1장)
    - 스토리 캡처 영역 레이아웃 (제목·트리·안내 문구)
  - 산출물: OG 이미지, 스토리 템플릿
### ~12/1 오픈
- [ ] **D10** 오픈 공지 이미지 · 11/27(금)–11/30(월) · 선행: D9
  - 할 일
    - 인스타 게시물
    - 인스타 스토리
  - 산출물: 공지 이미지

## 🖥 프론트엔드 · 와장창프론트엔드
> 홈·로그인·생성·내 페이지·관리자 화면, 디자인 반영, OG·폰트
### ~11/19 M1 시안·실서버
- [x] **F4** 서버와 경계 합의·실서버 화면 흐름 · 11/16(월)–11/19(목) · 선행: S2
  - 프론트엔드는 app/actions.ts·lib/data.ts를 호출만 하고, 쿼리·권한·API는 서버가 맡음. spec.md 2장.
  - 할 일
    - 화면별로 필요한 서버 액션·조회 함수 목록을 spec.md 2.2-5에 정리
    - 서버가 준 .env.local로 로그인 → 트리 생성 → 내 페이지 흐름 확인
    - 오류 문구·로딩 상태 점검
  - 산출물: spec.md 2.2 계약 목록
  - 완료 기준: M1 통과
### ~11/26 M2 반영·배포
- [x] **F3** next/font 교체·framer-motion 제거 · 11/20(금)
  - Jua, Gowun Dodum을 자체 호스팅.
  - 할 일
    - app/layout.tsx의 <link> 제거
    - framer-motion 의존성 제거
- [x] **F9** 와이어프레임 전체를 데모로 (데모 로그인) · 11/21(토)
  - 데모 주소에서 와이어프레임 화면을 모두 보여 주기 위한 가짜 로그인(demo_session 쿠키). spec.md 4.2·2.3·4.7.
  - 할 일
    - 데모 로그인: 로그인 필요한 화면은 /auth/demo로 바로 로그인, 포닉스님의 트리로 시작
    - /professors(검색·하트), /me/style(트리 색·배경 임시 값)
    - 관리자 교수님 목록: 관심 수·허락 상태·거르기·트리 열기, 학과 선택
    - TreeScene treeColor prop (C13 일부)
  - 산출물: task/F9-wireframe-demo 브랜치
  - 완료 기준: 데모 모드 375px에서 와이어프레임 화면이 모두 열림, build·lint·typecheck 통과
- [x] **F10** 내 페이지를 내 트리로 통합 · 11/21(토) · 선행: F9
  - 트리 주인 화면이 곧 '내 트리'. 예전 내 페이지 메뉴를 트리 아래에 붙임. 와이어프레임 '내 트리 보러 가기 · 트리 있음'. spec.md 5.1.
  - 할 일
    - /t/[slug] 주인 화면 아래 OwnerMenu (주소·색/이름 바꾸기·관리자·로그아웃)
    - /me: 트리가 있으면 내 트리로, 없으면 '아직 트리가 없어요'
    - 화면 문구 '내 페이지' → '내 트리'
  - 산출물: components/OwnerMenu.tsx, TreeView ownerMenu prop
  - 완료 기준: 데모 모드 375px에서 주인·방문자 화면 확인, build·lint·typecheck 통과
- [x] **F6** 와이어프레임대로 기존 화면 구조 정리 · 11/21(토)–11/23(월)
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). 디자인(색·폰트)은 F1에서. 이 작업은 구조·문구·상태·데이터 연결만. spec.md 2.3·5.1.
  - 할 일
    - 홈
    - 로그인
    - /create
    - /me
    - /admin 탭
    - 공통 상태 (로딩·오류·빈 화면)
  - 산출물: 화면 구조 반영 코드
  - 완료 기준: 데모 모드 375px에서 와이어프레임과 같은 구조
- [x] **F1** 페이지 디자인 반영 · 11/22(일)–11/26(목) · 선행: D7
  - 할 일
    - 홈
    - 로그인
    - 내 페이지
    - 관리자
  - 완료 기준: M2 통과
- [x] **F2** 정적 OG 이미지·메타데이터 · 11/25(수)–11/26(목) · 선행: D9
  - 모든 트리가 같은 OG 이미지 1장을 씀.
  - 할 일
    - app/opengraph-image.png 추가
    - 카톡·인스타 링크 미리보기 확인
    - 페이지 메타데이터 정리 (app/layout.tsx, app/t/[slug]/page.tsx의 generateMetadata)
### ~11/29 M3 베타
- [x] **F7** /professors 화면 · 11/25(수)–11/27(금) · 선행: S21
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). spec.md 2.3·4.6.
  - 할 일
    - 교수님 목록
    - 하트 누르기
  - 산출물: app/professors
  - 완료 기준: 데모 모드 375px에서 목록·하트 동작
- [x] **F8** /me/style 화면 · 11/25(수)–11/27(금) · 선행: S21, D11
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). spec.md 2.3·4.7.
  - 할 일
    - 트리 색·테마 고르기
    - 저장 후 내 트리에 반영
  - 산출물: app/me/style
  - 완료 기준: 데모 모드 375px에서 저장·반영 동작
### ~12/1 오픈
- [ ] **F5** 베타 페이지·폼 버그·접근성 · 11/29(일)–11/30(월) · 선행: T3
  - 할 일
    - 베타 피드백 중 페이지·폼 버그 수정
    - 폼 라벨·에러 문구·키보드 이동 (홈·로그인·내 페이지·관리자)
    - 입력창 포커스 링 확인 (C9, PR #25에서 넘김): 교수님 검색(ProfessorList.tsx)·트리 이름(TreeForm.tsx) 입력창의 outline-none을 지웠다. 폰에서 탭할 때 노란 링이 괜찮은지, PC에서 Tab으로 이동할 때 링이 보이는지 본다. 고쳐야 하면 outline-none 대신 입력칸 테두리(focus-within)로

## 🛠 서버 · 민준
> DB·RLS·API·로그인(OAuth)·배포·CI
### ~11/19 M1 시안·실서버
- [x] **S1** Supabase 생성·0001 적용 · 11/13(금)–11/15(일)
  - SQL Editor로 supabase/migrations/0001_init.sql 적용.
  - 할 일
    - 프로젝트 생성
    - SQL Editor로 0001_init.sql 적용
  - 산출물: 실서버 DB
  - 완료 기준: 테이블·RLS·RPC 생성 확인
- [x] **S2** 카카오·구글 OAuth 등록 · 11/14(토)–11/17(화) · 선행: S1
  - 카카오는 'Allow users without an email' 켜기.
  - 할 일
    - 카카오 개발자 앱
    - 구글 OAuth 클라이언트
    - Supabase Provider 설정
  - 산출물: 로그인 동작
- [x] **S16** QA용 데모 배포 (Vercel, 환경변수 없이) · 11/15(일) ⭐
  - C1·C2 QA에 HTTPS 주소가 필요한데 실서버 배포(S4)는 11/19 이후라, 데모 모드로 먼저 배포. spec.md 1.1.
  - 할 일
    - Vercel에 GitHub 저장소 가져오기 (환경변수 넣지 않음)
    - main 배포 → https://<프로젝트>.vercel.app/t/demo 확인
    - 공유 링크가 localhost가 아닌 배포 주소로 나오는지 확인
    - 주소를 클라이언트에게 전달
  - 산출물: 데모 HTTPS 주소
  - 완료 기준: 휴대폰에서 /t/demo가 열리고 공유 링크가 배포 주소로 나옴
- [x] **S11** submit_letter() 마이그레이션·RLS 테스트 · 11/15(일)–11/17(화) · 선행: S1 ⭐
  - 검증·작성 제한·저장을 DB 함수 하나에서 한 트랜잭션으로 처리. spec.md 5.3.
  - 할 일
    - 0002_submit_letter.sql: letters.client_hash 컬럼·인덱스
    - submit_letter() 함수 (security definer)
    - revoke execute from public, anon, authenticated + grant execute to service_role
    - scripts/test-rls.sql에 service_role 역할·0002·테스트 추가
    - 빈 Postgres DB에서 실행 (Supabase DB에서 실행 금지)
  - 산출물: supabase/migrations/0002_submit_letter.sql
  - 완료 기준: anon·authenticated는 호출 실패, service_role은 성공, 제한 초과 시 거부
- [x] **S12** /api/letters를 submit_letter()로 교체 · 11/17(화)–11/18(수) · 선행: S11
  - 요청·응답 형식은 그대로라 WriteForm은 고칠 필요 없음. spec.md 4.4, 5.2.
  - 할 일
    - anon_id 쿠키 발급 (httpOnly)
    - client_hash 계산
    - 기존 개수 조회 + INSERT를 submit_letter() 1회 호출로 교체
  - 완료 기준: 브라우저 분당 5개, IP 분당 30개 제한 동작
- [x] **S3** 실서버 전체 흐름 확인 · 11/17(화)–11/19(목) · 선행: S2, S12
  - 할 일
    - 로그인 → 트리 생성
    - 친구 편지 작성 (submit_letter()로 저장되는지)
    - reveal_at 조작해 열람 확인 후 원복
    - 프론트엔드·클라이언트에 환경변수 전달 (비밀 키 제외)
  - 산출물: .env.local
  - 완료 기준: M1 통과
- [x] **S13** GitHub Actions CI · 11/18(수)–11/19(목) · 선행: S11
  - 할 일
    - lint · typecheck · build
    - Postgres 서비스 컨테이너에서 scripts/test-rls.sql
    - 실패하면 머지 금지
  - 산출물: .github/workflows/ci.yml
  - 완료 기준: M1 통과
### ~11/26 M2 반영·배포
- [x] **S4** 도메인·Vercel 배포·환경변수 · 11/19(목)–11/21(토) · 선행: S3
  - S16에서 만든 Vercel 프로젝트에 환경변수·도메인을 더해 실서버로 전환.
  - 할 일
    - 도메인 결정·구매 → Vercel 연결
    - 환경변수 (spec.md 1.1 표)
    - Supabase Redirect URL 추가
    - PR Preview 배포 확인
    - (선택) 카카오 공유용 Kakao Developers 도메인 등록
  - 산출물: 배포 URL
- [x] **S15** Vercel Analytics · (선택) Sentry · 11/21(토)–11/22(일) · 선행: S4
  - 인앱 브라우저 오류는 사용자가 신고해 주지 않으므로 Sentry가 있으면 좋음.
  - 할 일
    - Vercel Analytics 켜기
    - (선택) Sentry 연동 (instrumentation.ts)
    - Supabase 사용량·일시정지 상태 확인 (무료 플랜은 약 1주일 미사용 시 일시정지)
- [x] **S20** 0003 마이그레이션: 교수님 허락·하트·트리 색 · 11/22(일)–11/24(화) · 선행: S11
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). spec.md 4.6·4.7·5.3.
  - 할 일
    - trees.is_open·tree_color (select 권한·TREE_COLUMNS, 주인 update는 tree_color만), professor_likes
    - list_professors(), toggle_professor_like(), admin_set_tree_open(), admin_list_special_trees 반환 확장, submit_letter()가 닫힌 트리 거부
    - scripts/test-rls.sql: 비로그인 하트 실패, 1인 1하트, 누른 사람 비공개, 닫힌 트리 편지 실패, 일반 사용자가 is_open 못 바꿈
  - 산출물: supabase/migrations/0003_*.sql, test-rls.sql 케이스
  - 완료 기준: 빈 Postgres에서 RLS 테스트 통과
- [x] **S17** 0시 대비 조회 경량화 · 11/23(월)–11/25(수) · 선행: S12 ⭐
  - 트리 페이지 1회에 Supabase 호출이 약 7번, 홈은 get_stats()가 letters 전체를 4번 셈. spec.md 4.5.
  - 할 일
    - lib/data.ts의 getUser·getTreeBySlug를 React cache()로 감싸 요청 안 중복 제거
    - get_stats() 결과를 최대 60초 캐시 (홈만. 편지·장식 조회는 캐시 금지)
    - 미들웨어 getUser()가 매 요청 Auth 서버를 부르는 부담 확인, 줄일 방법 검토
    - letters 조회에 필요한 인덱스 확인 (tree_id, hidden)
  - 완료 기준: 트리 페이지 1회의 Supabase 호출 수가 줄어든 것을 로그로 확인, 데모·실서버 흐름 그대로 동작
- [x] **S21** 서버 액션·조회 함수 추가 · 11/24(화)–11/25(수) · 선행: S20
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). 데모 분기(데모 교수님 목록) 함께 추가.
  - 할 일
    - getProfessors, toggleProfessorLike, adminSetTreeOpen, adminUpdateSpecialTree, saveTreeStyle, getReportedLetters
    - getTreeBySlug의 닫힌 트리 처리
    - saveMyTree 이름 바꾸기 후 /me?toast=renamed
    - adminCreateSpecialTree를 허락 대기로 생성
  - 산출물: app/actions.ts·lib/data.ts 변경
  - 완료 기준: 데모·실서버 모두 동작, build·lint·typecheck 통과
### ~11/29 M3 베타
- [ ] **S7** 관리자·교수님 트리 준비 · 11/24(화)–11/27(금) · 선행: S4
  - 할 일
    - 관리자 계정 지정
    - 교수님 트리 생성
    - 초대 코드 전달
### ~12/1 오픈
- [ ] **S8** 베타 피드백 반영 · 11/29(일)–11/30(월) · 선행: T3
  - 할 일
    - 학교망·기숙사 와이파이 IP 공유 여부 확인 → 작성 제한 숫자 확정
    - 금칙어 보강
    - 도배가 생기면 Turnstile 추가 검토
### ~12/24 리허설
- [ ] **S18** 12/25 0시 부하 테스트 · 12/2(수)–12/7(월) · 선행: S17, C12, S4 ⭐
  - 실제 가입 트리 수로 목표 동시 접속을 정하고 0시 열람을 재현. 운영 DB의 실제 편지는 건드리지 않음.
  - 할 일
    - 목표 정하기: 가입 트리 수 × 0시 접속 비율 (오픈 후 첫 주 수치로)
    - 테스트용 Supabase 프로젝트에 같은 스키마 + 가짜 트리·편지 채우기
    - k6 등으로 로그인한 주인의 트리 열람 + 홈 방문을 동시에 재현
    - 오류율·p95·Supabase 연결 수·Vercel 함수 시간 기록
    - 무료 플랜 한도(Auth 요청·DB 연결·함수 실행)에 걸리는 지점 찾기
  - 산출물: 부하 테스트 결과 (목표 대비)
  - 완료 기준: 목표 동시 접속에서 오류율 1% 미만, p95 3초 이내. 아니면 S19에서 증설 결정
- [ ] **S19** 공개일 증설·장애 대응 준비 · 12/14(월)–12/18(금) · 선행: S18
  - S18 결과로 12/24~12/26 유료 플랜 여부와 비용 부담을 정하고, 당일 문제가 생겼을 때 할 일을 미리 적음. spec.md 6장.
  - 할 일
    - Supabase·Vercel 플랜 증설 여부·비용 결정 (필요하면 12/24 낮에 올리고 12/26에 내림)
    - 장애 시 안내 문구·공지 문안 준비
    - 당일 0시 대기 인원과 확인 순서 (S10)
  - 산출물: 공개일 대응 문서
  - 완료 기준: 증설 여부 결정, 당일 대응 순서를 팀이 공유
- [ ] **S9** 공개 리허설 · 12/24(목) · 선행: S19
  - 테스트 트리로 reveal_at을 당겨 열람 확인 후 원래 시각으로 복구.
### 이후
- [ ] **S10** 공개 모니터링 · 12/25(금)–12/26(토) · 선행: S9
  - 할 일
    - 접속량·오류 확인
    - 신고 처리

## 📱 클라이언트 · 람쥐썬더
> 트리 화면 인터랙션, 연출, 실기기 QA
### ~11/19 M1 시안·실서버
- [x] **C1** 인앱 브라우저 QA (인스타·카톡) · 11/13(금)–11/17(화) · 선행: S16
  - 대부분 인스타 링크로 들어오므로 가장 먼저.
  - 할 일
    - 링크 열기
    - 공유 버튼
    - 이미지 저장
    - navigator.share({ files }) 지원 여부 (iOS·Android)
    - 키보드가 입력창을 가리는지
  - 산출물: 이슈 목록 (client 라벨)
- [x] **C2** 실기기·성능 QA · 11/16(월)–11/19(목) · 선행: S16
  - 할 일
    - iOS Safari
    - Android Chrome
    - 저사양 폰 애니메이션 (전구·눈·흔들림)
- [x] **C3** 장식 많을 때 페이지 넘김 UX · 11/17(화)–11/19(목)
  - 한 화면에 18개, 넘으면 페이지 넘김.
### ~11/26 M2 반영·배포
- [x] **C5** 트리 일러스트·편지지 반영 · 11/20(금)–11/24(화) · 선행: D3, D5
  - 할 일
    - TreeScene에 단계별 일러스트
    - LetterModal 편지지·봉투
- [x] **C4** 장식 아이콘 SVG 반영 · 11/21(토)–11/24(화) · 선행: D1, D4
  - 이모지 → public/ornaments/<장식ID>.svg.
  - 할 일
    - findOrnament가 이미지 경로를 쓰도록 변경
    - 이모지 fallback 유지
  - 완료 기준: 40종 모두 표시
- [x] **C13** 편지 쓰기 2단계 화면·TreeScene treeColor prop · 11/22(일)–11/24(화)
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). WriteForm·TreeScene. 색 값은 D11 전까지 임시. spec.md 3장.
  - 할 일
    - 1단계 장식 선택 → 2단계 편지 작성
    - TreeScene에 treeColor prop
  - 산출물: WriteForm·TreeScene 변경
  - 완료 기준: 데모 모드 375px에서 2단계 흐름 동작
- [x] **C6** 포닉스 교체 · 11/23(월)–11/24(화) · 선행: D6
- [x] **C7** 스토리 이미지 저장 방식 개선 · 11/25(수)–11/26(목) · 선행: D9, C1
  - html-to-image 캡처는 유지하고, 인앱 브라우저에서 막히는 <a download> 대신 공유 시트로 넘김.
  - 할 일
    - navigator.share({ files })로 공유
    - 안 되면 이미지를 띄워 "길게 눌러 저장" 안내
    - TreeView의 captureRef 영역을 디자인대로 다듬기
  - 완료 기준: M2 통과
- [x] **C11** (선택) 카카오톡 공유 버튼 · 11/25(수)–11/26(목) · 선행: S4
  - M2 여유가 있을 때. 등록한 도메인에서만 동작.
  - 할 일
    - Kakao JS SDK (lib/kakao.ts)
    - 공유 카드에 OG 이미지 사용
### ~11/29 M3 베타
- [x] **C8** 편지 열기 연출 다듬기 · 11/26(목)–11/28(토) · 선행: C5
  - 할 일
    - 봉투 → 편지 전환
    - 여러 통 연속 읽기
- [x] **C12** 공개 순간 요청 흩기·자동 재시도 · 11/26(목)–11/28(토) ⭐
  - 0시 전에 열어 둔 화면이 모두 같은 순간 새로고침하지 않게. spec.md 4.5.
  - 할 일
    - 카운트다운이 0이 되면 주인은 0~30초, 방문자는 0~120초 무작위로 기다린 뒤 router.refresh() 한 번
    - 기다리는 동안 "편지를 꺼내는 중" 연출
    - 실패하면 2·4·8·16초 간격(각자 무작위 가감)으로 재시도, 끝내 실패하면 안내 문구
    - scripts/reveal-check.mjs로 확인 (데모 모드, NEXT_PUBLIC_REVEAL_AT을 몇 분 뒤로. ?dday=0은 처음부터 공개 상태라 이 동작을 볼 수 없음)
  - 완료 기준: 공개 순간 열어 둔 탭 여러 개가 서로 다른 시각에 요청하고, 서버 오류를 흉내 내면 재시도 후 열림
- [x] **C9** 접근성 · 11/27(금)–11/28(토)
  - 할 일
    - 버튼 포커스
    - aria-label
    - prefers-reduced-motion
### ~12/1 오픈
- [ ] **C10** 베타 버그 수정 · 11/29(일)–11/30(월) · 선행: T3

## 👥 공통 · 모두
> 베타, 공지, 운영
### ~11/19 M1 시안·실서버
- [ ] **T1** GitHub Issues 라벨 운영 시작 · 11/13(금)
  - 라벨: design / frontend / server / client
- [x] **T7** 기술 스택 확정 · 11/14(토)
  - 기존 코드 유지 + 출시 전 위험 3가지만 수정. spec.md 1.1.
  - 할 일
    - 스토리 이미지 저장 방식
    - 브라우저 ID + IP 작성 제한
    - submit_letter() 원자 처리
  - 산출물: spec.md 1.1, plan.md
- [x] **T8** 서버 담당자 정하기 · 11/15(일)
  - 프론트엔드와 서버를 나눴으므로 서버 담당자 별명을 정해 spec.md 2장과 이 타임라인 담당자 칸에 적기.
### ~11/26 M2 반영·배포
- [x] **T9** 교수님께 편지를 전하는 방법 결정 · 11/22(일)–11/24(화)
  - 와이어프레임 반영 (2026-11-21 추가, 일정은 제안). spec.md 6장.
  - 산출물: 결정 사항 (spec.md에 기록)
  - 완료 기준: 팀이 방법에 합의
### ~11/29 M3 베타
- [ ] **T2** 베타 테스터 모집 · 11/24(화)–11/28(토)
  - 할 일
    - 지인 10명
### ~12/1 오픈
- [ ] **T3** 베타 테스트 · 11/29(일)–11/30(월) · 선행: S4, C4, T2
  - 할 일
    - 트리 만들기
    - 편지 쓰기
    - 인앱 브라우저에서 공유
    - 학교망에서 작성 제한 확인
    - 입력창 포커스 링 (F5에 전달): 테스터 폰(인스타·카톡 인앱 포함)으로 교수님 검색창·트리 이름 입력창을 탭해서 노란 링이 거슬리는지 물어본다
    - 저사양 폰 애니메이션 (C2에서 넘김): 3년 넘은 보급형 안드로이드나 아이폰 8·SE급 폰을 가진 테스터에게 docs/qa-c2-device.md 2장 A·B 마지막 줄·E를 부탁하고, 결과를 같은 문서 "결과" 표에 적는다
  - 산출물: 버그 목록
  - 완료 기준: M3 통과
- [ ] **T4** 오픈 공지 · 12/1(화) · 선행: D10
  - 할 일
    - 인스타 게시물·스토리
### ~12/24 리허설
- [ ] **T5** 운영: 전구 점등·편지 수집 · 12/2(수)–12/23(수) · 선행: T4
  - 매일 전구가 하나씩 켜지는 기간. 신고·문의 대응.
### ~12/25 편지 공개
- [ ] **T6** 편지 공개 · 12/25(금) · 선행: S9
  - 12/25 0시 KST

<!-- timeline:end -->

## 타임라인에 아직 없는 작업

> 타임라인을 고칠 수 없는 사람·세션이 찾은 작업을 여기에 적고, 타임라인 편집 권한이 있는 사람이 번호를 붙여 옮깁니다. 옮긴 뒤에는 여기서 지웁니다.

- [x] **트리 제목 줄바꿈: 단어 중간에서 끊기지 않게 (2026-12-08, 브랜치 `task/title-keep-all`)** — 🖥 프론트엔드 찾음, `TreeView`·`WriteForm`은 📱 클라이언트 리뷰 필요. 실서버 교수님 트리 제목("OO 교수님께 드리는 트리")이 375·390px 폭에서 "트/리"로 갈림. 규칙은 `spec.md` 5.1 `/t/[slug]`. 번호를 붙여 타임라인으로 옮겨 주세요
  - [x] 트리 화면 `<h1>`·편지 쓰기 `<h1>`에 `break-keep` + 띄어쓰기 없는 긴 이름은 `overflow-wrap: anywhere`

- [ ] **S23 교수님 트리 비공개 요청 (2026-12-08, 브랜치 `task/S23-professor-requests`)** — 🛠 서버 (`ProfessorList`·`ProfessorRequestForm`·`AdminProfessorRequests`·`app/admin/page.tsx`·`app/professors/page.tsx`는 🖥 프론트엔드 리뷰). 팀 결정: 학생이 교수님 이름을 적어 요청(로그인, 12/16까지), 요청 수·이름은 관리자만. 규칙은 `spec.md` 3장 "학생 → 교수님" 5번·4.6·5.3 `0018`·6장
  - [x] `0018`: `app_config.request_until`, `professor_requests`·`professor_request_status`(RLS, RPC로만), `request_professor_tree`·`professor_requests_open`·`admin_list_professor_requests`·`admin_set_request_status`·`admin_delete_professor_request` · `test-rls.sql` 케이스 추가
  - [x] `/professors` 요청 카드(이름·학과 필수, 검색 결과가 없으면 이름 미리 채움), `/admin` "요청" 탭(이름 + 학과별 요청 수, 여쭤봄·거절·트리 만듦, 지우기) · 데모 375px 확인
  - [ ] 👤 운영 DB에 `0018` 적용 → 앱 배포 (`0017`(S22)과 순서 상관없음)
  - [ ] 👤 인스타·단톡 공지: "찾는 교수님이 없으면 요청해 주세요 (12/16까지)"
  - [ ] 👤 12/17부터 요청 많은 순으로 교수님께 여쭙기 → 허락하시면 트리 만들고 "트리 만듦" 표시

- [ ] **S22 교수님 열람에 학교 메일 인증 (2026-12-08, 브랜치 `task/S22-professor-email-login`)** — 🛠 서버 (`ReaderEmailLogin`·`TreeView`·`AdminCreateForm`·`AdminProfessorList`는 🖥 프론트엔드 리뷰). 팀 결정: 링크만으로는 편지가 열리지 않고 교수님 학교 메일 인증 필요, 관리자 열람은 유지. 규칙은 `spec.md` 4.6·5.3 `0017`·6장, 운영은 `docs/s7-professor-setup.md` 2-1장
  - [x] `0017`: `trees.reader_email`, `admin_set_reader_email`·`read_link_status`, `get_letters_by_read_key` 메일 확인, `admin_list_special_trees`에 메일 · `test-rls.sql` 케이스 추가
  - [x] 열람 화면 인증 카드(6자리 코드), 관리자 화면 메일 입력·요약 "메일 없음", 데모 확인 (375px)
  - [x] 👤 운영 DB에 `0017` 적용 → 앱 배포 (2026-12-08 적용, anon으로 `read_link_status` 동작·`reader_email` 조회 거부 확인)
  - [ ] 👤 Supabase: Email 로그인 켜기, 사용자 지정 SMTP, Magic Link·Confirm signup 템플릿에 `{{ .Token }}`
  - [ ] 👤 8분 트리에 교수님 메일 넣기, 운영진 메일로 인증 흐름 한 번 확인 후 되돌리기
  - [ ] 📱 실기기·인앱 브라우저(카톡·Gmail 앱)에서 코드 받기·입력 확인
- [x] **`/admin` 요청 지우기 삭제 (2026-12-08, 브랜치 `task/remove-reissue-link`)** — 🛠 서버 (`AdminProfessorRequests`·`app/admin/page.tsx`는 🖥 프론트엔드 리뷰). 사용자 결정: 요청 탭의 "요청 지우기 (장난·비속어)" 버튼과 서버 액션 `adminDeleteProfessorRequest`를 뺌, DB RPC는 `0018`에 남김. 규칙은 `spec.md` 2.3·4.6·5.1. 번호를 붙여 타임라인으로 옮겨 주세요
- [x] **교수님 열람 링크 다시 만들기 버튼 삭제 (2026-12-08, 브랜치 `task/remove-reissue-link`)** — 🖥 프론트엔드 (`components/AdminProfessorList.tsx`). 사용자 결정: `/admin` 교수님 목록에서 링크가 있으면 보기·복사만, 링크 교체는 SQL 편집기에서. 규칙은 `spec.md` 3장 "교수님 트리 (관리자)"·4.6, 운영 `docs/s7-professor-setup.md`. 번호를 붙여 타임라인으로 옮겨 주세요
- [x] **편지 쓰기 실명 안내 삭제 (2026-12-08, 브랜치 `task/remove-realname-notice`)** — 📱 클라이언트 (`components/WriteForm.tsx`). 사용자 결정: 닉네임 입력칸 아래 "다른 사람도 볼 수 있으니 실명은 쓰지 마세요." 문장을 빼고 "비워 두면 '익명의 산타'로 달려요."만 남김. 규칙은 `spec.md` 3장 친구 흐름 2/2·4.2 색 대비. 번호를 붙여 타임라인으로 옮겨 주세요
- [x] **홈 공개 뒤 문구 (2026-12-08, 브랜치 `task/home-reveal-copy`)** — 🖥 프론트엔드 (`app/page.tsx`). 베타 테스트(2026-12-07) 30번·발견 사항 4번: `/?dday=0`에서 "메리 크리스마스!" 아래 "편지는 12월 25일에 열려요."와 장식 🔒가 그대로. 공개 뒤에는 "편지가 열렸어요! 트리에서 읽어 보세요."로, 🔒·잠김 장식 이름은 공개 전에만. 규칙은 `spec.md` 5.1 `/`. 번호를 붙여 타임라인으로 옮겨 주세요
- [x] **편지 키워드 이스터에그 삭제 (2026-12-07, 브랜치 `task/remove-keyword-eggs`)** — 📱 클라이언트 (`app/t/[slug]/page.tsx` 한 줄은 🖥 프론트엔드 리뷰). 사용자 결정. 규칙은 `spec.md` 4.3. 번호를 붙여 타임라인으로 옮겨 주세요
  - [x] 종강·과제·학점·사랑해 키워드의 문구·폭죽·우는 장식·편지 카드 흔들림·A+ 별·하트를 모두 뺌 (`WriteForm`, `TreeView`·`TreeScene`의 `egg`·`crying`·`starMode`, `?egg=`, `lib/constants.ts` `KEYWORD_EGGS`, `globals.css` `.cry`·`.shake`)
  - [x] 고백 체크의 하트·문구, 기본 폭죽은 유지

- [ ] **내 트리 공유 버튼 정리: "인스타 스토리에 올리기"·공유 창 없애기 (2026-12-07, 브랜치 `task/story-button-label`)** — 🖥 프론트엔드 (`ShareButtons`·`LineIcon`, 람쥐썬더 리뷰 필요). 베타 점검에서 버튼이 "저장"만 하는 것처럼 읽힌다는 의견. 번호를 붙여 타임라인으로 옮겨 주세요. 규칙은 `spec.md` 3장
  - [x] 버튼 문구 "인스타 스토리에 올리기", 아이콘 카메라 → 인스타 모양(둥근 사각형·원·점) · 데모 375px에서 한 줄 확인
  - [x] "내 트리 링크 공유하기": 공유 창(링크 복사·카카오톡·인스타 DM — 키가 없으면 둘이 같은 공유 시트) 없애고 바로 휴대폰 공유 시트, 없으면 링크 복사 (`spec.md` 3장 F12). 카카오 카드 공유(C11)는 화면에서 뺌
  - [ ] 📱 실기기: 아이폰 Safari·안드로이드 Chrome·카톡·인스타 인앱 브라우저에서 공유하기 → 공유 시트가 뜨는지, 안 뜨는 곳은 "링크를 복사했어요"가 뜨고 실제로 붙여넣어지는지
  - [ ] 📱 실기기: 아이폰·안드로이드에서 버튼 문구가 한 줄인지, 누르면 공유 시트로 이어지는지
- [ ] **C8 후속: 편지 열기 연출 손질 (2026-12-07, 브랜치 `task/C8-letter-open-motion`)** — 📱 클라이언트. 번호를 붙여 타임라인으로 옮겨 주세요. 규칙은 `spec.md` 3장 트리 주인 5번·4.2 편지 창
  - [x] 닫힌 봉투를 누르거나 Enter·Space로만 편지가 열림 (자동 진행 없음, 봉투 바깥은 닫기), 전체적으로 느리게: 봉투 등장 0.4초 → (누름) 열린 봉투 0.5초 → 0.65초부터 편지지 0.6초 (`LetterModal.tsx`, `globals.css` 편지 창, 전/후 프레임 `docs/c8/`)
  - [ ] 👤 실기기·인앱 브라우저에서 봉투 누르기·속도 확인
- [ ] **배포 전 점검 (2026-12-07, 브랜치 `task/prelaunch-audit`)** — 🛠 서버 (민준 리뷰 필요: `lib/data.ts`·`app/actions.ts`·`app/api/letters/route.ts`·DB). 번호를 붙여 타임라인으로 옮겨 주세요. 규칙은 `spec.md` 5.2·5.3
  - [x] DB `0015`: 주소로 트리 열기 `get_tree_by_slug()` · `0016`: 학생 트리 목록 조회 막기 (리뷰 반영: 끊기는 시간이 없게 둘로 나눔) · `scripts/test-rls.sql` 케이스
  - [x] 보안 점검 후속: `get_ornaments` 닉네임 숨김(`0015`) · `/auth/signout` 같은 출처만
  - [ ] 👤 Vercel Firewall: `/api/letters`에 IP당 rate limit 규칙 · 공격 때 Attack Challenge Mode
  - [ ] 👤 Supabase Auth: Email provider는 켜 둔다 (S22 교수님 메일 인증에 필요 — 끄지 않는다) · 카카오 JS 키 도메인이 `postechtree.com`만인지 · Vercel 프로젝트 접근은 팀원만 (로그에 열람 키가 남음)
  - [x] `/api/letters` 다른 출처·JSON 아닌 요청 `403` · 이름·닉네임 글자 단위 자르기 · 금칙어 `죽어`·`꺼져` 뺌 · 실서버 빌드에 Supabase 변수 없으면 실패 · `X-Frame-Options: DENY`
  - [ ] 👤 배포 순서: 운영 DB에 `0015` 적용 → PR 머지·배포 확인 → `0016` 적용 (`0016`을 앱보다 먼저 적용하면 남의 학생 트리가 404. 앱을 되돌릴 땐 `0016` 머리의 되돌리기 SQL 먼저)
  - [x] 👤 Supabase → Auth → JWT Signing Keys가 비대칭(ECC/RSA)인지 확인 — 2026-12-07 ECC 확인
  - [ ] 👤 운영 DB에 `0013`·`0014` 적용 여부 (Vercel 로그에 `PGRST202`가 보이면 `0013` 빠짐) · Vercel Production에 `IP_HASH_SALT` 설정 여부

- [ ] **관리자 교수님 트리 화면 디자인 점검 후속 (2026-12-06, 보고서 [`docs/review-admin-professor.md`](./docs/review-admin-professor.md))** — 🖥 프론트엔드 · 📱 클라이언트 · 🛠 서버 · 🎨 디자인. 점검(코드 변경 없음)은 끝남. 어떤 항목을 고칠지 클라이언트·디자인 담당이 정한 뒤 번호를 붙여 타임라인으로 옮겨 주세요
  - [x] 점검·보고서·스크린샷 (`docs/review-admin-professor/`)
  - [x] **오픈 전** A1 "OO 교수님님" 중복 — 트리 화면 버튼·편지 쓰기 제목·페이지 제목 (📱 `TreeView`·`WriteForm`, 🖥 `app/t/[slug]/page.tsx`)
  - [x] **오픈 전** B1 관리자 교수님 목록 검색·요약(명 수·닫힘·링크 없음) (🖥)
  - [x] **오픈 전** B2 버튼 뒤 그 카드로 돌아오기·알림에 교수님 이름 — 화면에서 카드를 기억해 돌아옴(서버 변경 없음). 알림에 이름 넣기는 남김
  - [x] **오픈 전** B3 "트리 닫기"를 "트리 보기" 옆에서 카드 아래로·위험 버튼 모양 (🖥, 🎨)
  - [x] **오픈 전** D1 `spec.md` 3장 "교수님 트리 (관리자)"를 4.6과 맞추기 (문서)
  - [ ] 보통: B4 닫힌 카드 표시 · B5 카드 위계 D7 시안대로(이름 별빛하늘, 편지 수 큰 숫자, 크림 카드, 빨간 탭 밑줄) · B6 12px 보조 글씨 · B7 열람 키 가리기 · B8 안내문과 함께 복사 · C1 주인 이름 먼저·트리 이름 자동 채움 · D2 신고 탭 삭제 버튼 무게 (🖥, 🎨)
  - [x] A3 닫힌 트리에 남은 "허락을 기다리는 트리" 문구를 "닫힌 트리예요…"로 (📱 `TreeView`)
  - [ ] 낮음: A2 열람 화면 "나도 트리 만들기" · B9 반복 안내문 · B10 다시 만들기 알림 · B11 복사 버튼 44px · C2 설명 placeholder · C3 테마 이름 · C4 정보 수정 접기 · C5 오류 문구 · C6 만든 뒤 다음 단계 안내 · D3 노트북 2열 · D4 `docs/d8/README.md`

- [ ] **이스터에그 손질: 산타 썰매 그림·포닉스 빨간 배경 (2026-12-06, 브랜치 `task/easter-egg-sleigh-ponix-bg`)** — 📱 클라이언트 · 🎨 디자인. 번호를 붙여 타임라인으로 옮겨 주세요. 규칙은 `spec.md` 4.3, 4.2
  - [x] 별: 7연타 → 한 번 탭(지나가는 동안엔 반짝만), 이모지 `🦌🦌🛷🎅` → 그림 `public/tree/sleigh.webp`, "호호호" 화면 알림 삭제(스크린 리더 안내만), 가로 스크롤 없게 띠 안에서 이동
  - [x] 포닉스: 트리는 그대로, 트리 화면 배경을 빨간 그라데이션으로 (`TreeView`가 칠함, `TreeScene.onPonixRed`), 알림 없이 화면만, `aria-label` 수정, `tree-red.webp` 안 씀
  - [x] `scripts/perf-measure.mjs --egg star|ponix` (연출 중 측정)
  - [x] 🎨 썰매 그림: Adobe Firefly로 그리고 배경 제거한 투명 PNG → 960×320 WebP `public/tree/sleigh.webp`(47KB)
  - [ ] 🎨 Firefly 생성 이미지의 상업적 사용 조건 확인
  - [ ] 📱 실기기: 아이폰 Safari·카톡·인스타 인앱 브라우저에서 별 탭(썰매가 끊기지 않는지, 가로 스크롤 없는지)·포닉스 배경 전환
  - [ ] 👥 `public/tree/tree-red.webp`와 `scripts/bake-tree.mjs`의 굽기 줄을 지울지 정하기

- [ ] **본문 글꼴 가독성 (2026-12-06, 브랜치 `task/font-readability`)** — 🖥 프론트엔드 · 🎨 디자인 리뷰 · 👥 타임라인 편집 권한이 있는 사람이 번호를 붙여 옮김
  - [ ] Grandiflora One 유지, 기본 18px·본문 외곽선으로 굵게·편지 본문과 작은 글씨 키움 (spec.md 6장 글꼴 "가독성 보강")
  - [ ] 👤 실기기·인앱 브라우저에서 굵기·크기 확인 (T3)
- [ ] **전체 점검 후속 (2026-12-05, 브랜치 `task/audit-fixes`)** — 🛠 서버 · 🖥 프론트엔드 · 📱 클라이언트 (각 담당 리뷰 필요). 번호를 붙여 타임라인으로 옮겨 주세요
  - [x] DB `0013`: 숨긴 편지는 1000개 상한에서 제외 · 같은 편지 다시 보내기는 한 장(`letterId`) · 공개 전 신고 금지 · 관리자 RPC 테마 목록 (`scripts/test-rls.sql` 케이스 추가)
  - [x] `/api/letters`: 실서버에서 Supabase 설정이 빠지면 `503` · `WriteForm` 1000자 초과 안내 · `AdminCreateForm` 실패해도 입력 유지 · `getLetters` 숨긴 편지 제외
  - [x] 0시 부하·시계: `getIsRevealed` true 1분 기억 · 미들웨어 `getClaims()` · 공개 새로 고침 서버 시각 보정(`serverNow`)
  - [x] 스토리 이미지: 나무 그림을 못 받으면 저장하지 않음 · 편지·공유 창이 떠 있는 동안 뒤 화면 스크롤 막기
  - [ ] 👤 운영 DB에 `0013` 적용 (**앱 배포 전에**)
  - [ ] 👥 학교망 공인 IP 확인: 기숙사·연구실 두 곳에서 같은 IP로 나가는지. 같으면 IP 제한(분당 30·트리당 하루 200)을 올릴지 정한다 (`spec.md` 4.4)
  - [ ] 📱 실기기: 아이폰에서 편지 창 뒤 스크롤 막힘 · 한글로 1000자 끝까지 쓰기

- [ ] **버튼 딜레이 (2026-12-06, 브랜치 `task/button-delay`)** — 📱 클라이언트 · 🖥 프론트엔드 (와장창프론트엔드 리뷰: `app/layout.tsx`·`NavProgress.tsx`). 번호를 붙여 타임라인으로 옮겨 주세요. 규칙은 `spec.md` 4.2 "누름 반응"
  - [x] 원인: 화면 이동 링크(홈 → 내 트리 만들기·교수님 찾아보기, 트리 → 꾸며주기, 교수님 목록 → 꾸미러 가기, 편지 쓰기 → 트리로 등)는 다음 화면이 서버에서 올 때까지 아무 반응이 없었다 (데모 모드·CPU 4배 감속·서버 0.5초 지연에서 첫 반응 0.65~0.78초). 폼 버튼은 이미 "…하는 중" 표시가 있었다
  - [x] `NavProgress`(눌린 링크 표시 + 맨 위 진행 막대) · `touch-action: manipulation` · 편지 달기 뒤 0.6초 대기 없앰(안내 문구 있을 때만) · 스토리 이미지 라이브러리 미리 받기 · 측정 `scripts/tap-latency.mjs`
  - [ ] 👤 실서버 측정 — 2026-12-06 맥 터미널: `x-vercel-id`가 `icn1::icn1::…`(서울), 없는 트리 주소 첫 바이트 0.30·0.25·0.20초(첫 번째만 조금 느림, 콜드 스타트 크지 않음). 홈 0.17~0.24초, 실제 트리(방문자) 0.22~0.29초, 3번씩 3묶음 모두 고르게 — 서버는 원인이 아님. 남은 것: 어느 버튼·어떤 환경(아이폰/안드로이드, 인스타·카톡 인앱, 학교 와이파이)에서 느린지, 눌러도 반응이 없는지·화면 전환이 늦은지·처음 한 번만 느린지(콜드 스타트) — PR 본문의 측정 단계
  - [ ] 📱 실기기·인앱 브라우저: 링크를 누르면 바로 버튼이 흐려지고 맨 위 노란 막대가 보이는지, 뒤로 가기로 돌아왔을 때 표시가 남지 않는지

- [ ] **최적화 (2026-12-05, 브랜치 `task/perf-cleanup`, 전체 점검 후속 위에)** — 🛠 서버 · 🖥 프론트엔드 · 📱 클라이언트 (각 담당 리뷰 필요). 번호를 붙여 타임라인으로 옮겨 주세요
  - [x] 서버 함수 지역 `icn1`(`vercel.json`) · `public/` 그림 캐시 헤더 · 미들웨어가 정적 파일 건너뛰기
  - [x] `/professors` 60초 캐시 · 트리 페이지 Supabase 브라우저 코드 지연 로딩 · 주인 화면 요청 줄이기(편지로 장식, 동시에 받기) · `getUser`는 `getClaims` · `getIsRevealed` false 캐시
  - [x] DB `0014` (정책·함수 쿼리당 한 번, 통계 한 번에, 하트 집계 중단, 신고함 인덱스) · `scripts/test-rls.sql` 케이스
  - [x] OG 이미지 JPEG(730→148KB) · 장식·포닉스 SVG 메타데이터 제거(538→395KB, 픽셀 동일) · 안 쓰는 코드·파일 삭제(`screenshots/` 24MB 포함)
  - [ ] 👤 운영 DB에 `0014` 적용 (`0013` 다음, 앱 배포 전에)
  - [ ] 👤 배포 뒤 확인: ~~`curl -sI https://postechtree.com/` 의 `x-vercel-id`가 `::icn1-`로 끝나는지~~ (2026-12-06 확인: `icn1::icn1::…`, 서울) (아니면 Vercel `postech-tree` → Settings → Functions → Region이 `iad1`로 고정돼 있는지 보고 `icn1`로) · `curl -sI https://postechtree.com/tree/tree-green.webp` 에 `max-age=3600`
  - [ ] 👤 카카오 공유 디버거에서 `https://postechtree.com` 캐시 지우기 (OG 이미지 주소가 `.jpg`로 바뀜)

- [x] **S4 진행 상황 (2026-12-04, PR #53)** — 🛠 서버(민준). 2026-12-05 완료: 타임라인 S4 체크
  - [x] 전환 안내서 `docs/handoff-s4-deploy.md`, 결정 반영(도메인 `postechtree.com` · 실서버 Vercel 프로젝트 `postech-tree`에 연결, 데모 프로젝트는 QA용 유지 · 환경변수는 Production에만): `spec.md` 1.1·6장
  - [x] 👥 도메인: `postechtree.com` 가비아 구매 (2026-12-04), 대표 주소는 `www` 없음
  - [x] 👤 운영 DB 마이그레이션 (안내서 2번): 2026-12-04 적용 완료 (S4, `0005`~`0011` 순서대로, 확인 SQL 모두 OK)
  - [x] 👤 Supabase 로그인 설정 (안내서 4번 일부): Site URL `https://postechtree.com`, Redirect URLs에 `https://postechtree.com/**` 추가 (2026-12-04, `postech-tree.vercel.app/**`·`localhost:3000/**` 유지)
  - [x] 👤 Supabase 로그인 방법 점검 (안내서 4번): 카카오(이메일 없는 사용자 허용)·구글 켜짐, Callback URL 형태 확인 (2026-12-04)
  - [x] 👤 Vercel `postech-tree`(민준, 2026-12-04): 도메인 2개 추가(`www`는 307 리디렉션), `NEXT_PUBLIC_SITE_URL` = `https://postechtree.com`(Production), 재배포
  - [x] 👤 가비아 DNS: `@` A 레코드, `www` CNAME (2026-12-04). HTTPS 17:37 열림, `www` → `postechtree.com` 307, `/`·`/login`·`/professors` 200, 데모 안내 없음
  - [x] 👤 민준: `postech-tree`의 Git 연결을 포크 `J-Ion/decorate-my-trea`(main `a3e5156`, 11/26, 팀 main보다 23커밋 뒤)에서 팀 저장소 `kimking73/decorate-my-trea` main으로 바꾸기 — 지금 실서버는 C4·F11·F12·D3 색 등이 빠진 예전 코드 → 2026-12-05 확인: postechtree.com에 팀 main `dd02892`(#50, 12/04 17:39)까지 반영 (CSS·OG 이미지로 확인). 머지 뒤 자동 배포되는지는 다음 머지 때 확인
  - [x] 👤 민준: Supabase 변수 3개의 Preview 체크 빼기 (`spec.md` 1.1: 실서버 프로젝트 환경변수는 Production에만) — 민준이 작업했다고 알림 (2026-12-05). 결과 확인은 아래 PR Preview 항목에서
  - [x] 👤 전환 확인 (안내서 7번, 2026-12-05): 휴대폰에서 카카오 로그인 → 트리 만들기 → 공유 링크 `https://postechtree.com/t/…` → 로그인 안 한 브라우저에서 편지 달기 → 주인 화면에서 장식 보이고 본문은 안 열림, 모두 정상
  - [x] 👤 자동 배포 확인 (2026-12-05): PR #53 머지(19:27) 뒤 19:35에 `postechtree.com` 빌드가 바뀜 (Git 연결 정상), `/`·`/login`·`/professors` 200, 데모 안내 없음
  - [ ] 👤 PR Preview 확인 (안내서 6번, S4 완료와 별개로 남김): #53에는 Preview 배포가 생기지 않았다. Vercel `postech-tree` → Settings → Git에서 Preview 배포가 꺼져 있는지, Preview 변수에 Supabase 값이 없는지 화면으로 확인
- [x] **F12 트리 만들 때 색·테마까지, 내 트리 아래 정리·공유 창** — 🖥 프론트엔드 · 2026-12-03. 타임라인에 F12로 추가하고 완료 체크해 주세요. 규칙은 `spec.md` 3장 "내 트리 아래", 2.3 `/create`·`/me/style`, 5.1.
  - 트리 만들기(`/create`)·수정하기(`/me/style`)를 한 화면(`TreeForm`)으로: 이름 → 배경 + 트리 색 4가지 짝 + 미리보기. 예전 조합은 새로 고르지 않으면 그대로 둔다. `TreeStyleForm.tsx` 삭제
  - `saveMyTree`가 이름·색·테마를 함께 저장하고 짝이 맞는 값만 받음 (서버 파일 `app/actions.ts` — 민준 리뷰 필요). 수정하면 `/me?toast=saved`
  - 내 트리 아래: "✏️ 내 트리 수정하기" → [스토리용 이미지 저장 | 공유하기] → 관리자·로그아웃 작게. 공유 창: 링크 복사·카카오톡·인스타 DM (클라이언트 파일 `ShareButtons`·`TreeView` — 람쥐썬더 리뷰 필요)
- [x] **F11 홈 단순화·모든 화면 왼쪽 위 로고** — 🖥 프론트엔드 · 2026-12-03. 타임라인에 F11로 추가하고 완료 체크해 주세요. 규칙은 `spec.md` 5.1 `/`·공통 로고, 3장 홈 버튼.
  - 홈: 로고·로그인 → POSTECH CHRISTMAS → 설명 → D-N → 트리 → "내 트리 만들기/보러 가기"·"교수님 트리에 편지 달기" → 트리·편지·고백 숫자 (손그림 시안). 버튼을 숫자보다 위에 두어 375×812 첫 화면에 보임
  - `components/SiteLogo.tsx`: 모든 화면 왼쪽 위, 누르면 홈. 클라이언트 파일 `TreeView`·`WriteForm` 헤더도 바꿈 (람쥐썬더 리뷰 필요)
- [ ] **S7 남은 일 (2026-12-04, 브랜치 `task/S7-professor-trees`)** — 절차는 [`docs/s7-professor-setup.md`](./docs/s7-professor-setup.md). 화면 파일은 와장창프론트엔드, 서버 파일은 민준 리뷰 필요
  - [x] `0012`·RLS 테스트, 만들면 바로 열림, 하트 제거, `/professors` 이름순, 관리자 "트리 닫기"·"다시 열기", 절차서
  - [x] 👤 S4 마무리 (S7의 선행 작업) — 2026-12-04 사용자 확인. 타임라인에서 S4가 아직 미완료면 체크해 주세요
  - [x] 👤 운영 DB에 `0012` 적용 (SQL Editor, 2026-12-04 확인)
  - [ ] 👥 S7 PR(#49) 리뷰·머지·배포
  - [x] 👤 관리자 계정 지정 (2026-12-04)
  - [ ] 👤 허락 받은 교수님 트리 생성 · 열람 링크 전달 → 끝나면 타임라인 S7 완료 체크
  - [ ] 👥 타임라인 S7의 "초대 코드 전달"을 "열람 링크 전달"로 고치기 (T9 결정)
  - [ ] 🛠 (12/25 뒤) `list_professors()`가 하트 수(`like_count`·`liked_by_me`)를 더 돌려주지 않게 정리 — 운영 DB에 다시 적용 필요 (PR #49 리뷰)
  - [ ] 👥 타임라인 → `plan.md` 동기화: 타임라인은 D8이 완료인데 이 문서는 미완료다
- [ ] **D7 후속 (2026-12-03, PR #37)** — 타임라인에 번호를 붙여 옮겨 주세요
  - [x] 👥 `spec.md` 6장 "D7 시안에서 정할 것" 정하기 (글꼴 · 홈·내 트리 구성 · 교수님 트리 운영) — 2026-12-03 결정됨 (PR #42)
  - [x] 🛠 서버 · 🖥 프론트엔드: 허락 받은 교수님만 트리 만들기 (`spec.md` 4.6, 2026-12-03 확정) — F1에서 화면 반영 (2026-12-04), S7에서 DB `0012`로 마무리: `admin_create_special_tree`가 처음부터 열린 트리로 만들고, `list_professors`는 열린 트리만, `toggle_professor_like` 실행 권한 회수. `adminCreateSpecialTree`는 만든 뒤 `is_open`을 확인해 닫혀 있을 때만 연다 (PR #49 리뷰, 민준 리뷰 필요)
  - [x] 📱 클라이언트: 트리 위 장식 닉네임 숨기기 (`TreeScene`, `spec.md` 4.2 접근성 "이름"·"색 대비"). 버튼 터치 영역 44px 유지
  - [ ] 🛠 서버: 편지를 읽을 수 없는 사람에게 닉네임을 보내지 않기 (PR #41 리뷰) — `get_ornaments` RPC와 트리·편지 쓰기 페이지 props. 끝나면 `WriteForm` 닉네임 안내 문구도 다시 정하기
  - [x] 👤 아이폰 Safari·인앱 브라우저에서 스토리용 이미지 저장에 장식 SVG가 모두 나오는지 확인 (PR #41 리뷰) — C7 기기 확인에서 통과 (2026-12-05)
- [x] **D3 후속: 다시 그린 트리(PR #34)의 쌓인 눈에 입체감 (2026-12-02)** — 🎨 디자인. `docs/d3/re/`의 `lv2~4.svg` 눈 그룹과 `tree-*.svg` 바닥 눈에 `snow-3d` 필터(글리터 느낌의 성긴 점으로 그늘)를 걸고 `preview.png`를 다시 렌더링했다. 규칙은 `spec.md` 4.2 "트리 그림 파일". `public/tree/`로 옮길 때(C5) 필터째 WebP로 굽는다. 타임라인에 번호를 붙여 옮겨 주세요.
- [ ] **전체 코드 리뷰 후속 (2026-11-30, 브랜치 `fix/review-findings`)** — 🛠 서버 · 👥 타임라인 편집 권한이 있는 사람
  - [x] `0010_review_hardening.sql`: IP 기준 트리당 하루 200(베타에서 학교망 확인 후 확정) · 트리당 1000개 상한, 고백은 일반 트리만, 허락 대기 트리 장식은 주인·관리자만, `get_ornament_count`, `get_stats` 트리 수는 열린 트리만, 관리자 편지 수는 숨김 제외, `claim_tree`·`admin_set_claim_code` 실행 권한 회수, theme·tree_color id 제약 — `test-rls.sql` 통과
  - [x] 앱: `getLetters` 실패 throw, 공개 여부는 DB `is_revealed()` 기준, 공개 화면에서 편지가 없으면 다시 받기, `next` 공용 검사(`lib/safe-next.ts`), 서버 오류 로그, 공유·로그인 실패 안내, 확대 허용 등
  - [x] 👤 운영 DB에 `0010` 적용 (SQL Editor, 재실행 안전, `0009` 다음에). DB 먼저, 배포 나중: 적용 전 배포되면 홈 "받은 편지 수"가 0으로 보인다. `0002`·`0003`을 다시 돌렸으면 `0010`도 다시 (`submit_letter`가 예전 버전으로 돌아감) → 2026-12-04 적용 완료 (S4, `0005`~`0011` 순서대로, 확인 SQL 모두 OK)
  - [ ] 👥 **S9 공개 리허설 문구 고치기 (타임라인)**: `reveal_at`은 트리별이 아니라 전체에 하나다. 운영 DB에서 당기면 모든 트리 편지가 열리므로 **리허설은 테스트 Supabase 프로젝트(S18)에서만** 한다. 운영 DB의 `reveal_at`은 건드리지 않는다
- [ ] **D3 마무리 — 별·트리 색·배경 테마 확정 (2026-12-02, 브랜치 `task/D3-finish-colors`)** — 🎨 디자인 · 📱 클라이언트 · 🛠 서버(`0011`·`app/actions.ts` 민준 리뷰) · 🖥 프론트엔드(`TreeStyleForm` 리뷰). 기준은 spec.md 4.2 "다시 그린 원본"·4.7·5.3
  - [x] `docs/d3/re/star.svg` (PR #34 머지 뒤에 올라가 main 에 빠져 있던 맨 위 별), `docs/d3/re/README.md` 겹치는 순서·색 대응
  - [x] `lib/constants.ts`: 고를 수 있는 값은 그림 4색씩 — 트리 `green`·`beige`·`cream`·`gray`, 배경 `classic`(남색)·`forest`·`magenta`·`charcoal`. 예전 id 는 `retired` + `artAs`. 색 값은 그림에서 뽑음
  - [x] `/me/style`: 배경 + 트리 색 **4가지 짝** 중 하나를 고름, 예전 값은 안내 문구를 보여 줌, `saveTreeStyle`은 짝이 맞는 값만 저장
  - [x] `0011_theme_tree_color_ids.sql`: 테마·트리 색 id 제약에 새 id — `test-rls.sql` 통과 (빈 Postgres 16), 0010(PR #33) → 0011 순서 적용 확인
  - [x] 👤 운영 DB에 `0011` 적용 (SQL Editor, 재실행 안전). `0010` 다음에. `0010`(PR #33 최종본)과 테마·색 제약이 같아서 순서를 바꾸거나 다시 돌려도 새 색이 지워지지 않는다. 새 id가 없는 예전 `0010`을 적용했다면 최종본을 다시 적용한다 → 2026-12-04 적용 완료 (S4, `0005`~`0011` 순서대로, 확인 SQL 모두 OK)
  - [ ] C5에서: `docs/d3/re/` 원본을 `public/tree/` 레이어로 옮기기(WebP·전구 빼기·별 맨 위), 단계 표(spec.md 4.2) 정하기, 예전 id 는 `artAs` 그림으로

- [ ] **S15·S17 완료 — 타임라인에서 완료 체크 (2026-11-27, PR #24)** — 👥 타임라인 편집 권한이 있는 사람. 타임라인 블록 안은 다음 동기화 때 덮어써지므로 완료 기록은 여기에 둡니다. 타임라인에서 S15·S17을 체크하고 아래 내용을 설명에 옮긴 뒤 이 항목을 지워 주세요.
  - **S15**
    - Vercel Analytics: `@vercel/analytics` 설치, `components/WebAnalytics.tsx`를 `app/layout.tsx`에 넣고 Vercel 프로젝트의 Web Analytics를 켰다. QA 데모 배포(환경변수 없음)에서는 스크립트를 부르지 않는다. Preview 배포 방문은 수집된다(라이브러리가 NODE_ENV로 판단) — 대시보드에서 환경별로 나눠 본다.
    - `?key=` 미수집: 라이브러리는 검색어가 붙은 전체 주소를 보내므로, `beforeSend`가 검색어·해시를 지우는 것이 **유일한 보호 장치**다 (지우지 말 것, spec.md 4.5·4.6). referrer는 `beforeSend`가 다루지 않는다 — 키가 붙은 주소는 `referrer: no-referrer`로 막지만 이를 무시하는 오래된 인앱 웹뷰에서는 남을 수 있다 (spec.md 4.6 한계).
    - Sentry: **붙이지 않는다**. 남은 기간에 DSN·소스맵·개인정보(편지 내용이 오류 문맥에 실리지 않게) 설정까지 할 여유가 없고, 오류는 `app/error.tsx`와 Vercel 함수 로그로 본다.
    - Supabase 상태 2026-11-27 확인: 프로젝트 `uzzcklykbqqekcgmjwtu` 정상 가동(`/auth/v1/health` 200, `get_stats()` 200, `reveal_at` 2026-12-24T15:00Z = 12/25 00:00 KST), `trees` 0건·`letters` 0건.
  - **S17**
    - `getUser`·`getTreeBySlug` React `cache()` — `main`에 이미 있음(`4d0f1be`, 2026-11-16).
    - `get_stats()`·`getRevealAt()` 60초 캐시 — `main`에 있음: `lib/data.ts` `sharedCache`(서버 인스턴스 메모리, 실패는 캐시하지 않음). 편지·장식은 매번 조회.
    - 미들웨어: 세션 쿠키가 없는 방문자는 Auth 서버를 부르지 않고, matcher에서 `_next/*`·`api/`·이미지를 뺐다 — `main`에 있음.
    - 인덱스: `0008_letters_visible_index.sql`로 `letters_visible_tree_idx (tree_id, created_at) where not hidden` 추가 (운영 DB 적용). `not hidden` 조건이 있는 `get_ornaments()`·`get_letters_by_read_key()`용이다. 주인 화면의 RLS 조회는 조건이 `not hidden`을 항상 포함하지 않아 이 인덱스를 못 쓸 수 있다 — 운영 DB에서 `EXPLAIN`으로 확인 필요.
    - 계측(S17 부분만 뺀 빌드와 비교, 요청별 Supabase HTTP 호출 수): 홈 `/` 5회 연속 = 전 2·2·2·2·2 / 후 2·0·0·0·0, `/t/<없는 트리>`·`/professors`는 1회 그대로. 데모 `/t/demo` 200, lint·typecheck·build 통과.
- [ ] **S21 진행 상황 (2026-11-25, PR #17 머지 `7776c1b`)** — 🛠 서버(민준). S21은 아직 완료 체크하지 않는다 (아래 남은 일). 타임라인 S21 설명에 반영해 주세요.
  - [x] `getProfessors`·`toggleProfessorLike`·`adminSetTreeOpen`·`saveTreeStyle`·`getReportedLetters`, `saveMyTree` 뒤 `/me?toast=renamed`
  - [x] `getTreeBySlug`의 닫힌 트리 처리 — 허락 대기 트리는 주인·관리자만, 닫힌 트리는 "편지 쓰기" 버튼 숨김·`/t/[slug]/write` 404
  - [x] `adminCreateSpecialTree` → `admin_create_special_tree` RPC로 허락 대기(`is_open = false`) 생성, 테마·학과 id 검사
  - [x] `0006`: 칠판 테마 check 제약 `trees_chalkboard_professor_only`, `trees` SELECT 정책(허락 대기 특별 트리는 주인·관리자만), `list_professors()` slug 숨김, `admin_set_tree_open()` 일반 트리 거부 — `test-rls.sql` 통과(CI)
  - [x] 홈이 내 트리 조회 실패에도 뜬다 (spec.md 2.3)
  - [x] `adminUpdateSpecialTree`(교수님 트리 정보 수정) — `0007` `admin_update_special_tree()` RPC, `/admin` 목록의 "정보 수정" 펼침 폼(`AdminEditForm`), `scripts/test-rls.sql` 추가. 주소(`slug`)는 바꾸지 않는다 (열람 링크가 `/t/<slug>?key=…`)
  - [x] 👤 운영 DB에 **최신** `0006` 적용 (SQL Editor, 재실행 안전). 리뷰 수정으로 파일이 바뀌었으니 예전 버전을 적용했어도 다시 실행. 적용 전 배포되면 "교수님 트리 만들기"가 실패한다 → 2026-11-27 적용 완료 (테마·학과 id 검사)
  - [x] 👤 운영 DB에 `0007` 적용 (SQL Editor, 재실행 안전, `0006` 다음에). 적용 전 배포되면 `/admin`의 "정보 수정" 저장이 모두 실패한다. spec.md 머리말에는 적용했다고 되어 있으니, SQL Editor에서 `select proname from pg_proc where proname = 'admin_update_special_tree';`로 확인하고 체크 → 2026-12-04 적용 완료 (S4, `0005`~`0011` 순서대로, 확인 SQL 모두 OK)
  - [x] 👥 결정 (2026-12-03: **허용**, RLS 그대로, spec.md 6장): 교수님 트리를 만든 관리자가 주인(`owner_id`)이 되어 12/25 이후 교수님 편지를 읽을 수 있음 — 허용할지 (PR #17 코멘트). 막으려면 시스템 주인 또는 `kind <> 'user'`는 주인 열람 금지. **S7(교수님 트리 준비) 전에** 정한다
  - [ ] RLS의 `public.is_admin()`을 `(select public.is_admin())`로 감싸 한 번만 계산 (S18 부하 테스트 때)
- [ ] **학과 목록 정리 (D4, 2026-11-29)** — 🖥 프론트엔드 또는 📱 클라이언트 (`lib/constants.ts` `DEPARTMENTS`). 장식 그림은 `public/ornaments/`에 준비됨.
  - [x] 추가 (id는 추가만, 장식 그림 있음): `hss` 인문사회학부, `gift` 친환경소재대학원, `gsit` 정보통신대학원 — D4 PR에서 반영
  - [x] `0009`: 관리자 교수님 트리 만들기·정보 수정 RPC의 학과 id 목록에 3개 추가, `scripts/test-rls.sql` 케이스 추가 (PR #30 리뷰)
  - [x] 👤 운영 DB에 `0009` 적용 (SQL Editor, 재실행 안전, `0007` 다음에). 적용 전 배포되면 새 학과 3개로 교수님 트리를 만들거나 고칠 때 "학과를 다시 골라 주세요."로 실패한다 → 2026-12-04 적용 완료 (S4, `0005`~`0011` 순서대로, 확인 SQL 모두 OK)
  - `ai`의 이름 확인: 지금 "인공지능학과"인데 로고는 인공지능대학원(GSAI)
  - `cite`의 이름 확인: 지금 "융합생명공학부"인데 로고는 CiTE(창의IT융합공학과), 사용자는 "의공학과"라고 함 → 학과 이름 확정 후 `name`만 고친다 (id 유지)

> **T9 완료 후보** — T9(교수님께 편지를 전하는 방법 결정)의 결정은 "비밀 열람 링크"(spec.md 3장 교수님 트리, 4.6, 6장 결정됨). 아래 세 작업은 그 결정의 구현이며 브랜치 `task/T9-professor-read-link`에서 코드는 끝났습니다. 타임라인에 번호(S·F·C)를 붙여 옮기고, 팀이 방법에 합의했으면 타임라인에서 T9를 완료 체크해 주세요.

- [ ] **교수님 열람 링크 — DB·서버 (T9 완료 후보)** — 🛠 서버(민준 리뷰). spec.md 4.6 · 5.3
  - [x] `supabase/migrations/0005_professor_read_link.sql`: `trees.read_key`(컬럼 권한 숨김), `admin_issue_read_key`·`check_read_key`·`get_letters_by_read_key`, `admin_list_special_trees`에 `read_key`
  - [x] `scripts/test-rls.sql`: 공개 전 0건, 틀린·이전·빈·null 키 0건, 공개 후 맞는 키만(숨김 제외), 닫힌 트리 0건, 일반 유저·anon `read_key` 못 읽음·못 씀, 비관리자 발급 실패 — 빈 로컬 Postgres 16에서 통과
  - [x] `lib/data.ts` `getLettersByReadKey()`·`AdminTreeRow.read_key`, `app/actions.ts` `adminIssueReadLink` (데모: `/t/prof-demo?key=demo`만)
  - [x] 👤 운영 DB에 `0005` 적용 (SQL Editor, **이 PR을 배포하기 전에** — 없으면 `?key=` 주소가 오류 화면, 링크 만들기 실패) 후 실서버에서 링크 발급·열람 확인. 0003을 다시 돌렸다면 0005도 다시 돌린다 (0003이 `admin_list_special_trees`를 0005 이전 모양으로 되돌림) → 2026-12-04 적용 완료 (S4, `0005`~`0011` 순서대로, 확인 SQL 모두 OK). 실서버 링크 발급·열람 확인은 S4 전환 확인(안내서 7번) 때
  - [x] 관측 도구(S15)를 붙일 때 `?key=`가 수집되지 않게 — 2026-11-27: `components/WebAnalytics.tsx`가 경로만 보내고 검색어를 지운다 (spec.md 4.5·4.6)
- [ ] **교수님 열람 링크 — 관리자 화면 (T9 완료 후보)** — 🖥 프론트엔드(와장창프론트엔드 리뷰)
  - [x] `/admin` 교수님 목록: "열람 링크 만들기 / 링크 다시 만들기"(확인 창) + `ReadLinkBox`(링크 보기·복사) + "다시 만들면 이전 링크는 못 써요" 안내
  - [x] `/t/[slug]` page: `?key=` 분기, 키가 붙은 주소 `robots: noindex, nofollow`·`referrer: no-referrer`, OG url에 키 없음
  - [ ] 👤 디자인 반영(D7) 때 관리자 카드 배치 확인
- [ ] **교수님 열람 링크 — 열람 화면 (T9 완료 후보)** — 📱 클라이언트
  - [x] `TreeView` `reader` prop: 공개 전 잠금·카운트다운, 공개 후 장식 눌러 편지(고백 라벨 포함), 신고·공유·주인 메뉴 없음, 0시 새로고침 대기 30초(주인과 같음)
  - [ ] 👤 실기기·인앱 브라우저(카톡·메일 앱)에서 링크 열기 확인 (C1과 함께)

- [ ] **트리 넘김(C3) 실기기 QA** — C1(인앱 브라우저)·C2(실기기) 할 일에 추가해 주세요. 규칙은 `spec.md` 5.1 "트리 넘김". C3는 데모 모드 375px 헤드리스 Chromium에서만 확인했습니다.
  - 준비: 데모 배포(또는 `npm run dev`)에서 `/t/demo?fill=60` — 장식 60개, 트리 4개. `&added=1`을 붙이면 편지를 막 달고 온 상태. (`?fill=`은 데모 모드에서만 동작)
  - 확인할 환경: 인스타 인앱(iOS·Android), 카톡 인앱(iOS·Android), iOS Safari, Android Chrome
  - 확인 항목
    - 트리 위에서 좌우로 밀면 다음/이전 트리로 넘어가는지, 세로 스크롤은 그대로 되는지
    - 화면 왼쪽 가장자리에서 시작한 스와이프가 브라우저 "뒤로 가기"와 겹쳐 페이지를 벗어나지 않는지 (특히 iOS 인앱). 겹치면 ◀ ▶ 버튼으로는 넘어가는지
    - 스와이프 끝이 장식 위일 때 장식이 눌린 것으로 처리되지 않는지 (잠금 안내 토스트·편지 모달이 뜨면 안 됨)
    - 처음 / ◀ / ▶ / 최신 버튼이 손가락으로 누르기 충분한지, 작은 화면(320px 폭)에서 한 줄에 들어가는지
    - 2번째 이후 트리에서 "스토리용 이미지 저장"을 누르면 보고 있는 트리가 그대로 저장되는지 (장식이 반투명하게 찍히거나 넘기는 중간 상태가 찍히지 않는지)
    - `&added=1`: 마지막 트리가 열리고 새 장식이 pop-in 되는지
    - 저사양 폰에서 넘길 때 끊김이 없는지, "동작 줄이기"(iOS)·"애니메이션 삭제"(Android)를 켜면 장식이 바로 바뀌는지
    - VoiceOver·TalkBack에서 "이전 트리"/"다음 트리" 버튼과 "트리 4개 중 2번째 트리" 안내가 읽히는지
  - 산출물: 문제가 있으면 이슈로 등록 (client 라벨, 제목에 "C3 트리 넘김"). 고칠 파일은 `components/TreeView.tsx`(스와이프 기준 `SWIPE_MIN`, 버튼), `components/TreeScene.tsx`(`.orn-page`), `app/globals.css`(`page-in-k`)

- [x] **데모 주인 화면 미리보기 (`?owner=1`, C1 지원)** — 📱 클라이언트. 타임라인에 번호를 붙여 옮겨 주세요 (C1의 선행 작업). 규칙은 `spec.md` 4.2.
  - 데모 모드(`demoMode`)에서만 `/t/demo?owner=1`이면 주인 화면(공유 버튼·스토리용 이미지 저장·내 페이지)을 그린다. Supabase가 설정된 서버에서는 무시.
  - 고친 파일: `app/t/[slug]/page.tsx`(프론트엔드 소유 — 와장창프론트엔드 리뷰 필요), `components/TreeView.tsx`, `lib/data.ts`(서버 소유 — 민준 리뷰 필요)
  - 공개 후(`?owner=1&dday=0`)에는 장식을 누르면 가짜 데모 편지가 열린다 (세 번째 장식이 고백 편지). 데모 `getLetters()`를 고쳤으므로 `lib/data.ts`(서버 소유 — 민준 리뷰 필요)도 포함. `?fill=`로 복제된 장식은 편지가 없어 열리지 않는다.

- [x] **토스트가 바로 사라지거나 안 사라지는 문제 고치기** — 📱 클라이언트 (파일은 🖥 프론트엔드 소유 — 와장창프론트엔드 리뷰 필요). 타임라인에 번호를 붙여 옮겨 주세요. 규칙은 `spec.md` 5.1 공통 상태 "화면 아래 짧은 알림".
  - 원인: `Toast.tsx`의 2.5초 타이머가 `[message, clearQuery]` effect에 묶여 있어, 알림이 뜬 뒤 `message`가 null로 바뀌면 cleanup이 타이머를 지우고 새 effect는 `if (!message) return`으로 끝나 다시 걸지 않았다 → 알림이 영영 남음(임시 확인 페이지에서 재현, 5초 뒤에도 표시). 같은 문구를 연달아 띄우면 다시 뜨지 않음(`/professors` 하트 오류 두 번째부터 안 보임).
  - 고친 것: 받은 문구를 Toast 상태로 붙잡고 타이머는 보여 준 알림에만 묶음, 같은 문구는 `seq`로 다시 표시, `?toast=` 주소 정리는 표시 직후 한 번. `ProfessorList.tsx`의 `setToast(null); setTimeout(…, 0)` 꼼수를 `seq`로 교체.
  - 고친 파일: `components/Toast.tsx`, `components/ProfessorList.tsx` (둘 다 프론트엔드 소유)
  - 남은 확인: 인스타·카톡 인앱 브라우저에서 `/me?toast=renamed` 알림이 2.5초 보이는지 (C1에서). 헤드리스 Chromium에서는 "0.1~0.3초 만에 꺼짐"이 고치기 전에도 재현되지 않았다.

- [ ] **타임라인 S20 설명 고치기 (PR #1 리뷰 반영분)** — 칠판 테마 check 제약은 S20(`0003`)이 아니라 S21(`0006`)에서 들어갔다. 아래 "추가"의 제약 항목은 S21에 적어 주세요. — 👥 타임라인 편집 권한이 있는 사람. 와이어프레임 작업은 번호(S20·S21·F6·F7·F8·C13·D11·T9)를 받아 위 목록으로 옮겼지만, 타임라인의 S20 할 일은 #1 리뷰 전 문구라 아래처럼 고쳐 주세요. 기준은 `spec.md` 4.7·5.3.
  - "주인 update는 tree_color만" → "주인 update 권한에 `tree_color` 추가 — 기존 `theme` 유지, `is_open`은 제외" (그대로 구현하면 `/me/style` 테마 저장이 실패)
  - 추가: 기존 교수님 트리 `is_open = false`로 닫기, 칠판 테마 check 제약 `trees_chalkboard_professor_only`(일반 트리 금지)
  - `test-rls.sql`에 추가: 일반 트리 주인이 `theme = 'chalkboard'`로 직접 update 실패, 주인이 `theme`·`tree_color` 바꾸기 성공
  - 고친 뒤 `sync-plan.mjs`로 다시 만들고 이 항목을 지운다

- [ ] **T9 완료 체크 · 운영 작업 2개 추가 (2026-11-21)** — 👥 타임라인 편집 권한이 있는 사람. 결정 내용은 `spec.md` 3장 "교수님 트리"·4.6·6장 "결정됨". 구현 작업 3개는 위 "T9 완료 후보" 항목. 타임라인을 고친 뒤 `sync-plan.mjs`로 다시 만들고 이 항목을 지운다.
  - **T9 완료 체크** (결정: 로그인 없는 비밀 열람 링크. 초대 코드·특별 트리는 쓰지 않음)
  - 새 운영 작업
    - 👥 교수님께 열람 링크 전달 · 12월 초 (교수님께만 직접, 잘못 보내면 다시 만들어 이전 링크 무효화)
    - 👥 12/25 교수님 열람 확인 · 12/25 (링크로 편지가 보이는지)

- [x] **데모 모드에서 "트리에 달기"가 404 (PR #14 리뷰에서 발견)** — 🛠 서버(민준). 타임라인에 번호를 붙여 옮겨 주세요. 약 5분.
  - 위치: `app/api/letters/route.ts` — 트리 id 형식 검사 `UUID.test(treeId)`(55줄)가 데모 분기 `if (!isConfigured)`(62줄)보다 먼저 와서, 데모 트리 id `"demo"`·`"prof-demo"`가 404로 거절된다. S12(#9)부터.
  - 고치기: 데모 분기를 id 검사보다 앞으로 옮기거나, 데모 모드에서는 데모 트리 id를 허용한다. 실서버(`isConfigured`)의 검사 순서는 그대로.
  - 확인: 데모 모드 `/t/demo/write`에서 "트리에 달기" → `/t/demo?added=1`로 돌아오는지
