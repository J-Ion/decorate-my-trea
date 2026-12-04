// 공개 시각 (UI 표시용). 실제 열람 권한은 DB 의 app_config.reveal_at 으로 서버에서 강제된다.
const DEFAULT_REVEAL_AT = "2026-12-25T00:00:00+09:00";
// 잘못된 형식이면 Invalid Date 로 D-day·카운트다운이 NaN 이 되므로 기본값으로 되돌린다
const revealAtEnv = new Date(process.env.NEXT_PUBLIC_REVEAL_AT || DEFAULT_REVEAL_AT);
export const REVEAL_AT = Number.isNaN(revealAtEnv.getTime()) ? new Date(DEFAULT_REVEAL_AT) : revealAtEnv;

export const SITE_NAME = "포스텍 트리";
/**
 * 링크 미리보기 이미지 (app/opengraph-image.png, D9 B안 — spec.md 5.1 "링크 미리보기").
 * 페이지가 openGraph·twitter 를 따로 정하면 루트 이미지가 빠지므로 그런 페이지는 이것을 images 에 다시 넣는다.
 * alt 는 app/opengraph-image.alt.txt 와 같게 둔다.
 */
export const OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "포스텍 트리 — 친구의 트리에 익명 편지를 달아 주세요. 12월 25일 0시, 모든 편지가 한꺼번에 열려요.",
};
// 공유 링크·OG 기준 주소. 환경변수가 없으면 Vercel 배포 주소를 쓴다 (QA용 데모 배포에서 공유 링크가 localhost가 되지 않도록, spec.md 1.1).
const vercelHost =
  process.env.NEXT_PUBLIC_VERCEL_ENV === "production"
    ? process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
    : process.env.NEXT_PUBLIC_VERCEL_URL;
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");


export type Ornament = {
  id: string;
  emoji: string;
  label: string;
  bg: string; // 장식 배경색
  group: "basic" | "postech" | "dept" | "secret";
  /** 선택지에서 뺀 장식. id는 DB에 남아 있으므로 지우지 않고, 이미 단 장식은 그대로 보인다 (spec.md 2.2-4) */
  retired?: true;
  /** 장식 그림 경로 `/ornaments/<id>.svg` (C4). `findOrnament`가 채운다. 없으면 `emoji`로 그린다 (spec.md 2.2-4) */
  img?: string;
};

export const ORNAMENTS: Ornament[] = [
  { id: "ball-red", emoji: "🔴", label: "빨간 방울", bg: "#ffd9d9", group: "basic" },
  { id: "ball-gold", emoji: "🟡", label: "금색 방울", bg: "#fff2c2", group: "basic" },
  { id: "star", emoji: "⭐", label: "별", bg: "#fff6cc", group: "basic", retired: true },
  { id: "gift", emoji: "🎁", label: "선물", bg: "#e8f1ff", group: "basic" },
  { id: "snowman", emoji: "⛄", label: "눈사람", bg: "#eef6ff", group: "basic" },
  { id: "bell", emoji: "🔔", label: "종", bg: "#fff1d6", group: "basic" },
  { id: "candy", emoji: "🍬", label: "사탕", bg: "#ffe3f1", group: "basic" },
  { id: "cookie", emoji: "🍪", label: "진저쿠키", bg: "#f6e6d4", group: "basic" },
  { id: "sock", emoji: "🧦", label: "양말", bg: "#ffe0e0", group: "basic" },
  { id: "deer", emoji: "🦌", label: "루돌프", bg: "#f1e4d8", group: "basic", retired: true },
  { id: "emblem", emoji: "🏛️", label: "포항공대 엠블럼", bg: "#fbe3ee", group: "basic" },
  // POSTECH 테마
  { id: "jigok", emoji: "🍚", label: "지곡회관 학식", bg: "#fff4e0", group: "postech", retired: true },
  { id: "stairs77", emoji: "🪜", label: "77계단", bg: "#efe9ff", group: "postech", retired: true },
  { id: "aplus", emoji: "🅰️", label: "학점 A+", bg: "#ffe1e6", group: "postech" },
  { id: "coffee", emoji: "☕", label: "밤샘 커피", bg: "#efe2d6", group: "postech" },
  { id: "gwamegi", emoji: "🐟", label: "포항 과메기", bg: "#e0f0ff", group: "postech", retired: true },
  { id: "sea", emoji: "🌊", label: "영일대 바다", bg: "#dff5ff", group: "postech", retired: true },
  { id: "laptop", emoji: "💻", label: "과제 제출", bg: "#e9edf3", group: "postech", retired: true },
  { id: "flask", emoji: "🧪", label: "실험실", bg: "#e4fbe9", group: "postech" },
  { id: "bike", emoji: "🚲", label: "캠퍼스 자전거", bg: "#e6f7ef", group: "postech", retired: true },
  { id: "grad", emoji: "🎓", label: "졸업 기원", bg: "#ece8ff", group: "postech" },
  { id: "ponix-cookie", emoji: "🐦", label: "포닉스", bg: "#fbe3ee", group: "postech" },
];

// 교수님 트리 전용 장식 (2026-11-29 모두 선택지에서 뺌, id는 DB에 남아 있어 유지 — spec.md 2.2-4)
export const PROFESSOR_ORNAMENTS: Ornament[] = [
  { id: "chalk", emoji: "🖍️", label: "분필", bg: "#f4f4f4", group: "secret", retired: true },
  { id: "thanks", emoji: "🙇", label: "감사합니다", bg: "#fff1d6", group: "secret", retired: true },
  { id: "notebook", emoji: "📓", label: "필기노트", bg: "#e8f1ff", group: "secret", retired: true },
  { id: "apple", emoji: "🍎", label: "선생님께 사과", bg: "#ffe0e0", group: "secret", retired: true },
];

/** retired: 학과 장식 선택지에서 뺌 (트리 학과 값·이미 단 장식은 그대로, spec.md 2.2-4) */
export const DEPARTMENTS: { id: string; name: string; emoji: string; retired?: true }[] = [
  { id: "mueunjae", name: "무은재학부", emoji: "🌱" },
  { id: "math", name: "수학과", emoji: "∑" },
  { id: "phys", name: "물리학과", emoji: "⚛️" },
  { id: "chem", name: "화학과", emoji: "⚗️" },
  { id: "life", name: "생명과학과", emoji: "🧬" },
  { id: "mse", name: "신소재공학과", emoji: "💎" },
  { id: "me", name: "기계공학과", emoji: "⚙️" },
  { id: "ime", name: "산업경영공학과", emoji: "📈" },
  { id: "ee", name: "전자전기공학과", emoji: "⚡" },
  { id: "cse", name: "컴퓨터공학과", emoji: "👾" },
  { id: "cheme", name: "화학공학과", emoji: "🛢️" },
  { id: "cite", name: "융합생명공학부", emoji: "🔬" },
  { id: "semi", name: "반도체공학과", emoji: "🔲" },
  { id: "ai", name: "인공지능학과", emoji: "🤖" },
  { id: "hss", name: "인문사회학부", emoji: "📚" },
  { id: "gift", name: "친환경소재대학원", emoji: "🌿" },
  { id: "gsit", name: "정보통신대학원", emoji: "📡" },
  { id: "grad", name: "대학원생", emoji: "🧑‍🔬", retired: true },
  { id: "etc", name: "기타", emoji: "🎄", retired: true },
];

export function deptOrnament(deptId: string | null | undefined): Ornament | null {
  const d = DEPARTMENTS.find((x) => x.id === deptId);
  if (!d) return null;
  return withImg({ id: `dept-${d.id}`, emoji: d.emoji, label: d.name, bg: "#eaf7ee", group: "dept", ...(d.retired ? { retired: true } : {}) });
}

/** 선택지에 있는 장식은 모두 `public/ornaments/<id>.svg`가 있다 (D4). 뺀(retired) 장식은 SVG가 없어 이모지로 그린다 (spec.md 2.2-4) */
function withImg(o: Ornament): Ornament {
  return o.retired ? o : { ...o, img: `/ornaments/${o.id}.svg` };
}

/** 장식 id → 장식 (그림 경로 `img` 포함). 모르는 id는 빨간 방울 */
export function findOrnament(id: string): Ornament {
  if (id.startsWith("dept-")) return deptOrnament(id.slice(5)) ?? withImg(ORNAMENTS[0]);
  return withImg([...ORNAMENTS, ...PROFESSOR_ORNAMENTS].find((o) => o.id === id) ?? ORNAMENTS[0]);
}

/** 새 편지에 쓸 수 있는 장식인지 (선택지에서 뺀 장식은 새로 달 수 없다. 표시는 findOrnament가 계속 한다) */
export function isValidOrnament(id: string): boolean {
  if (id.startsWith("dept-")) return DEPARTMENTS.some((d) => `dept-${d.id}` === id && !d.retired);
  return [...ORNAMENTS, ...PROFESSOR_ORNAMENTS].some((o) => o.id === id && !o.retired);
}

// 배경 테마 (trees.theme, spec.md 4.7). id 는 DB 에 저장되므로 지우지 않고 추가만 한다.
// 고를 수 있는 것은 D3 다시 그린 그림의 배경 4개(docs/d3/re/bg-*.svg). 예전 id 는 retired 로 남기고
// artAs 가 C5 에서 그릴 그림(고를 수 있는 id)을 가리킨다.
export type ThemeId =
  | "classic" | "forest" | "magenta" | "charcoal" | "chalkboard"
  | "snow" | "pink" | "night" | "postech";

type Theme = { name: string; bg: string; tree: [string, string, string]; text: string; retired?: true; artAs?: ThemeId };

export const THEMES: Record<ThemeId, Theme> = {
  // bg-navy · 기본 트리 초록 (tree-green)
  classic: { name: "남색", bg: "linear-gradient(#0d1831, #18294a)", tree: ["#3b655a", "#456d61", "#4f7569"], text: "#fff" },
  // bg-green · 기본 트리 베이지 (tree-beige)
  forest: { name: "초록", bg: "linear-gradient(#2d594f, #234b3f)", tree: ["#8d8580", "#958d88", "#9d9690"], text: "#fff" },
  // bg-magenta · 기본 트리 크림 (tree-cream)
  magenta: { name: "마젠타", bg: "linear-gradient(#6f1a42, #971d54)", tree: ["#a29b91", "#aba499", "#b3aca1"], text: "#fff" },
  // bg-charcoal · 기본 트리 회색 (tree-gray)
  charcoal: { name: "차콜", bg: "#252522", tree: ["#5f5958", "#676260", "#716a68"], text: "#fff" },
  chalkboard: { name: "칠판 (교수님)", bg: "linear-gradient(#20372b, #2f4d3c)", tree: ["#e9efe9", "#f3f6f3", "#ffffff"], text: "#f3f6f3" },
  // 예전 값 (2026-12-02 retired) — 이미 저장한 트리는 C5 전까지 이 색 그대로
  snow: { name: "눈꽃", bg: "linear-gradient(#a9c7e6, #e8f2fb)", tree: ["#4f8f7a", "#5ea38b", "#6fb89c"], text: "#16324f", retired: true, artAs: "classic" },
  pink: { name: "핑크", bg: "linear-gradient(#ffb7c9, #ffe3ea)", tree: ["#e2738f", "#ec8aa3", "#f5a1b6"], text: "#5b1d2c", retired: true, artAs: "magenta" },
  night: { name: "오로라", bg: "linear-gradient(#0a0f2c, #253a6b 60%, #3d7a7a)", tree: ["#164e46", "#1b6358", "#227a6c"], text: "#fff", retired: true, artAs: "classic" },
  // 포닉스 이스터에그(빨간 트리)가 이 테마를 쓴다 (TreeScene)
  postech: { name: "포스텍 레드", bg: "linear-gradient(#5a0f1f, #a01d32)", tree: ["#c8102e", "#d93a52", "#e9667a"], text: "#fff", retired: true, artAs: "magenta" },
};

/** 저장된 theme 값 → 테마. 모르는 id(prototype 키 "constructor" 포함)는 classic (isTreeColor 와 같은 이유로 hasOwnProperty) */
export function themeOf(id: string | null | undefined) {
  return id && Object.prototype.hasOwnProperty.call(THEMES, id) ? THEMES[id as ThemeId] : THEMES.classic;
}

// 일반 트리가 고를 수 있는 배경 테마 (칠판은 교수님 전용, retired 는 선택지에서 뺌 — spec.md 4.7)
export const USER_THEME_IDS: ThemeId[] = ["classic", "forest", "magenta", "charcoal"];

// 트리 색 (trees.tree_color, spec.md 4.7). 고를 수 있는 것은 D3 다시 그린 그림의 트리 4색(docs/d3/re/tree-*.svg).
// 색 3단(어두운 → 밝은)은 그림 층 픽셀의 밝기 20%·50%·80% 지점. id 는 추가만 한다 (DB 에 저장됨).
export type TreeColorId = "green" | "beige" | "cream" | "gray" | "red" | "snow" | "gold" | "pink" | "navy";
type TreeColor = { name: string; tree: [string, string, string]; retired?: true; artAs?: TreeColorId };
export const TREE_COLORS: Record<TreeColorId, TreeColor> = {
  green: { name: "초록", tree: ["#3b655a", "#456d61", "#4f7569"] },
  beige: { name: "베이지", tree: ["#8d8580", "#958d88", "#9d9690"] },
  cream: { name: "크림", tree: ["#a29b91", "#aba499", "#b3aca1"] },
  gray: { name: "회색", tree: ["#5f5958", "#676260", "#716a68"] },
  // 예전 값 (2026-12-02 retired) — 이미 저장한 트리는 C5 전까지 이 색 그대로
  red: { name: "포스텍 레드", tree: ["#a50d26", "#c8102e", "#d93a52"], retired: true, artAs: "green" },
  snow: { name: "눈꽃", tree: ["#c9d8e2", "#dfe8ee", "#eef3f6"], retired: true, artAs: "cream" },
  gold: { name: "금색", tree: ["#a8861c", "#c9a227", "#dcb94a"], retired: true, artAs: "beige" },
  pink: { name: "분홍", tree: ["#c4607f", "#d97b9a", "#e898b2"], retired: true, artAs: "cream" },
  navy: { name: "남색", tree: ["#1f2f52", "#2b3f6b", "#3b5285"], retired: true, artAs: "gray" },
};

export function isTreeColor(id: string | null | undefined): id is TreeColorId {
  // `in`은 "constructor"·"toString" 같은 Object.prototype 키도 true라 자기 키만 받는다.
  // Object.hasOwn은 iOS 15.4 미만 Safari에 없어서 hasOwnProperty.call을 쓴다 (TreeScene에서 브라우저가 실행)
  return !!id && Object.prototype.hasOwnProperty.call(TREE_COLORS, id);
}

/** 저장된 테마 → 고를 수 있는 테마 (retired 면 artAs). /me/style 처음 선택값용 */
export function selectableTheme(id: string | null | undefined): ThemeId {
  if (!id || !Object.prototype.hasOwnProperty.call(THEMES, id)) return "classic";
  const t = THEMES[id as ThemeId].artAs ?? (id as ThemeId);
  return USER_THEME_IDS.includes(t) ? t : "classic";
}

/** 디자인에서 확정한 배경 + 트리 색 4가지 짝 (THEMES[].tree 와 같은 색, spec.md 4.7). /me/style 은 이 짝만 고르고 저장한다 */
const THEME_TREE_COLOR: Partial<Record<ThemeId, TreeColorId>> = {
  classic: "green", forest: "beige", magenta: "cream", charcoal: "gray",
};

/** 테마의 짝 트리 색 (고를 수 없는 테마면 artAs 의 짝) */
export function pairedTreeColor(theme: string | null | undefined): TreeColorId {
  return THEME_TREE_COLOR[selectableTheme(theme)] ?? "green";
}

// 숨은 키워드 이스터에그
export const KEYWORD_EGGS: { words: string[]; effect: "confetti" | "cry" | "aplus" | "heart"; message: string }[] = [
  { words: ["종강"], effect: "confetti", message: "🎉 종강 축하해요! 폭죽 발사!" },
  { words: ["과제", "레포트", "랩실"], effect: "cry", message: "😭 장식도 과제 생각에 울고 있어요..." },
  { words: ["학점", "a+", "에이쁠"], effect: "aplus", message: "🅰️ A+ 기운을 담아 보냈어요!" },
  { words: ["사랑해", "좋아해", "보고싶"], effect: "heart", message: "💗 두근두근... 마음이 전해지길!" },
];

export function findKeywordEgg(text: string) {
  const t = text.toLowerCase();
  return KEYWORD_EGGS.find((e) => e.words.some((w) => t.includes(w)));
}
