import { NextResponse, type NextRequest } from "next/server";
import { createHash, randomUUID } from "crypto";
import { createAdminClient, isConfigured } from "@/lib/supabase/server";
import { isValidOrnament } from "@/lib/constants";
import { hasBannedWord } from "@/lib/moderation";
import { clip } from "@/lib/names";

// 작성 제한은 submit_letter() 안에서 센다 (spec.md 4.4). 여기 숫자는 안내 문구용이 아니라
// 함수가 돌려준 오류 코드를 응답으로 바꾸는 데만 쓴다.
const ANON_COOKIE = "anon_id";
const ANON_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** submit_letter() 가 돌려준 제한 오류 → 사용자 문구 */
const LIMIT_MESSAGES: Record<string, string> = {
  rate_client_minute: "루돌프가 숨 고르는 중이에요. 잠시 후 다시 시도해주세요.",
  rate_client_tree_day: "이 트리에는 오늘 충분히 마음을 전했어요! 내일 또 와주세요.",
  rate_ip_minute: "지금 편지가 많이 몰렸어요. 잠시 후 다시 시도해주세요.",
  rate_ip_tree_day: "이 트리에는 오늘 충분히 마음을 전했어요! 내일 또 와주세요.",
  tree_full: "이 트리는 장식이 가득 찼어요! 마음만 전해 주세요 🎄",
};

/** IP·브라우저 ID 는 솔트 해시로만 저장한다 (spec.md 4.1) */
function hash(salt: string, value: string) {
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

/** anon_id 쿠키를 함께 실어 보낸다 — 없던 브라우저면 이 응답에서 발급된다 (httpOnly) */
function reply(body: Record<string, unknown>, status: number, anonId?: string) {
  const res = NextResponse.json(body, { status });
  if (anonId) {
    res.cookies.set(ANON_COOKIE, anonId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: ANON_COOKIE_MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return res;
}

export async function POST(req: NextRequest) {
  // 다른 사이트가 방문자 브라우저로 편지를 보내게(text/plain 단순 요청) 하면 IP 제한을 여러 IP 로 나눠 피한다.
  // JSON 이 아니거나 다른 출처면 거절한다 — application/json 은 사전 요청이 필요해 다른 사이트에서 보낼 수 없다
  const origin = req.headers.get("origin");
  let foreign = false;
  try { foreign = !!origin && new URL(origin).host !== req.headers.get("host"); } catch { foreign = true; }
  if (foreign || !req.headers.get("content-type")?.startsWith("application/json"))
    return reply({ error: "잘못된 요청이에요." }, 403);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    // JSON 이어도 객체가 아니면(null · 배열 · 숫자) 400 — body.treeId 에서 TypeError(500)가 나지 않게
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ error: "잘못된 요청이에요." }, 400);
  }

  const treeId = String(body.treeId ?? "");
  const content = String(body.content ?? "").trim();
  const nickname = clip(String(body.nickname ?? "").trim(), 20) || "익명의 산타";
  const isConfession = body.isConfession === true;
  const ornamentType = String(body.ornamentType ?? "");
  // 편지 한 장마다 화면이 만드는 id — 응답을 못 받고 다시 보내도 한 번만 저장된다 (spec.md 5.2)
  const letterId = typeof body.letterId === "string" && UUID.test(body.letterId) ? body.letterId : null;

  // 실서버는 UUID 형식만 받는다. 데모 트리 id("demo", "demo-prof")는 UUID가 아니므로
  // 데모 모드에서는 빈 값만 거절하고, 아래 검증은 실서버와 똑같이 거친다 (spec.md 5.2)
  const validTreeId = isConfigured ? UUID.test(treeId) : treeId.length > 0;
  if (!validTreeId) return reply({ error: "트리를 찾을 수 없어요." }, 404);
  // 선택지에서 뺀 장식(예전 화면을 열어 둔 사람)도 여기로 온다. 금칙어 400과 구분하도록 code를 붙인다 (spec.md 5.2)
  if (!isValidOrnament(ornamentType))
    return reply({ error: "이 장식은 이제 고를 수 없어요. 새로 고침한 뒤 다른 장식을 골라 주세요.", code: "invalid_ornament" }, 400);
  if (content.length < 1 || content.length > 1000)
    return reply({ error: "편지는 1~1000자로 써주세요." }, 400);
  if (hasBannedWord(content) || hasBannedWord(nickname))
    return reply({ error: "따뜻한 말로 다시 써볼까요? 🎄" }, 400);

  if (!isConfigured) {
    // 실서버에서 Supabase 설정이 빠지면 편지를 버리면서 성공이라고 답하게 된다 — 실패로 알린다.
    // 실서버만 https NEXT_PUBLIC_SITE_URL 을 넣는다 (QA 데모 프로젝트는 환경변수 없이 배포, 로컬은 http, spec.md 1.1)
    if (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")) {
      console.error("[letters] 실서버인데 Supabase 환경변수가 없음 — Vercel 환경변수를 확인하고 다시 빌드하세요");
      return reply({ error: "편지를 달지 못했어요. 잠시 후 다시 시도해주세요." }, 503);
    }
    return NextResponse.json({ ok: true, demo: true });
  }

  // 솔트가 없으면 해시만으로 IP 를 되짚을 수 있고, 나중에 솔트를 넣는 순간 작성 제한 기록이 끊긴다.
  // 편지 쓰기를 막지는 않되(오픈 중 장애 방지) 배포 설정 누락이 로그에 매번 남게 한다.
  const salt = process.env.IP_HASH_SALT ?? "";
  if (!salt) console.error("[letters] IP_HASH_SALT 가 설정되지 않음 — Vercel 환경변수를 확인하세요");

  // 브라우저 ID (httpOnly 쿠키). 쿠키를 지우면 새로 발급되지만, 그 경우는 IP 제한이 막는다 (spec.md 4.4)
  const sent = req.cookies.get(ANON_COOKIE)?.value ?? "";
  const anonId = UUID.test(sent) ? sent : randomUUID();

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch (e) {
    // SUPABASE_SERVICE_ROLE_KEY 누락 등 배포 설정 문제 — DB 오류와 구분되게 남긴다
    console.error("[letters] createAdminClient", e instanceof Error ? e.message : String(e));
    return reply({ error: "편지를 달지 못했어요. 잠시 후 다시 시도해주세요." }, 503, anonId);
  }

  // 검증 → 해시 → submit_letter() 1회 (트리 확인·작성 제한·저장을 DB 한 트랜잭션에서)
  const args = {
    p_tree_id: treeId,
    p_ornament_type: ornamentType,
    p_nickname: nickname,
    p_content: content,
    p_is_confession: isConfession,
    p_ip_hash: hash(salt, ip),
    p_client_hash: hash(salt, anonId),
  };
  let { data, error } = await admin.rpc("submit_letter", letterId ? { ...args, p_letter_id: letterId } : args);
  // 0013 이 적용되기 전 DB 에는 p_letter_id 인자가 없다 (PGRST202: 맞는 함수 없음).
  // 배포가 마이그레이션보다 먼저 나가도 편지 쓰기가 멈추지 않게 예전 방식으로 한 번 더 부른다 (중복 방지만 빠짐)
  if (error?.code === "PGRST202" && letterId) {
    console.error("[letters] submit_letter(p_letter_id) 없음 — 운영 DB 에 0013 을 적용하세요");
    ({ data, error } = await admin.rpc("submit_letter", args));
  }

  if (error) {
    // details 는 남기지 않는다: 제약 위반이면 행 전체(닉네임·편지 본문·ip_hash)가 담긴다
    console.error("[letters] submit_letter", { code: error.code, message: error.message, hint: error.hint });
    return reply({ error: "편지를 달지 못했어요. 다시 시도해주세요." }, 500, anonId);
  }

  const result = (data ?? {}) as { ok?: boolean; error?: string };
  if (result.ok !== true) {
    const reason = result.error ?? "";
    if (reason === "tree_not_found") return reply({ error: "트리를 찾을 수 없어요." }, 404, anonId);
    const limited = LIMIT_MESSAGES[reason];
    if (limited) return reply({ error: limited }, 429, anonId);
    // invalid_content · invalid_ornament 등 — API 검증을 통과했는데 DB 가 거부한 경우
    console.error("[letters] submit_letter rejected", { reason });
    return reply({ error: "편지를 달지 못했어요. 다시 시도해주세요." }, 400, anonId);
  }

  return reply({ ok: true }, 200, anonId);
}
