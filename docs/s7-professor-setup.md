# S7 관리자·교수님 트리 준비 (운영 절차)

사람이 Supabase SQL Editor와 배포된 사이트에서 하는 일이다. 규칙은 `spec.md` 3장 "교수님 트리"·4.6.
**실제 교수님 이름·이메일·열람 링크(키)는 이 저장소, 이슈, PR에 적지 않는다.**

## 0. 시작하기 전
- [ ] S4 완료: 실서버 배포 주소가 있고 `NEXT_PUBLIC_SITE_URL`이 그 주소다 (열람 링크 주소에 쓰인다. 주소가 나중에 바뀌면 링크를 다시 복사해 보낸다)
- [ ] 교수님께 허락을 받았다. 허락 전에는 트리를 만들지 않는다

## 1. 운영 DB 마이그레이션
SQL Editor에서 실행한다. 읽기만 하는 확인이다.
```sql
select
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'trees' and column_name = 'read_key') as m0005,
  exists (select 1 from pg_constraint where conname = 'trees_chalkboard_professor_only') as m0006,
  exists (select 1 from pg_proc where proname = 'admin_update_special_tree') as m0007,
  exists (select 1 from pg_indexes where indexname = 'letters_visible_tree_idx') as m0008,
  exists (select 1 from pg_proc where proname = 'admin_update_special_tree' and prosrc like '%gsit%') as m0009,
  exists (select 1 from pg_proc where proname = 'get_ornament_count') as m0010,
  exists (select 1 from pg_constraint where conname = 'trees_theme_known' and pg_get_constraintdef(oid) like '%magenta%') as m0011,
  exists (select 1 from pg_proc where proname = 'list_professors' and prosrc like '%and t.is_open%') as m0012,
  exists (select 1 from pg_proc where proname = 'read_link_status') as m0017;
```
- [ ] `false`인 것 중 **가장 작은 번호부터 `0012`까지** 순서대로 모두 실행한다. `m0017`이 `false`면 `0013`~`0016`이 적용돼 있는지 확인한 뒤 `0017`을 실행한다 (교수님 메일 인증, S22). **`0017`을 먼저 적용하고 앱을 배포한다** (`supabase/migrations/`, 모두 재실행 안전). `0003`은 다시 돌리지 않는다 — 교수님 트리를 모두 닫는다
- [ ] `0010` 최종본에는 새 색 id가 들어 있어 `m0011`은 `0010`만 적용해도 `true`다. `0011` 적용이 확실하지 않으면 한 번 더 실행한다
- [ ] `0012`를 먼저 적용하고 앱을 배포한다(S7 PR 머지). `0012`가 없는 DB에서도 앱이 만든 뒤 트리를 열어 준다. 그래도 "열지 못했어요"가 뜨면 목록에서 "다시 열기"를 누른다
- [ ] 위 확인을 다시 실행해 모두 `true`

## 2. 관리자 계정 지정
관리자는 교수님 트리의 주인이 되고 12/25 0시 이후 그 편지를 읽을 수 있다 (허용하기로 결정, `spec.md` 6장). 꼭 필요한 사람만 지정한다.

1. 지정할 사람이 배포된 사이트에서 한 번 로그인한다 (프로필이 만들어진다)
2. 사용자 id를 찾는다. 카카오 계정은 이메일이 없을 수 있어 이름·가입 시각으로 확인한다
   ```sql
   select u.id, u.email, p.display_name, u.raw_app_meta_data ->> 'provider' as provider, u.created_at, p.is_admin
   from auth.users u join public.profiles p on p.id = u.id
   order by u.created_at desc limit 20;
   ```
3. 지정한다 (결과가 정확히 1행인지 본다)
   ```sql
   update public.profiles set is_admin = true where id = '<사용자 id>' returning id, display_name, is_admin;
   ```
4. 확인: 그 계정으로 `/admin`이 열리고, 다른 계정은 "관리자만 볼 수 있어요"
   ```sql
   select id, display_name from public.profiles where is_admin;
   ```
- 해제: 위 `update`에서 `is_admin = false`. 이미 만든 교수님 트리의 주인은 그대로다

## 2-1. 교수님 메일 인증 준비 (S22, Supabase 대시보드)
열람 링크만으로는 편지가 열리지 않는다. 교수님이 링크를 열고 **트리에 저장한 학교 메일로 6자리 코드 인증**을 해야 12/25 0시 이후 편지가 보인다 (`spec.md` 4.6). 관리자(트리 주인)는 지금처럼 읽을 수 있다.
1. Authentication → Sign In / Providers → **Email** 켜기 (비밀번호 로그인은 쓰지 않는다)
2. Authentication → Emails → **SMTP Settings**에서 사용자 지정 SMTP 연결 (기본 메일 서버는 프로젝트 팀원 주소로만 보내고 시간당 몇 통뿐이다). 보내는 주소는 사이트 도메인 주소를 권장 (스팸함에 덜 간다)
3. Authentication → Emails → Templates의 **Magic Link**와 **Confirm signup**에 코드를 넣는다. 예:
   ```html
   <h2>포스텍 트리 인증 코드</h2>
   <p>아래 6자리 코드를 열람 화면에 입력해 주세요.</p>
   <p style="font-size:24px;font-weight:bold;letter-spacing:4px">{{ .Token }}</p>
   ```
4. 확인: 운영진 메일을 한 교수님 트리에 잠깐 넣고, 시크릿 창에서 열람 링크 → 코드 받기 → 입력 → "편지는 12월 25일 0시에 열려요"가 나오는지 본다. **끝나면 교수님 메일로 되돌린다** (운영진 메일이 남아 있으면 그 사람이 편지를 읽을 수 있다)

## 3. 교수님 트리 만들기
1. `/admin` → "교수님 트리 만들기": 트리 이름, 주인 이름(예: "OO 교수님"), 설명, 테마(칠판), 학과, **교수님 학교 메일**. 이미 만든 트리는 "교수님 목록" 카드의 "교수님 학교 메일 (열람 인증)"에 넣고 저장한다. 요약의 "메일 없음"이 0이어야 한다
2. 만들면 **바로 열려** `/professors`에 보인다. 이름·학과를 확인하고 틀리면 "정보 수정" (주소는 바뀌지 않는다)
3. 로그아웃한 휴대폰에서 `/professors` → "트리 꾸미러 가기"가 열리는지만 본다. 테스트 편지는 달지 않는다 (공개 전에는 화면에서 지울 수 없고 교수님께 그대로 전달된다)

## 4. 열람 링크 전달 (초대 코드 대신)
1. `/admin` → "교수님 목록" → "열람 링크 만들기" → 복사
2. 로그인하지 않은 브라우저에서 링크를 열어 잠금·카운트다운 화면과 "학교 메일로 인증" 카드가 나오는지 확인한다 (코드는 받지 않는다 — 교수님 메일로 간다)
3. 교수님께만 메일이나 개인 메시지로 보낸다. 단체방·공유 문서에 올리지 않는다
4. 잘못 보냈거나 새어 나갔으면 운영진(개발 담당)에게 알린다. `/admin`에는 "링크 다시 만들기" 버튼이 없고(2026-12-08), 링크 교체는 운영진이 Supabase SQL 편집기에서 한다. `admin_issue_read_key`는 로그인한 관리자만 부를 수 있어 SQL 편집기에서는 `not allowed`가 나므로, 같은 방식으로 키를 직접 바꾼다. 이전 링크는 바로 못 쓰게 되니 `/admin`에서 새 링크를 복사해 다시 보낸다
   ```sql
   update public.trees set read_key = replace(gen_random_uuid()::text, '-', '')
   where slug = '<트리 주소>' and kind = 'professor';
   ```
5. 12/25 0시 이후 교수님이 편지를 읽을 수 있는지 확인한다 (운영진은 편지를 열지 않고, 교수님께 인증이 잘 됐는지만 여쭌다)

문안 예시:
> 교수님, 안녕하세요. 포스텍 트리입니다. 허락해 주신 덕분에 학생들이 익명으로 감사 편지를 남길 수 있는 트리를 열었습니다.
> 아래 링크를 여신 뒤 이 메일 주소로 인증하시면 12월 25일 0시부터 편지를 읽으실 수 있습니다. 인증 코드는 이 메일로 보내 드리며, 미리 인증해 두셔도 됩니다. 교수님 메일로 인증해야만 편지가 열리니 운영진도 편지를 볼 수 없습니다.
> <열람 링크>
> 원하지 않으시면 언제든 알려 주세요. 바로 트리를 닫겠습니다.

## 5. 허락 철회
- `/admin` → "교수님 목록" → "트리 닫기". 목록에서 빠지고, 새 편지를 받지 않으며, 열람 링크도 편지를 보여 주지 않는다. 편지는 지워지지 않는다
- 다시 허락을 받으면 "다시 열기". 편지와 열람 링크가 그대로 살아난다

## 끝나면
- [ ] 관리자 지정, 트리 생성, 열람 링크 전달이 모두 끝나면 타임라인에서 S7 완료 체크
