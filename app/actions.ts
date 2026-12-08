"use server";
import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { DEPARTMENTS, isThemeId, pairedTreeColor, USER_THEME_IDS, type ThemeId } from "@/lib/constants";
import {
  DEFAULT_DEMO_SESSION, DEMO_SESSION_COOKIE, demoMode, errorInfo, loginPath, readDemoSession, type DemoSession,
} from "@/lib/data";
import { safeNext } from "@/lib/safe-next";
import { clip } from "@/lib/names";

function randomSlug(len = 8) {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(len), (b) => abc[b % abc.length]).join("");
}

// 관리자 특별 트리용
function readSpecialTreeForm(fd: FormData) {
  const title = clip(String(fd.get("title") ?? "").trim(), 30);
  const owner_name = clip(String(fd.get("owner_name") ?? "").trim(), 20);
  const themeRaw = String(fd.get("theme") ?? "chalkboard");
  const theme: ThemeId = isThemeId(themeRaw) ? themeRaw : "chalkboard";
  const description = clip(String(fd.get("description") ?? "").trim(), 200) || null;
  const deptRaw = String(fd.get("department") ?? "");
  const department = DEPARTMENTS.some((d) => d.id === deptRaw) ? deptRaw : null;
  return { title, owner_name, theme, description, department };
}

export type FormState = { error?: string } | undefined;
// 실패해도 입력이 남도록 보낸 값을 돌려준다 — React 19 는 폼 액션이 끝나면 비제어 입력을 defaultValue 로 되돌린다
export type EditFormState = { error: string; values: Record<string, string> } | undefined;

// ---------- 데모 로그인 (spec.md 4.2, 데모 모드 전용) ----------
async function writeDemoSession(s: DemoSession) {
  (await cookies()).set(DEMO_SESSION_COOKIE, JSON.stringify(s), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}

export async function demoSignIn(fd: FormData) {
  if (!demoMode) redirect("/login");
  await writeDemoSession((await readDemoSession()) ?? DEFAULT_DEMO_SESSION);
  redirect(safeNext(fd.get("next")));
}

export async function demoSignOut() {
  if (demoMode) (await cookies()).delete(DEMO_SESSION_COOKIE);
  redirect("/");
}

// 트리 만들기·수정하기 공용: 이름·트리 색·배경 테마를 한 번에 (spec.md 2.3, F12)
export async function saveMyTree(_: FormState, fd: FormData): Promise<FormState> {
  const color = String(fd.get("tree_color") ?? "");
  const theme = String(fd.get("theme") ?? "") as ThemeId;
  // 수정할 때 짝을 새로 고르지 않으면 둘 다 비어 있다 → 저장된 색·테마는 그대로 두고 이름만 바꾼다 (spec.md 4.7)
  const keepStyle = !color && !theme;
  // 배경 + 트리 색은 4가지 짝만 저장한다 (spec.md 4.7)
  if (!keepStyle && (!USER_THEME_IDS.includes(theme) || color !== pairedTreeColor(theme))) return { error: "트리 색과 배경을 골라 주세요." };
  if (demoMode) {
    const s = await readDemoSession();
    if (!s) redirect("/login?next=/create");
    const name = clip(String(fd.get("owner_name") ?? "").trim(), 20);
    if (!name) return { error: "이름을 입력해주세요." };
    if (keepStyle && !s.tree) return { error: "트리 색과 배경을 골라 주세요." };
    await writeDemoSession({ ...s, tree: keepStyle && s.tree ? { ...s.tree, name } : { name, color, theme } });
    redirect(s.tree ? "/t/demo?toast=saved" : "/t/demo");
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/create");

  const owner_name = clip(String(fd.get("owner_name") ?? "").trim(), 20);
  if (!owner_name) return { error: "이름을 입력해주세요." };
  const title = clip(`${owner_name}님의 트리`, 30);

  const findMine = () =>
    supabase.from("trees").select("id, slug").eq("owner_id", user.id).eq("kind", "user").maybeSingle();
  const { data: existing, error: findError } = await findMine();
  // 조회 실패를 "트리 없음"으로 보고 새로 만들려 하지 않는다 (spec.md 2.3)
  if (findError) {
    console.error("[actions] saveMyTree find", errorInfo(findError));
    return { error: "잠시 후 다시 시도해주세요." };
  }

  if (existing) {
    const { error } = await supabase.from("trees").update({ title, owner_name, ...(keepStyle ? {} : { tree_color: color, theme }) }).eq("id", existing.id);
    if (error) {
      console.error("[actions] saveMyTree update", errorInfo(error));
      return { error: "저장에 실패했어요." };
    }
    revalidatePath(`/t/${existing.slug}`);
    redirect(`/t/${existing.slug}?toast=saved`); // 수정하기는 내 트리로 (spec.md 2.3). /me 를 거치지 않는다
  }
  if (keepStyle) return { error: "트리 색과 배경을 골라 주세요." };

  for (let i = 0; i < 3; i++) {
    const slug = randomSlug();
    const { error } = await supabase.from("trees").insert({
      owner_id: user.id, slug, kind: "user", title, owner_name, theme,
    });
    if (!error) {
      // tree_color 는 insert 권한이 없어(0004) 만든 뒤 update 로 넣는다. 실패해도 트리는 기본 색으로 쓸 수 있다
      const { error: colorError } = await supabase.from("trees").update({ tree_color: color }).eq("owner_id", user.id).eq("slug", slug);
      if (colorError) console.error("[actions] saveMyTree color", errorInfo(colorError));
      redirect(`/t/${slug}`);
    }
    if (error.code !== "23505") {
      console.error("[actions] saveMyTree insert", errorInfo(error));
      return { error: "트리를 만들지 못했어요." };
    }
    // 23505 는 주소(slug) 충돌이거나, "만들기"를 두 번 눌러 1인 1트리(trees_one_per_user)에 걸린 경우다.
    // 뒤쪽이면 트리는 이미 만들어졌으므로 그 트리로 보낸다.
    const { data: mine } = await findMine();
    if (mine) redirect(`/t/${mine.slug}`);
  }
  return { error: "잠시 후 다시 시도해주세요." };
}

// ---------- 관리자 ----------
// admin_create_special_tree(0006)가 돌려주는 오류 코드 → 사용자 문구 (spec.md 2.3: DB 문장을 그대로 보이지 않는다)
const CREATE_ERRORS: Record<string, string> = {
  not_allowed: "관리자만 만들 수 있어요.",
  invalid_kind: "만들 수 없는 트리 종류예요.",
  invalid_title: "트리 이름을 입력해주세요.",
  invalid_owner_name: "주인 이름을 입력해주세요.",
  invalid_theme: "테마를 다시 골라 주세요.",
  invalid_department: "학과를 다시 골라 주세요.",
  invalid_description: "설명은 200자까지 쓸 수 있어요.",
  invalid_slug: "주소를 다시 만들어 주세요.",
  slug_taken: "이미 쓰는 주소예요. 주소를 바꿔 주세요.",
};
const CREATE_FAILED = "트리를 만들지 못했어요. 잠시 후 다시 시도해 주세요.";

// 방금 만든 특별 트리가 열려 있는지 확인하고, 닫혀 있으면 연다. 읽기에 실패하면 열기를 한 번 시도해 결과로 판단한다
async function ensureTreeOpen(supabase: Awaited<ReturnType<typeof createClient>>, treeId: string): Promise<boolean> {
  const { data, error } = await supabase.from("trees").select("is_open").eq("id", treeId).maybeSingle();
  if (error) console.error("[actions] read is_open after create", errorInfo(error));
  if (data?.is_open === true) return true;
  const { error: openError } = await supabase.rpc("admin_set_tree_open", { p_tree_id: treeId, p_open: true });
  if (openError) {
    console.error("[actions] admin_set_tree_open after create", errorInfo(openError));
    return false;
  }
  return true;
}

export async function adminCreateSpecialTree(_: EditFormState, fd: FormData): Promise<EditFormState> {
  // 실패하면 보낸 값을 돌려줘 폼을 다시 채운다 (adminUpdateSpecialTree 와 같음)
  const values = Object.fromEntries(
    ["title", "owner_name", "description", "theme", "department", "reader_email"].map((k) => [k, String(fd.get(k) ?? "")]),
  );
  const fail = (error: string) => ({ error, values });
  if (demoMode) return fail("데모라 저장되지 않아요. 실서버에서는 만들자마자 열린 트리가 돼요.");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("로그인이 필요해요.");
  const v = readSpecialTreeForm(fd);
  const kind = fd.get("kind") === "special" ? "special" : "professor";
  if (!v.title || !v.owner_name) return fail("제목과 이름을 입력해주세요.");
  // 교수님 열람 인증 메일 (S22, spec.md 4.6). 트리를 만들기 전에 모양부터 본다 — 저장·소문자 정리는 DB가 한다
  const readerEmail = String(fd.get("reader_email") ?? "").trim();
  if (readerEmail && !looksLikeEmail(readerEmail)) return fail(EMAIL_INVALID);
  const slugRaw = String(fd.get("slug") ?? "").trim().toLowerCase();
  const fixedSlug = /^[a-z0-9-]{4,40}$/.test(slugRaw) ? slugRaw : null;

  // RPC(0012)가 열린 트리로 만들고, 만든 관리자를 트리 주인으로 둔다. 허락 받은 교수님만 만든다 (spec.md 4.6, D7).
  // 주소가 겹칠 때만(자동으로 만든 주소) 다른 주소로 다시 시도한다.
  for (let i = 0; i < 3; i++) {
    const { data, error } = await supabase.rpc("admin_create_special_tree", {
      p_title: v.title, p_owner_name: v.owner_name, p_slug: fixedSlug ?? `prof-${randomSlug(6)}`,
      p_kind: kind, p_theme: v.theme, p_department: v.department, p_description: v.description,
    });
    if (error) {
      console.error("[actions] admin_create_special_tree", errorInfo(error));
      return fail(CREATE_FAILED);
    }
    const r = (data ?? {}) as { ok?: boolean; error?: string; id?: string };
    if (r.ok) {
      // 0012 의 RPC 는 열린 트리로 만들지만, 0012 가 빠졌거나 예전 마이그레이션(0006·0009)을 다시 돌린 DB 에서는
      // 닫힌 채 생긴다. 실제 상태를 읽어 닫혀 있으면 한 번 열고, 그래도 닫혀 있을 때만 "열지 못했어요"로 알린다 (spec.md 2.3, 4.6)
      const opened = r.id ? await ensureTreeOpen(supabase, r.id) : false;
      const emailSaved = !readerEmail || (r.id ? await saveReaderEmail(supabase, r.id, readerEmail) === "ok" : false);
      revalidatePath("/admin");
      revalidatePath("/");
      revalidatePath("/professors");
      // 목록 탭 맨 위에 보인다. 메일 저장이 실패하면 목록 카드에서 다시 넣는다
      redirect(`/admin?tab=list&toast=${!opened ? "created_closed" : emailSaved ? "created" : "created_no_email"}`);
    }
    if (r.error !== "slug_taken" || fixedSlug) return fail(CREATE_ERRORS[r.error ?? ""] ?? CREATE_FAILED);
  }
  return fail("잠시 후 다시 시도해주세요.");
}

export async function adminResolve(fd: FormData) {
  const restore = fd.get("restore") === "1";
  const back = (toast: string) => `/admin?tab=reports&toast=${toast}`;
  if (demoMode) redirect(back("demo"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(loginPath("/admin?tab=reports"));
  // 결과를 화면에 알려 준다 (spec.md 5.1) — 실패를 조용히 넘기지 않는다
  const { error } = await supabase.rpc("admin_resolve_report", {
    p_letter_id: String(fd.get("letter_id")), p_restore: restore,
  });
  if (error) console.error("[actions] admin_resolve_report", errorInfo(error));
  revalidatePath("/admin");
  redirect(back(error ? "failed" : restore ? "restored" : "deleted"));
}

// ---------- 관리자: 교수님 트리 닫기(허락 철회)·다시 열기 (spec.md 4.6) ----------
export async function adminSetTreeOpen(fd: FormData) {
  const open = fd.get("open") === "1";
  const back = (toast: string) => `/admin?tab=list&toast=${toast}`;
  if (demoMode) redirect(back("demo"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(loginPath("/admin?tab=list"));
  const { error } = await supabase.rpc("admin_set_tree_open", {
    p_tree_id: String(fd.get("tree_id")), p_open: open,
  });
  if (error) console.error("[actions] admin_set_tree_open", errorInfo(error));
  revalidatePath("/admin");
  revalidatePath("/professors");
  redirect(back(error ? "failed" : open ? "opened" : "closed"));
}

// ---------- 관리자: 교수님 트리 정보 수정 (spec.md 3장, 0007) ----------
// admin_update_special_tree(0007)가 돌려주는 오류 코드 → 사용자 문구 (spec.md 2.3: DB 문장을 그대로 보이지 않는다)
const UPDATE_ERRORS: Record<string, string> = {
  not_allowed: "관리자만 고칠 수 있어요.",
  not_found: "트리를 찾을 수 없어요.",
  not_a_special_tree: "교수님·특별 트리만 고칠 수 있어요.",
  invalid_title: "트리 이름을 입력해주세요.",
  invalid_owner_name: "주인 이름을 입력해주세요.",
  invalid_theme: "테마를 다시 골라 주세요.",
  invalid_department: "학과를 다시 골라 주세요.",
  invalid_description: "설명은 200자까지 쓸 수 있어요.",
};
const UPDATE_FAILED = "고치지 못했어요. 잠시 후 다시 시도해 주세요.";

export async function adminUpdateSpecialTree(_: EditFormState, fd: FormData): Promise<EditFormState> {
  if (demoMode) redirect("/admin?tab=list&toast=demo"); // spec.md 2.3, adminIssueReadLink 와 같음
  const values = Object.fromEntries(
    ["title", "owner_name", "description", "theme", "department"].map((k) => [k, String(fd.get(k) ?? "")]),
  );
  const fail = (error: string) => ({ error, values });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("로그인이 필요해요.");
  const v = readSpecialTreeForm(fd);
  if (!v.title || !v.owner_name) return fail("제목과 이름을 입력해주세요.");
  // 주소(slug)는 바꾸지 않는다 — 교수님 열람 링크가 /t/<slug>?key=… 라서 깨진다 (0007)
  const { data, error } = await supabase.rpc("admin_update_special_tree", {
    p_tree_id: String(fd.get("tree_id")),
    p_title: v.title, p_owner_name: v.owner_name,
    p_theme: v.theme, p_department: v.department, p_description: v.description,
  });
  if (error) {
    console.error("[actions] admin_update_special_tree", errorInfo(error));
    return fail(UPDATE_FAILED);
  }
  const r = (data ?? {}) as { ok?: boolean; error?: string };
  if (r.ok !== true) return fail(UPDATE_ERRORS[r.error ?? ""] ?? UPDATE_FAILED);
  revalidatePath("/admin");
  revalidatePath("/professors");
  revalidatePath("/");
  redirect("/admin?tab=list&toast=updated");
}

// ---------- 관리자: 교수님 열람 인증 메일 (spec.md 4.6, S22, 0017) ----------
const EMAIL_INVALID = "교수님 메일 주소를 다시 확인해 주세요.";
function looksLikeEmail(v: string) {
  return v.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
}

/** admin_set_reader_email(0017) 호출. 빈 값이면 지운다. "ok" · "invalid" · "failed" */
async function saveReaderEmail(supabase: Awaited<ReturnType<typeof createClient>>, treeId: string, email: string) {
  const { data, error } = await supabase.rpc("admin_set_reader_email", { p_tree_id: treeId, p_email: email });
  if (error) {
    console.error("[actions] admin_set_reader_email", errorInfo(error));
    return "failed" as const;
  }
  const r = (data ?? {}) as { ok?: boolean; error?: string };
  if (r.ok === true) return "ok" as const;
  return r.error === "invalid_email" ? "invalid" as const : "failed" as const;
}

export async function adminSetReaderEmail(fd: FormData) {
  const back = (toast: string) => `/admin?tab=list&toast=${toast}`;
  if (demoMode) redirect(back("demo"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(loginPath("/admin?tab=list"));
  const email = String(fd.get("reader_email") ?? "").trim();
  if (email && !looksLikeEmail(email)) redirect(back("email_invalid"));
  const r = await saveReaderEmail(supabase, String(fd.get("tree_id")), email);
  revalidatePath("/admin");
  redirect(back(r === "ok" ? (email ? "email_saved" : "email_cleared") : r === "invalid" ? "email_invalid" : "failed"));
}

// ---------- 관리자: 교수님 비밀 열람 링크 (spec.md 4.6, T9) ----------
// 키는 DB(admin_issue_read_key)가 만들고, 다시 만들면 이전 키는 무효. 관리자 확인도 DB가 한다.
export async function adminIssueReadLink(fd: FormData) {
  if (demoMode) redirect("/admin?tab=list&toast=demo");
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_issue_read_key", { p_tree_id: String(fd.get("tree_id")) });
  if (error) console.error("[actions] admin_issue_read_key", errorInfo(error));
  revalidatePath("/admin");
  redirect(`/admin?tab=list&toast=${error ? "failed" : "link_issued"}`);
}

// ---------- 교수님 트리 비공개 요청 (S23, spec.md 3장·4.6, 0018) ----------
export type RequestFormState = { ok: true } | { error: string } | undefined;

// request_professor_tree(0018) 오류 코드 → 사용자 문구 (spec.md 2.3)
const REQUEST_ERRORS: Record<string, string> = {
  login_required: "로그인하고 요청해 주세요.",
  closed: "요청은 12월 16일까지 받았어요.",
  invalid_name: "교수님 성함을 2~20자로 적어 주세요. 한글·영문만 쓸 수 있어요.",
  invalid_department: "학과를 다시 골라 주세요.",
  too_many: "한 사람이 10분까지 요청할 수 있어요.",
};
const REQUEST_FAILED = "요청하지 못했어요. 잠시 후 다시 시도해 주세요.";

export async function requestProfessorTree(_: RequestFormState, fd: FormData): Promise<RequestFormState> {
  const name = String(fd.get("name") ?? "").trim();
  const department = String(fd.get("department") ?? "").trim();
  if (!name) return { error: REQUEST_ERRORS.invalid_name };
  if (!department) return { error: REQUEST_ERRORS.invalid_department };
  if (demoMode) return { ok: true }; // 데모: 저장하지 않고 성공처럼 (spec.md 2.3)
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("request_professor_tree", { p_name: name, p_department: department });
  if (error) {
    console.error("[actions] request_professor_tree", errorInfo(error));
    return { error: REQUEST_FAILED };
  }
  const r = (data ?? {}) as { ok?: boolean; error?: string };
  return r.ok === true ? { ok: true } : { error: REQUEST_ERRORS[r.error ?? ""] ?? REQUEST_FAILED };
}

export async function adminSetRequestStatus(fd: FormData) {
  const back = (toast: string) => `/admin?tab=requests&toast=${toast}`;
  if (demoMode) redirect(back("demo"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(loginPath("/admin?tab=requests"));
  const { error } = await supabase.rpc("admin_set_request_status", {
    p_name_key: String(fd.get("name_key") ?? ""), p_department: String(fd.get("department") ?? ""), p_status: String(fd.get("status") ?? ""),
  });
  if (error) console.error("[actions] admin_set_request_status", errorInfo(error));
  revalidatePath("/admin");
  redirect(back(error ? "failed" : "request_marked"));
}

export async function adminDeleteProfessorRequest(fd: FormData) {
  const back = (toast: string) => `/admin?tab=requests&toast=${toast}`;
  if (demoMode) redirect(back("demo"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(loginPath("/admin?tab=requests"));
  const { error } = await supabase.rpc("admin_delete_professor_request", {
    p_name_key: String(fd.get("name_key") ?? ""), p_department: String(fd.get("department") ?? ""),
  });
  if (error) console.error("[actions] admin_delete_professor_request", errorInfo(error));
  revalidatePath("/admin");
  redirect(back(error ? "failed" : "request_deleted"));
}
