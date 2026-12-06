import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  // 다른 사이트의 폼이 이 주소로 보내 사용자를 몰래 로그아웃시키지 못하게 (같은 출처 폼만)
  const origin = request.headers.get("origin");
  let host = "";
  try { host = origin ? new URL(origin).host : ""; } catch { /* "null" 등 → 거절 */ }
  if (origin && host !== request.headers.get("host")) {
    return new NextResponse(null, { status: 403 });
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
