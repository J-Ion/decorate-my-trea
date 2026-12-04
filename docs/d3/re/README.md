# D3 다시 그린 트리 (색깔별 트리 · 색깔별 배경 · 4단계)

디자인팀이 일러스트레이터에서 다시 내보낸 원본 SVG 13개다 (배경 4 · 트리 4 · 단계 4 · 별 1). C5에서 `node scripts/bake-tree.mjs`로 `public/tree/` 레이어(WebP)로 구워 앱에 반영했다 — 파일 표와 날짜별 단계는 `spec.md` 4.2. 원본을 고치면 스크립트를 다시 돌린다.

## 겹치는 방법

**모든 파일의 대지가 같다.** 전부 viewBox `0 0 300 370`(지금 `TreeScene`과 같은 좌표)이라서, 아래 순서로 위치 조정 없이 그대로 겹치면 딱 맞는다.

```
배경 bg-<색>  →  트리 tree-<색>  →  단계 lv<1~4>  →  별 star
(맨 아래)                                            (맨 위)
```

예: 초록 배경 + 베이지 트리 + 12/25 → `bg-green.svg` 위에 `tree-beige.svg`, 그 위에 `lv4.svg`, 맨 위에 `star.svg`.

**별은 꼭 맨 마지막에 겹친다.** 트리 파일(`tree-*.svg`) 안의 별은 그 위에 덮이는 `lv2~4`의 눈에 아래쪽이 가려진다. 별만 있는 `star.svg`를 맨 위에 한 번 더 덮어 별이 눈 위로 나오게 한다. `star.svg`도 같은 대지라 위치 조정 없이 겹친다.

![겹친 예시: 남색+초록 트리+lv1 · 초록+베이지+lv2 · 마젠타+크림+lv3 · 차콜+회색+lv4, 모두 맨 위에 star](./preview.png)

`preview.png`는 원본 SVG를 위치 조정 없이 그대로 겹쳐(맨 위 `star.svg` 포함) 렌더링한 것이다.

## 파일

### 배경 4개 (`bg-*.svg`)
| 파일 | 색 |
| --- | --- |
| `bg-navy.svg` | 남색 그라데이션 `#0D1831` → `#18294A` |
| `bg-green.svg` | 초록 그라데이션 `#2D594F` · `#234B3F` |
| `bg-magenta.svg` | 마젠타 그라데이션 `#971D54` · `#6F1A42` |
| `bg-charcoal.svg` | 차콜 단색 `#252522` |

### 트리 4개 (`tree-*.svg`) — 층 3개 + 줄기 + 별
| 파일 | 색 |
| --- | --- |
| `tree-green.svg` | 초록 |
| `tree-beige.svg` | 베이지 |
| `tree-cream.svg` | 크림 (원본 파일명 `tree-creeam.svg`의 오타를 고침) |
| `tree-gray.svg` | 회색 |

### 별 1개 (`star.svg`) — 맨 위
별 + 노란 빛. 모든 색·단계 공통이다. 원본 루트 id가 `tree-green`으로 저장돼 있어 트리 파일과 겹치지 않게 `star-top`으로 바꿨다.

### 단계 4개 (`lv1~4.svg`) — 전구 줄 · 전구 · 눈 · 선물
| 파일 | 시점 | 전구 | 눈 | 선물 |
| --- | --- | --- | --- | --- |
| `lv1.svg` | 12/1 이전 | 전부 꺼짐 | 없음 | 없음 |
| `lv2.svg` | 진행 중 | 일부 켜짐 | 조금 (`snow-light`) | 없음 |
| `lv3.svg` | D-day 가까이 | 거의 다 켜짐 | 중간 (`snow-medium`) | 있음 (`레이어 11`) |
| `lv4.svg` | 12/25 | 전부 켜짐 + 빛 | 수북 (`snow-heavy`) | 있음 (`레이어 11`) |

원본 레이어 이름: 전구 줄 `레이어 10`, 꺼진 전구 `레이어 8`, 켜진 전구 `레이어 6`(lv4는 빛 `레이어 7` 추가), 선물 `레이어 11`.

### 눈 입체감 (`snow-3d` 필터)

쌓인 눈(`lv2~4.svg`의 `snow-light`·`snow-medium`·`snow-heavy`, `tree-*.svg`의 바닥 눈 `1. snow-light`·`레이어 24`)은 원본이 단색 `#CBD4DA`라 납작해 보여서, 각 파일 `<defs>`에 필터 `snow-3d`를 넣고 그 그룹에 `filter="url(#snow-3d)"`를 걸었다. 눈 모양·위치는 원본 그대로다.

- 바탕은 거의 흰색 `#F4F7FA` 한 가지.
- 그늘은 매끈한 그라데이션이나 가지 위 그림자 없이 **성긴 푸른 점**(`#9EB5D6`, 글리터 느낌)으로만 표현한다. 흐린 알파를 높이로 보고 왼쪽 위 빛(`feDiffuseLighting`)을 비춰, 빛을 등진 면과 눈덩이 아래 가장자리일수록 점(`feTurbulence`)이 조금 더 많이 찍힌다.
- 점 양은 필터의 `k4`(작을수록 적음), 점 색은 마지막 `feColorMatrix`의 앞 세 줄 상수로 바꾼다.

`public/tree/`로 옮길 때는 필터째 WebP로 굽는다 (화면에서 SVG 필터로 그리면 저사양 폰에서 무겁다, spec.md 4.2).

## 옮길 때 확인할 것 (C5 / PR #31 리뷰 기준)

원본이라 PR #31 리뷰에서 나온 규칙을 아직 다 맞추지 않았다. `public/tree/`에 넣기 전에 처리가 필요하다.

- **용량:** `tree-*.svg`가 각각 약 3MB다 (층·별이 PNG로 들어 있음). `tree-green.svg`는 위층 그림이 중복으로 들어 있다. → 600×740 투명 WebP로 굽기.
- **전구:** `lv*.svg`에 전구 31개가 그려져 있고 외부 광선 필터(`outer-glow`)가 걸려 있다. 코드는 `bulbs.json` 24개 위치에 HTML로 그린다 (spec.md 4.2 C2). → 전구 원은 빼고, 전구 줄과 눈·선물만 옮기기.
- **별:** `tree-*.svg`의 별과 `star.svg`에 `drop-shadow` 필터가 있다. → WebP로 구우면 해결. 별은 `star.webp`처럼 따로 구워 맨 위 레이어로.
- **눈 필터:** `snow-3d`는 그룹의 알파만 보므로, 눈을 WebP로 구울 때 필터가 걸린 그룹째 구워야 한다. 필터 id도 접두어 대상이다. 점(`feTurbulence`)은 렌더링 크기에 따라 굵기·밀도가 달라질 수 있으므로 Chrome에서 600×740으로 굽고, 구운 결과를 디자인팀이 확인한다 (`preview.png`는 한 칸 300×370).
- **바닥 눈:** `tree-*.svg`에 바닥에 쌓인 눈 더미가 들어 있어서 12/1 이전(lv1)에도 바닥 눈이 보인다. (C5 확인: 트리 파일의 `1. snow-light` 그룹은 비어 있지 않고 큰 바닥 눈 더미다. 줄기 뒤에 있어서 `레이어 24`(줄기 앞)와 따로 `snow-ground-back.webp`·`snow-ground.webp`로 구웠다.) 파일의 `#CBD4DA`는 원본 fill일 뿐이고 화면에는 `snow-3d`의 `#F4F7FA`와 푸른 점으로 보인다 (필터가 알파만 써서 fill을 바꿔도 색이 안 바뀐다).
- **id:** 파일마다 `tier-*`·`star`·`trunk`·`outer-glow-*`·`_무제_그라디언트_*`를 같이 쓴다. SVG를 한 화면에 인라인으로 넣을 거면 접두어 붙이기.
- **색 id (확정, spec.md 4.7):** 트리 `tree-green`·`tree-beige`·`tree-cream`·`tree-gray` = `tree_color` `green`·`beige`·`cream`·`gray`. 배경 `bg-navy`·`bg-green`·`bg-magenta`·`bg-charcoal` = `theme` `classic`·`forest`·`magenta`·`charcoal` (`THEMES[].bg`에 그라데이션 값이 들어 있음). 예전 id는 `lib/constants.ts`의 `artAs`가 가리키는 그림으로 그린다.
