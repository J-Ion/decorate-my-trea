# 포스텍 트리 — 제품 스펙

> 마지막 갱신: 2026-12-08 (트리 제목 줄바꿈 — 트리 화면·편지 쓰기 제목은 단어 단위로 줄을 바꿈(`break-keep`), 390px 폭에서 "트리"가 "트/리"로 갈리던 문제: 5.1 `/t/[slug]`) · 2026-12-08 (`/admin` 요청 탭에서 "요청 지우기" 삭제 — 필요 없다는 사용자 결정. 화면 버튼·서버 액션 `adminDeleteProfessorRequest`·`request_deleted` 알림을 뺐고, DB RPC `admin_delete_professor_request`는 이미 적용된 `0018`에 그대로 남는다(앱에서 부르지 않음): 2.3, 4.6, 5.1) · 2026-12-08 (`/admin` 교수님 목록에서 "링크 다시 만들기" 버튼 삭제 — 이미 링크가 있으면 보기·복사만, 링크를 바꾸는 일은 운영진이 코드에서 한다. 사용자 결정: 3장 "교수님 트리 (관리자)", 4.6) · 2026-12-08 (편지 쓰기 닉네임 안내에서 "다른 사람도 볼 수 있으니 실명은 쓰지 마세요." 문장 삭제 — 트리 위 장식에 닉네임이 보이지 않고(D7·C4) `0015`부터 서버도 편지를 읽을 수 없는 사람에게 닉네임을 보내지 않아, 닉네임은 공개 뒤 편지를 여는 사람에게만 보인다. 사용자 결정: 3장 친구 흐름 2/2, 4.2 색 대비) · 2026-12-08 (S23 교수님 트리 요청 — 학생이 `/professors`에서 교수님 이름을 적어 트리를 열어 달라고 요청(로그인, 12/16까지), 요청 수·이름은 관리자만 본다: 3장, 4.6, 2.3, 5.1, 5.3 `0018`, 6장) · 2026-12-08 (S22 교수님 열람에 학교 메일 인증 추가 — 열람 링크만으로는 편지가 열리지 않고, 트리에 저장한 교수님 학교 메일로 6자리 코드 인증을 해야 공개 후 편지를 받는다. 관리자(트리 주인)의 열람은 유지: 3장, 4.6, 2.2-2, 2.3, 5.3 `0017`, 6장) · 2026-12-08 (홈 공개 뒤 문구 — 설명 둘째 줄을 "편지가 열렸어요!"로, 트리 미리보기 장식의 🔒·"12월 25일에 열려요" 이름은 공개 전에만: 5.1 `/`) · 2026-12-07 (편지 키워드 이스터에그 삭제 — 종강·과제·학점·사랑해 키워드의 문구·폭죽·우는 장식·A+ 별·하트를 모두 없앰, 고백 체크의 하트·문구와 기본 폭죽은 유지: 4.3, 4.2, 2.2 `TreeScene`·`TreeView` props, `?egg` 삭제) · 2026-12-07 (내 트리 링크 공유: 공유 창(링크 복사·카카오톡·인스타 DM)을 없애고 바로 휴대폰 공유 시트, 없으면 링크 복사: 3장) · 2026-12-07 (내 트리 버튼 "스토리용 이미지 저장" → "인스타 스토리에 올리기", 아이콘 카메라 → 인스타 모양: 3장) · 2026-12-07 (C8 후속 편지 열기 연출 — 닫힌 봉투를 누르거나 Enter·Space로만 열림·그때 봉투 바깥은 닫기·전체적으로 느리게(봉투 등장 0.4초, 누른 뒤 열린 봉투 0.5초·편지지 0.6초), 닫힌 봉투 단계 포커스는 "편지 열기" 버튼: 3장 트리 주인 5번, 4.2 편지 창) · 2026-12-07 (보안 점검 — `0015` `get_ornaments`는 닉네임을 늘 빈 값으로(공개 전 보낸 사람 노출 막기), 편지 쓰기 안내 "실명 쓰지 마세요"는 그대로 둠 · `/auth/signout`은 같은 출처만: 4.2, 5.3) · 2026-12-07 (배포 전 점검 — DB `0015` 주소로 트리 열기 `get_tree_by_slug()` · `0016` 학생 트리는 테이블로 목록 조회 불가(앱 배포 뒤 적용) · `/api/letters`는 JSON·같은 출처만(`403`) · 이름·닉네임은 글자 단위로 자름 · 금칙어에서 흔한 표현(`죽어`·`꺼져`) 뺌 · 실서버 빌드에 Supabase 변수 없으면 빌드 실패 · 모든 화면 `X-Frame-Options: DENY`: 5.2, 5.3) · 2026-12-06 (D8 후속 교수님 트리 화면 시안: 4.6 열람 화면에 "나도 트리 만들기" 없음(적용 전)·편지 창은 D5 편지지(적용됨), 4.7 칠판 테마 값은 미정, 2.1 `docs/d8/`) · 2026-12-06 (버튼 딜레이 — "누름 반응" 규칙: 누르면 0.1초 안에 눈에 보이는 반응, 화면 이동 링크는 눌림 표시 + 맨 위 진행 막대(`NavProgress`), 탭 지연 없애기(`touch-action: manipulation`), 편지 달기 뒤 0.6초 기다리지 않고 바로 트리로(안내 문구가 있을 때만 기다림), 스토리 이미지 라이브러리는 한가할 때 미리 받기, 측정 `scripts/tap-latency.mjs`: 4.2, 2.1) · 2026-12-06 (PR #61 리뷰 후속 — 같은 주소로 돌아와도 카드로 돌아오기·저장 뒤 수정 폼 접기(3장) · 관리자 교수님 트리 화면 점검 후속 — 3장 "교수님 트리 (관리자)"를 4.6에 맞춤(허락 대기·관심 수·거르기 삭제), 이름 뒤 "님" 중복 막기, 닫힌 교수님 트리 안내 문구(4.6), `/admin` 교수님 목록 검색·요약·버튼 뒤 그 카드로 돌아오기·"트리 닫기"를 카드 아래로: 3장, 4.6, 5.1, `docs/review-admin-professor.md` · PR #61 리뷰 후속: "님" 생략은 교수님·특별 트리에만(학생 트리는 그대로), 관리자 목록 검색어는 버튼 뒤 돌아올 때 함께 되살림, 정보 수정 폼은 여러 개 열어 둘 수 있고 다른 카드를 열어도 입력이 남음, 저장 실패 때는 카드로 돌아오기 기억을 지움: 3장, 4.6) · 2026-12-06 (이스터에그 손질 — 산타 썰매는 별 7연타 대신 **한 번 탭**(지나가는 동안 다시 누르면 반짝만), 썰매를 이모지에서 그림 `public/tree/sleigh.webp`로(사용자가 Firefly로 그림), "호호호" 알림은 화면에서 빼고 스크린 리더 안내만, 포닉스는 트리 대신 **트리 화면 배경**을 빨간 그라데이션으로(`TreeView`가 칠함, `TreeScene.onPonixRed`) 알림 없이, `tree-red.webp`는 더 쓰지 않음: 2.2, 4.2, 4.3) · 2026-12-06 (본문 글꼴 가독성 — Grandiflora One은 유지하고 크기·굵기만 키움: 기본 글자 크기 18px(`html` 112.5%), 본문에 얇은 외곽선(`-webkit-text-stroke`)을 둘러 굵게, 편지 본문·작은 px 글씨 1~2px 키움: 1.1, 6장 글꼴) · 2026-12-05 (최적화 — 서버 함수 지역을 Supabase와 같은 서울 `icn1`로(`vercel.json`), `public/` 그림 하루 캐시, `/professors` 목록 60초 캐시, 트리 페이지 Supabase 브라우저 코드는 신고 때만, 주인 화면은 편지 목록으로 장식을 만들고 `getUser`는 `getClaims`, DB `0014`(정책·함수를 쿼리당 한 번 계산, 통계 한 번에, 하트 집계 중단), OG 이미지 JPEG, 안 쓰는 코드·파일 삭제: 1.1, 2.3, 4.3, 4.5, 4.7, 5.3) · 2026-12-05 (전체 점검 후속 — DB `0013`: 트리 1000개 상한에서 숨긴 편지 제외, 같은 편지 다시 보내기는 한 장만(`letterId`), 공개 전 신고 금지, 관리자 RPC 테마 목록을 `0011`과 맞춤 · 실서버에서 Supabase 설정이 빠지면 `/api/letters`가 `503` · 공개 새로 고침은 서버 시각 기준(`serverNow`) · 공개 여부 `true`는 1분 기억: 4.4, 4.5, 5.2, 5.3) · 2026-12-05 (F2 링크 미리보기 이미지를 D9 B안 → A안으로 교체, 대체 문구를 A안 글과 맞춤: 1.1 링크 미리보기 행) · 2026-12-04 (S7 교수님 트리 준비 — DB `0012`: `admin_create_special_tree`가 처음부터 열린 트리로 만들고, `list_professors()`는 열린 트리만, `toggle_professor_like()` 실행 권한 회수 · 서버 액션 `toggleProfessorLike` 삭제, `getProfessors()`는 열린 트리만 이름순 · 만든 관리자의 교수님 편지 열람 허용 · 운영 절차서 `docs/s7-professor-setup.md`: 2.3, 2.2-4, 4.6, 5.3, 6장) · 2026-12-04 (S4: 도메인 `postechtree.com`을 실서버 Vercel 프로젝트 `postech-tree`에 연결, 데모 프로젝트는 QA용으로 유지, 환경변수는 Production에만 — 1.1 QA용 데모 배포·도메인·환경변수, 6장 결정됨 도메인 · 운영 DB에 `0005`~`0011` 적용) · 2026-12-04 (C7 스토리 이미지 전용 카드 `StoryCard`(9:16, 1080×1920)·파일 공유 → 길게 눌러 저장, C8 편지 열기 연출·이어 읽기, C11 카카오톡 카드 공유 — PR #48에서 C5 부분은 빼고 main(#44 C5·#47 C7·F1) 위로 옮김: 1.1 편지지·봉투·스토리 이미지 행, 2.1, 2.2 `TreeScene.still`·`LetterModal` 이어 읽기·`ShareButtons.story`·`lib/kakao.ts`, 3장, 5.1 스토리 캡처) · 2026-12-04 (F2 정적 OG 이미지 — D9 **B안**(가운데 정렬)으로 결정, `app/opengraph-image.png`·`opengraph-image.alt.txt`, 메타데이터 정리(`twitter` 큰 카드, 트리 페이지 OG 제목·설명): 1.1 링크 미리보기 행, 5.1 "링크 미리보기 (F2)") · 2026-12-04 (F1 후속 — 내 트리 버튼을 **내 트리 수정하기 → 내 트리 링크 공유하기 → 스토리용 이미지 저장** 순서의 같은 모양(눈 얹은 알약 버튼 + 왼쪽 선 아이콘)으로, 수정하기는 관리 카드에서 위로 옮김: 3장, 5.1) · 2026-12-04 (F1 페이지 디자인 반영 — 글꼴·D7 토큰·버튼 질감(눈 얹은 버튼): 1.1 폰트 행, 5.1 "디자인 토큰 (F1)" · 홈 칠판 카드·로그인·내 트리·관리자에 D7 시안 적용: 5.1 · 교수님 트리 운영 결정의 화면 반영 — `/admin` 만들면 바로 열림(`adminCreateSpecialTree`가 만든 뒤 `admin_set_tree_open(true)`), 목록은 최근 만든 순·"트리 닫기"/"다시 열기", 관심 수·거르기 뺌, `/professors` 열린 트리만 이름순·하트 뺌: 2.3, 4.6, 5.1) · 2026-12-03 (C5 트리 그림·편지지 반영: 4.2 단계 표를 다시 그린 원본 lv1~4 날짜 대응으로(12/7 배포 기준 첫 화면 lv1), 전구는 12/7 0개 → 12/24 24개(12/25 이후 그대로, 무지개 없음), 1장 오픈 12/7, `public/tree/` 레이어 파일 표, 4.7 예전 id 조합은 테마의 짝으로) · 2026-12-03 (C6 포닉스 교체 — 공식 캐릭터 그림 `ponix.svg`·탭하면 `ponix-tap.svg` 적용: 4.3) · 2026-12-03 (교수님 트리 운영 결정 — 허락 대기 트리 없음, 철회 때 닫기 유지, `/professors` 이름순·열린 트리만, 하트는 화면에서 뺌(DB는 남김): 3장 학생 → 교수님, 2.3·5.1 `/professors`, 4.6, 6장 결정됨 · 화면 구성 결정 — D7 추천안: 홈은 F11 구성 + 교수님 칠판 카드, 내 트리는 D7 구성 + 공개 안내 한 줄: 3장, 5.1 `/`·`/t/[slug]`, 6장 결정됨 · 글꼴 결정 — 제목 학교안심 별빛하늘 Bold, 그 밖의 모든 글자 Grandiflora One: 1.1 폰트 행, 6장 결정됨 · 도메인: 학교 제공 `postech.ac.kr` 하위 주소는 승인이 오래 걸려 도메인을 사기로 결정 — 이름·구매자는 미정: 1.1 도메인 행·비용, 6장 결정됨) · 2026-12-03 (C4 장식 아이콘 SVG 반영 — `findOrnament`가 SVG 경로(`img`)를 돌려주고 `retired`는 이모지: 2.2-4, 1.1 장식 아이콘 행, 2.1 `OrnamentIcon.tsx` · 트리 위 장식 닉네임 숨김 적용(D7): 4.2 접근성 '이름'은 "장식 이름 장식, N번째"(닉네임 빼고), '색 대비'·'터치 영역' 장식 34px·버튼 44px) · 2026-12-03 (D9 OG 썸네일·스토리 캡처 영역: 1.1 스토리 이미지·링크 미리보기 행, 5.1 스토리 캡처 영역 배치, 2.1 `docs/d9/`) · 2026-12-03 (F12 트리 만들 때 색·테마까지, 수정하기 한 화면(이름·색·테마), 내 트리 아래 정리·공유 창: 3장, 2.3 `/create`·`/me/style`, 5.1 · F11 홈 단순화·모든 화면 왼쪽 위 로고: 5.1 `/`·공통 상태, 3장 홈 위쪽, 2.1 `SiteLogo.tsx` · D7 화면 시안: 2.3 시안 문서 `docs/d7/README.md`, 4.6 교수님 트리는 허락 받은 교수님만 만들기로 결정(적용 전), 트리 위 장식 닉네임 숨김 결정(적용 전) · 글꼴·화면 구성·기존 허락 대기 트리는 정할 것으로 6장에) · 2026-12-02 (D8 교수님 칠판 테마: 4.7 "칠판 테마 모양" — 배경 `bg-green`, 트리 `tree-beige`, 분필 꾸밈 요소, 2.1 `docs/d8/`) · 2026-12-02 (D3 눈 입체감 — `docs/d3/re/` 원본의 쌓인 눈에 `snow-3d` 필터(성긴 푸른 점, 글리터 느낌으로 그늘 표현), `public/tree/`로 옮길 때 필터째 WebP로 굽기: 4.2 "트리 그림 파일" · D3 마무리 — 다시 그린 원본 `docs/d3/re/`(PR #34)와 맨 위에 겹치는 별 `star.svg`: 4.2 "트리 그림 파일" · 트리 색·배경 테마 확정: 그림 4색만 고르고 예전 id는 `retired`(지우지 않음), `artAs`로 대응 그림: 4.7, 2.2-4, 6장 결정됨 · `0011` 테마·트리 색 id 제약에 새 id: 5.3) · 2026-11-30 (전체 코드 리뷰 후속 `0010`: 4.4 IP 기준 트리당 하루 200(베타에서 확인 후 확정)·트리당 1000개 상한·고백은 일반 트리만, 2.3 홈 받은 편지 수는 `getOrnamentCount`, 4.1 공개 리허설은 테스트 프로젝트에서만, 공개 화면 판단은 DB `is_revealed()`, 5.3 `0010` · PR #31 리뷰 — D3 트리 그림을 레이어별 파일로 나눔(층·눈·선물·전구 줄·전구 좌표), 쌓인 눈은 디자이너 그림 한 장을 12/1부터 그대로: 4.2 표·"트리 그림 파일", 2.1 `public/tree/*`·`docs/d3/`) · 2026-11-29 (D4 리뷰: 5.2 장식 id 오류에 `code: "invalid_ornament"`, 홈 미리보기 장식 교체 · D4 장식 정리: 기본에서 별·루돌프 빼고 포항공대 엠블럼 추가, POSTECH 장식 6개 빼기, 2.2-4 `retired` 규칙 · D4 장식 아이콘 31종: 1.1 장식 아이콘 행, 선택지에서 뺀 장식 14개(교수님 전용 4개 포함)는 SVG도 빼고 이모지로 표시, 학과 3개(인문사회학부·친환경소재대학원·정보통신대학원) 추가, 3장 교수님 전용 탭 없음 · PR #30 리뷰: `0009` 관리자 교수님 트리 RPC의 학과 id 목록에 새 학과 3개 추가, 관리자 학과 선택지는 `retired`로 거름: 5.3 · PR #25 리뷰: 4.2 접근성 — 포커스 링 `@layer base`·입력창 터치 포커스 링, 같은 알림 반복, ←/→ 넘김 포커스, 편지 창은 제목으로 포커스·신고 후 트리 제목, 장식 44px, 장식 이름 "닉네임, 장식 이름 장식" · D6 포닉스: 공식 캐릭터 이미지 사용 결정 — 6장에서 4.3으로, 탭 반응 포즈 `ponix-tap.svg`, 여분으로 아기·교수님 포닉스 `ponix-baby.svg`·`ponix-prof.svg` · D5 편지지·봉투 SVG: 1.1 편지지·봉투 행, 3장 열람 연출·고백 편지 라벨은 하트 아이콘 알약으로) · 2026-11-27 (S15 Vercel Web Analytics — `components/WebAnalytics.tsx`(`@vercel/analytics`), 교수님 열람 링크의 `?key=` 미수집(`beforeSend`), 실제 배포에서만: 1.1, 4.5, 4.6 · S17 마무리 — `0008` `letters_visible_tree_idx`(숨김 제외 부분 인덱스): 5.3 · S21 후속: `adminUpdateSpecialTree` — `0007` `admin_update_special_tree()` RPC·`admin_list_special_trees()`에 `theme`·`description` 추가, `/admin` 목록의 "정보 수정"을 펼침 폼(`AdminEditForm`)으로 연결, `scripts/test-rls.sql` 케이스 추가: 3장, 2.3, 5.3 · 운영 DB에 최신 `0006`(테마·학과 id 검사)과 `0007` 적용) · 2026-11-26 (C9 접근성: 4.2 동작 줄이기 범위 확정(썰매·폭죽·하트·흔들림 끔)·접근성 규칙(포커스 링·이름·알림·편지 창·터치 영역·대비), 2.1 `scripts/a11y-check.mjs`·`docs/qa-c9-a11y.md` · 데모 모드 편지 달기 404 수정: 5.2 데모 모드에서는 트리 id UUID 형식 검사를 하지 않음) · 2026-11-25 (F7 `/professors`: 3장 하트 로그인 만료 시 로그인 안내(서버 액션이 먼저 로그인 확인, `code: "login_required"`)·불러오는 중 `loading.tsx`, 2.3 `toggleProfessorLike` 반환 타입 · F8 `/me/style`: 4.7 화면 흐름·미리보기 `inert` · C12 리뷰: 공개 재시도 진행 상황을 트리 주소별로 — 다른 화면 오류에 "꺼내는 중"이 뜨지 않게: 4.5 · C12 공개 순간 새로 고침 실패 처리: 4.5 실패 처리·백그라운드 탭, 5.1 일시적 오류 화면의 공개 중 재시도·다시 시도, 1.1 `DEMO_REVEAL_FAILURES`, 2.1 `useRevealRefresh.ts`·`scripts/reveal-check.mjs` · PR #17 리뷰 3건 수정 — 허락 대기 트리를 `trees` 테이블에서도 주인·관리자만 읽게(RLS), 닫힌 트리의 "편지 쓰기" 버튼·`/t/[slug]/write` 404, 홈이 내 트리 조회 실패에도 뜨게: 2.3, 4.6, 5.3 · 2026-11-21 (S21 서버 완성: `0006` 칠판 테마 제약·`admin_create_special_tree` RPC·허락 대기 트리 `slug` 숨김, `getTreeBySlug`의 허락 대기 처리와 조회 실패 throw: 2.3, 4.6, 4.7, 5.3 · 토스트 표시 규칙: 5.1 공통 상태 — 2.5초 유지, 같은 문구 다시 표시, `?toast=` 주소 정리 · T9 리뷰: 4.6 열람 링크 주소 Referrer 차단·운영 · C13 리뷰: 3장 새로 고친 뒤 뒤로 가기 · C13 편지 쓰기 2단계: 3장 친구 흐름(미리보기·뒤로 가기·임시 저장·오류 제목), 2.2 `WriteForm` props · T9 교수님께 편지 전하기 결정 — 비밀 열람 링크: 4.6, 3장, 2.1 `ReadLinkBox.tsx`, 2.2 `TreeView` `reader`, 2.3 `/t/[slug]?key=`·`/admin`, 5.1, 5.3 `0005`, 6장에서 결정으로 이동·특별 트리 안 씀 · F10 내 페이지를 내 트리로 통합: 5.1 `/me`·`/t/[slug]`, 3장, 2.2 `TreeView` `ownerMenu`, 2.1 `OwnerMenu.tsx` · F9 와이어프레임 전체를 데모로: 4.2 데모 로그인, 2.2 `treeColor`, 2.3 데모 분기·새 함수 이름, 4.7 임시 트리 색 · F4 서버 경계 점검: 2.3 화면별 실제 호출·오류 계약, 5.1 일시적 오류 화면, 2.1 `app/error.tsx` · 7장 타임라인 링크를 실제 주소로 교체 · F6 화면 구조 정리: 2.1에 프론트엔드 새 컴포넌트 · 와이어프레임 반영: 교수님 관심(하트)·허락 흐름, 내 트리 색·테마, 하트·허락 4.6, 내 트리 꾸미기 4.7, 화면별 데이터·액션 2.3, 화면 5.1, DB 5.3, 미정 6장) · 2026-11-17 (애니메이션 성능 규칙·동작 줄이기(C2): 4.2, 2.1 · 데모 전용 주인 화면 미리보기 `?owner=1`: 4.2 · 장식 페이지 넘김(C3): 5.1 · 12/25 0시 동시 접속 대비: 4.5, 6장 · 서버 담당: 2장 · 문서 간 중복 제거·환경변수 표 통합: 1.1, 7장 · QA용 데모 배포·공유 주소 기본값: 1.1 · plan.md 기술 스택 작업 가이드 규칙: 7장 · 작업 관리 규칙 추가: 7장 · 프론트엔드·서버 역할 분리: 2장 · 기술 스택 확정: 1.1, 3~6장) · 작업을 시작하기 전에 이 문서를 먼저 고치고, 구현 단계는 [`plan.md`](./plan.md)에 체크리스트로 남깁니다.

## 1. 개요
- **목표**: POSTECH 학생들이 인스타그램에 자기 트리 링크를 올리고, 친구들이 **익명 편지**를 장식으로 달아주는 연말 이벤트. 편지는 **12/25 00:00 KST**에 열린다.
- **오픈**: 12/7(월) (2026-12-03 결정, 원래 12/1. 트리 전구가 12/7에 0개로 시작해 12/24에 다 켜짐, 4.2)
- **참고 서비스**: colormytree.me
- **스택**: Next.js 15 (App Router, TypeScript) · Tailwind CSS v4 · Supabase (Auth, Postgres, RLS) · Vercel — 자세한 구성은 1.1

### 1.1 기술 스택
**방향**: **기존 프로토타입 코드를 유지**하고, 출시 전에 확실한 위험(인앱 브라우저 이미지 저장, 캠퍼스 공용 IP, 동시 요청으로 작성 제한 초과)만 고친다. 사용자는 대부분 인스타·카카오톡 **인앱 브라우저**로 들어오고, "12/25 전에는 아무도 못 본다"는 약속은 DB가 지킨다.

```
인앱 브라우저 ─▶ Vercel: Next.js 페이지(SSR) ─▶ /api/letters ─▶ Supabase: submit_letter() ─▶ Postgres(RLS)
   │               └─▶ 카카오·구글 OAuth ─▶ Supabase Auth ─(auth.uid)─▶ Postgres RLS
   ├─ 스토리 이미지: 브라우저에서 html-to-image로 생성 → 공유 시트 / 길게 눌러 저장
   └─ 오류 ─▶ Sentry (선택)
```

| 영역 | 기술 | 비고 |
| --- | --- | --- |
| 프레임워크 | Next.js 15 (App Router) · React 19 · TypeScript | 유지 |
| 스타일 | Tailwind CSS v4 (`@theme` 토큰) · CSS 애니메이션 | 유지 |
| 폰트 | 제목 **학교안심 별빛하늘 Bold** (`next/font/local`, 파일은 `public/fonts/`) · 그 밖의 모든 글자 **Grandiflora One** (`next/font/google`). 둘 다 자체 호스팅, OFL (6장 결정됨, **F1에서 반영**, 2026-12-04). CSS 변수 `--font-byeolbit`(제목) · `--font-grandiflora`(본문) | **변경** (수정 범위 `app/layout.tsx`, `app/globals.css` `@theme`) |
| 장식 아이콘 | SVG `public/ornaments/<id>.svg` | 기존 계획대로 이모지 → SVG. **D4 완료(2026-11-29)**: 선택지에 있는 31개(기본 9·POSTECH 5·학과 17)만 그렸고, 모두 장식 id와 같은 이름, 64×64 정사각 viewBox·투명 배경, 색은 POSTECH 3색(Red `#AC145A` PANTONE 215 C · Orange `#F6A700` 130 C · Gray `#7A7772` 404 C)과 그 밝고 어두운 단계·크림만 쓴다. 확정 트리와 같은 무광 플랫, 왼쪽 위에서 빛이 오는 원형 그라데이션 + 아주 작은 밝고 어두운 입자 그레인(정적 SVG 필터, 애니메이션 없음). 학점 A+는 POSTECH 워드마크처럼 굵은 기울임 글자, 실험실 용액은 노랑(핑크 시안: `docs/d4/alt/flask-pink.svg`), 위에 금색 고리. 학과 장식은 레드 테두리 메달이다. 기본 장식 `emblem`은 포항공대 엠블럼(테두리 없이 엠블럼 원형 그대로). POSTECH 장식 `ponix-cookie`(이름 "포닉스")는 학교 공식 포닉스 그림(받은 파일 그대로)만 고리에 건 것. 학교 학과 로고(사용자가 제공, 포스텍 학생용 서비스라 사용 가능하다고 확인, 2026-11-29)가 있는 학과는 그 파일을 다시 그리지 않고 메달 안에 그대로 넣는다: 화학·물리·생명·신소재·기계·전자전기·산업경영·컴퓨터·화학공학·반도체·CiTE(`dept-cite`)·인문사회학부(`dept-hss`, 새 id)·수학과(`dept-math`)·인공지능대학원(GSAI, `dept-ai`)·친환경소재대학원(GIFT, `dept-gift`, 새 id)·정보통신대학원(GSIT, `dept-gsit`, 새 id). 넣는 파일은 `docs/d4/dept-logos/<id>.jpg|png`, 원본은 `source/`. 무은재학부는 상징 메달(새싹만 초록). 로고 메달에는 반짝임 하이라이트를 올리지 않는다. 대학원생·기타 학과 장식은 선택지에서 뺐다. 다시 만들기: `node scripts/gen-ornaments.cjs public/ornaments docs/d4/dept-logos`. 시안: [D3·D4 디자인 캔버스](https://claude.ai/artifact/KcWn15MUUk3T7LVXuZeKnD) D4 페이지. **C4 적용(2026-12-03)**: 트리·편지 쓰기·편지 창이 이 SVG를 그린다 (`components/OrnamentIcon.tsx`, 규칙은 2.2-4). 선택지에서 뺀 14개는 이모지 그대로 |
| 편지지·봉투 | SVG `public/letter/` (`letter`·`letter-confession`·`envelope-closed`·`envelope-open`) | **추가 (D5, 2026-11-29)**: 열람 모달의 편지지 배경, 고백 편지 변형, 봉투 닫힘·열림. 글자는 넣지 않고 화면 코드가 위에 쓴다(글자 자리·색은 [`docs/d5/README.md`](./docs/d5/README.md)). 색은 POSTECH 3색(Red `#AC145A` PANTONE 215 C · Orange `#F6A700` 130 C · Gray `#7A7772` 404 C) + 확정 트리 초록 솔가지, 그라데이션에 은은한 정적 grain(SVG 필터, 애니메이션 없음). 다시 만들기: `python3 scripts/gen-letter.py public/letter` → `node scripts/bake-letter.mjs` (화면은 구운 WebP를 쓴다, C8). 시안: [D5 디자인 캔버스](https://claude.ai/artifact/BUuQNhTky14a1ajZ3C6ifZ). 반영은 C5 |
| 연출 | canvas-confetti | 유지 |
| 스토리 이미지 | `html-to-image`로 화면의 트리를 캡처 (유지) → **저장 방식만 변경**: `navigator.share({ files })`, 안 되면 이미지를 띄워 "길게 눌러 저장" 안내. **캡처 영역 (D9, 2026-12-03)**: 9:16(360×640을 `zoom: 3`·`pixelRatio: 1`로 찍어 1080×1920. `pixelRatio: 3`은 WebKit에서 전구 빛이 어긋나 쓰지 않는다, C7), 위 64px·아래 96px는 인스타 UI가 덮는 자리라 꼭 보일 글은 그 안쪽. 배치는 [`docs/d9/README.md`](./docs/d9/README.md) | **변경** (기존 `<a download>`는 인앱 브라우저에서 막힐 가능성이 큼. 수정 범위 `ShareButtons.tsx`) |
| 링크 미리보기 | 정적 OG 이미지 1장 (`app/opengraph-image.jpg`, 1200×630). D9 **A안**(`docs/d9/og-a.png`, 왼쪽 글 + 오른쪽 트리)으로 결정 (2026-12-05 디자인팀, F2 — 처음엔 B안이었으나 카카오톡 링크 미리보기가 가로형(약 2:1)이라 A안도 잘리지 않음. 가운데 정사각형으로 자르는 곳에서는 제목 일부·트리 왼쪽이 잘릴 수 있음). 대체 문구는 `app/opengraph-image.alt.txt` | 유지 |
| 카카오톡 공유 | Kakao JavaScript SDK | **선택** (M2 여유 시, 도메인 등록 필요) |
| DB · 인증 | Supabase Postgres · Auth (카카오, 구글) · RLS | 유지 |
| DB 관리 | SQL Editor로 적용, 마이그레이션 파일은 `supabase/migrations/`에 커밋 | 유지 |
| 편지 저장 | Postgres 함수 `submit_letter()` — 트리 확인·작성 제한·INSERT를 한 트랜잭션에서 처리 | **변경** (기존: API에서 개수 조회 후 INSERT. 수정 범위 `/api/letters`, 마이그레이션 `0002`) |
| 작성 제한 | 브라우저 ID(`anon_id` 쿠키) + IP 기준 | **변경** (기존 IP만 기준이라 캠퍼스망에서 서로 막힐 수 있음. 4.4) |
| 호스팅 | Vercel (Hobby) · PR마다 Preview 배포 | 유지 |
| QA용 데모 배포 | 실서버(S1~S3)보다 먼저 **환경변수 없이** Vercel에 배포 → 데모 모드 HTTPS 주소(`https://<프로젝트>.vercel.app/t/demo`). 인앱 브라우저·실기기 QA(C1·C2)는 이 주소로 한다. 데모 프로젝트(`decorate-my-trea-demo`)는 S4 뒤에도 환경변수 없이 QA용으로 둔다. 실서버는 별도 Vercel 프로젝트 `postech-tree`(`postech-tree.vercel.app`)이고 S4에서 도메인을 붙인다 (2026-12-04 결정). 실서버 프로젝트의 환경변수는 **Production에만** 넣는다 (PR Preview가 운영 DB에 쓰지 않게). 절차: [`docs/handoff-s4-deploy.md`](./docs/handoff-s4-deploy.md) | **신규** (S16. 인스타·카톡 링크와 `navigator.share`는 HTTPS 주소가 필요) |
| CI | GitHub Actions — lint · typecheck · build + 빈 Postgres 컨테이너에서 `scripts/test-rls.sql` | **신규** (기존 스크립트 그대로 사용) |
| 관측 | Vercel Analytics (유입, `components/WebAnalytics.tsx`) · Sentry (오류, **선택** — S15에서 붙이지 않음) | **신규** |
| 도메인 | `postechtree.com` (가비아). 대표 주소는 `www` 없음, `www`는 리디렉션. Vercel 프로젝트 `postech-tree`에 연결. 학교 제공 `postech.ac.kr` 하위 주소는 승인이 오래 걸려 쓰지 않음 | **신규** (6장 결정됨, 연결은 S4) |
| 제거 | `framer-motion` (설치만 되어 있고 미사용) | |

**지금은 하지 않고, 필요해지면 추가** (6장)
- Cloudflare Turnstile 봇 방어 — 도배가 실제로 생기면 (인앱 브라우저에서 실패하면 편지를 못 쓰게 되는 위험이 있어 보류)
- 트리별 OG 이미지 · 서버 생성 스토리 이미지(`next/og`) — 트리를 따로 다시 그려야 하고 화면 상태(포닉스 등)를 잃음
- Supabase CLI · Playwright E2E — 운영 기간이 짧고 마이그레이션이 2개뿐. 베타 수동 테스트로 대체

**쓰지 않기로 한 것**: Firebase (행 단위 공개 규칙을 짜고 테스트하기 어려움), 별도 백엔드 서버 (운영 부담), 네이티브 앱 (인스타 링크에서 바로 써야 함), Upstash Redis (Postgres 함수로 충분)

**환경변수** (`.env.local`, Vercel 동일 · 예시는 `.env.example`) — 환경변수 목록은 여기에만 적는다.

| 이름 | 공개 여부 | 용도 | 쓰는 곳 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 공개 | Supabase 클라이언트. 없으면 데모 모드 | `lib/supabase/*`, `middleware.ts` |
| `SUPABASE_SERVICE_ROLE_KEY` | **서버 전용** | `submit_letter()` 호출 | `createAdminClient()` → `app/api/**`에서만 |
| `IP_HASH_SALT` | **서버 전용** | IP·브라우저 ID 해시 솔트 | `/api/letters` |
| `NEXT_PUBLIC_SITE_URL` | 공개 | 공유 링크·OG 기준 주소. Vercel에서는 Production에만 넣는다. 없으면 Vercel이 넣어 주는 배포 주소(프로덕션은 `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL`, Preview는 `NEXT_PUBLIC_VERCEL_URL`), 그것도 없으면 `http://localhost:3000` | `SITE_URL` (`lib/constants.ts`, `metadataBase`) |
| `NEXT_PUBLIC_REVEAL_AT` | 공개 | 공개 시각 표시용 기본값. 실제 공개는 DB `app_config.reveal_at` | `REVEAL_AT` (`lib/constants.ts`) |
| `DEMO_REVEAL_FAILURES` | 서버 전용, **데모 모드에서만** | 공개 시각 이후 트리 페이지 요청 처음 N번을 일부러 실패시켜 0시 재시도를 확인 (C12). Supabase가 설정되면 읽지 않는다 | `lib/data.ts` 데모 분기, `scripts/reveal-check.mjs` |
| `NEXT_PUBLIC_KAKAO_JS_KEY` | 공개 | (선택) 카카오톡 공유 | `lib/kakao.ts` (C11) |
| `NEXT_PUBLIC_SENTRY_DSN` | 공개 | (선택) 오류 수집 | Sentry 설정 (S15) |

**비용**: 도메인 외 0원 (Vercel Hobby는 비상업 용도 한정, Supabase Free는 약 1주일 미사용 시 일시정지되니 개발 공백 주의)

## 2. 팀과 역할

| 역할 | 담당 | 한 줄 정의 |
| --- | --- | --- |
| 디자인 | (별명 미정) | 비주얼 아이덴티티, 일러스트, 아이콘, 공유 이미지 |
| 프론트엔드 | 와장창프론트엔드 | 트리 화면 밖의 페이지 구성·라우팅·폼 (홈, 로그인, 트리 생성, 내 페이지, 관리자), 디자인 반영, 메타데이터·OG·폰트 |
| 서버 | 민준 | DB·RLS·API·인증(OAuth)·미들웨어·배포·CI·모니터링 |
| 클라이언트 | 람쥐썬더 | 트리 화면의 렌더링과 인터랙션 (애니메이션, D-day 연출, 이스터에그, 편지 작성·열람 UI, 공유) |

**프론트엔드와 서버의 경계**: 프론트엔드는 `app/actions.ts`의 서버 액션과 `lib/data.ts`의 조회 함수를 **호출만** 하고, 쿼리·권한·RLS·API 구현은 서버가 맡는다. 화면에 필요한 데이터나 액션이 새로 생기면 프론트엔드가 2.2의 계약에 먼저 적고 서버에 요청한다.

### 2.1 소유 파일 맵
누가 고쳐도 되지만, **소유자가 리뷰**한다.

| 영역 | 소유 | 파일 |
| --- | --- | --- |
| 트리 화면 / 인터랙션 | 클라이언트 | `components/TreeScene.tsx`, `TreeView.tsx`, `useRevealRefresh.ts`, `WriteForm.tsx`, `LetterModal.tsx`, `Snow.tsx`, `Countdown.tsx`, `ShareButtons.tsx`, `lib/season.ts`, `app/globals.css` (애니메이션·포커스 링 부분), `scripts/perf-measure.mjs`, `scripts/tap-latency.mjs`, `scripts/reveal-check.mjs`, `docs/qa-c2-device.md`, `scripts/a11y-check.mjs`, `docs/qa-c9-a11y.md`, `OrnamentIcon.tsx` (C4), `StoryCard.tsx` (C7), `scripts/bake-tree.mjs` (C5), `scripts/bake-letter.mjs` (C8) |
| 카카오톡 공유 (선택) | 클라이언트 | `lib/kakao.ts` |
| 페이지 / 폼 | 프론트엔드 | `app/**/page.tsx`, `app/**/loading.tsx`, `app/layout.tsx`, `components/WebAnalytics.tsx`, `app/not-found.tsx`, `app/error.tsx`, `app/opengraph-image.jpg`, `components/TreeForm.tsx`, `LoginButtons.tsx`, `ClaimForm.tsx`, `AdminCreateForm.tsx`, (새로) `SiteLogo.tsx`, `ProfessorList.tsx`, `OwnerMenu.tsx`, `Toast.tsx`, `ShareLinkButtons.tsx`, `ReadLinkBox.tsx`, `InAppNotice.tsx`, `ConfirmSubmitButton.tsx`, `LoadingSkeleton.tsx`, `NavProgress.tsx` (누름 반응, 4.2), `package.json` (프론트엔드 의존성) |
| 데이터 / 서버 | 서버 | `app/actions.ts`, `app/api/**`, `app/auth/**`, `middleware.ts`, `lib/data.ts`, `lib/supabase/**`, `lib/moderation.ts`, `supabase/migrations/**`, `scripts/test-rls.sql`, Vercel·Supabase 설정 |
| CI / 관측 | 서버 | `.github/workflows/**`, (선택) `sentry.*.config.ts`, `instrumentation.ts` |
| 작업 관리 | 공통 | `plan.md`, `scripts/sync-plan.mjs` (7장) |
| 디자인 토큰 / 에셋 | 디자인 (코드 반영은 클라이언트) | `app/globals.css`의 `@theme`, `lib/constants.ts`의 `ORNAMENTS`·`THEMES`, `public/` |
| OG·스토리 캡처 시안 (D9) | 디자인 (반영은 F2·C7) | `docs/d9/` |
| 트리 그림 | 디자인 (코드 반영은 클라이언트, C5) | `public/tree/*` (4.2 "트리 그림 파일"), `docs/d3/`, `docs/d8/` (칠판 테마) |

### 2.2 팀 간 계약 (바꾸려면 이 문서를 먼저 수정하고 상대에게 공유)
1. **데이터 타입**: `lib/data.ts`의 `Tree`, `OrnamentRow`, `Stats`
2. **컴포넌트 props**: `TreeScene` (`theme`, `ornaments`, `season`, `onOrnamentClick`, `lockedIcons`), `TreeView` (`tree`, `ornaments`, `letters`, `isOwner`, `isLoggedIn`, `season`, `revealAt`, `shareUrl`, `justAdded`, `demo`, `ownerMenu`, `reader`) — `starMode`·`crying`·`egg`는 편지 키워드 이스터에그와 함께 2026-12-07에 뺐다 (4.3)
   - `TreeView`의 `reader?: boolean`(T9): 교수님 비밀 열람 링크(`?key=`)가 맞을 때 `true`. 주인처럼 공개 후 장식을 눌러 편지를 읽지만, 공유·스토리 저장·주인 메뉴·신고 버튼은 없다 (4.6). `isOwner`와 함께 `true`로 넘기지 않는다
   - `TreeView`의 `readerGate?: ReactNode`(S22): 열람 링크는 맞지만 교수님 메일 인증이 안 됐을 때 페이지가 넘기는 인증 카드(`ReaderEmailLogin`). 있으면 열람 안내 문구 대신 그 자리에 그린다. 인증이 끝났으면 넘기지 않는다 (4.6)
   - `TreeView`의 `ownerMenu?: ReactNode`(F10): 주인 화면에서 공유·스토리 저장 버튼 아래에 그릴 "내 트리" 메뉴(관리자·로그아웃, F12). 프론트엔드가 `OwnerMenu`로 만들어 넘긴다
   - `WriteForm` (`tree`: `id`·`slug`·`title`·`owner_name`·`theme`·`kind`·`tree_color`, `ornaments`: 트리의 `OrnamentRow[]`, `season`) (C13): `/t/[slug]/write` 페이지가 `getTreeBySlug()`·`getOrnaments()`·`getSeason()`으로 만들어 넘긴다. 미리보기 전용이라 편지 본문·고백 여부는 받지 않는다
   - `TreeScene`에 `treeColor?: string | null` (트리 색 id, 없거나 모르는 id면 `theme` 기본색. F9에서 추가, `TreeView`는 `tree.tree_color`를 넘긴다). 홈·`/create`·`/me/style` 미리보기도 `TreeScene`을 재사용한다 (4.7)
   - `TreeScene`에 `still?: boolean` (C7): 스토리 이미지용 정지 화면. 애니메이션·포닉스·자물쇠를 그리지 않는다. 나머지는 같다
   - `TreeScene`에 `onPonixRed?: (on: boolean) => void` (2026-12-06): 포닉스를 누를 때마다 빨간 배경을 켤지·끌지 알려 준다. 넘긴 화면만 배경을 바꾼다 — 지금은 트리 화면(`TreeView`)만. 넘기지 않은 미리보기(홈·로그인·`/create`·`/me/style`·편지 쓰기)에서는 포닉스가 뛰기만 하고 배경·알림은 그대로다 (4.3)
   - `LetterModal`에 `position?: { index: number; total: number }`(index는 1부터), `onPrev?: () => void`, `onNext?: () => void` (C8): 있으면 편지 아래에 `◀ 3 / 12 ▶`. 처음·마지막이면 해당 함수를 넘기지 않는다. 넘겨도 창은 그대로 있고 `letter`만 바뀐다
   - `ShareButtons`의 `captureRef`는 없애고 `story?: ReactNode`(C7)를 받는다. 저장할 때만 화면 밖에 그려서 찍는다. 없으면 저장 버튼이 없다
   - `lib/kakao.ts` (C11): `kakaoEnabled: boolean`(키가 있는지), `loadKakao(): Promise<boolean>`(SDK 준비), `shareKakao(url: string): Promise<boolean>`(공유 창을 열었으면 `true`). 실패해도 throw하지 않고 `false`
3. **API**: 아래 5장 `POST /api/letters`
4. **장식 ID**: `lib/constants.ts`의 장식 `id`는 DB `letters.ornament_type`에 저장된다. **이미 쓰인 id는 바꾸거나 지우지 않는다** (아이콘 이미지만 교체). 쓰지 않게 된 장식은 지우지 않고 `retired: true`로 표시한다: 편지 쓰기 선택지와 새 편지 검증(`isValidOrnament`)에서만 빠지고, 이미 달린 장식은 `findOrnament`로 그대로 보인다. 뺀 장식은 SVG를 만들지 않으므로 `emoji`로 표시한다. 그래서 **선택지에 있는(`retired`가 아닌) 장식은 모두 `public/ornaments/<id>.svg`가 있어야 하고**, `findOrnament`는 그런 장식에만 `img: "/ornaments/<id>.svg"`를 채워 돌려준다 (C4). 화면은 `img`가 있으면 그림, 없거나 불러오지 못하면 `emoji`를 그린다 — 새 장식을 선택지에 넣을 땐 SVG부터 넣는다 (2026-11-29: 별·루돌프·지곡회관 학식·77계단·포항 과메기·영일대 바다·과제 제출·캠퍼스 자전거, 교수님 전용 분필·감사합니다·필기노트·선생님께 사과 — 교수님 트리도 일반 장식만 쓴다). 학과 장식도 같다: `DEPARTMENTS`의 `retired`는 학과 장식 선택지에서만 빼고 트리의 학과 값은 그대로 둔다 (대학원생 `grad`·기타 `etc`). 트리 색·배경 테마 id(`trees.tree_color`, `trees.theme`)도 같은 규칙이다: `retired`면 `/me/style` 선택지와 저장 검사에서만 빠지고, `artAs`가 그 색을 그릴 그림(고를 수 있는 id)을 가리킨다 (4.7).
5. **서버 액션·조회 함수** (프론트엔드 ↔ 서버): `app/actions.ts`의 함수 이름·인자·반환값, `lib/data.ts`의 조회 함수 이름·반환 타입. 화면별 목록은 2.3

### 2.3 화면별 데이터·액션 (와이어프레임 기준)
와이어프레임: [포스텍 트리 와이어프레임 (프론트엔드 화면)](https://claude.ai/artifact/48YKQPtn78agRoLiFXwSE5). 화면 구조·문구·상태는 와이어프레임을 따르고, 색·폰트·일러스트는 디자인 시안(D7, [`docs/d7/README.md`](./docs/d7/README.md))을 따른다. "새로 필요"는 서버가 만들고, 이름은 제안이며 서버가 정하면 이 표를 고친다.

| 화면 | 있는 함수 (지금 호출) | 새로 필요 (서버) |
| --- | --- | --- |
| `/` 홈 | `getUser()`, `getStats()`, `getRevealAt()`, `getMyTree()` (F11부터 홈에 받은 편지 수를 보이지 않음. `getOrnamentCount()`는 2026-12-05 삭제) | 받은 편지 수: `0010` `get_ornament_count(tree_id)` (목록을 받지 않음) |
| `/login` | `getUser()` (로그인돼 있으면 `next`로), `LoginButtons` (`signInWithOAuth`), `/auth/callback` 실패 시 `/login?error=1` | - |
| `/create` | `getUser()`, `getMyTree()` (트리가 있으면 `/me/style`로), `getProfile()`, `getRevealAt()`, `saveMyTree(FormState, FormData)` — F12부터 `owner_name`·`tree_color`·`theme`를 함께 받는다 (색·테마는 4.7의 짝만. 수정할 때 둘 다 없으면 이름만 바꾼다. 새로 만들기·수정하기 공용, 이름 최대 20자). 새로 만들기는 insert 뒤 `tree_color`를 update(0004 insert 권한에 `tree_color`가 없음), 성공 시 `/t/[slug]`. 수정하기는 `title`·`owner_name`·`tree_color`·`theme` update, 성공 시 `/me?toast=saved` | - |
| `/me` | `getUser()`, `getMyTree()` (트리가 있으면 `/t/[slug]`로 보냄), `POST /auth/signout` | - |
| `/me/style` | `getUser()`, `getMyTree()`, `getOrnaments()`, `saveMyTree` (F12: 이름·색·테마를 한 번에 저장. 쓰지 않던 `saveTreeStyle`은 2026-12-05 삭제) | - |
| `/professors` | `getUser()` | `getProfessors(): Promise<ProfessorRow[]>` — **열린 교수님 트리만, 이름 가나다순**(같으면 학과순). DB `list_professors()`가 `0012`부터 열린 트리만 주고, `0012` 적용 전 DB를 위해 서버에서도 한 번 더 거른다 (4.6). 하트 서버 액션 `toggleProfessorLike`는 S7에서 지웠다 (DB 함수는 남기고 실행 권한만 회수, `0012`) |
| `/t/[slug]` · `/t/[slug]/write` | `getTreeBySlug()`, `getUser()`, `getOrnaments()`, `getRevealAt()`, `getLetters()` (주인일 때만), `POST /api/letters`, 신고는 `TreeView`가 `report_letter` RPC 직접 호출 (클라이언트 소유) | `getTreeBySlug()`가 허락 대기 교수님 트리는 `null` 반환 (4.6) — 관리자·트리 주인은 주소로 직접 들어오면 볼 수 있다 |
| `/t/[slug]?key=…` 교수님 열람 (T9, S22) | `getLettersByReadKey(slug, key): Promise<{ status: ReaderStatus; letters: Letter[] } \| null>` — `null` = 키가 틀림(방문자 화면). `status`는 `ok`(교수님 메일로 로그인됨) · `login`(로그인 안 함) · `wrong_account`(다른 계정) · `no_email`(관리자가 교수님 메일을 아직 안 넣음). `letters`는 `ok`이고 공개 이후일 때만 채워지고 나머지는 `[]`. 교수님 트리이고 `key`가 있을 때만 부른다. 인증 카드는 `signInWithOtp({ email, options: { shouldCreateUser: true } })` → `verifyOtp({ email, token, type: 'email' })` → 새로 고침 (S22, 4.6) | - (T9에서 추가, S22에서 반환 모양 변경) |
| `/admin` 교수님 트리 만들기 | `getUser()`, `getProfile()`, `adminCreateSpecialTree` (`kind=professor` 고정. RPC `admin_create_special_tree`가 `0012`부터 열린 트리로 만든다(4.6, S7). 만든 뒤 `is_open`을 읽어 닫혀 있으면(`0012`가 빠진 DB 등) `admin_set_tree_open(id, true)`로 한 번 열고, 그래도 닫혀 있으면 `/admin?tab=list&toast=created_closed`(목록에서 "다시 열기"), 아니면 `toast=created`) | 실패 문구를 사용자용으로 (아래 오류 계약) |
| `/admin` 교수님 목록 | `getAdminSpecialTrees()` (반환에 `read_key: string \| null` 추가, T9), `adminIssueReadLink(FormData)` — `tree_id`로 열람 키를 새로 발급(이전 키 무효)하고 `/admin?tab=list&toast=link_issued`(실패 `failed`, 데모 `demo`)로 보냄 (T9), `adminUpdateSpecialTree(EditFormState, FormData)` — 교수님 트리 이름·주인 이름·테마·학과·설명을 고치고 `/admin?tab=list&toast=updated`(실패는 폼 위 문구 + 보낸 값을 돌려줘 입력이 남음, 데모 `demo`)로 보냄. 테마·학과 선택지는 만들 때(`AdminCreateForm`)와 같다(칠판·기본, `grad`·`etc` 제외. 이미 다른 값이면 그 값도 보여 줌). 주소(`slug`)는 바꿀 수 없다 — 열람 링크가 `/t/<slug>?key=…`라서 (DB `admin_update_special_tree()`는 0007). `adminSetTreeOpen(FormData)` — "트리 닫기"(확인 창)·"다시 열기" (F1, 4.6). `adminSetReaderEmail(FormData)` — `tree_id`·`reader_email`로 교수님 인증 메일을 저장(빈 값이면 지움)하고 `/admin?tab=list&toast=email_saved`(잘못된 주소 `email_invalid`, 실패 `failed`, 데모 `demo`)로 보냄. `getAdminSpecialTrees()` 반환에 `reader_email: string \| null` 추가 (S22). 목록은 최근 만든 순(받은 순서를 화면에서 뒤집음), 관심 수·상태 거르기는 보이지 않는다 | `lib/data.ts`로 옮기기, 반환에 `like_count`·`is_open`·`department` 추가(0003에 있음), `adminSetTreeOpen(FormData)` (DB `admin_set_tree_open()`은 0003에 있음) |
| `/professors` 요청 (S23) | `getProfessorRequestsOpen(): Promise<boolean>` (마감 전인지, 데모는 `true`), `requestProfessorTree(RequestFormState, FormData)` — `name`·`department`(둘 다 필수). 결과 `{ ok: true }` 또는 `{ error }`(로그인 필요·마감·이름 확인·학과 확인·너무 많음 — 사용자 문구), 데모는 저장하지 않고 성공처럼 | - (S23에서 추가) |
| `/admin` 요청 (S23) | `getAdminProfessorRequests(): Promise<ProfessorRequestRow[]>` — `name_key, name, department, request_count, status, last_requested_at`, 이름 + 학과로 묶어 요청 수 많은 순(같으면 최근 순, `declined`·`created`는 아래로). `adminSetRequestStatus(FormData)` — `name_key`·`department`·`status`(`asked`·`declined`·`created`·빈 값)로 표시하고 `/admin?tab=requests&toast=request_marked` (실패 `failed`, 데모 `demo`). 표시는 `name_key`·`department`로 가리킨다 (2026-12-08 학과별 교수진 확인: 같은 학과 동명이인은 없음). 요청 지우기(`adminDeleteProfessorRequest`)는 2026-12-08에 뺐다 | - (S23에서 추가) |
| `/admin` 신고 | 페이지가 `letters`를 직접 조회, `adminResolve(FormData)` | `getReportedLetters()` (`lib/data.ts`로 옮김), `adminResolve`가 실패를 알려 주기 (아래 오류 계약) |

**오류 계약** (F4 점검, 2026-11-21) — 화면이 "없음"과 "불러오지 못함"을 구분해 보여 줄 수 있게 한다. 위 "새로 필요"와 함께 S21에서 서버가 맞춘다.
- **조회 함수**: 없으면 `null`·`[]`, **조회 실패(네트워크·DB 오류)는 throw** → 페이지는 `app/error.tsx`("잠시 문제가 생겼어요")를 보여 준다. 지금은 `getTreeBySlug`·`getMyTree`·`getOrnaments`·`getProfile`이 실패도 `null`·`[]`로 돌려줘서, 장애(특히 12/25 0시) 때 "트리를 찾을 수 없어요"·빈 트리·"아직 트리가 없어요"로 잘못 보인다.
- 예외: `getStats()`·`getRevealAt()`은 지금처럼 기본값으로 대신한다 (홈은 숫자가 틀려도 떠야 한다).
- 예외 (2026-11-25): 홈(`/`)의 `getMyTree()`·`getOrnaments()` 실패도 홈에서만 `try/catch` 로 잡는다. 홈은 로그인한 모든 방문자가 부르는 화면이라 DB가 잠깐 느려지면 전원이 "잠시 문제가 생겼어요"를 보게 된다 — 실패하면 "내 트리" 카드(와 받은 편지 수)만 빼고 홈은 그대로 그린다. `/me`·`/create`·`/me/style` 은 내 트리가 있어야 하는 화면이라 지금처럼 throw → `app/error.tsx`.
- **서버 액션**: 실패하면 `{ error: "사용자에게 보일 문구" }`. DB 오류 메시지를 그대로 넣지 않는다 (지금 `adminCreateSpecialTree`가 `생성 실패: ${error.message}`). 폼으로 부르는 관리자 액션(`adminResolve`, 새 `adminSetTreeOpen`)도 실패를 사용자에게 알린다 — 지금은 리다이렉트에 `?toast=failed`를 붙여 화면 아래 알림으로 보여 준다 (5.1).
- **데모 분기 (F9)**: 새 조회 함수 `getProfessors()`, `getAdminSpecialTrees()`(교수님 목록 탭, `admin_list_special_trees`), `getReportedLetters()`와 새 서버 액션 `adminSetTreeOpen`은 데모 모드에서 고정 데이터와 데모 로그인 쿠키(4.2)로 동작한다. 실서버 분기는 이 표의 계약대로 RPC·update를 부르게 만들어 두지만, 실서버 확인과 `adminUpdateSpecialTree`·`getTreeBySlug`의 허락 대기 처리는 S21에서 한다.
- 화면에서 쓰지 않는 함수: `getOwnedSpecialTrees()`, `getSpecialTrees()`, `claimTree`, `adminIssueClaimCode` — 앱 코드에서 지웠다 (2026-12-02, PR #33). DB 함수와 값은 남긴다 (6장). 교수님께 편지를 전하는 방법은 초대 코드가 아니라 열람 링크다 (4.6, T9).

- `ProfessorRow = { id, slug, owner_name, department }` — 열린 트리만 오므로 `slug`는 늘 있다 (S7, 4.6). `AdminTreeRow`에서도 `like_count`를 뺐다.
- 초대 코드(`claimTree`, `adminIssueClaimCode`)는 화면과 앱 코드에서 뺀다. DB 함수와 `claim_code` 값은 남기고 실행 권한만 거둔다 (`0010`, 6장).

## 3. 사용자 흐름

### 트리 주인
1. 홈 → 카카오/구글 로그인 → **이름·트리 색·배경 테마를 고르고** 트리 생성 (F12, 미리보기가 바로 바뀜. 트리 이름은 자동으로 "OO님의 트리")
2. 트리 링크 공유 (Web Share / 링크 복사 / 스토리용 이미지, 선택: 카카오톡 공유). 스토리 이미지는 화면의 트리를 캡처해 공유 시트로 넘기고, 공유 시트가 없으면 이미지를 띄워 "길게 눌러 저장"을 안내. `/me`에서도 링크 복사·공유를 할 수 있고, 스토리 이미지는 트리 화면에서만 저장
3. 내 트리(`/me` → 내 `/t/[slug]` 주인 화면)에서 트리·공유·스토리 이미지 저장과 메뉴를 한 화면에서 쓴다 (F10, 5.1). (선택) "내 트리 수정하기"(`/me/style`)에서 이름과 배경·트리 색 짝을 바꾼다 (4.7, F12)
   - **내 트리 화면 구성 (D7 추천안, 2026-12-03 — F12 구성을 바꾼다)**: 위쪽 바(로고 + D-day 배지) → "내 트리" + 트리 이름 → 트리 → 넘기기(처음 · ◀ n/N ▶ · 최신) → **내 트리 수정하기**(크림, → `/me/style`: 이름·색·테마, 일반 트리에서만 — 교수님·특별 트리는 관리자 화면에서 고친다) → **내 트리 링크 공유하기**(주 버튼, POSTECH Red) → **인스타 스토리에 올리기**(크림) — 셋 다 같은 모양(눈 얹은 알약 버튼, 왼쪽에 선 아이콘 연필·링크·인스타 모양, 2026-12-04 사용자 요청). 세 번째 버튼은 2026-12-07 베타 점검에서 "스토리용 이미지 저장"이 저장만 하는 버튼처럼 읽힌다는 의견으로 이름을 결과(스토리에 올리기)로 바꾸고, 사진 찍기로 읽히던 카메라 아이콘을 둥근 사각형 인스타 모양으로 바꿨다. 동작(이미지 만들기 → 공유 시트, 없으면 "길게 눌러 저장" 안내)은 그대로 → 안내 한 줄 "편지는 12월 25일 0시에 열려요"(공개 후엔 "장식을 눌러 편지를 읽어 보세요") → 관리 카드((관리자만) 관리자 페이지 · 로그아웃). 받은 편지 수("N개의 편지가 달렸어요")와 전구 안내 줄은 뺀다. 화면 배경은 트리의 배경 테마(`THEMES[].bg`)를 그대로 쓴다.
   - **링크 공유 (F12, 2026-12-07 공유 창 없앰)**: "내 트리 링크 공유하기"를 누르면 곧바로 휴대폰 공유 시트(`navigator.share`, 제목·"내 트리에 편지를 달아줘! 🎄"·주소)를 연다. 카카오톡·인스타 DM·메시지·링크 복사는 모두 그 시트에서 고른다. 공유 시트가 없거나(PC·일부 인앱 브라우저) 열지 못하면 링크를 복사하고 "링크를 복사했어요! 카톡·인스타에 붙여넣어 주세요"라고 안내한다. 복사에 실패하면 버튼 아래에 주소를 보여 줘 길게 눌러 복사할 수 있게 한다. 사용자가 시트를 닫으면 아무 안내도 하지 않는다. 예전에는 아래에서 올라오는 공유 창에서 **링크 복사 · 카카오톡 · 인스타그램 DM**을 골랐는데, 카카오 키가 없으면 카카오톡·인스타 DM이 똑같이 공유 시트를 열어 같은 기능이 셋으로 보였다(2026-12-07 베타 점검). 카카오 SDK 카드 공유(C11, `lib/kakao.ts`)는 지금 화면에서 쓰지 않는다 — C11을 하게 되면 카드 공유가 공유 시트와 다른 기능이 되므로 그때 버튼을 따로 더한다. 인스타그램은 웹에서 DM으로 바로 보내는 공식 방법이 없다. 내 트리 주소 표시·"색·테마 바꾸기"·"이름 바꾸기" 버튼은 수정하기로 합쳐서 뺐다
4. 크리스마스 전: 받은 편지 **개수**만 보이고, 장식을 누르면 "🔒 D-N"
5. (C8) 편지 창에서는 이전·다음 편지로 이어 읽을 수 있다. 순서는 트리의 장식 순서이고 편지가 있는 장식만 넣는다. 봉투 연출은 첫 편지에만 나온다 (C8 후속, 2026-12-07): 닫힌 봉투가 0.4초 동안 아래에서 올라오며 나타나고 **봉투를 누르거나 Enter·Space**로만 열린다(자동으로 넘어가지 않음). 이때 봉투 바깥을 누르면 창이 닫힌다. 누른 뒤 0~0.5초 열린 봉투가 4% 위로 올라오며 나타나고 닫힌 봉투가 사라짐 → 0.65~1.25초 봉투 전체가 사라지며 편지지가 아래에서 올라오며 커짐(8% 위로, 80% → 100%). 여는 중에 다시 누르면 편지지 단계로 바로 넘어간다. 동작 줄이기면 봉투 없이 바로 편지지.
   12/25 0시 이후: 장식을 누르면 봉투 애니메이션(닫힌 봉투 → 열린 봉투 → 편지지, D5 `public/letter/`)과 함께 편지 열람. 고백 편지는 이때만 "고백 편지" 라벨(하트 아이콘이 붙은 알약 모양, 이모지 💘 대신. 모양은 [`docs/d5/README.md`](./docs/d5/README.md))과 고백 편지지(`letter-confession.svg`)로 표시. 부적절한 편지는 신고/숨기기

- 홈 버튼은 상태에 따라 다르다 (F11): 로그인 전 "내 트리 만들기"(→ `/login?next=/create`) / 로그인·트리 없음 "내 트리 만들기"(→ `/create`) / 로그인·트리 있음 "내 트리 보러 가기"(→ 내 `/t/[slug]`). 그 아래 교수님 입구는 버튼 대신 **칠판 카드** "교수님께 마음 전하기"(D7 추천안: '교수님 트리' 표시, "허락해 주신 교수님 트리에 익명 감사 편지를 남겨요.", 크림색 "교수님 찾아보기 →"(→ `/professors`), 교수님 포닉스 `public/ponix-prof.svg`). 카드 전체가 하나의 링크다. 내 트리 조회만 실패하면 첫 버튼 자리에 "내 트리를 잠시 불러오지 못했어요" + 다시 불러오기. 헤더 오른쪽 "로그인"은 로그인 후 "내 트리"(→ `/me`)로 바뀐다.
- 로그인 화면은 "편지를 쓰는 친구는 로그인이 필요 없다"고 안내한다. 인스타·카톡 인앱 브라우저에서는 Google 로그인이 막힐 수 있어 카카오를 권하고 "이 페이지 링크 복사"로 외부 브라우저를 안내한다.

### 친구 (로그인 없음)
1. 인스타 링크 → 트리 화면 → "트리 꾸며주기" (`/t/[slug]/write`)
2. **1/2 장식 고르기**: 위쪽 바 "← 트리로 · 1 / 2 장식 고르기" + "○○님의 트리 꾸며주기" + 작은 트리 미리보기 + 탭 (기본 / POSTECH / 학과. 교수님 전용 탭은 2026-11-29에 장식을 모두 빼서 없음) → "이 장식으로 편지 쓰기"
   - 미리보기(C13)는 `TreeScene`을 작게 그린다: 그 트리의 색(`tree_color`)·테마·전구 단계 + 이미 달린 장식(트리 화면의 마지막 페이지) + 고른 장식을 다음 자리에 pop-in. 미리보기 안의 별·포닉스·장식은 눌리지 않는다 (`inert`). 마지막 페이지가 꽉 찼으면 새 페이지에 고른 장식 하나만 그린다
3. **2/2 편지 쓰기**: 위쪽 바 "← 장식 다시 고르기 · 2 / 2 편지 쓰기" + 고른 장식 카드 + 닉네임(선택, 기본 "익명의 산타", 아래 안내 "비워 두면 '익명의 산타'로 달려요.") + 편지(1~1000자, 글자 수 표시) + "💘 이 편지는 고백이에요" 체크(선택, 교수님 트리에는 없음) + "편지는 12월 25일 0시에 트리 주인만 읽을 수 있어요." → "트리에 달기"
   - **뒤로 가기**: 2단계로 갈 때 브라우저 기록을 한 칸 추가해, 폰의 뒤로 가기는 "← 장식 다시 고르기"와 같다 (한 번 더 누르면 트리로). 단계를 오가도 입력은 그대로다. 새로 고치면 1단계에서 다시 시작하고, 남아 있던 2단계 기록 표시는 지운다 (그래야 "← 장식 다시 고르기" 한 번으로 1단계에 돌아온다)
   - **임시 저장**: 고른 장식·닉네임·편지·고백 체크를 그 탭의 `sessionStorage`(트리별 키)에 저장해, 같은 탭에서 다시 들어오면 되살린다 (인앱 브라우저가 새로 고쳐도 남음). "트리에 달기"가 성공하면 지운다. 서버에는 아무것도 보내지 않는다
   - 버튼은 화면 아래에 고정하지 않고 내용 끝에 둔다 (인앱 브라우저 키보드가 입력창·버튼을 가리지 않게)
4. 성공하면 `/t/[slug]?added=1`로 돌아가 새 장식이 pop-in. 완료 화면에는 "트리 보러 가기"·"나도 트리 만들기"
5. 실패 문구 (5.2 응답 코드별): `400` 금칙어 "쓸 수 없는 말이 들어 있어요" · 길이 오류 · `404` "트리를 찾을 수 없어요" · `429` "잠시만 쉬었다 써 주세요 — 루돌프가 숨 고르는 중이에요". 입력한 내용은 지우지 않는다.
   - 2단계 위쪽에 오류 상자(`role="alert"`, 제목 + 본문)로 보여 주고 그 자리로 스크롤한다. 제목은 응답 코드로 정하고(`400` "쓸 수 없는 말이 들어 있어요" — 길이·장식은 클라이언트가 먼저 검사하므로 `400`은 대부분 금칙어 · `404` · `429` 위 문구 · 그 밖 "편지를 달지 못했어요"), 본문은 서버의 `error` 문구를 그대로 쓴다. 응답 형식(5.2)은 바꾸지 않는다. 네트워크 오류는 "인터넷 연결을 확인해 주세요".

### 학생 → 교수님 (`/professors`)
1. 홈의 "교수님께 마음 전하기" 카드 → `/professors` (로그인 없이 볼 수 있음)
2. 트리가 열린 교수님만 **이름순**으로 목록(이름·학과). 이름·학과로 검색 (4.6, 2026-12-03)
3. "트리 꾸미러 가기" → `/t/[slug]/write` (친구 흐름과 같음)
4. **하트(관심) 버튼은 두지 않는다** (2026-12-03 결정: 허락 대기 트리가 없어져 관심을 모을 일이 없음). 로그인 없이 쓸 수 있는 화면이 된다.
5. **교수님 트리 요청 (S23, 2026-12-08)**: 목록 아래 "찾는 교수님이 없나요?" 카드에서 교수님 이름·학과를 모두 적어(학과 필수 — 동명이인을 가린다) 트리를 열어 달라고 요청한다. **로그인한 학생만**(로그인 안 했으면 "로그인하고 요청하기" → `/login?next=/professors`), **12/16 23:59(KST)까지**(`app_config.request_until`, DB가 강제 — 지나면 카드를 숨긴다). 보내면 "요청했어요! 교수님이 허락하시면 트리가 열려요"만 보이고, **요청한 이름·요청 수는 학생 화면 어디에도 보이지 않는다** (허락 전 이름 공개를 피함, 4.6). 같은 학생이 같은 이름·학과를 다시 보내면 한 번으로 센다
6. 링크로 공유되는 공개 화면이라 `loading.tsx`(뼈대 화면)를 두지 않는다 (5.1 공통 상태 — 스트리밍되면 미리보기 봇이 og 태그를 못 읽음). 목록 조회 실패는 `app/error.tsx` (2.3 오류 계약)

### 교수님 트리 (관리자)
- 운영진이 메일로 허락을 받은 교수님만, 관리자가 `/admin` "교수님 트리 만들기" 탭에서 트리를 만든다 (칠판 테마, 학과 선택). **만들면 바로 열린다** (4.6). 트리 주인은 만든 관리자 계정이다. 주인 이름은 "OO 교수님"처럼 적는다 — 화면은 이름이 "님"으로 끝나면 "님"을 더 붙이지 않는다 (4.6 "이름 뒤 님").
- "교수님 목록" 탭(최근 만든 순): 위에 이름·학과 검색과 요약("교수님 N명 · 닫힘 N · 링크 없음 N"). 카드마다 편지 수, "트리 보기"·"정보 수정", 교수님 열람 링크(만들기 / 복사 — 화면에서 다시 만들기는 없음, 2026-12-08), 카드 맨 아래 따로 "트리 닫기"(확인 창) — 닫힌 트리는 그 자리에 "다시 열기". 버튼을 누른 뒤에는 그 카드로 돌아와 잠깐 강조한다(저장이 실패해 이동하지 않으면 기억을 지운다). 같은 종류의 버튼을 연달아 눌러 돌아오는 주소가 그대로여도(예: `?tab=list&toast=link_issued` 두 번) 목록이 새로 받은 데이터를 기준으로 다시 확인해 돌아온다. 정보 수정을 저장해 돌아오면 그 카드의 수정 폼은 접는다. 검색 중에 버튼을 눌렀으면 돌아올 때 검색어도 되살린다(카드 기억과 함께 이 탭의 sessionStorage에 30초). "정보 수정"은 카드마다 따로 펼치고 접으며, 접어도 입력한 값은 남는다. 허락 대기·관심 수·상태 거르기는 없다 (2026-12-03 결정, 4.6).
- 교수님이 철회하시면 "트리 닫기", 실수였으면 "다시 열기" (4.6). 운영 절차는 `docs/s7-professor-setup.md`.
- 초대 코드 발급·입력 화면은 없다. 교수님께는 **비밀 열람 링크**로 편지를 전한다 (T9, 4.6): "교수님 목록"에서 교수님마다 "열람 링크 만들기" → 링크 복사 → 관리자가 교수님께 직접 전달(메일·메신저). 화면에는 "링크 다시 만들기"가 없다 (사용자 결정 2026-12-08) — 링크를 바꿔야 하면 운영진이 Supabase SQL 편집기에서 `read_key`를 바꾼다 (`docs/s7-professor-setup.md` 4장).
- 교수님은 링크로 자기 트리를 열고, **트리에 저장된 교수님 학교 메일로 인증**(메일로 받은 6자리 코드 입력)한 뒤 12/25 0시 이후 장식을 눌러 편지를 읽는다 (공개 전에는 잠금·카운트다운, 인증은 공개 전에도 미리 할 수 있다). 링크만으로는 편지가 열리지 않는다 (S22, 2026-12-08, 4.6). 관리자는 트리를 만들 때(또는 "교수님 목록" 카드에서) 교수님 학교 메일을 넣는다. 목록 요약에 "메일 없음 N"을 더한다.
- 교수님 개인 계정은 일반 학생과 같다. 로그인하면 자기 트리(`kind = user`)를 만들 수 있다 — 교수님 트리는 관리자 소유 `kind = professor`라 1인 1트리(`trees_one_per_user`, `kind = 'user'`만)와 겹치지 않는다.
- 특별 트리(`kind = special`, 학생회 등)는 **쓰지 않는다** (T9 결정). DB 값은 유지하고 화면에서 만들지 않는다.

## 4. 기능 규칙

### 4.1 핵심 제약
- **공개 시점은 DB에서 강제**: 편지 본문은 RLS로 `트리 주인 AND now() >= app_config.reveal_at`일 때만 조회 가능. 클라이언트 시간과 무관. 교수님 열람 링크도 같다: `get_letters_by_read_key()`가 `is_revealed()`를 확인한다 (4.6). 트리 화면의 "공개됨" 표시도 DB `is_revealed()`로 정한다 (실패하면 서버 시계). `reveal_at`은 전체에 하나뿐이라 **운영 DB에서 당겨 리허설하지 않는다** (모든 트리가 열림) — 리허설은 테스트 Supabase 프로젝트에서만.
- **익명**: 작성자 계정을 저장하지 않음. IP와 브라우저 ID는 솔트 해시(`ip_hash`, `client_hash`)만 저장, 누구에게도 노출하지 않음.
- **고백 편지**: 작성자가 체크. 트리에서는 일반 장식과 똑같이 보이고, `get_ornaments`도 고백 여부를 반환하지 않음 → 주인도 공개 전엔 모름. 홈 화면 "지금까지 총 N명이 고백하였습니다"에만 집계. 공개 후 주인이 편지를 열 때만 라벨 표시.

### 4.2 D-day 연출 (`lib/season.ts`)
| 시점 | 그림 단계 (D3 원본) | 연출 |
| --- | --- | --- |
| ~ D-13 (~ 12/12) | `lv1` | 쌓인 눈·선물 없음. 12/7 이전엔 불 꺼진 트리, "12월 7일부터 트리에 불이 하나씩 켜져요" |
| D-12 ~ D-8 (12/13 ~ 12/17) | `lv2` | 바닥 눈 + 가지 위 눈 조금 |
| D-7 ~ D-1 (12/18 ~ 12/24) | `lv3` | 꼭대기 별이 빛나기 시작, 가지 위 눈 중간, 트리 아래 선물 1개 |
| 12/25 ~ | `lv4` | 전구 24개 그대로 (12/24와 같은 노란 전구, 무지개 없음), 눈 수북, 선물 2개 |

- 전구는 그림 단계와 따로 **12/7(배포일)에 0개로 시작해 12/24에 24개**가 다 켜진다 (`lib/season.ts` `LIGHTS_FROM_DAYS` = 18, 하루 1~2개씩 고르게, 트리 전체에 흩어진 순서). 안내 문구는 "전구 N/24개 켜짐 · 크리스마스까지 매일 켜져요". 내리는 눈도 12/7부터 늘어난다.
- 단계는 다시 그린 원본(`docs/d3/re/`)의 `lv1~4`를 날짜에 대응한 것이다 (C5, 2026-12-03 결정). 배포가 12/7(월)이라 **첫 화면이 `lv1`이고 12/25에 `lv4`**가 되도록 12/7 ~ 12/24를 셋으로 나눴다 (`lv1` 6일 · `lv2` 5일 · `lv3` 7일). 단계는 `TreeScene`이 `season.daysLeft`·`revealed`로 정한다: 공개됐으면 `lv4`, `daysLeft <= 7`이면 `lv3`, `<= 12`면 `lv2`, 나머지 `lv1`. 별이 빛나는 시점(D-7)과 `lv3`이 같다.

- 개발/데모 모드에서 `?dday=N`으로 미리보기 (프로덕션에선 무시, 편지 권한과 무관)
- **데모 모드에서만** `/t/<slug>?owner=1`로 주인 화면 미리보기 (공유 버튼·인스타 스토리에 올리기·"내 페이지"). 인앱 브라우저 QA(C1)용이며 `?dday=N`과 함께 쓸 수 있다. 기준은 `NODE_ENV`가 아니라 `demoMode`(Supabase 환경변수 없음)라서 Supabase가 설정된 서버에서는 무시된다. 화면만 주인용으로 그리고 편지 본문 권한(RLS)과는 무관하다. `?owner=1&dday=0`이면 장식을 눌러 가짜 데모 편지(고백 편지 1통 포함)를 열 수 있다 — 데모 `getLetters()`가 돌려주는 고정 문구이며 DB와 무관하다. 데모 화면에는 "주인 화면으로 보기" ↔ "방문자 화면으로 보기" 전환 링크와 "데모: 주인 화면 미리보기" 표시가 나온다.
- **데모 로그인 (F9, 데모 모드에서만)** — 와이어프레임 전체 화면을 데모 주소에서 보여 주기 위한 가짜 로그인. `/login`의 카카오·구글 버튼이 실제 OAuth 대신 이 브라우저의 쿠키(`demo_session`)에 로그인 상태를 저장한다. 쿠키가 있으면 `getUser()`·`getProfile()`(관리자로 취급)·`getMyTree()`가 데모 값을 돌려줘 로그인 후 홈·`/create`·`/me`·`/me/style`·`/admin`을 볼 수 있다.
  - 로그인이 필요한 화면(`/me`·`/create`·`/me/style`·`/admin`)을 로그인 없이 열면 `/login` 대신 `/auth/demo?next=…`로 보내 바로 데모 로그인한다. 데모 로그인은 와이어프레임 `/me`처럼 "포닉스님의 트리"가 있는 상태로 시작하고, 데모 트리(`/t/demo`)가 **이 브라우저에서만** 내 트리가 된다 (이름·색·테마는 쿠키에만 저장. 다른 사람에게는 원래 데모 트리). 로그아웃하면 쿠키를 지운다.
  - 관리자 화면의 만들기·허락·신고 처리는 데모에서 저장되지 않고 "데모라 저장되지 않아요"로 알린다.
  - `demoMode`가 아니면(Supabase 설정됨) 이 쿠키를 읽지도 쓰지도 않는다. 편지 본문 권한(RLS)과는 무관하다.

**트리 그림 파일 (D3 → C5)** — `public/tree/`. 다시 그린 원본(`docs/d3/re/`, 아래)을 `node scripts/bake-tree.mjs`로 구운 레이어다. 원본을 고치면 이 스크립트를 다시 돌린다 (손으로 고치지 않는다).
- 모든 파일은 viewBox `0 0 300 370` 좌표다. 래스터(WebP)는 2배인 600×740px, 배경 투명이고 원점·크기가 같아서 트리 영역(`TreeScene`)에 위치 조정 없이 그대로 겹친다. Chromium에서 600×740으로 그려 굽는다 (`snow-3d` 점 굵기가 렌더링 크기에 따라 달라지므로).
- 그림에는 배경이 없다. 배경은 테마(`lib/constants.ts` `THEMES[].bg`, `bg-*.svg`의 그라데이션 값)가 CSS로 칠한다.
- 파일마다 따로 그려 구우므로 원본끼리 겹치는 id(`tier-*`·`star`·`snow-3d`·`outer-glow-*`)는 문제가 되지 않는다. SVG를 화면에 인라인으로 넣지 않는다.

| 파일 | 원본 | 내용 | 겹치는 시점 |
| --- | --- | --- | --- |
| `snow-ground-back.webp` | `tree-green.svg` `1. snow-light` | 바닥 눈 더미 (줄기 뒤) | `lv2` ~ |
| `tree-<색>.webp` (`green`·`beige`·`cream`·`gray`) | `tree-<색>.svg` | 층 3개 + 줄기. 바닥 눈·별은 뺐다 | 항상 |
| `snow-ground.webp` | `tree-green.svg` `레이어 24` | 줄기 밑동을 덮는 눈 (줄기 앞) | `lv2` ~ |
| `snow-1.webp` / `snow-2.webp` / `snow-3.webp` | `lv2`·`lv3`·`lv4`의 `snow-*` | 가지 위 눈 조금 / 중간 / 수북 (하나만 겹친다) | `lv2` / `lv3` / `lv4` |
| `garland.svg` | `lv1` `레이어 10` | 전구 줄(곡선 5개, 벡터). 전구 원은 없음 | 항상 |
| `bulbs.json` | `lv*` 전구 31개 중 24개 | 전구 위치 `[[x, y], …]` (viewBox 단위) | 항상 (켜진 개수는 `bulbsOn`) |
| `gift-1.webp` / `gift-2.webp` | `lv3`·`lv4` `레이어 11` | 선물 1개 / 2개 (하나만 겹친다) | `lv3` / `lv4` |
| `star.webp` / `star-glow.webp` | `star.svg` | 맨 위 별 / 빛나는 별(밝게 + 노란 빛, opacity로 깜빡임) | 항상 / D-7 ~ |

- 겹치는 순서: `snow-ground-back` → `tree-<색>` → `snow-ground` → `snow-N` → `garland` → 전구(HTML) → `gift-N` → 별 → 장식. 원본에서 바닥 눈 `1. snow-light`는 줄기 뒤, `레이어 24`는 줄기 앞이라 두 장으로 나눴다 (둘 다 층과 겹치지 않음).
- `tree-red.webp`(층 색상만 돌린 빨간 트리)는 2026-12-06부터 쓰지 않는다 — 포닉스 이스터에그가 트리 대신 배경을 바꾼다 (4.3). 파일과 `bake-tree.mjs`의 굽기 줄은 지울지 PR에서 정한다.
- 트리 파일의 바닥 눈은 트리 그림에서 빼서 `lv1`(~12/12)에는 눈이 보이지 않는다.
- 전구는 그림에 넣지 않는다. 원본의 전구 31개(`레이어 6·7·8`, `outer-glow` 필터)는 굽지 않고, `bulbs.json` 좌표에 HTML 원 + `box-shadow`로 그린다(아래 C2 규칙). `bulbs.json` 24개는 원본 전구 31개 중 24개와 위치가 같다 (C5에서 확인, 오차 0.1 이하). 개수는 `TOTAL_BULBS`(24)와 같고, 배열 순서는 의미가 없다 (점등 순서는 `TreeScene`의 `LIGHT_ORDER`). 꺼진 전구는 원본 색 `#9f9985`, 켜진 전구는 원본의 노란빛(`#f6ce52`)이다. 12/24에 24개가 다 켜지고 12/25 이후에도 그대로 둔다 (무지개 순환은 C5에서 뺐다, 2026-12-03). 별 탭 체이스는 코드가 그린다.
- 별: 트리 파일의 별은 `lv2~4`의 눈에 묻히므로 빼고 `star.webp`를 맨 위에 겹친다. 빛나는 별(D-7 ~)은 `star-glow.webp`를 위에 겹쳐 opacity만 움직인다.
- 쌓인 눈의 입체감 필터 `snow-3d`(바탕은 거의 흰색, 그늘은 성긴 푸른 점)는 필터째 WebP로 구웠다. 화면에서 SVG 필터로 그리지 않는다 (아래 C2 규칙). 구운 결과는 디자인팀이 확인한다.

**다시 그린 원본 (D3, PR #34, 2026-12-02)** — [`docs/d3/re/`](./docs/d3/re/README.md). 디자이너가 트리 색·배경별로 다시 그린 일러스트레이터 원본 13개다. 모두 viewBox `0 0 300 370`이라 위치 조정 없이 겹친다.
- 겹치는 순서: 배경 `bg-<색>` → 트리 `tree-<색>` → 단계 `lv1~4` → 별 `star` (맨 위). `star`는 트리 파일의 별이 `lv2~4`의 눈에 묻히지 않게 한 번 더 덮는 별이라 **반드시 맨 마지막**에 겹친다.
- 색 대응 (4.7): `tree-green`·`tree-beige`·`tree-cream`·`tree-gray` = `trees.tree_color` `green`·`beige`·`cream`·`gray`, `bg-navy`·`bg-green`·`bg-magenta`·`bg-charcoal` = `trees.theme` `classic`·`forest`·`magenta`·`charcoal`. 예전 id(`retired`)는 `lib/constants.ts`의 `artAs`가 가리키는 그림으로 그린다.
- 앱은 원본을 직접 쓰지 않고, C5에서 위 `public/tree/` 레이어로 구워 쓴다 (`scripts/bake-tree.mjs`). 4단계(`lv1~4`)는 위 시점 표대로 날짜에 대응했다. `bg-*`는 테마 배경(`THEMES[].bg`, CSS 그라데이션)으로 쓴다.
- 트리 그림 고르기 (`TreeScene`): 칠판(`chalkboard`, 교수님)은 D8 시안대로 칠판 배경 + 베이지 트리. 예전 id(`retired`)는 `artAs` 그림으로 그리되, 테마나 트리 색 중 하나라도 예전 id라 `artAs`로 바꾼 조합이 4.7의 짝이 아니면 **테마의 짝 트리**로 그린다 (예: `postech`+`red` → 마젠타 + 크림). 예전 색을 그대로 재현할 수 없고, 짝이 아닌 같은 계열 조합(초록 배경 + 초록 트리, 대비 약 1.4:1 — PR #35 리뷰)이 생기지 않게 하려는 것이다. 둘 다 지금 고를 수 있는 id면 짝이 아니어도 저장된 그대로 그린다 (F12 이전 저장분).

**애니메이션 성능 규칙 (C2)** — 저사양 폰 기준. 측정값과 실기기 체크리스트는 [`docs/qa-c2-device.md`](./docs/qa-c2-device.md).
- 계속 도는 애니메이션은 `transform`·`opacity`만 움직인다. `filter`·색(`color`, `fill`)·그림자를 무한 애니메이션하지 않는다 (매 프레임 메인 스레드에서 다시 그린다). 색이 바뀌어야 하면 색이 다른 복사본을 겹쳐 `opacity`로 바꾼다 (빛나는 별).
- 전구는 SVG 필터 없이 HTML + `box-shadow`로 그린다.
- 내리는 눈은 초당 30번 그리고, 탭이 가려지면 멈춘다. 캔버스는 CSS 픽셀 크기(1배)로 둔다.
- `prefers-reduced-motion`이면 (C9에서 확정)
  - 계속 도는 연출(눈·장식 흔들림·전구 깜빡임·체이스·별)은 멈춘 채로 보여 준다.
  - 화면을 가로지르거나 크게 움직이는 연출(산타 썰매, 폭죽 `canvas-confetti`, 떠오르는 하트)은 **보여 주지 않는다**. 안내 문구(토스트)는 그대로 띄운다.
  - 탭해서 나오는 반응은 움직임 없이 남긴다: 별은 빛만 잠깐 밝아지고(크기·회전 없음) 전구가 모두 켜진 채 4.5초 머문다(체이스·썰매 없음), 포닉스는 뛰지 않고 배경만 바뀐다(4.3). 나타나는 효과(`pop-in`)는 애니메이션 없이 바로 보인다.
- 연출을 바꿨으면 `node scripts/perf-measure.mjs`(데모 모드 `npm start` 상태)로 전/후를 비교한다. 헤드리스 수치는 비교용이며 실기기 확인을 대신하지 않는다.

**누름 반응 (2026-12-06, 버튼 딜레이)** — 버튼·링크를 누르면 **0.1초 안에** 눈에 보이는 반응이 있어야 한다. 반응이 없으면 사람은 같은 버튼을 또 누르거나 "느리다"고 느낀다. 페이지가 모두 서버에서 그려지고(`force-dynamic`) `/`·`/t/**`에는 `loading.tsx`를 두지 않으므로(링크 미리보기 봇·404, `LoadingSkeleton` 주석) 다음 화면을 미리 받아 둘 수 없다 — 그래서 기다리는 동안 보여 줄 것을 정한다.
- **다른 화면으로 가는 링크**: `components/NavProgress.tsx`(`app/layout.tsx`에 한 번)가 누른 링크에 `data-pending`(눌린 크기 + 은은한 깜빡임)을, `<html>`에 `data-nav="pending"`(맨 위 3px 진행 막대)을 붙이고, 주소가 바뀌면 지운다. 같은 주소·새 창·내려받기 링크는 건너뛰고, 주소가 15초 안에 바뀌지 않으면 지운다. 진행 막대는 0.12초 뒤부터 보여 미리 받은 화면처럼 바로 넘어가면 깜빡이지 않는다. 스타일은 `app/globals.css`, `transform`·`opacity`만(위 성능 규칙), 동작 줄이기면 깜빡이지 않고 멈춘 막대만.
- **폼·서버 액션 버튼**: `useFormStatus`·`useActionState`의 `pending`으로 버튼을 막고 "…하는 중" 문구로 바꾼다 (지금 `TreeForm`·`LoginButtons`·`Admin*Form`·`ConfirmSubmitButton`이 그렇게 한다). 새 폼도 같은 방식.
- **탭 지연**: 링크·버튼·탭에는 `touch-action: manipulation` — 두 번 탭 확대를 기다리느라 탭이 늦게 눌리는 예전 인앱 WebView 대비. 핀치 확대는 그대로 된다 (WCAG 1.4.4, `layout.tsx` viewport 주석).
- **기다릴 이유가 없으면 기다리지 않는다**: 편지를 달면 안내 문구(고백)가 있을 때만 읽을 시간을 두고, 없으면 곧바로 트리로 이동한다 (폭죽은 `body` 위 캔버스라 이동 중에도 이어진다). 누른 뒤에 받는 무거운 코드(스토리 이미지 `html-to-image`)는 그 버튼이 있는 화면(주인 화면)에서 한가할 때 미리 받는다.
- 버튼 동작을 바꿨으면 `node scripts/tap-latency.mjs`(데모 모드 `npm start` 상태, CPU 4배 감속 + 서버 요청마다 0.5초 지연)로 "누름 → 첫 반응 → 완료"를 전/후 비교한다. 첫 반응은 누른 요소·진행 표시·주소 변화 중 가장 이른 것.

**접근성 (C9)** — 키보드·스크린 리더로도 트리를 보고 편지를 쓰고 읽을 수 있어야 한다. 클라이언트 컴포넌트 기준이며, 페이지·폼은 같은 규칙을 프론트엔드가 따른다.
- **포커스 표시**: 키보드 포커스(`:focus-visible`)는 `app/globals.css`의 공통 링(안쪽 남색 2px + 바깥 노랑 3px)으로 남색·흰 배경 모두에서 보이게 한다. 입력창·버튼에 `outline-none`을 쓰지 않는다. 링 규칙은 `@layer base` 안에 둬서 선택 표시용 `ring-*`·`shadow-*` 유틸리티를 덮지 않는다. 버튼·링크는 마우스·터치 포커스에 링이 뜨지 않지만, 글자 입력창(닉네임·편지 등)은 브라우저가 터치·마우스 포커스도 `:focus-visible`로 보므로 탭할 때마다 링이 뜬다 (입력 중인 칸 표시로 둔다).
- **이름**: 이모지·그림만 있는 버튼·장식은 `aria-label`로 이름을 주고, 안의 이모지·그림은 `aria-hidden`(그림은 `alt=""`). 트리 장식은 "장식 이름 장식, N번째"(예: "빨간 방울 장식, 3번째" — 같은 장식을 구분하는 지금 트리 안의 순서)이고 공개 전이면 ", 12월 25일에 열려요"를 붙인다. **닉네임은 넣지 않는다** (D7, C4 적용 2026-12-03): 화면에 닉네임이 보이지 않으니 보이는 사람과 같은 정보만 주고, 닉네임은 편지를 열면 제목 "From. 닉네임"으로 읽힌다. `get_ornaments`는 `0015`부터 닉네임을 늘 빈 값으로 돌려준다 — 닉네임은 공개 뒤 편지 목록(`getLetters`·열람 링크)에서만 온다. 화면에 보이는 글자가 없으므로 WCAG 2.5.3(axe `label-content-name-mismatch`)과도 부딪히지 않는다. 별·포닉스는 누르면 무엇이 되는지 이름에 적는다.
- **알림**: 화면에 잠깐 뜨는 안내(토스트)는 항상 붙어 있는 `role="status"` 영역에도 같은 문구를 넣어 스크린 리더가 읽게 한다. 화면에 글자 없이 그림·빛으로만 알리는 변화(별을 눌렀을 때의 썰매·전구 체이스)는 화면 토스트를 띄우지 않고 `role="status"`에만 짧게 적는다 — 보는 사람이 그림으로 아는 것을 듣는 사람도 알게 (4.3). 켜고 끄는 버튼의 상태(포닉스 배경)는 `aria-pressed`로 전해지므로 따로 읽지 않는다. 같은 문구가 연달아 나와도 다시 읽도록 한 번 비웠다가 넣는다.
- **트리 넘김 포커스**: ←/→로 트리를 넘기면 장식 묶음이 새로 만들어지므로, 포커스를 새 트리의 첫 장식으로 옮긴다.
- **편지 창(`LetterModal`)**: `role="dialog"` + `aria-modal` + 이름("닉네임의 편지"). 열면 포커스가 창 안으로 가고(닫힌 봉투 단계는 봉투 버튼 "편지 열기", 여는 중에는 창 자체, 펼쳐지면 편지 제목 "From. 닉네임" — 스크린 리더가 제목·본문 순서로 읽게), Tab은 창 안에서만 돈다. Esc·바깥 누르기·"닫기"로 닫고, 닫으면 열었던 장식으로 포커스가 돌아간다. 신고로 숨기면 그 장식이 사라지므로 트리 제목으로 옮긴다.
- **편지 쓰기 장식 탭**: 탭 목록은 ←/→/Home/End로 옮기고 Tab 순서에는 고른 탭 하나만 둔다.
- **터치 영역**: 클라이언트 소유 버튼(장식·별·포닉스·트리 넘김)은 최소 44×44px (장식 버튼은 `h-11 w-11` 44×44px, 그 안의 보이는 장식은 34px — D7).
- **색 대비**: 글자는 배경과 4.5:1 이상. 트리 위 장식 아래에는 닉네임 라벨이 없다 (D7 결정 2026-12-02, C4에서 적용 2026-12-03). 닉네임은 편지를 열었을 때 편지 위("From. 닉네임")에서만 보인다. 편지 쓰기의 닉네임 안내는 "비워 두면 '익명의 산타'로 달려요." 한 문장이다. 실명 경고 문장("다른 사람도 볼 수 있으니 실명은 쓰지 마세요.")은 뺐다 (사용자 결정 2026-12-08 — 닉네임은 공개 뒤 편지를 여는 사람에게만 보인다, 위 "이름").
- 점검: `node scripts/a11y-check.mjs --axe <axe.min.js 경로>`(데모 서버 실행 상태)로 데모 화면에 axe-core critical·serious 위반이 없는지 본다. axe-core는 저장소 의존성으로 넣지 않고 따로 받아 경로만 넘긴다. 결과와 키보드 점검표는 [`docs/qa-c9-a11y.md`](./docs/qa-c9-a11y.md).

### 4.3 이스터에그
- **꼭대기 별**: **한 번 탭** → 반짝 + 전구 전부 켜지며 체이스 + 산타 썰매 (2026-12-06, 예전엔 7연타. 연타 횟수는 세지 않는다)
  - 썰매가 지나가는 4.5초 동안 다시 누르면 별만 반짝이고 썰매·체이스는 겹치거나 처음부터 다시 나오지 않는다. 지나간 뒤 누르면 다시 나온다.
  - 썰매는 그림 한 장 `public/tree/sleigh.webp`: 루돌프 2마리가 끄는 산타 썰매, **오른쪽을 보고 왼쪽 → 오른쪽**으로 난다. 가로 3:1, **960×320px WebP, 배경 투명**, 그림이 위아래 여백 없이 꽉 차게. 다른 에셋(D3 트리·D6 포닉스·D4 장식)과 어울리는 손그림·플랫 느낌. 사용자(디자인)가 Adobe Firefly로 그리고 배경을 지운 투명 PNG(1024×1024)를 그림 둘레에 맞춰 잘라 WebP로 넣었다 (2026-12-06, 47KB). 별을 눌렀을 때만 받는다.
  - 화면 위쪽(top 18%)을 4.5초 동안 가로지른다. 화면 폭 72%(최대 320px). 움직임은 `transform`만, 화면 폭만큼의 `overflow: hidden` 띠 안에서 움직여 가로 스크롤이 생기지 않는다. 동작 줄이기면 썰매는 그리지 않는다 (4.2).
  - "호호호! 산타가 불을 켜고 지나갔어요" 같은 **화면 알림은 띄우지 않는다**. 스크린 리더에는 `role="status"`로 "산타 썰매가 지나가며 전구를 모두 켰어요"만 읽힌다 (4.2 접근성 "알림").
- **포닉스**: 트리 왼쪽 아래 포닉스 탭 → **트리 화면 배경이 빨간 그라데이션**으로 (다시 탭하면 원래 테마 배경). 트리 그림은 원래 색 그대로 둔다 (2026-12-06, 예전엔 트리를 `tree-red.webp`로 바꿨다).
  - 배경 색은 사용자가 준 인스타 스토리 포스터(9:16)에서 뽑은 값, 위 → 아래: `#8E1B1D` 0% · `#9E2525` 40% · `#B23A33` 100% (포스터의 아래쪽 살구색 `#C15143`~`#E5AD97`은 흰 글씨 명암비가 4.5:1 아래라 뺐다 — 배경 층이 화면에 고정돼 스크롤 내내 아래쪽 글씨 뒤에 깔린다), 그 위에 작은 눈 점(`StoryCard`의 `SNOW_DOTS`와 같은 크림색 점). POSTECH Red 토큰(`#AC145A`, 마젠타 계열)과는 다른 빨강이고 이 연출에만 쓰므로 `@theme` 토큰으로 두지 않고 `app/globals.css`의 `.ponix-red-bg` 한 곳에 둔다.
  - 칠하는 곳: 트리 화면(`TreeView`, 주인·방문자)이 테마 배경 위·눈(`Snow`) 아래에 화면 크기(`fixed inset-0`) 층을 하나 깔고 `opacity`로 0.5초 동안 겹친다 (색·배경을 애니메이션하지 않음 — 4.2 성능 규칙). 처음 누른 뒤에만 그 층을 만든다. 글자색은 테마 그대로(밝은 글자).
  - 알림 없음 — 화면(배경)만 바뀐다 (2026-12-06 사용자 결정). 버튼 이름 "포닉스 (누르면 배경이 빨간색으로)" / "포닉스 (누르면 원래 배경으로)", `aria-pressed`로 켜짐·꺼짐을 알린다.
  - 트리 화면에서만 바뀐다: 스토리용 이미지(`StoryCard`)는 언제나 테마 배경, 편지 쓰기·홈·로그인·트리 만들기 미리보기는 `onPonixRed`를 넘기지 않아 포닉스가 뛰기만 한다 (2.2).
  - 동작 줄이기: 포닉스는 뛰지 않고 배경만 바뀐다 (겹치는 전환도 없이 바로). 그림은 POSTECH 공식 캐릭터(D6) — **C6에서 적용(2026-12-03)**, `TreeScene`의 `Ponix()`가 `<img>` 두 장을 그린다: 평소에는 `public/ponix.svg`(기본 포즈), 레드 트리인 동안은 `public/ponix-tap.svg`(엄지척). 두 파일 모두 512×512 정사각·배경 투명·발끝을 아래에 맞춰서 바꿔 끼워도 제자리다. 여분으로 교수님 포닉스(`ponix-prof.svg`)도 같은 규격으로 두었다 (아직 쓰는 화면 없음, 아기 포닉스는 2026-12-05 삭제). 엄지척 그림은 처음 누른 뒤부터 그려 둔다 — 누르지 않는 방문자는 받지 않고, 처음 한 번은 깜빡일 수 있다 (2026-12-05 최적화). 각 약 19KB(PNG를 넣은 SVG). 탭 순간 `ponix-hop`, 동작 줄이기에서는 뛰지 않고 그림·배경만 바뀐다(4.2). 자세한 건 `docs/d6/README.md`
- **편지 키워드 이스터에그는 없다 (2026-12-07 삭제)**: 예전의 `종강` 폭죽 / `과제·레포트·랩실` 장식이 울음 / `학점·a+` 별이 A+ / `사랑해·좋아해·보고싶` 하트와 그 안내 문구를 모두 뺐다. 편지 내용에 따라 달라지는 연출은 두지 않는다. 편지를 달 때의 연출은 내용과 무관하게 둘뿐이다: 고백 체크 → 떠오르는 하트 + "💘 두근두근... 크리스마스에 전해질 거예요", 그 밖 → 작은 폭죽 (동작 줄이기면 둘 다 연출 없음, 문구는 남김)

### 4.4 운영 / 안전
- **작성 제한**: `submit_letter()` 안에서 세고 저장까지 한 트랜잭션으로 처리 (동시 요청으로 넘을 수 없음)
  - 같은 브라우저(`client_hash`): 분당 5개, 한 트리에 하루 10개
  - 같은 IP(`ip_hash`): 분당 30개 — 캠퍼스망·기숙사에서 여러 학생이 같은 공인 IP를 쓸 수 있어 넉넉하게 둠. 베타(M3)에서 학교망으로 확인 후 조정
  - 같은 IP: 한 트리에 하루 200개 (`rate_ip_tree_day`, `0010`) — 쿠키를 버려 브라우저 제한을 피해도 남는 제한. 공용 IP에서 교수님 트리·인기 트리가 막히지 않게 넉넉하게 시작하고, 베타(M3)에서 학교망으로 확인 후 확정
  - 트리 하나에 1000개까지 (`tree_full`, `0010`). 신고로 숨긴 편지는 세지 않는다 (`0013` — 스팸을 신고하면 자리가 다시 난다). 고백 편지는 일반(학생) 트리에만 저장된다
  - 브라우저 ID는 서버가 발급하는 httpOnly 쿠키 `anon_id` (쿠키를 지워 우회하는 경우는 IP 제한이 막음)
  - 도배가 실제로 생기면 Turnstile 봇 방어를 추가 (6장)
- 금칙어 필터 (`lib/moderation.ts`)
- 주인 신고 → 숨김 → 관리자가 복구/삭제 (`/admin` "신고" 탭, 삭제는 한 번 더 확인). 신고는 **공개 후에만** (`report_letter`가 `is_revealed()` 확인, `0013`) — 공개 전 신고는 주인이 읽지 않고 지우는 것이고, 관리자 신고함으로 본문이 먼저 보이기 때문
- 같은 편지 다시 보내기: `WriteForm`이 편지 한 장마다 `letterId`(UUID)를 만들어 다시 보내도 같은 값을 쓴다. 저장은 됐는데 응답을 못 받아 다시 눌러도 장식은 한 개 (`submit_letter(p_letter_id)`, `0013`)

### 4.5 12/25 0시 동시 접속
모든 편지가 같은 순간에 열리므로 트래픽이 0시 직후 몇 분에 몰린다. 목표: **0시 이후 첫 10분 동안 편지 열람 오류율 1% 미만, 응답 p95 3초 이내** (목표 동시 접속 수는 S18에서 가입 트리 수로 정한다).

- **지금 구조의 부담** (2026-11-16 코드 기준)
  - 트리 페이지 1회 = Supabase 호출 약 7번: 미들웨어 `getUser()`(Auth 서버) · `generateMetadata`와 본문의 `getTreeBySlug` 중복 · 본문 `getUser()` 다시 · `get_ornaments` · `app_config` · `getLetters`. 요청 안에서 중복을 없애는 캐시가 없다.
  - 홈 1회 = `get_stats()`가 `letters` 전체를 4번 `count(*)` 한다. 0시에는 홈 방문도 몰린다.
  - 0시 전에 열어 둔 화면은 저절로 바뀌지 않아 모두가 새로고침을 연타한다 (동시에 몰리는 요청이 몇 배가 된다).
- **규칙**
  - 공개 시각에 화면을 바꿀 때 **모든 클라이언트가 같은 순간에 요청하지 않는다**: 0시가 되면 트리 주인은 0~30초, 방문자는 0~120초 사이 무작위로 기다린 뒤 한 번 새로 고친다. 실패하면 점점 길게(예: 2·4·8·16초, 각자 무작위 가감) 재시도하고, 그동안 "편지를 꺼내는 중" 연출을 보여 준다.
  - 같은 요청 안의 같은 조회는 한 번만 한다 (React `cache()`로 `getUser`·`getTreeBySlug` 중복 제거).
  - 홈 통계는 실시간일 필요가 없다: 결과를 최대 60초 캐시한다. 편지 본문·장식처럼 권한이 걸린 조회는 **캐시하지 않는다** (사용자별 RLS).
  - 공개 시점 판단은 여전히 DB(`is_revealed()`)가 한다. 무작위 대기는 요청을 흩는 용도일 뿐 권한과 무관하다.
  - 서버의 공개 여부 조회(`getIsRevealed`)는 서버 인스턴스에 1분 기억한다: `true`는 언제나, `false`는 공개 시각까지 1분 넘게 남았을 때만 (0시에는 늘 DB에 물어 바로 열린다. 리허설에서 `reveal_at`을 바꾸면 최대 1분 늦게 반영). 미들웨어의 세션 갱신과 페이지의 `getUser()`는 `getClaims()`를 쓴다 (비대칭 서명 키면 Auth 서버를 부르지 않는다. 화면은 사용자 id만 쓰고, 권한은 DB RLS가 다시 본다).
  - **최적화 (2026-12-05, Performance Benchmarker 측정 기준)**:
    - 서버 함수 지역은 Supabase(서울 ap-northeast-2)와 같은 `icn1` (`vercel.json`). 전에는 미국 `iad1`에서 돌아 DB 왕복마다 태평양을 건넜다 (`/professors` 첫 응답 약 1.1초).
    - `public/`의 그림(`/tree`·`/ornaments`·`/letter`·`/ui`·`/fonts`·`/ponix*.svg`)은 `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` (`next.config.ts`). 파일 이름에 해시가 없어 그림을 바꾸면 최대 1시간 늦게 보일 수 있다 (오픈 주에 그림을 바꿀 수 있어 하루가 아니라 1시간). 미들웨어는 `.webp`·`.json`·`.woff2` 등 정적 파일을 건너뛴다.
    - `/professors` 목록은 누가 봐도 같아 서버 인스턴스에 60초 공유 캐시 (관리자가 만들거나 닫으면 최대 1분 뒤 반영).
    - 트리 페이지: Supabase 브라우저 코드(약 67KB)는 주인이 신고할 때만 불러온다. 공개 후 주인 화면은 편지 목록으로 장식을 만들어 `get_ornaments`를 따로 부르지 않고(편지가 0통이면 화면과 DB의 공개 판단이 어긋났을 수 있어 `get_ornaments`로 한 번 더 확인), 편지·프로필은 동시에 받는다.
    - DB `0014`: 편지 읽기 정책·`get_ornaments`의 함수 호출을 쿼리당 한 번으로, `get_stats`는 letters를 한 번만 훑는다.
  - **관측(S15, 2026-11-27)**: Vercel Web Analytics로 방문 수만 센다 (쿠키를 쓰지 않는다). 트리 주소의 `?key=`(4.6)는 보내지 않는다 — 라이브러리는 검색어가 붙은 전체 주소를 보내므로 `components/WebAnalytics.tsx`의 `beforeSend`가 검색어·해시를 지우는 것이 유일한 보호 장치다. referrer는 `beforeSend`가 다루지 않으며 키 주소의 `referrer: no-referrer`(4.6)에 맡긴다 — 이를 무시하는 오래된 인앱 웹뷰에서는 referrer에 키가 남을 수 있다. 스크립트는 환경변수가 있는 배포에서만 붙이고 QA 데모 배포에서는 부르지 않는다 (Preview 배포 방문도 같은 프로젝트 통계에 들어가며 대시보드에서 환경별로 나눠 본다).
  - **인덱스(S17, 2026-11-27)**: 0시 장식·열람 링크 조회(`get_ornaments()`·`get_letters_by_read_key()`)는 "트리 하나 + 숨김 아님"이라 `0008`의 `letters_visible_tree_idx (tree_id, created_at) where not hidden`가 받는다. 주인 화면의 RLS 조회는 정책 조건에 `not hidden`이 항상 들어가지 않아 이 인덱스를 못 쓸 수 있다 — 운영 DB `EXPLAIN`으로 확인 (5.3).
- **공개 순간 새로 고침 (C12, `components/useRevealRefresh.ts`)**
  - 공개 시각이 지나면 무작위 대기 동안에도 "🎁 산타가 편지를 꺼내는 중이에요…"를 보여 주고, 위 카운트다운 자리는 "곧 열려요"로 바꾼다 ("편지가 열렸어요"는 실제로 열린 화면에서만). 이때 장식을 누르면 "편지를 꺼내는 중"이라고 알린다.
  - 한 화면은 앞 요청이 끝난 뒤에만 다음 요청을 보낸다 (응답이 느려도 요청이 겹쳐 쌓이지 않게).
  - 새로 고친 화면이 아직 공개 전이면 2·4·8·16초(각자 0.5~1.5배) 뒤 다시 시도한다. 처음 요청까지 합쳐 5번 안에 안 열리면 "🎅 편지 상자가 붐벼요" 안내와 **다시 시도** 버튼을 보여 준다.
  - **새로 고침이 실패하는 두 경우**도 같은 재시도로 이어간다. 진행 상황(공개 시각·몇 번째 시도·트리 주소)은 탭의 `sessionStorage`에 남긴다 (열람 권한과 무관, 저장이 막히면 그 화면 안에서만 기억). 이어받기와 오류 화면의 "꺼내는 중"은 **같은 주소**일 때만 한다 — 다른 화면(`/me/style`, `/professors`, 다른 트리)으로 옮겨 간 뒤 난 오류는 원래 오류 화면을 보여 주고, 다른 트리는 자기 무작위 대기부터 새로 시작한다.
    - 서버가 500·네트워크 오류를 내면 Next.js가 같은 주소를 **브라우저 새로 고침**으로 다시 연다. 다시 연 화면이 공개 전이면 남은 재시도를 이어가고, 서버 오류 화면(`app/error.tsx`)이면 아래처럼 이어간다. Vercel 자체 오류 페이지(함수 시간 초과 504 등)가 뜨면 앱 코드가 돌지 않으므로 사람이 새로 고쳐야 한다 → S18에서 비율 확인.
    - 페이지 조회 함수가 throw하면 `app/error.tsx`가 트리 화면을 대신한다. 공개 재시도 중이면 오류 화면 대신 "꺼내는 중"을 보여 주며 같은 간격으로 `router.refresh()` + `reset()`을 다시 하고, 다 실패하면 원래 오류 화면(다시 시도·홈으로)을 보여 준다.
  - 폰 시계가 틀려도 공개 시각은 **서버 시각 기준**으로 잡는다: 트리 페이지가 그린 시각(`serverNow`)과 폰 시각의 차이를 처음 한 번 재서 보정한다 (폰이 빠르면 공개 전에 재시도를 다 써 버리고 0시에는 아무것도 하지 않던 문제).
  - 백그라운드 탭·절전: 타이머가 늦게 돌므로 화면이 다시 보이면 남은 시간을 새로 계산한다. 무작위 대기 값은 화면마다 한 번만 뽑아, 탭을 오가도 다시 뽑지 않는다. 재시도 중이면 그대로 둔다.
  - 공개 후 10분이 지나서 **처음 연** 화면이 공개 전 상태이면(`?dday` 미리보기 등) 건드리지 않는다. 공개 전에 열어 두었던 화면은 10분이 지나 다시 보여도 새로 고친다.
  - 확인: 데모 모드에서 `NEXT_PUBLIC_REVEAL_AT`을 몇 분 뒤로 두고 실행한다 (데모 모드의 공개 시각은 이 값, 실서버는 DB `app_config.reveal_at`. `?dday=0`은 처음부터 공개 상태로 그려서 이 동작을 볼 수 없다). `node scripts/reveal-check.mjs`가 주인·방문자 탭을 여러 개 열어 요청 시각을 기록하고, 500·네트워크 오류(브라우저 쪽에서 가로챔)와 페이지 throw(`DEMO_REVEAL_FAILURES`)를 흉내 낸다. `--mode path`는 다른 화면의 오류에 "꺼내는 중"이 뜨지 않는지 확인한다.
- **검증**: 12/24 전에 부하 테스트(S18)로 목표를 확인하고, 무료 플랜 한도에 걸리면 12/24~12/26만 유료 플랜으로 올릴지 정한다 (S19, 6장).

### 4.6 교수님 트리 허락·닫기 (하트는 2026-12-03 화면에서 뺌)
- **허락 받은 교수님만 트리를 만든다 (D7 2026-12-02, 운영 방식 2026-12-03 확정, F1·S7에서 적용)**: 운영진이 교수님께 메일로 허락을 구하고, **허락하신 교수님의 트리만** 관리자가 만든다. 만든 트리는 **바로 열린다**(`is_open = true`). 허락 대기 트리를 미리 만들어 하트로 관심을 모으는 흐름은 쓰지 않으며, 그런 트리는 만들지 않는다(이 결정 전에 시험으로 만든 것이 있으면 관리자 화면에서만 보이고 학생에게는 보이지 않는다). **F1에서 화면 반영 (2026-12-04)**: `adminCreateSpecialTree`가 만든 뒤 바로 연다(2.3), `/admin` 교수님 목록은 "트리 닫기"·"다시 열기"만 두고 허락 대기 거르기·"허락 받음 · 트리 열기"·관심 수를 뺐다, `/professors`는 아래 목록 규칙. **S7 (`0012`, 2026-12-04)**: RPC `admin_create_special_tree`가 처음부터 `is_open = true`로 만든다. 앱은 만든 뒤 실제 `is_open`을 읽어 닫혀 있을 때만 한 번 더 연다(PR #49 리뷰 — 성공했는데 "열지 못했어요"가 뜨거나, 닫혔는데 "열렸어요"가 뜨지 않게). 실제 준비 순서는 [`docs/s7-professor-setup.md`](./docs/s7-professor-setup.md). 화면은 `docs/d7/README.md` 관리자 절.
- **교수님 트리 요청 (S23, 2026-12-08 결정)**: 허락 대기 트리·공개 하트는 다시 만들지 않는다. 대신 학생이 교수님 이름을 적어 **비공개로 요청**하고, 운영진이 요청 많은 순으로 교수님께 여쭤 허락하시면 지금처럼 트리를 만든다. 요청한 이름·수는 관리자만 본다(`professor_requests`는 RLS로 막고 RPC로만). 이름은 앞뒤·사이 공백과 끝의 "교수님"·"교수"를 떼어 같은 이름으로 묶는다(`name_key`). 학과는 필수이고 **이름 + 학과로 묶는다** — 학과가 다르면 다른 교수님으로 따로 센다(같은 학과 동명이인은 2026-12-08 확인 결과 없음. 겸직 교수님을 학생마다 다른 학과로 고르면 두 줄로 나뉠 수 있다). 학생 한 명이 같은 이름·학과는 한 번, 모두 합쳐 10건까지. 마감은 `app_config.request_until`(기본 `2026-12-17 00:00+09`, 즉 12/16까지) — 지나면 DB가 거부하고 화면은 카드를 숨긴다. 관리자는 이름 + 학과마다 `asked`(여쭤봄)·`declined`(거절)·`created`(트리 만듦)를 표시하고(`professor_request_status`). 요청을 지우는 기능은 두지 않는다 (2026-12-08 사용자 결정 — `0018`의 `admin_delete_professor_request` RPC는 남지만 앱에서 부르지 않는다). 거절하신 교수님 이름으로 요청이 더 와도 다시 여쭙지 않는다.
- **허락 철회 = 트리 닫기 (2026-12-03 결정)**: 교수님이 나중에 그만하겠다고 하시면 관리자가 `/admin`에서 **트리 닫기**(확인 창)를 누른다 → `admin_set_tree_open(tree_id, false)`. 닫히면 아래 "닫힌 트리" 규칙대로 학생에게는 없는 트리가 되고(목록·트리 화면·편지 쓰기 모두), 교수님 열람 링크도 편지를 돌려주지 않는다(`get_letters_by_read_key`는 열린 트리만). 이미 달린 편지는 지우지 않고 DB에 남는다 — 지워 달라는 요청이면 따로 처리한다. 실수로 닫았을 때를 위해 "다시 열기"도 관리자 화면에 둔다.
- **닫힌 트리는 DB에서 강제**: 닫힌 트리(`is_open = false` — 철회했거나, 이 결정 전의 허락 대기 트리)에는 편지를 달 수 없다. `submit_letter()`가 트리 없음과 같은 오류를 돌려주고(API `404`), `getTreeBySlug()`도 `null`을 돌려 `/t/[slug]`는 "트리를 찾을 수 없어요"를 보여 준다. 닫힌 트리는 `/professors` 목록에 보이지 않는다(아래). 예외는 관리자와 트리 주인뿐 — 열어 주기 전에 자기 트리를 확인할 수 있도록 주소로 직접 들어오면 볼 수 있다 (화면 어디에도 그 링크를 두지 않는다).
- **목록 함수는 열린 트리만**: `list_professors()`는 `0006`부터 닫힌 트리의 `slug`를 `null`로 주다가, `0012`부터 **열린 교수님 트리만** 돌려준다 — 닫힌 트리는 이름도 공개 목록에 나오지 않는다. 관리자 목록(`admin_list_special_trees`)은 관리자 전용이라 그대로 준다.
- **테이블에서도 닫힌 트리는 주인·관리자만**: `0006`이 기존 `trees` SELECT 정책(`using (true)`)을 `kind = 'user' or is_open or auth.uid() = owner_id or public.is_admin()` 로 다시 만든다. 함수의 `slug` 숨김과 별개로, 공개 anon 키로 `GET /rest/v1/trees?kind=eq.professor&is_open=eq.false&select=slug` 를 직접 불러도 허락 대기 트리 주소가 나오지 않는다 (`scripts/test-rls.sql` 의 LEAK 검사). 열린 트리·일반 트리는 지금처럼 누구나 읽는다.
- **닫힌 트리에는 편지를 쓸 수 없다 (화면)**: 주인·관리자가 미리 보는 트리 화면(`/t/[slug]`)에서도 "편지 쓰기" 버튼을 숨기고 그 자리에 "🔒 닫힌 트리예요. 관리자 화면에서 다시 열면 학생들이 편지를 남길 수 있어요."를 보여 주며(2026-12-06, 예전 "허락을 기다리는 트리" 문구 대신), `/t/[slug]/write` 는 `!is_open` 이면 `notFound()`(404)로 보낸다 — 버튼이 보여 쓴 편지가 `submit_letter` 거부("트리를 찾을 수 없어요")로 사라지던 문제를 막는다.
- 상태는 관리자만 바꾼다 (`admin_set_tree_open`, 함수 안에서 `is_admin()` 확인). 대상은 교수님·특별 트리뿐 — 일반 학생 트리는 거부한다 (허락과 무관하고, 실수로 닫으면 그 학생이 편지를 받지 못한다). 트리 주인 권한(`grant update`)으로는 바꿀 수 없다.
- **하트 (화면에서 뺌, 2026-12-03)**: 허락 대기 트리에 관심을 모으려던 기능이라, 허락 대기 흐름이 없어지면서 `/professors`·`/admin`에서 뺀다. DB의 `professor_likes`·`toggle_professor_like()`·`list_professors()`의 `like_count`·`liked_by_me`는 지우지 않는다(이미 쌓인 값 보존, 2.2-4와 같은 이유). S7에서 서버 액션 `toggleProfessorLike`는 지우고, `0012`가 `toggle_professor_like()`의 실행 권한을 모두 거둬 REST로도 누를 수 없다. 누가 눌렀는지는 계속 공개하지 않는다.
- **이름 뒤 "님" (2026-12-06)**: 교수님 트리의 주인 이름은 "OO 교수님"으로 저장한다(관리자 폼 예시, `/professors`·관리자 목록에 그대로 보임). 화면·제목에서 `{owner_name}님`을 붙이는 곳(트리 화면 "…님 트리 꾸며주기", 편지 쓰기 제목, 페이지·공유 제목)은 **교수님·특별 트리(`kind !== "user"`)에서만** 이름이 이미 "님"으로 끝나면 "님"을 붙이지 않는다 (`lib/names.ts` `withNim(name, kind)`). "OO 교수님님" 방지. 학생 트리는 이름 그대로 뒤에 "님"을 붙인다.
- **목록 (`/professors`, 2026-12-03 결정)**: **열린 트리만**, 교수님 **이름순**(가나다, 같으면 학과순). 닫힌 트리는 목록에서 뺀다(`list_professors()` `0012`, `getProfessors()`도 거름). 검색은 이름·학과 부분 일치이며, 교수님 수가 적으므로 받은 목록을 화면에서 걸러도 된다.

**교수님 비밀 열람 링크 (T9) + 학교 메일 인증 (S22)** — 교수님 트리의 주인은 만든 관리자 계정이라, 교수님은 링크로 편지를 읽는다. 주인인 관리자도 12/25 0시 이후 그 트리의 편지를 읽을 수 있고, 이대로 **허용**한다 (2026-12-03 결정, 2026-12-08 S22에서도 유지, 6장). 링크를 가진 다른 사람(운영진 포함)은 편지를 읽을 수 없게, 링크에 교수님 메일 인증을 더한다 (S22).
- 링크: `${SITE_URL}/t/<slug>?key=<열람 키>`. 키는 DB가 만드는 32자 무작위 문자열(`trees.read_key`, 122비트)이며, 관리자만 `admin_issue_read_key()`로 발급한다. 교수님 트리(`kind = professor`)에만 있다. 다시 발급하면 이전 키는 바로 무효가 된다. `/admin` 화면은 링크가 없을 때만 "열람 링크 만들기"를 보여 주고, 다시 만들기 버튼은 없다 (2026-12-08) — 링크가 새면 운영진이 Supabase SQL 편집기에서 `read_key`를 바꾼다 (`docs/s7-professor-setup.md` 4장).
- **열람 권한은 DB가 판단**: 본문은 `get_letters_by_read_key(slug, key)`가 키가 맞고 `is_revealed()`이고 트리가 열려 있고, **로그인한 계정의 확인된 메일(`auth.users.email`, `email_confirmed_at` 있음)이 트리의 `reader_email`과 같을 때만** 돌려준다 (숨김 편지 제외, 메일은 소문자로 비교, S22 `0017`). 공개 전·틀린 키·빈 키·`null`·로그인 안 함·다른 계정·`reader_email` 없음은 빈 결과. 공개 시각은 모든 트리가 같다 (12/25 0시).
- **교수님 메일 (S22)**: `trees.reader_email` — 교수님 트리에만, 소문자로 저장. `read_key`처럼 anon·authenticated의 컬럼 권한에 넣지 않고 관리자만 `admin_set_reader_email()`로 넣고 `admin_list_special_trees()`로 본다. 열람 화면에도 메일 주소를 보여 주지 않는다 (링크가 새도 교수님 메일이 드러나지 않게).
- **인증 상태 (S22)**: `read_link_status(slug, key)`가 `invalid`(키 틀림) · `no_email` · `login` · `wrong_account` · `ok` 중 하나를 돌려준다. 본문·고백 여부·메일 주소는 내보내지 않는다. 화면은 `ok`가 아니면 열람 안내 대신 인증 카드를 그린다: `login` "교수님 학교 메일로 인증하면 12월 25일 0시부터 편지를 읽을 수 있어요" + 메일 입력 → 코드 입력, `wrong_account` "지금 로그인한 계정(그 계정 메일)은 이 트리의 교수님 메일이 아니에요" + 로그아웃 후 같은 입력, `no_email` "아직 열람 준비 중이에요. 운영진에게 알려 주세요." 인증은 코드 입력 방식이라 메일을 다른 브라우저·앱에서 열어도 된다 (메일 링크 방식은 같은 브라우저에서만 로그인돼 인앱 브라우저에서 막힌다).
- **메일 발송 준비 (S22, 사람)**: Supabase Auth의 Email 로그인을 켜고, 사용자 지정 SMTP를 연결한다 (기본 메일 서버는 프로젝트 팀원 주소로만 보내고 시간당 몇 통으로 제한된다). Magic Link·Confirm signup 메일 템플릿에 `{{ .Token }}`(6자리 코드)을 넣는다. 로그인 화면의 이메일 칸(`NEXT_PUBLIC_ENABLE_EMAIL_LOGIN`)은 그대로 테스트용이다 — 교수님 인증 카드는 이 값과 상관없이 열람 화면에만 나온다.
- 키 확인(`check_read_key`)은 공개 전에도 맞는지만 알려 준다 — 공개 전 열람 화면(잠금·카운트다운)을 그리기 위해서이며 본문·고백 여부는 내보내지 않는다. S22부터 앱은 `read_link_status`를 쓰고, `check_read_key`는 예전 앱을 위해 남긴다.
- 화면: 키가 맞으면 주인과 같은 열람 화면(`TreeView` `reader`) — 공개 전엔 "편지는 12월 25일 0시에 열려요", 공개 후 장식을 눌러 편지(고백 라벨 포함)를 읽는다. 공유·스토리 저장·주인 메뉴·**신고 버튼은 없다** (신고는 주인 계정 권한). 키가 틀리면 아무 안내 없이 일반 방문자 화면. **열람 화면에는 "나도 트리 만들기"·"내 트리 보러가기" 버튼을 두지 않는다 (2026-12-06 시안 결정, 적용 전 — 지금 코드는 `TreeView`가 두 버튼을 보여 준다).** 공개 후 편지 창은 D5 편지지(`public/letter/letter.svg`를 구운 WebP, `LetterModal`) 위에 `From. 닉네임`·본문·날짜를 얹는다 (이미 적용됨, 주인 화면과 같음). 화면 시안은 [`docs/d8/README.md`](./docs/d8/README.md) "교수님 트리 화면".
- 키는 `claim_code`처럼 관리자 말고는 읽을 수 없다: anon·authenticated의 컬럼 권한에 넣지 않고(`claim_code`와 같음), insert·update 권한에도 넣지 않는다. 관리자는 `admin_list_special_trees()`로만 본다.
- 키가 붙은 주소는 검색에 안 잡히게 `robots: noindex, nofollow`, 다른 사이트로 주소가 넘어가지 않게 `referrer: no-referrer`(오래된 인앱 WebView는 기본값이 전체 주소를 보낸다), OG·공유 주소에는 키를 넣지 않는다. 관측 도구(S15)를 붙일 때 `key` 쿼리를 수집하지 않게 한다 — 2026-11-27: `components/WebAnalytics.tsx`가 이벤트 주소에서 검색어·해시를 지워 보낸다 (라이브러리는 검색어가 붙은 전체 주소를 보내므로 이것이 유일한 보호 장치다. referrer는 지우지 못해 위 `no-referrer`에 맡기며, 이를 무시하는 오래된 인앱 WebView에서는 referrer에 키가 남을 수 있다 — 알려진 한계).
- **운영**: 링크는 관리자가 교수님께만 직접 보낸다 (12월 초). 12/25에 교수님 링크로 편지가 보이는지 확인한다. 배포 전에 운영 DB에 `0005`를 먼저 적용한다 (없으면 `?key=` 주소가 오류 화면, 링크 만들기가 실패).
- 데모 모드에서만 `/t/prof-demo?key=demo`가 맞는 키다 (`?dday=0`이면 가짜 편지가 열림). Supabase가 설정된 서버에서는 데모 키가 없다.

### 4.7 내 트리 꾸미기 (`/me/style`)
- 트리 주인만 바꾼다 (일반 트리, RLS의 기존 주인 update 권한).
- **트리 색**(`trees.tree_color`)과 **배경 테마**(`trees.theme`)는 디자인에서 확정한 **4가지 짝** 중 하나로 함께 고른다: `classic`+`green`, `forest`+`beige`, `magenta`+`cream`, `charcoal`+`gray`. 값은 D3 다시 그린 그림(`docs/d3/re/`, 4.2)에 맞춰 확정했다 (2026-12-02). 고를 수 있는 것은 그림이 있는 4색씩이다.

  | 구분 | 고를 수 있는 id (이름) | 그림 | `retired` (선택지에서만 뺌 → `artAs`) |
  | --- | --- | --- | --- |
  | 트리 색 `TREE_COLORS` | `green` 초록 · `beige` 베이지 · `cream` 크림 · `gray` 회색 | `tree-<id>.svg` | `red`→`green` · `snow`→`cream` · `gold`→`beige` · `pink`→`cream` · `navy`→`gray` |
  | 배경 테마 `THEMES` | `classic` 남색 · `forest` 초록 · `magenta` 마젠타 · `charcoal` 차콜 | `bg-navy`·`bg-green`·`bg-magenta`·`bg-charcoal` | `snow`→`classic` · `pink`→`magenta` · `night`→`classic` · `postech`→`magenta` |

  - 색 값은 그림에서 뽑았다: 배경은 `bg-*`의 그라데이션 그대로, 트리 색 3단은 `tree-*`를 렌더링한 층 픽셀의 밝기 20%·50%·80% 지점. `classic`·`green`은 id를 그대로 두고 값만 그림 색으로 바꿨다.
  - 테마마다 트리 색을 고르지 않았을 때의 기본 트리 색은 그림 예시 짝을 따른다: `classic`→초록, `forest`→베이지, `magenta`→크림, `charcoal`→회색.
  - 짝이 아닌 조합(예: 초록 트리 + `forest` 배경)은 디자인에 없어 새로 저장할 수 없다 (PR #35 리뷰). 예전에 저장한 조합은 그대로 그리고, `/me/style`에서는 지금 모습 그대로 시작해 새 짝을 고르면 예전 색으로 되돌릴 수 없다고 안내하고, 고르지 않으면 이름만 저장한다 (F12). 짝 검사는 화면과 `saveMyTree`에서만 하고, DB 제약(`0011`)은 두 값을 따로 검사한다 (REST로 직접 바꿔도 자기 트리에만 영향).
  - `retired` id는 지우지 않는다 (2.2-4). 이미 그 값을 저장한 트리는 C5부터 `artAs` 그림으로 그린다. 배경과 트리의 `artAs`를 따로 적용해 짝이 아닌 조합(예: `postech`+`red` → 마젠타+초록)이 되면 테마의 짝 트리로 그린다 (C5 결정, 4.2 "트리 그림 고르기"). `/me/style`은 예전 조합이면 아무 짝도 고르지 않은 채 시작하며, 저장(`saveMyTree`)은 짝이 맞는 값만 받는다.
  - `chalkboard`(교수님)는 그대로다. 관리자 화면의 교수님 트리 테마 선택지(칠판·기본)도 그대로라 관리자 RPC(`0006`·`0007`·`0009`)의 테마 목록은 고치지 않는다.
- 칠판 테마(`chalkboard`)는 교수님 트리 전용이라 일반 트리 선택지에 없다. **DB에서 강제**한다: 주인은 `grant update`로 `trees.theme`를 직접 바꿀 수 있으므로, 서버 액션 검사만으로는 막을 수 없다. check 제약 `kind <> 'user' or theme <> 'chalkboard'`를 `0006`에 넣는다 (5.3). `0003`은 이미 운영 DB에 적용돼 있어 같은 파일에 더할 수 없다.
- **칠판 테마 모양 (D8, 2026-12-02, 값 미정·적용 전)**: 지금 코드는 `THEMES.chalkboard`(`#20372b` → `#2f4d3c`)와 크림 트리를 쓴다. 아래 값으로 맞출지 디자인이 정한다 (PR #63). 배경은 `docs/d3/re/bg-green.svg`(`#2D594F` → `#234B3F`), 트리는 `tree-beige` 그림을 쓴다. 칠판 테마에서만 나무 액자 안 칠판의 트리 뒤에 수식(Maxwell·Schrödinger·line integral·multivariable)·분필 그림(cardioid·Poisson 그래프·level curves)·지우개 자국·분필 가루(눈송이 대신)를 그리고, 캡처 영역에 나무 액자와 분필받이(grain 질감)를 둔다. "교수님께 편지 쓰기" 버튼은 눈 모자를 얹은 grain 버튼이다. 장식은 일반 장식(D4) 그대로다. 값과 위치는 [`docs/d8/README.md`](./docs/d8/README.md). 코드 반영(`THEMES.chalkboard`, 트리 그림)은 테마별 트리 WebP가 나온 뒤 클라이언트(C5)가 한다.
- 저장하면 친구가 링크로 들어왔을 때 그 색과 테마로 보인다. 장식은 그대로다.
- 화면 (F8 → F12): 이름 → 미리보기(`TreeScene`, 내 트리의 첫 페이지 장식) → (예전 조합이면 안내) → 배경 + 트리 색 짝 4개 → "취소"(→ `/me`)·"저장하기". 고르면 미리보기가 바로 바뀌고, 저장하면 `saveMyTree` → `/me?toast=saved` → 내 트리에서 "내 트리를 수정했어요". 짝을 고르지 않으면 `theme`·`tree_color`를 보내지 않아 저장된 값이 그대로 남는다. 미리보기 안의 별·포닉스·장식은 누르거나 Tab으로 갈 수 없다 (`inert`, 편지 쓰기 미리보기와 같음). 저장 실패는 폼 위쪽 오류 상자(`role="alert"`)

## 5. 인터페이스

### 5.1 화면
화면 구조·문구·상태는 [와이어프레임](https://claude.ai/artifact/48YKQPtn78agRoLiFXwSE5)을 따른다 (모바일 390px 기준). 화면별 데이터·액션은 2.3.

| URL | 설명 | 로그인 |
| --- | --- | --- |
| `/` | 홈 (F11, 손그림 시안): 위에서부터 로고(왼쪽)·로그인/내 트리(오른쪽) → **POSTECH CHRISTMAS** 제목 → 짧은 설명 두 줄 → **D-N** (공개 뒤 "메리 크리스마스!", 설명 둘째 줄 "편지는 12월 25일에 열려요."도 "편지가 열렸어요! 트리에서 읽어 보세요."로 바꾸고, 트리 미리보기 장식의 🔒와 이름 끝 ", 12월 25일에 열려요"는 공개 전에만 — 베타 테스트 30번) → 큰 트리 미리보기(데모 장식) → "내 트리 만들기" 또는 "내 트리 보러 가기" 버튼 → **교수님께 마음 전하기 칠판 카드**(→ `/professors`, D7 추천안) → 숫자 한 줄(트리·편지·고백). 첫 버튼은 첫 화면(375×812)에서 스크롤 없이 보이게 한다. 예전 고백 카운터 카드·오늘 달린 편지·이용 방법·이스터에그 힌트·푸터는 뺐다 (2026-12-03 결정: D7 시안의 통계 삭제·푸터·위쪽 바 로그인 링크 삭제는 따르지 않는다) | - |
| `/login` | 카카오/구글 로그인, `?next=` 유지(같은 사이트 경로만, 아래), `?error=1`이면 오류 알림, 인앱 브라우저 안내 | - |
| `/create` | 트리가 없으면 새로 만들기: 이름(최대 20자, 글자 수 표시)·트리 색·배경 테마·미리보기 → "트리 만들기" (F12). 트리가 있으면 `/me/style`로 보낸다 | 필요 |
| `/me` | "내 트리"로 들어가는 주소. 트리가 있으면 내 트리(`/t/[slug]` 주인 화면)로 보내고(`?toast=`는 그대로 넘김), 없으면 "아직 트리가 없어요" + 내 트리 만들기 + 로그아웃. 화면 이름과 링크 문구는 "내 트리"(홈 버튼은 "내 트리 보러 가기") — 예전 "내 페이지"는 내 트리에 합쳤다 (F10) | 필요 |
| `/me/style` | 내 트리 수정하기 (F12): 맨 위 트리 이름 → 미리보기 → 배경 + 트리 색 짝, 저장 → 내 트리로 돌아가 "내 트리를 수정했어요" 알림 (4.7) | 필요 (주인) |
| `/professors` | 교수님께 마음 전하기: 열린 트리만 이름순 목록, 검색, 트리 꾸미러 가기 (4.6). 하트 없음. 목록 아래 "찾는 교수님이 없나요?" 요청 카드 (S23, 3장, 마감 뒤 숨김) | - (요청만 로그인) |
| `/t/[slug]` | 트리 보기 (제목은 단어 단위로 줄바꿈 — `break-keep`, 띄어쓰기 없는 긴 이름만 글자 단위로 넘김. 편지 쓰기 제목도 같음, 2026-12-08) (주인/방문자 분기, 교수님 트리는 `?key=` 열람 링크 분기 — 4.6). 허락 대기 교수님 트리는 없는 트리로 처리. **주인 화면 = 내 트리** (F10, D7 추천안 2026-12-03): 로고·D-day 배지, "내 트리"·트리 이름, 트리, 넘기기, 내 트리 수정하기(일반 트리만)·내 트리 링크 공유하기(바로 휴대폰 공유 시트, 없으면 복사 — F12)·인스타 스토리에 올리기(같은 모양 버튼 셋, 아이콘), "편지는 12월 25일 0시에 열려요", 관리 카드(관리자 페이지(관리자만)·로그아웃). 배경은 트리 테마. 받은 편지 수는 보이지 않는다 (3장) | - |
| `/t/[slug]/write` | 1/2 장식 고르기 → 2/2 편지 쓰기 → 트리로 복귀 (3장) | - |
| `/admin` | 탭 4개: 트리 만들기(교수님 트리, S23에서 375px 한 줄에 맞게 이름 줄임) / 교수님 목록(최근 만든 순, 이름·학과 검색과 요약, 트리 보기·정보 수정·열람 링크, 카드 맨 아래 따로 트리 닫기/다시 열기, 버튼 뒤 그 카드로 돌아옴 — 3장·4.6) / 요청 N (S23: 학생 요청을 이름 + 학과로 묶어 요청 수 많은 순, 카드마다 "여쭤봄"·"거절"·"트리 만듦" 표시(지우기 없음), N은 표시 안 한 이름 수) / 신고 N. 안내 "허락을 받은 교수님만 트리를 만들어요. 만든 트리는 바로 열려 학생들이 편지를 쓸 수 있어요." 관리자가 아니면 "관리자만 볼 수 있어요" | 관리자 |

**디자인 토큰 (F1, D7 `docs/d7/README.md`)**: `app/globals.css` `@theme`에 `--color-postech-red` `#AC145A`(그림자 `#7C0E41`) · `--color-postech-orange` `#F6A700` · `--color-cream` `#F7F3EC` · `--color-ink` `#1D2B3A` · `--color-ink-muted` `#5B6B7A` · `--color-chalk` `#2F4D3C` · `--color-wood` `#8A6A4A`(그림자 `#5C4632`) · `--color-confess` `#F7A8C0`. 기본 배경은 `classic` 남색(`#0D1831 → #18294A`). 버튼은 알약형·아래 4px 그림자, 큰 버튼은 `.btn-lg`(높이 56px): `.btn-primary`(Red + `button-grain.png`), `.btn-cream`(크림 + 입자), `.btn-light`. 교수님 카드는 `.chalk-card`. 눈 얹은 버튼은 `.btn-snow`(`snow-cap.svg` + 눈 입자) — 내 트리 만들기·카카오·Google·내 트리 수정하기·내 트리 링크 공유하기·스토리용 이미지 저장에만. 에셋은 `public/ui/`. 화면: 홈 D-day 숫자는 Orange, 두 번째 자리는 칠판 카드(`ponix-prof.svg`, 카드 전체가 `/professors` 링크) · 로그인은 작은 트리 미리보기(`TreeScene`, 장식 없음)와 포닉스 · 내 트리(주인)는 위 5.1 `/t/[slug]` 순서, 버튼 셋(수정하기·공유하기·스토리 저장)은 같은 눈 얹은 버튼에 아이콘, 관리자·로그아웃은 관리 카드(`OwnerMenu`)에.

**링크 미리보기 (F2)**: 모든 페이지가 `app/opengraph-image.jpg` 한 장을 쓴다 (Next.js 파일 규칙이 `og:image`·`width`·`height`·`alt`를 넣는다. 단, 하위 페이지가 `openGraph`·`twitter`를 따로 정하면 루트 것이 통째로 바뀌어 이미지가 빠지므로, 그런 페이지(`/t/[slug]`·`/professors`)는 같은 이미지(`lib/constants.ts`의 `OG_IMAGE`)를 `images`에 다시 적는다). 루트 `metadata`: 제목 "포스텍 트리 🎄 크리스마스 트리를 꾸며주세요", 설명 "친구의 트리에 익명 편지를 달아 주세요. 편지는 12월 25일 0시에 열려요.", `openGraph`(`siteName`·`locale: ko_KR`·`type: website`), `twitter: summary_large_image`. 트리 페이지(`/t/[slug]`)는 `generateMetadata`로 제목 "OO님의 크리스마스 트리 🎄"·설명·주소만 바꾸고, 교수님 열람 링크(`?key=`)는 검색 제외·Referrer 차단(4.6). `/professors`는 제목·설명. 주소는 `metadataBase`(`SITE_URL`) 기준 절대 주소. 미리보기 확인(카카오톡·인스타 DM)은 실제 배포 주소로 사람이 한다 — 카카오는 [공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 캐시를 지운다.

**공통 로고 (F11)**: 모든 화면 왼쪽 위에 로고("🎄 포스텍 트리", `components/SiteLogo.tsx`)를 두고 누르면 언제나 홈(`/`)으로 간다. "← 홈으로" 링크는 로고로 대신하고, 화면별 뒤로 가기("← 내 트리", "← 트리로" 등)는 헤더 오른쪽에 둔다. 로고 그림은 디자인(D2) 확정 뒤 이 컴포넌트에서만 바꾼다.

**공통 상태**: 없는 트리 "트리를 찾을 수 없어요"(+ 홈으로) · 그 밖의 404 "페이지를 찾을 수 없어요" · 권한 없음 · 일시적 오류(`app/error.tsx`: "잠시 문제가 생겼어요" + 다시 시도·홈으로, 조회 함수가 throw할 때 — 2.3 오류 계약. 다시 시도는 `router.refresh()` + `reset()`으로 서버에서 다시 받아 온다. 12/25 공개 재시도 중이면 "꺼내는 중"을 보여 주며 저절로 다시 시도 — 4.5) · 불러오는 중(`loading.tsx` — 로그인이 필요한 `/me`·`/create`·`/admin`에만. 링크로 공유되는 `/`·`/t/**`에 두면 응답이 스트리밍되어 카카오톡 미리보기 봇이 og 태그를 못 읽고 없는 트리가 404 대신 200이 된다) · 화면 아래 짧은 알림(예: "링크를 복사했어요", "트리 이름을 바꿨어요" — `components/Toast.tsx`. 뜨면 2.5초 동안 보이고 사라진다. 그 사이 부모가 다시 그려지거나 `message`가 null로 바뀌어도 끊기거나 늘어나지 않는다. 같은 문구를 다시 띄우면(`seq`를 올리면) 처음부터 다시 2.5초 보인다. 서버 액션이 `?toast=`로 보낸 알림은 보여 준 직후 주소에서 `toast`만 한 번 지워 새로고침·뒤로 가기에 다시 뜨지 않는다) · 폼 제출 중에는 버튼을 막고 "…하는 중" 표시 · 서버 액션의 `{ error }` 문구는 폼 위 알림에 그대로 보여 준다.

**트리 넘김 (C3, `/t/[slug]`)** — 장식은 한 트리에 18개. 넘으면 "다음 트리"로 넘겨 본다.
- 순서: 오래된 편지부터. 첫 화면은 1번째 트리, 편지를 막 달고 돌아오면(`?added=1`) 새 장식이 있는 마지막 트리 + pop-in.
- 넘기기: 트리 영역 좌우 스와이프(세로 스크롤은 막지 않음), ◀ ▶ 버튼, 트리 안에 포커스가 있을 때 ←/→ 키.
- 표시: `3 / 12` 숫자 + "처음"/"최신" 바로가기. 트리가 1개면 표시하지 않는다.
- 전환: 트리·전구·별은 그대로 두고 장식 묶음만 바뀐다. `prefers-reduced-motion`이면 애니메이션 없이 바로 바꾼다.
- 접근성: 넘김 버튼에 이름("이전 트리"/"다음 트리")을 붙이고, 넘길 때 "트리 N개 중 M번째 트리"를 화면 낭독기로 알린다.
- 스토리 이미지 저장은 저장할 때만 화면 밖에 그린 전용 영역(`StoryCard`, 360×640)을 찍는다 (C7). 지금 보고 있는 트리의 장식과 총 편지 수를 넣고, 포닉스 레드 트리 같은 일시적 상태는 넣지 않는다. 파일 공유(`navigator.share`)를 먼저 하고, 안 되면 이미지를 띄워 "길게 눌러 저장"을 안내한다. 캡처 영역은 9:16이고 위에서부터 브랜드·D-day, 트리 제목, 편지 수, 전구 상태, 트리, 안내 문구 순서다 (D9, [`docs/d9/README.md`](./docs/d9/README.md)).
- 장식이 줄어(신고 등) 트리 수가 줄면 마지막 트리로 맞춘다.
- 확인용: 데모 모드에서만 `?fill=60`으로 데모 장식을 복제해 채운다 (실서버에서는 무시). 스와이프 기준 거리·애니메이션 시간 같은 값은 `components/TreeView.tsx`·`app/globals.css`에 있다.

- **`next` 검사** (`/login`·`/auth/callback` 공통): `next`는 `/`로 시작하고 `//`·`/\`로 시작하지 않는 상대 경로만 받는다. 그 밖의 값(`https://…` 등)이나 값이 없으면 `/`로 보낸다. 검사 없이 넘기면 로그인 후 다른 사이트로 보내는 open redirect가 된다.

### 5.2 API — `POST /api/letters`
요청 (JSON)
```json
{ "treeId": "uuid", "ornamentType": "ball-red", "nickname": "선택", "content": "1~1000자", "isConfession": false, "letterId": "uuid(선택)" }
```
- 요청·응답 형식은 **기존과 같다** (클라이언트 `WriteForm.tsx` 수정 불필요). `letterId`(`0013`, 선택)는 같은 편지를 다시 보낼 때 같은 값 — 이미 저장된 id면 저장 없이 `200`. UUID가 아니면 없는 것으로 본다
- 다른 출처 요청 막기 (2026-12-07): `Content-Type`이 `application/json`이 아니거나 `Origin`이 이 사이트가 아니면 `403` — 다른 사이트가 방문자 브라우저로 편지를 보내 IP 제한을 피하지 못하게
- 닉네임은 글자(코드 포인트) 단위로 20자에서 자른다 (`lib/names.ts` `clip`, 이모지를 반으로 쪼개지 않게)
- 서버 처리 순서: 입력 검증·금칙어 → `anon_id` 쿠키 확인(없으면 발급) → IP·브라우저 ID 해시 → `submit_letter()` 1회 호출
- 트리 id는 실서버(`isConfigured`)에서 UUID 형식이어야 한다 (아니면 `404`). **데모 모드**에서는 데모 트리 id(`demo`, `demo-prof`)가 UUID가 아니므로 형식 검사를 하지 않고(빈 값만 `404`), 장식·길이·금칙어 검사는 실서버와 같이 한 뒤 저장 없이 `200 { ok: true, demo: true }`를 돌려준다

응답
- `200 { "ok": true }` (데모 모드는 `{ "ok": true, "demo": true }`)
- `400 { "error": "..." }` 길이 / 금칙어 · 장식 id 오류(선택지에서 뺀 장식 포함)는 `400 { "error": "...", "code": "invalid_ornament" }` — `WriteForm`이 `code`로 금칙어와 구분해 "고를 수 없는 장식이에요"를 보여 준다 (D4, 2026-11-29)
- `404` 트리 없음 · `429` 작성 제한 초과 · `500` 저장 실패 · `503` 실서버(`NEXT_PUBLIC_SITE_URL`이 `https://`)인데 Supabase 환경변수가 없음 — 데모처럼 저장 없이 성공이라고 답하지 않는다

### 5.3 데이터 모델 (`supabase/migrations/`, SQL Editor로 적용)
- `app_config(reveal_at)` — 공개 시각 (기본 `2026-12-25 00:00+09`)
- `profiles(id, display_name, is_admin)`
- `trees(id, owner_id, slug, title, owner_name, theme, department, kind[user|professor|special], description, claim_code)` — 일반 유저 1인 1트리
  - **추가 예정** (마이그레이션 `0003`): `is_open boolean not null default true` (교수님 트리는 `false`로 생성, 4.6) · `tree_color text` (null이면 테마 기본색, 4.7). 둘 다 select 권한·`TREE_COLUMNS`에 넣는다. 주인 `grant update`에는 `tree_color`를 **추가**한다 (기존 `theme`·이름 권한은 유지, `is_open`은 넣지 않음). 이미 있는 교수님 트리는 허락을 받지 않았으므로 `0003`에서 `update trees set is_open = false where kind = 'professor'`로 닫는다 (이미 달린 편지는 지우지 않고, 트리를 열면 다시 보인다) · check 제약 `trees_chalkboard_professor_only`: `kind <> 'user' or theme <> 'chalkboard'` (4.7, `0006`). 적용 전에 일반 트리 중 `chalkboard`가 있으면 `classic`으로 바꾼다
- **추가** (마이그레이션 `0018`, S23, 4.6, 2026-12-08): `app_config.request_until timestamptz not null default '2026-12-17 00:00+09'` · `professor_requests(id, user_id → auth.users on delete cascade, name, name_key, department not null, created_at)` 고유 `(user_id, name_key, department)` · `professor_request_status(name_key, department, status check in ('asked','declined','created'), updated_at)` 기본키 `(name_key, department)`. 두 테이블은 RLS를 켜고 정책 없이 anon·authenticated 권한을 주지 않는다. RPC: `professor_requests_open() returns boolean`(anon 실행) · `request_professor_tree(p_name, p_department) returns jsonb`(authenticated, `{ ok, error? }` — `login_required`·`closed`·`invalid_name`(2~20자, 한글·영문·공백·`.`·`-`)·`invalid_department`(`DEPARTMENTS`의 고를 수 있는 id만, 빈 값 거부)·`too_many`(10개)) · `admin_list_professor_requests()`(이름 + 학과로 묶음) · `admin_set_request_status(p_name_key, p_department, p_status)`(빈 값은 지움) · `admin_delete_professor_request(p_name_key, p_department)` — 관리자만. 재실행 안전
- **추가** (마이그레이션 `0017`, S22, 4.6, 2026-12-08): `trees.reader_email text` — 교수님 학교 메일(소문자, check `trees_reader_email_valid`: `null` 또는 `kind = 'professor'`이고 소문자 `x@y` 모양). 컬럼 권한은 주지 않는다 (`read_key`와 같음). RPC: `admin_set_reader_email(p_tree_id uuid, p_email text) returns jsonb` (관리자만, 교수님 트리만, 빈 값은 `null`, `{ ok, error? }` — `invalid_email`·`not_found`) · `read_link_status(p_slug, p_key) returns text` (anon·authenticated 실행) · `get_letters_by_read_key`에 메일 확인 추가(반환 모양 그대로) · `admin_list_special_trees()` 반환에 `reader_email` 추가(다시 만든다). **배포 순서: `0017` 적용 → 앱 배포** (예전 앱은 `0017` 뒤에도 열람 링크 잠금 화면은 그대로, 공개 후 편지만 비어 보인다). `0005`·`0007`·`0014`를 다시 돌리면 `admin_list_special_trees`·`get_letters_by_read_key`가 옛 모양으로 돌아가므로 `0017`도 다시 돌린다
- **추가** (마이그레이션 `0005`, T9, 4.6): `trees.read_key text unique` — 교수님 열람 키. anon·authenticated의 select·insert·update 컬럼 권한에 넣지 않는다 (`claim_code`와 같음). RPC:
  - `admin_issue_read_key(p_tree_id uuid) returns text` — 관리자만(`is_admin()`), `kind = 'professor'`만, 새 키 발급(이전 키 무효). authenticated·service_role만 실행
  - `check_read_key(p_slug text, p_key text) returns boolean` — 키가 맞는지만. anon·authenticated·service_role 실행
  - `get_letters_by_read_key(p_slug text, p_key text)` → `id, ornament_type, nickname, content, is_confession, created_at` — 키가 맞고 `is_revealed()`이고 `is_open`일 때만, 숨김 제외. 빈 키·`null`·16자 미만은 거부(빈 결과). anon·authenticated·service_role 실행
  - `admin_list_special_trees()` 반환에 `read_key` 추가 (반환 타입이 바뀌어 다시 만든다)
  - 셋 다 `security definer`, `revoke execute ... from public, anon, authenticated` 후 필요한 역할에만 `grant`
- `professor_likes(tree_id, user_id, created_at)` — **추가 예정**. 기본키 `(tree_id, user_id)`, `kind = 'professor'` 트리만. 테이블 직접 조회·변경은 막고 RPC로만 접근
- **RLS** (`0006`, 4.6): `trees` SELECT 정책(`trees readable`)을 `using (kind = 'user' or is_open or auth.uid() = owner_id or public.is_admin())` 로 다시 만든다 (`drop policy if exists` 후 생성 — 재실행 안전). `list_professors()`·`admin_list_special_trees()`·`submit_letter()` 는 `security definer` 라 영향을 받지 않는다. 테스트는 `scripts/test-rls.sql` 에서 anon·다른 사용자·주인·관리자 역할로 직접 조회해 확인한다
- **RLS 변경** (`0016`, 2026-12-07): `trees readable`을 `(kind <> 'user' and is_open) or owner_id = auth.uid() or is_admin()`으로 좁힌다 — anon 키로 학생 트리 목록(이름·주소)을 긁을 수 없게. 주소로 트리 하나를 여는 것은 RPC `get_tree_by_slug(p_slug)`(`0015`, `security definer`, 보이는 범위는 예전 정책과 같음, `read_key`·`claim_code` 없음, anon 실행 가능). `lib/data.ts` `getTreeBySlug`가 이것을 부른다. **배포 순서: `0015` 적용 → 앱 배포 → `0016` 적용** (예전 앱은 테이블을 직접 읽으므로 `0016`을 먼저 적용하면 남의 학생 트리가 404). 앱을 예전 버전으로 되돌릴 때는 `0016` 파일 머리의 "되돌리기" SQL을 먼저 실행한다
- `letters(id, tree_id, ornament_type, nickname, content, is_confession, ip_hash, client_hash, reported, hidden, created_at)` — `client_hash` **추가** (인덱스 `(client_hash, created_at)`)
  - **인덱스 추가** (마이그레이션 `0008`, S17): `letters_visible_tree_idx` — `letters (tree_id, created_at) where not hidden`. 0시 장식·열람 링크 조회(`get_ornaments()`·`get_letters_by_read_key()`)는 "트리 하나 + 숨김 아님"이라 숨김·신고 편지를 뺀 부분 인덱스를 따로 두고(주인 화면 RLS 조회는 못 쓸 수 있음, 4.5), 기존 `letters_tree_idx`(0001)는 숨김 포함 조회(관리자 건수)에 남긴다. 행을 바꾸지 않고 재실행 안전(`if not exists`).
- RPC: `get_ornaments(tree_id)`(본문·고백 여부 제외, `0015`부터 닉네임도 빈 값), `get_stats()`, `report_letter`, `claim_tree`, `admin_*`
- RPC **추가**: `submit_letter(tree_id, ornament_type, nickname, content, is_confession, ip_hash, client_hash)` — `security definer`, service role만 실행 가능 — 기존 관리자 함수처럼 반드시 `revoke execute ... from public, anon, authenticated` (안 하면 브라우저에서 직접 호출해 작성 제한을 건너뛸 수 있음) 후 `grant execute ... to service_role` (`public`에서 회수하면 service role도 실행 권한을 잃으므로 명시적으로 다시 줘야 함). 트리 존재 확인·작성 제한 확인·INSERT를 한 트랜잭션에서 처리하고, 제한 초과 시 오류 코드를 돌려줌 (API가 `429`로 변환). `is_open = false`인 트리는 트리 없음과 같이 거부 (`0003`에서 반영)
- RPC **추가 예정** (`0003`, 4.6):
  - `list_professors()` → `id, slug, owner_name, department, is_open, like_count, liked_by_me` (anon도 실행 가능, `liked_by_me`는 `auth.uid()`가 없으면 `false`, 누른 사람 목록은 돌려주지 않음). `0006`에서 허락 대기 트리는 `slug`를 `null`로 돌려주다가 `0012`부터 열린 트리만 돌려준다
  - `toggle_professor_like(p_tree_id)` → `liked, like_count` (authenticated만, `auth.uid()` 기준 1인 1개) — `0012`에서 실행 권한 회수
  - `admin_set_tree_open(p_tree_id, p_open)` (관리자만, 교수님·특별 트리만 — 일반 트리는 거부), `admin_list_special_trees`의 반환에 `department, is_open, like_count` 추가
  - `security definer`면 `revoke execute ... from public, anon, authenticated` 후 필요한 역할에만 `grant`
- RPC **추가** (`0006`, 3장·4.6): `admin_create_special_tree(p_title, p_owner_name, p_slug, p_kind, p_theme, p_department, p_description)` → `jsonb` — authenticated 중 관리자만 실행. 교수님·특별 트리를 **`is_open = false`** 로(`0012`부터 `true`) 만들고 만든 관리자(`auth.uid()`)를 주인으로 둔다. 앱은 `0004`의 INSERT 컬럼 권한에 `is_open`이 없어 테이블 INSERT로는 만들 수 없었다 (트리가 열린 채 생기던 버그). 잘못된 입력·겹치는 주소는 예외 문장 대신 `{ ok: false, error: '<코드>' }`로 돌려주고 앱이 2.3의 사용자 문구로 바꾼다
- RPC **추가** (`0007`, 3장·2.3): `admin_update_special_tree(p_tree_id, p_title, p_owner_name, p_theme, p_department, p_description)` → `jsonb` — authenticated 중 관리자만 실행. 교수님·특별 트리(`kind <> 'user'`)만 대상이며 일반 학생 트리는 `not_a_special_tree`로 거부한다. 만들 때(0006)와 같은 입력 규칙(길이·테마·학과 id 목록)을 쓰고, 실패는 `{ ok: false, error: '<코드>' }`로 돌려준다. `slug`·`is_open`·`kind`는 바꾸지 않는다 — 열람 링크·허락 흐름이 그대로 유지된다. 같은 파일에서 `admin_list_special_trees()`를 다시 만들어(반환 컬럼 추가) 정보 수정 폼이 미리 채울 `theme`·`description`을 돌려준다. 0003을 다시 돌리면 이 목록 함수가 옛 모양으로 돌아가므로 `0005 → 0006 → 0007` 순서로 이어서 돌린다
- 테마·트리 색 id 제약 **변경** (`0011`, D3, 2026-12-02): `trees_theme_known`·`trees_tree_color_known` check 제약을 다시 만들어 4.7의 새 id(`forest`·`magenta`·`charcoal`, `beige`·`cream`·`gray`)를 더한다. 예전 id도 그대로 허용한다 (`retired`). `0010`(PR #33) **다음에** 적용한다. `0010` 최종본도 같은 목록이라 다시 돌려도 새 색이 지워지지 않는다.
- 교수님 트리 **변경** (`0012`, S7·D7, 2026-12-04): `admin_create_special_tree()`가 `is_open = true`로 만든다(나머지는 `0009`와 같음) · `list_professors()`는 열린 교수님 트리만 이름순(반환 모양은 그대로 — 먼저 배포된 앱이 깨지지 않게) · `toggle_professor_like()` 실행 권한 회수(함수·`professor_likes` 값은 남김). 이미 있는 트리의 `is_open`과 `admin_list_special_trees()`는 바꾸지 않는다. `0006`·`0009`를 다시 돌렸으면 `0012`도 다시 돌린다. `0003`은 교수님 트리를 모두 닫으므로 다시 돌리지 않는다(`0012`는 이미 있는 트리를 다시 열지 않는다).
- 최적화 **변경** (`0014`, 2026-12-05): 규칙·반환 모양은 그대로 — 편지 읽기 정책(`owner reads after reveal`)의 `is_revealed()`·`auth.uid()`·`is_admin()`과 `get_ornaments()`·`get_ornament_count()`의 `can_view_tree()`를 `(select …)`로 감싸 쿼리당 한 번 계산 · `get_stats()`는 letters를 한 번에 셈 · `list_professors()`·`admin_list_special_trees()`는 하트 집계를 그만 세고 같은 칸에 `0`·`false` · 신고함용 `letters_reported_idx (created_at) where reported`
- 전체 점검 후속 **변경** (`0013`, 2026-12-05): `submit_letter()`에 `p_letter_id uuid default null` 추가(예전 7개 인자 함수는 지움 — 예전 앱도 그대로 동작), 트리 전체 상한은 `not hidden`만 셈 · `report_letter()`는 `is_revealed()`가 아니면 `not revealed` 오류 · `admin_create_special_tree`·`admin_update_special_tree`의 테마 목록에 `forest`·`magenta`·`charcoal`(0011 제약과 같게). **운영 DB에 먼저 적용한 뒤 앱을 배포한다** (앱이 먼저 나가도 `/api/letters`는 `PGRST202`면 `p_letter_id` 없이 한 번 더 불러 저장은 된다 — 중복 방지만 빠짐). 테마 목록은 함수 정의를 고쳐 바꾸므로 `0006`·`0007`·`0009`·`0012`를 다시 돌렸으면 **`0013`도 다시 돌린다**
- 학과 id 목록 **변경** (`0009`, D4, 2026-11-29): `admin_create_special_tree`·`admin_update_special_tree`가 받는 학과 id에 `hss`(인문사회학부)·`gift`(친환경소재대학원)·`gsit`(정보통신대학원)를 더한다. 두 함수의 나머지 규칙은 0006·0007과 같다. `grad`·`etc`는 선택지에서만 뺐고(`retired`) 이미 저장된 트리가 있을 수 있어 계속 받는다. 학과 id 목록은 `lib/constants.ts`의 `DEPARTMENTS`와 같게 유지하고, 0006·0007을 다시 돌렸다면 0009도 이어서 돌린다. 관리자 화면의 학과 선택지는 `retired`가 아닌 학과만 보여 준다(정보 수정은 지금 저장된 학과도 함께)

## 6. 미정 / 범위 밖
- 학교망 IP 구조: 작성 제한 숫자(4.4)는 베타에서 확인 후 확정
- 12/25 플랜 증설: 부하 테스트(S18) 결과로 Supabase·Vercel을 공개 기간에만 유료로 올릴지, 비용은 누가 낼지 (4.5)
- 필요해지면 추가 (1.1): Turnstile 봇 방어, 트리별 OG·서버 생성 스토리 이미지, Supabase CLI, Playwright E2E
- 크리스마스 이후 서비스 종료/보관 정책
- **이메일 OTP 로그인**: 와이어프레임 로그인 화면에는 없음. 지금처럼 `NEXT_PUBLIC_ENABLE_EMAIL_LOGIN` 테스트용으로만 둔다
- **데모 트리 구경하기**: 홈 버튼이 `/t/demo`(데모 모드) 대신 실서버에서 무엇을 보여 줄지 (예: 운영진 트리 slug 고정)
- 범위 밖: 모바일 네이티브 앱, 실시간 알림, 편지 답장

**결정됨**
- **교수님 트리 운영 (D7 후속, 2026-12-03)**: 허락하신 교수님의 트리만 만들고 바로 연다(허락 대기 트리 없음). 철회하시면 관리자가 트리를 닫는다(편지는 남김, 다시 열기 가능). `/professors`는 열린 트리만 이름순이고 **하트(관심) 버튼은 뺀다** — DB 값·함수는 지우지 않는다 (4.6).
- **교수님 트리 비공개 요청 (2026-12-08, S23, 팀 결정)**: 학생이 교수님 이름을 적어 요청하고(로그인, 12/16까지), 요청 수는 공개하지 않는다. 운영진이 많이 요청된 교수님께 여쭙는다. 허락 전 이름을 공개하지 않는다는 12/3 결정은 그대로다 (4.6).
- **관리자의 교수님 편지 열람 (2026-12-03, S7)**: 교수님 트리를 만든 관리자가 주인으로서 12/25 0시 이후 편지를 읽을 수 있는 것을 허용한다. RLS는 바꾸지 않는다 (4.6). 2026-12-08 S22에서도 유지한다 (팀 결정).
- **교수님 열람에 학교 메일 인증 (2026-12-08, S22, 팀 결정)**: 열람 링크만 있으면 누구나(링크를 복사한 운영진 포함) 편지를 읽을 수 있던 것을 막는다. 링크 + 트리에 저장한 교수님 학교 메일로 로그인(6자리 코드)해야 공개 후 편지가 열린다. 관리자(트리 주인)의 열람은 그대로 둔다. Supabase 대시보드에 들어갈 수 있는 사람이 DB를 직접 보는 것은 막을 수 없다 — 운영진은 열어 보지 않기로 한다.
- **화면 구성 (D7, 2026-12-03) — 추천안**: 이미 배포된 F11 구성을 기본으로 D7 시안의 일부만 가져온다 (3장, 5.1). 비교 그림은 `docs/d7/screen-compare.png` (A D7 시안 구성도 · B 지금 앱 캡처 · C 추천안).
  - 홈: F11 그대로(위쪽 바 로그인/내 트리 링크, 트리·편지·고백 숫자 한 줄, 푸터 없음) + 두 번째 버튼 자리에 D7의 **교수님께 마음 전하기 칠판 카드**.
  - 내 트리: D7 구성(받은 편지 수 빼기, 공유(Red)·스토리 저장(크림) 세로, 관리 카드, 화면 배경 = 트리 테마) + **"편지는 12월 25일 0시에 열려요" 한 줄은 남김** (장식을 눌러도 안 열리는 이유). 수정하기는 관리 카드로, 공유 창(F12)은 그대로.
  - 반영은 F1. 와이어프레임 Artifact도 이에 맞춘다.
- **글꼴 (D7, 2026-12-03)**: 제목(화면 제목·트리 이름·D-day 숫자 등 `--font-display`)은 **학교안심 별빛하늘 Bold**, 그 밖의 모든 글자(버튼·안내·라벨, 편지 본문, 입력창, 12px 이하 작은 글씨 포함, `--font-sans`)는 **Grandiflora One**. 둘 다 OFL이라 웹사이트에 올려 써도 된다.
  - 별빛하늘은 Google Fonts에 없어 공식 배포처(KERIS 학교안심 글꼴)에서 받은 Bold를 KS X 1001 완성형 2,350자 + 영문·숫자·기호로 줄여(원본 2.3MB → 약 73KB) `public/fonts/hakgyoansim-byeolbichhaneul-b.woff2`에 넣었다 (`scripts/subset-font.py`, 라이선스 요약 `public/fonts/LICENSE-hakgyoansim-byeolbichhaneul.txt`: OFL, 웹 임베딩·수정·배포 가능, 파일 유료 판매만 금지). F1에서 `next/font/local`로 내려주고 `display: "swap"`. 범위 밖 글자(트리 이름의 드문 글자)는 다음 글꼴로 보인다. 원본 TTF는 레포에 넣지 않는다.
  - Grandiflora One은 지금처럼 `next/font/google`(글자 범위별로 잘라 내려줌). 굵기는 400 하나뿐이라 굵은 글씨는 브라우저가 흉내 내지 않게 제목 글꼴이나 크기로 강조한다.
  - **가독성 보강 (2026-12-06)**: 배포본에서 본문이 얇고 작아 잘 안 보인다는 피드백. 글꼴은 그대로 두고 (1) 기본 글자 크기를 18px로(`html { font-size: 112.5% }`, Tailwind 크기는 rem이라 함께 커짐), px로 박힌 편지 본문 15→17px·작은 글씨 10~13px는 1~2px 키운다. 인스타 스토리 카드(`StoryCard`)는 고정 크기 이미지라 그대로. (2) 굵게는 브라우저 흉내(`font-synthesis-weight`)는 계속 끄고, `--font-sans` 글자에만 같은 색 외곽선 `-webkit-text-stroke: .03em`을 둘러 획을 두껍게 한다. 제목 글꼴(`.font-display`·`.btn`)은 이미 Bold라 외곽선을 끈다.
  - 반영은 F1. Grandiflora One은 장식 글꼴이라 편지 본문·작은 글씨가 인앱 브라우저·저사양 폰에서 읽히는지 실기기로 확인한다 (T3).
- **도메인 (2026-12-03)**: 도메인을 산다. 학교가 `postech.ac.kr` 하위 주소를 제공할 수 있지만 승인이 오래 걸려 오픈 일정에 맞지 않는다. **`postechtree.com`을 가비아에서 샀다 (2026-12-04).** 대표 주소는 `https://postechtree.com`(`www` 없음, `www`는 리디렉션)이고, 실서버 Vercel 프로젝트 `postech-tree`에 연결한다. 연결(S4) 순서 (자세한 절차는 [`docs/handoff-s4-deploy.md`](./docs/handoff-s4-deploy.md)): 도메인 업체 DNS에 Vercel이 알려 주는 레코드 추가 → Vercel 도메인 추가 → `NEXT_PUBLIC_SITE_URL` → Supabase Auth Site URL·Redirect URL → 카카오·구글 OAuth 콜백 확인만 (콜백은 `https://<project>.supabase.co/auth/v1/callback`이라 도메인이 바뀌어도 고치지 않는다) → (선택) 카카오 공유 SDK 도메인. 이미 퍼진 `*.vercel.app` 링크는 Vercel이 계속 열어 주므로 따로 옮기지 않는다.
- **트리 색·배경 테마 값 (D3, 2026-12-02)**: 다시 그린 그림의 트리 4색·배경 4색을 4가지 짝으로만 고를 수 있게 하고, 예전 id는 `retired`로 남겨 `artAs` 그림으로 그린다 (4.7). 새 id는 DB 제약 `0011`로 허용한다 (5.3).
- **교수님께 편지를 전하는 방법 (T9, 2026-11-21 · S22 2026-12-08 변경)**: 관리자가 교수님 트리마다 비밀 열람 링크를 만들어 전달하고, 교수님은 학교 메일 인증 후(S22, 처음에는 로그인 없이) 12/25 0시 이후 읽는다 (3장, 4.6, 5.3 `0005`). 초대 코드(`claim_tree`·`claimTree`·`adminIssueClaimCode`)는 계속 쓰지 않는다 (앱 코드는 PR #33에서 삭제. DB 함수와 `claim_code` 값은 지우지 않고, `0010`에서 RPC 실행 권한만 회수). 교수님 개인 계정은 일반 학생과 같다.
- **특별 트리(`kind = special`, 학생회 등)는 쓰지 않는다 (T9, 2026-11-21)**. DB 값·함수는 남기고 화면에서 만들지 않는다.

## 7. 작업 관리 (타임라인 · plan.md)
- **기준은 타임라인**: 📅 [포스텍 트리 개발 타임라인](https://claude.ai/artifact/LVz71ybViGJ7xw6Ga1mD1Y). 사람은 타임라인을 보고 일한다. 작업 추가·일정·선행 작업·완료 기준·완료 체크는 타임라인에서 바꾼다.
- **작업 번호**: 레인 문자 + 숫자. `D` 디자인 · `F` 프론트엔드 · `S` 서버 · `C` 클라이언트 · `T` 공통 (예: `S11`). 한 번 쓴 번호는 바꾸거나 다시 쓰지 않는다 (지운 작업의 번호 포함).
- **plan.md는 타임라인의 사본**: `<!-- timeline:start -->`와 `<!-- timeline:end -->` 사이의 작업 목록은 타임라인에서 생성하며 손으로 고치지 않는다. 둘이 다르면 **타임라인이 맞다**.
- **동기화**: 타임라인을 바꾸면 `node scripts/sync-plan.mjs <타임라인 HTML 또는 state JSON>`으로 plan.md를 다시 만들어 커밋한다. 스크립트는 타임라인 페이지의 `<script id="state">` JSON을 읽어 마커 사이만 교체한다.
- **타임라인에 아직 없는 작업**: 타임라인을 고칠 수 없는 사람·세션이 찾은 작업은 plan.md의 "타임라인에 아직 없는 작업"에 적고, 타임라인 편집 권한이 있는 사람이 옮긴다.
- **Claude에게 맡기기**: "S11 해줘"처럼 작업 번호로 요청한다. Claude가 따르는 절차는 `CLAUDE.md`의 "작업 번호로 요청받았을 때"에 있다.
- **한 내용은 한 곳에만**: 결정·규칙·계약·환경변수는 이 문서, 꼭 지킬 제약·작업 절차·명령어·검증은 `CLAUDE.md`, 코드를 어떻게 짜는지(버전·파일 역할·데이터 접근 패턴·인증·데모 모드·스타일)는 plan.md의 "기술 스택 · 작업 가이드"에 적는다. 다른 문서의 내용은 다시 쓰지 않고 절 이름으로 가리킨다.
- **plan.md의 "기술 스택 · 작업 가이드"**: 타임라인 마커 **밖**에 있어 동기화로 지워지지 않는다. 스택·계약이 바뀌어 그 절의 코드 설명이 틀리게 되면 이 문서를 먼저 고치고 같은 커밋에서 그 절도 맞춘다.
- **완료 표시**: 완료 기준을 만족하면 타임라인에서 완료 체크(기준)하고, plan.md는 다음 동기화 때 맞춰진다. Claude가 작업을 끝낸 경우 같은 커밋에서 plan.md도 `[x]`로 바꾼다.
