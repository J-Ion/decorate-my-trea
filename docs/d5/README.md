# D5 편지지·봉투 디자인

- 디자인 캔버스: [D5 편지지·봉투](https://claude.ai/artifact/BUuQNhTky14a1ajZ3C6ifZ) (편지지 기본 · 고백 편지 변형 · 봉투 닫힘 · 봉투 열림). 팀이 열려면 캔버스 주인이 Share에서 공유해야 한다.
- 레퍼런스: 줄무늬 테두리 + 크림 종이 + 소인 + 우표 + 솔가지 + 금별이 있는 크리스마스 편지지. 확정 트리(D3)처럼 그라데이션에 은은한 grain을 얹었다.
- 다시 만들기: `python3 scripts/gen-letter.py public/letter` (캔버스와 같은 값으로 SVG 4장을 만든다). 그다음 `node scripts/bake-letter.mjs`로 화면이 쓰는 WebP 4장을 다시 굽는다 (C8, 움직이는 동안 SVG grain 필터가 무거워서)

![미리보기](./preview.png)

## 파일 (`public/letter/`)
| 파일 | 크기 | 쓰는 곳 |
| --- | --- | --- |
| `letter.svg` | 360×540 | 편지 열람 (`LetterModal`) 배경 |
| `letter-confession.svg` | 360×540 | 고백 편지 열람 배경 (공개 후, `is_confession`) |
| `envelope-closed.svg` | 360×260 | 열람 애니메이션 첫 장면 (지금의 ✉️ 대신) |
| `envelope-open.svg` | 360×420 | 열람 애니메이션 중간 장면 (뚜껑이 열리고 편지가 나옴) |

배경은 투명이고(봉투), 글자는 넣지 않았다. 닉네임·본문·날짜·라벨은 화면 코드가 그 위에 쓴다. SVG 안의 글자는 소인·우표 장식뿐이고(`POSTECH TREE`·`POST OFFICE`·`LOVE OFFICE`·`POSTECH`·`Christmas`·`12·25`·`2026`), 글씨체는 `Grandiflora One, serif`다. 앱은 이 글씨체를 불러오지 않으므로 `<img>`든 인라인 SVG든 지금은 기본 serif로 보인다 (작은 장식이라 크게 티 나지 않음). 캔버스와 똑같이 보이게 하려면 C5에서 `app/layout.tsx`에 `next/font/google`로 Grandiflora One을 불러와 같은 이름으로 쓰이게 하고 SVG를 인라인으로 넣거나, `gen-letter.py`에서 그 글자들을 path로 바꾼다.

SVG 안의 `id`는 파일마다 접두어가 붙어 있다 (`lt-` 편지지 · `lc-` 고백 편지지 · `ec-` 닫힌 봉투 · `eo-` 열린 봉투). 봉투와 편지지를 한 화면에 인라인으로 같이 넣어도 그라데이션·패턴이 서로 섞이지 않는다. 손으로 고치지 말고 `gen-letter.py`를 고쳐 다시 만든다.

## 색
POSTECH 3색: Red `#AC145A`(PANTONE 215 C) · Orange `#F6A700`(130 C) · Gray `#7A7772`(404 C). 솔가지·우표 트리만 확정 트리 초록(`#2F5D50`→`#6E9381`).

| 쓰임 | 값 |
| --- | --- |
| 줄무늬 | 레드 `#95114F`→`#C2306E` 그라데이션 + 크림 `#FFF8EC` (고백: 레드·오렌지 `#E89A00`→`#FFC24A` 번갈아, 크림 `#FFF4F6`) |
| 종이 | 크림 원형 그라데이션 `#FFFCF6`→`#FFF8EC`→`#F7E9D0` (고백: `#FFFBFC`→`#FFF3F6`→`#F7DDE6`), 테두리 레드 1.5px |
| 별·반짝임 | 오렌지 |
| 실링 왁스 | 레드 `#C2306E`→`#7E0D42`, 가운데 별(고백은 하트) `#F5B21E` |
| 소인·보조 글씨 | 그레이 (`#7A7772`, 작은 글씨는 대비 때문에 `#6B6661`) |
| 본문 글씨 | `#3A3633` |

## 글자 자리 (SVG 좌표 = 360px 폭 기준 px)
편지지 (`letter.svg`)
- 글자 영역: x 50–310
- `From. 닉네임`: 위쪽 y 156, 21px (제목 글씨체)
- 본문: 바로 아래 10px 띄우고, 줄 간격 32px, 줄 선 `#E9DDC4` 1px (`repeating-linear-gradient(transparent 0 31px, #E9DDC4 31px 32px)`). 보이는 높이 224px(7줄), 넘치면 본문 칸만 스크롤 (1000자)
- 날짜 `12월 9일에 달린 편지`: 본문 아래 10px, 오른쪽 정렬, 12px, `#6B6661`
- 오른쪽 아래 솔가지는 y 478 아래라 날짜와 겹치지 않는다

고백 편지 (`letter-confession.svg`)
- 맨 위 y 148에 "고백 편지" 라벨: 알약 모양, 배경 `#F8DCE7`, 글자 `#8A0F4A` 13px, 앞에 하트 아이콘 (이모지 💘 대신)
- 그 아래 `From.`·본문·날짜는 같은 규칙, 본문 높이 192px(6줄), 줄 선 `#EFD3DE`
- 오른쪽 위 하트 실링(x 264–318, y 151–205)과 겹치지 않게 `From.` 줄은 폭 210px까지

봉투
- 닫힘: 보내는 사람 `From. 닉네임` 가운데 x 180, 글자 아래선 y 212, 15px, `#3A3633`
- 열림: 편지 위 `From. 닉네임` x 76, 글자 아래선 y 222, 17px

## 연출
닫힌 봉투 → 뚜껑 열림(열린 봉투) → 편지지 모달 순서를 생각하고 그렸다. C5에서 `LetterModal`이 닫힌 봉투(0ms) → 열린 봉투(450ms) → 편지지(900ms)로 바꿔 보여 준다 (각 장면은 `pop-in`). 글씨체 Grandiflora One은 아직 불러오지 않았다. 다듬는 건 C8. 움직임은 C2 규칙대로 transform·opacity만 쓴다.
