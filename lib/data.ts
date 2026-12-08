import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createClient, createPublicClient, isConfigured } from "@/lib/supabase/server";
import { REVEAL_AT } from "@/lib/constants";

// ---------- 공개 데이터 짧은 캐시 (spec.md 4.5) ----------
// 누가 봐도 같은 값(통계, 공개 시각)만 서버 인스턴스 메모리에 잠깐 보관한다.
// 동시에 들어온 요청은 진행 중인 조회 하나를 함께 기다린다. 실패한 결과는 보관하지 않는다.
const shared = new Map<string, { at: number; value: Promise<unknown> }>();
function sharedCache<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = shared.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>;
  const value = load();
  const entry = { at: Date.now(), value };
  shared.set(key, entry);
  // TTL이 지나 새 항목이 들어간 뒤 옛 조회가 실패해도 새 항목은 지우지 않는다
  value.catch(() => { if (shared.get(key) === entry) shared.delete(key); });
  return value;
}
const STATS_TTL_MS = 60_000;
const REVEAL_AT_TTL_MS = 60_000; // 리허설(S9)에서 reveal_at을 바꾸면 최대 1분 뒤 화면에 반영. 열람 권한은 DB가 즉시 판단
const PROFESSORS_TTL_MS = 60_000; // 관리자가 교수님 트리를 만들거나 닫으면 최대 1분 뒤 /professors 에 반영

export type Tree = {
  id: string;
  owner_id: string | null;
  slug: string;
  title: string;
  owner_name: string;
  theme: string;
  department: string | null;
  kind: "user" | "professor" | "special";
  description: string | null;
  is_open: boolean;
  tree_color: string | null;
  created_at: string;
};

export type OrnamentRow = {
  id: string;
  ornament_type: string;
  nickname: string;
  created_at: string;
};

export type Stats = { tree_count: number; letter_count: number; confession_count: number; today_count: number };

// select('*') 는 컬럼 단위 권한 때문에 실패하므로 명시적으로 나열
// 0003 이 is_open·tree_color 를 더했다 (spec.md 4.6·4.7 · 5.3)
const TREE_COLUMNS =
  "id, owner_id, slug, title, owner_name, theme, department, kind, description, is_open, tree_color, created_at";

// ---------- 데모 모드 (Supabase 미설정 시 화면 미리보기용) ----------
// 교수님 목록. 열린 교수님은 아래 DEMO_TREES 에 트리가 있고, 닫힌 교수님(관리자 목록의 "다시 열기" 확인용)은 "없는 트리"
type DemoProfessor = { id: string; slug: string; owner_name: string; department: string; is_open: boolean; letter_count: number };
const DEMO_PROFESSORS: DemoProfessor[] = [
  { id: "demo-prof", slug: "prof-demo", owner_name: "OO 교수님", department: "cse", is_open: true, letter_count: 5 },
  { id: "demo-prof-2", slug: "prof-demo-2", owner_name: "이OO 교수님", department: "phys", is_open: true, letter_count: 5 },
  { id: "demo-prof-3", slug: "prof-demo-3", owner_name: "박OO 교수님", department: "chem", is_open: true, letter_count: 5 },
  { id: "demo-prof-4", slug: "prof-demo-4", owner_name: "최OO 교수님", department: "math", is_open: true, letter_count: 5 },
  { id: "demo-prof-5", slug: "prof-demo-5", owner_name: "정OO 교수님", department: "me", is_open: false, letter_count: 0 },
];
const DEMO_TREES: Tree[] = [
  {
    id: "demo", owner_id: null, slug: "demo", title: "포스테키안님의 트리", owner_name: "포스테키안",
    theme: "classic", department: "cse", kind: "user", description: null, is_open: true, tree_color: null,
    created_at: new Date().toISOString(),
  },
  ...DEMO_PROFESSORS.filter((p) => p.is_open).map((p): Tree => ({
    id: p.id, owner_id: null, slug: p.slug, title: `${p.owner_name}께 드리는 트리`, owner_name: p.owner_name,
    theme: "chalkboard", department: p.department, kind: "professor", is_open: true, tree_color: null,
    description: "한 학기 동안 감사했습니다! 교수님께 익명으로 마음을 전해요.",
    created_at: new Date().toISOString(),
  })),
];
const DEMO_TYPES = ["ball-red", "emblem", "sock", "cookie", "coffee", "aplus", "gift", "flask", "snowman", "grad", "bell", "dept-cse"];
const DEMO_ORNAMENTS: OrnamentRow[] = DEMO_TYPES.map((t, i) => ({
  id: `demo-${i}`, ornament_type: t, nickname: ["룸메", "실험실 동기", "익명의 산타", "과대", "새터 조원"][i % 5],
  created_at: new Date().toISOString(),
}));
// 데모 편지 본문 (전부 가짜 문구). 주인 화면 미리보기(`?owner=1&dday=0`)에서 편지 모달 확인용.
const DEMO_CONTENTS = [
  "한 학기 동안 같이 살아줘서 고마워. 내년에도 야식 메이트 하자! 메리 크리스마스 🎄",
  "새벽 실험 같이 버텨줘서 고마워요. 덕분에 한 학기를 무사히 마쳤어요.",
  "사실 오래전부터 좋아했어. 크리스마스에 78계단 앞에서 기다릴게.",
  "올해도 고생 많았어! 종강하면 꼭 효자시장에서 밥 한번 먹자 🍚",
];
function demoOrnaments(treeId: string): OrnamentRow[] {
  return treeId === "demo" ? DEMO_ORNAMENTS : DEMO_ORNAMENTS.slice(0, 5).map((o) => ({ ...o, ornament_type: "thanks" }));
}

export const demoMode = !isConfigured;

// ---------- 데모 로그인 (spec.md 4.2, 데모 모드 전용) ----------
// 와이어프레임 전체 화면을 데모 주소에서 보여 주기 위한 가짜 로그인. 이 브라우저 쿠키에만 저장한다.
// Supabase가 설정된 서버(isConfigured)에서는 읽지도 쓰지도 않는다.
export const DEMO_SESSION_COOKIE = "demo_session";
const DEMO_USER_ID = "demo-user";
export type DemoSession = { tree?: { name: string; color: string | null; theme: string } };
// 데모 로그인하면 와이어프레임 /me처럼 트리가 있는 상태로 시작한다 (트리 없음 화면은 로그아웃 후 /create 전에는 못 봄 — 4.2)
export const DEFAULT_DEMO_SESSION: DemoSession = { tree: { name: "포닉스", color: null, theme: "classic" } };
/** 로그인이 필요한 화면에서 로그인 안 했을 때 갈 곳. 데모는 바로 데모 로그인 (spec.md 4.2) */
export function loginPath(next: string) {
  return `${isConfigured ? "/login" : "/auth/demo"}?next=${encodeURIComponent(next)}`;
}

export async function readDemoSession(): Promise<DemoSession | null> {
  if (isConfigured) return null;
  const raw = (await cookies()).get(DEMO_SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    const t = v?.tree;
    return {
      tree: t && typeof t.name === "string"
        ? { name: t.name.slice(0, 20), color: typeof t.color === "string" ? t.color : null, theme: typeof t.theme === "string" ? t.theme : "classic" }
        : undefined,
    };
  } catch {
    return null;
  }
}

// 데모 로그인 후 만든 "내 트리"는 데모 트리(/t/demo)를 이 브라우저에서만 내 것으로 보여 준다
function demoMyTree(s: DemoSession): Tree | null {
  if (!s.tree) return null;
  return {
    ...DEMO_TREES[0], owner_id: DEMO_USER_ID, owner_name: s.tree.name, title: `${s.tree.name}님의 트리`,
    theme: s.tree.theme, tree_color: s.tree.color,
  };
}

// ---------- 조회 ----------
// getUser·getTreeBySlug는 React cache()로 한 요청 안에서 한 번만 조회한다
// (generateMetadata와 페이지 본문, getProfile이 같은 결과를 함께 씀). 요청이 끝나면 버려진다.
// 화면은 사용자 id 만 쓴다. getClaims 는 JWT 서명을 확인하고(비대칭 키면 Auth 서버를 부르지 않음), 권한은 DB RLS 가 다시 본다
export const getUser = cache(async (): Promise<{ id: string } | null> => {
  if (!isConfigured) return (await readDemoSession()) ? { id: DEMO_USER_ID } : null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  return typeof id === "string" && id ? { id } : null;
});

export const getProfile = cache(async () => {
  // 데모 로그인은 관리자 화면까지 보이도록 관리자로 취급한다 (저장은 되지 않음, spec.md 4.2)
  if (!isConfigured) return (await readDemoSession()) ? { id: DEMO_USER_ID, display_name: null, is_admin: true } : null;
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, display_name, is_admin").eq("id", user.id).maybeSingle();
  if (error) throw error; // 조용히 null 로 삼키면 관리자·주인 판정이 뒤집힌다
  return data as { id: string; display_name: string | null; is_admin: boolean } | null;
});

export const getTreeBySlug = cache(async (slug: string): Promise<Tree | null> => {
  if (!isConfigured) {
    const s = slug === "demo" ? await readDemoSession() : null;
    return (s && demoMyTree(s)) || (DEMO_TREES.find((t) => t.slug === slug) ?? null);
  }
  const supabase = await createClient();
  // 학생 트리는 테이블로 직접 못 읽는다(0015: 목록 긁기 방지). 주소 하나로만 연다
  const { data, error } = await supabase.rpc("get_tree_by_slug", { p_slug: slug }).maybeSingle();
  if (error) throw error; // 조회 실패를 "없는 트리"(404)로 보이게 하지 않는다 (spec.md 2.3)
  const tree = data as Tree | null;
  if (!tree) return null;
  // 닫힌 트리(is_open = false)는 없는 트리로 처리한다 (spec.md 4.6): 링크로 들어와도 열리지 않고,
  // 편지를 쓸 수도 없다. 예외는 관리자와 트리 주인.
  if (!tree.is_open) {
    const user = await getUser();
    if (!user) return null;
    if (user.id === tree.owner_id) return tree;
    const profile = await getProfile();
    return profile?.is_admin ? tree : null;
  }
  return tree;
});

export async function getMyTree(userId: string): Promise<Tree | null> {
  if (!isConfigured) {
    const s = userId === DEMO_USER_ID ? await readDemoSession() : null;
    return s ? demoMyTree(s) : null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trees").select(TREE_COLUMNS).eq("owner_id", userId).eq("kind", "user").maybeSingle();
  if (error) throw error; // 없음(null)과 실패를 구분한다 (spec.md 2.3)
  return data as Tree | null;
}

export async function getOrnaments(treeId: string): Promise<OrnamentRow[]> {
  if (!isConfigured) {
    demoRevealFailure();
    return demoOrnaments(treeId);
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_ornaments", { p_tree_id: treeId });
  if (error) throw error; // 장식이 0개인 트리와 조회 실패를 구분한다 (spec.md 2.3)
  return (data ?? []) as OrnamentRow[];
}

export async function getStats(): Promise<Stats> {
  if (!isConfigured) return { tree_count: 128, letter_count: 1024, confession_count: 77, today_count: 42 };
  // 홈 통계는 실시간일 필요가 없어 최대 60초 공유 캐시 (get_stats()가 letters 전체를 셈)
  return sharedCache("stats", STATS_TTL_MS, async () => {
    const { data, error } = await createPublicClient().rpc("get_stats");
    if (error) throw error;
    const row = (Array.isArray(data) ? data[0] : data) ?? {};
    return {
      tree_count: Number(row.tree_count ?? 0),
      letter_count: Number(row.letter_count ?? 0),
      confession_count: Number(row.confession_count ?? 0),
      today_count: Number(row.today_count ?? 0),
    };
  }).catch((error) => {
    console.error("[data] getStats", errorInfo(error));
    return { tree_count: 0, letter_count: 0, confession_count: 0, today_count: 0 };
  });
}

// 데모 모드 전용 (C12, spec.md 1.1·4.5): DEMO_REVEAL_FAILURES=N이면 공개 시각 이후 트리 페이지 요청
// getOrnaments() 호출(트리 페이지 등) 처음 N번(서버 프로세스 전체에서 센다)을 실패시켜 0시 재시도를 확인한다. Supabase가 설정되면 이 분기를 타지 않는다.
let demoRevealFailures = 0;
function demoRevealFailure() {
  const limit = Number(process.env.DEMO_REVEAL_FAILURES);
  if (!(limit > 0) || Date.now() < REVEAL_AT.getTime() || demoRevealFailures >= limit) return;
  demoRevealFailures++;
  throw new Error(`데모: 공개 직후 서버 오류 흉내 ${demoRevealFailures}/${limit} (DEMO_REVEAL_FAILURES)`);
}

export async function getRevealAt(): Promise<Date> {
  if (!isConfigured) return REVEAL_AT;
  // 화면 표시용 공개 시각. 모든 페이지가 매번 읽으므로 최대 60초 공유 캐시 (권한 판단은 DB is_revealed())
  return sharedCache("reveal_at", REVEAL_AT_TTL_MS, async () => {
    const { data, error } = await createPublicClient().from("app_config").select("reveal_at").maybeSingle();
    if (error) throw error;
    return data?.reveal_at ? new Date(data.reveal_at) : REVEAL_AT;
  }).catch((error) => {
    console.error("[data] getRevealAt", errorInfo(error));
    return REVEAL_AT;
  });
}

/**
 * DB 기준 공개 여부 (is_revealed()). 화면의 "공개됨"을 서버 시계·캐시된 reveal_at 대신 RLS와 같은 기준으로 맞춘다.
 * 데모 모드나 조회 실패면 null → 호출한 쪽이 시계로 판단한다 (본문 권한은 어차피 DB가 강제).
 */
// 트리 화면마다 RPC 를 부르지 않도록 잠깐 기억한다. true 는 1분 (0시 직후 새로 고침이 몰릴 때),
// false 는 공개 시각까지 1분 넘게 남았을 때만 1분 — 0시에는 늘 DB 에 물어 바로 열린다.
// 리허설(S9)에서 reveal_at 을 바꾸면 최대 1분 늦게 반영. 단 앞당길 때는 false 기억이 캐시된 reveal_at(1분)과
// 비교하므로 최대 약 2분까지 늦을 수 있다 (본문 권한은 DB 가 즉시 판단)
let revealedSeen: { value: boolean; at: number } | null = null;
export async function getIsRevealed(): Promise<boolean | null> {
  if (!isConfigured) return null;
  const now = Date.now();
  if (revealedSeen && now - revealedSeen.at < REVEAL_AT_TTL_MS) {
    if (revealedSeen.value || now + REVEAL_AT_TTL_MS < (await getRevealAt()).getTime()) return revealedSeen.value;
  }
  const { data, error } = await createPublicClient().rpc("is_revealed");
  if (error) {
    console.error("[data] is_revealed", errorInfo(error));
    return null;
  }
  if (typeof data !== "boolean") return null;
  revealedSeen = { value: data, at: now };
  return data;
}

/** 로그용: 오류 원인만 남긴다 (편지 본문·IP 같은 값은 넣지 않는다. details 는 제약 위반 때 행 전체가 담겨서 뺀다) */
export function errorInfo(error: unknown) {
  if (error && typeof error === "object") {
    const e = error as { code?: unknown; message?: unknown; hint?: unknown };
    return { code: e.code, message: e.message, hint: e.hint };
  }
  return { message: String(error) };
}

export type LetterRow = OrnamentRow & { content: string; is_confession: boolean };

/** 편지 본문 — RLS 가 "주인 + 공개 이후" 만 허용하므로 그 외에는 빈 배열. 조회 실패는 throw */
export async function getLetters(treeId: string): Promise<LetterRow[]> {
  // 데모 모드: 가짜 본문을 돌려준다 (DB 가 없으므로 RLS 와 무관, 실서버에서는 이 줄을 타지 않는다).
  // 세 번째 편지만 고백 편지 — "💘 고백 편지" 라벨 확인용.
  if (!isConfigured) {
    return demoOrnaments(treeId).map((o, i) => ({
      ...o, content: DEMO_CONTENTS[i % DEMO_CONTENTS.length], is_confession: treeId === "demo" && i === 2,
    }));
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("letters")
    .select("id, ornament_type, nickname, content, is_confession, created_at")
    .eq("tree_id", treeId)
    .eq("hidden", false) // 관리자는 RLS 로 신고된(숨긴) 편지도 읽을 수 있다 — 관리자가 주인인 교수님 트리에 섞이지 않게
    .order("created_at", { ascending: true });
  // 실패를 빈 배열로 삼키면 0시에 "편지 오픈"인데 장식을 눌러도 아무것도 열리지 않는다.
  // throw 해서 app/error.tsx 의 공개 재시도(C12)로 넘긴다 (spec.md 2.3)
  if (error) {
    console.error("[data] getLetters", errorInfo(error));
    throw error;
  }
  return (data ?? []) as LetterRow[];
}

// ---------- 교수님 비밀 열람 링크 (spec.md 4.6, T9) ----------
// 데모 모드에서만 쓰는 열람 키. 실서버(isConfigured)에서는 이 값을 보지 않는다.
const DEMO_READ_KEY = "demo";

/**
 * 열람 링크 인증 상태 (S22, spec.md 4.6, DB read_link_status):
 * `ok` 교수님 메일로 로그인됨 · `login` 로그인 안 함 · `wrong_account` 다른 계정 · `no_email` 관리자가 교수님 메일을 아직 안 넣음
 */
export type ReaderStatus = "ok" | "login" | "wrong_account" | "no_email";
const READER_STATUSES: readonly string[] = ["ok", "login", "wrong_account", "no_email"];

/**
 * 열람 링크(`/t/<slug>?key=…`)로 교수님 트리 편지 읽기.
 * `null` = 키가 틀림(방문자 화면) · 객체 = 키가 맞음. 본문은 DB가 교수님 메일로 로그인했고 공개 이후(is_revealed())일
 * 때만 돌려주므로 그 밖에는 `letters: []`. 조회 실패는 throw (오류 계약, spec.md 2.3).
 */
export async function getLettersByReadKey(slug: string, key: string): Promise<{ status: ReaderStatus; letters: LetterRow[] } | null> {
  if (!key) return null;
  // 데모: 데모 로그인을 "교수님 메일로 인증함"으로 친다. 가짜 편지를 돌려주고, 공개 전/후 구분은 페이지가 ?dday 로 흉내 낸다 (DB 와 무관)
  if (!isConfigured) {
    const tree = DEMO_TREES.find((t) => t.slug === slug && t.kind === "professor");
    if (!tree || key !== DEMO_READ_KEY) return null;
    return (await readDemoSession()) ? { status: "ok", letters: await getLetters(tree.id) } : { status: "login", letters: [] };
  }
  const supabase = await createClient();
  const [status, letters] = await Promise.all([
    supabase.rpc("read_link_status", { p_slug: slug, p_key: key }),
    supabase.rpc("get_letters_by_read_key", { p_slug: slug, p_key: key }),
  ]);
  if (status.error) throw status.error;
  if (letters.error) throw letters.error;
  if (typeof status.data !== "string" || !READER_STATUSES.includes(status.data)) return null; // invalid
  return { status: status.data as ReaderStatus, letters: status.data === "ok" ? (letters.data ?? []) as LetterRow[] : [] };
}

// ---------- 교수님 목록·관리자 (spec.md 2.3, 4.6) ----------
// 오류 계약(spec.md 2.3): 없으면 빈 배열, 조회 실패는 throw → app/error.tsx
export type ProfessorRow = { id: string; slug: string; owner_name: string; department: string | null };

/** 열린 교수님 트리 목록, 이름 가나다순 (spec.md 4.6) */
export async function getProfessors(): Promise<ProfessorRow[]> {
  let rows: (ProfessorRow & { is_open: boolean })[] = DEMO_PROFESSORS;
  if (isConfigured) {
    // 누가 봐도 같은 목록이라 최대 60초 공유 캐시 (관리자가 만들거나 닫으면 최대 1분 뒤 반영)
    rows = await sharedCache("professors", PROFESSORS_TTL_MS, async () => {
      const { data, error } = await createPublicClient().rpc("list_professors");
      if (error) throw error;
      return (data ?? []) as (ProfessorRow & { is_open: boolean })[];
    });
  }
  // 0012 전의 DB 는 닫힌 트리도 돌려주므로 여기서도 거른다
  return rows
    .filter((p) => p.is_open)
    .map(({ id, slug, owner_name, department }) => ({ id, slug, owner_name, department }))
    .sort((a, b) => a.owner_name.localeCompare(b.owner_name, "ko"));
}

export type AdminTreeRow = {
  id: string; slug: string; title: string; owner_name: string; kind: string;
  letter_count: number; department: string | null; is_open: boolean;
  /** 교수님 열람 키 (없으면 null). 관리자 화면에서 링크를 만들 때만 쓴다 (spec.md 4.6) */
  read_key: string | null;
  /** 교수님 열람 인증 메일 (없으면 null, 0017 · S22) */
  reader_email: string | null;
  /** 정보 수정 폼이 미리 채우는 값 (0007 의 admin_list_special_trees 가 돌려준다) */
  theme: string;
  description: string | null;
};

/** /admin 교수님 목록 탭 (관리자만, DB admin_list_special_trees가 is_admin() 확인) */
export async function getAdminSpecialTrees(): Promise<AdminTreeRow[]> {
  if (!isConfigured) {
    return DEMO_PROFESSORS.map((p) => ({
      ...p, title: `${p.owner_name}께 드리는 트리`, kind: "professor",
      read_key: p.slug === "prof-demo" ? DEMO_READ_KEY : null,
      reader_email: p.slug === "prof-demo" ? "prof@postech.ac.kr" : null,
      theme: "chalkboard", description: null,
    }));
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_special_trees");
  if (error) throw error;
  return ((data ?? []) as AdminTreeRow[]).map((t) => ({ ...t, letter_count: Number(t.letter_count), read_key: t.read_key ?? null, reader_email: t.reader_email ?? null }));
}

export type ReportedLetter = { id: string; content: string; created_at: string; tree_title: string | null };

/** 신고된 편지 (관리자만, RLS) */
export async function getReportedLetters(): Promise<ReportedLetter[]> {
  if (!isConfigured) {
    if (!(await readDemoSession())) return [];
    return [
      { id: "demo-report-1", content: "(데모) 신고된 편지 예시예요. 복구하거나 삭제할 수 있어요.", created_at: new Date().toISOString(), tree_title: "포스테키안님의 트리" },
    ];
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("letters").select("id, content, created_at, trees(title)").eq("reported", true).order("created_at");
  if (error) throw error;
  return ((data ?? []) as unknown as { id: string; content: string; created_at: string; trees: { title: string } | null }[])
    .map((l) => ({ id: l.id, content: l.content, created_at: l.created_at, tree_title: l.trees?.title ?? null }));
}

// ---------- 교수님 트리 비공개 요청 (S23, spec.md 3장·4.6, 0018) ----------
/** 요청을 받는 중인지 (12/16까지). 데모는 늘 true. 조회 실패는 false — 요청 카드만 숨기고 목록은 그대로 보인다 */
export async function getProfessorRequestsOpen(): Promise<boolean> {
  if (!isConfigured) return true;
  const { data, error } = await createPublicClient().rpc("professor_requests_open");
  if (error) {
    console.error("[data] professor_requests_open", errorInfo(error));
    return false;
  }
  return data === true;
}

export type ProfessorRequestStatus = "asked" | "declined" | "created";
export type ProfessorRequestRow = {
  name_key: string;
  name: string;
  /** 학과 id. 이름 + 학과로 묶는다 (학과가 다르면 다른 교수님) */
  department: string;
  request_count: number;
  status: ProfessorRequestStatus | null;
  last_requested_at: string;
};

/** /admin 요청 탭: 이름 + 학과로 묶어 요청 수 많은 순, 표시한(거절·트리 만듦) 이름은 아래로 (관리자만, DB 가 is_admin() 확인) */
export async function getAdminProfessorRequests(): Promise<ProfessorRequestRow[]> {
  if (!isConfigured) {
    if (!(await readDemoSession())) return [];
    const now = new Date().toISOString();
    return [
      { name_key: "김oo", name: "김OO", department: "phys", request_count: 12, status: null, last_requested_at: now },
      { name_key: "박oo", name: "박OO", department: "cse", request_count: 5, status: "asked", last_requested_at: now },
      { name_key: "이oo", name: "이OO", department: "life", request_count: 3, status: "declined", last_requested_at: now },
    ];
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_professor_requests");
  if (error) throw error;
  return ((data ?? []) as ProfessorRequestRow[]).map((r) => ({ ...r, request_count: Number(r.request_count) }));
}
