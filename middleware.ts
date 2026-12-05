import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return response;
  }
  // 로그인 세션 쿠키(sb-<프로젝트>-auth-token, 길면 .0 .1로 나뉨)가 없으면 갱신할 세션도 없다.
  // 로그인하지 않은 방문자마다 Auth 서버를 부르지 않도록 건너뛴다 (spec.md 4.5).
  if (!request.cookies.getAll().some(({ name }) => name.startsWith("sb-") && name.includes("-auth-token"))) {
    return response;
  }
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  // 만료된 세션만 갱신하면 된다. getClaims 는 비대칭 서명 키면 Auth 서버를 부르지 않고 JWT 를 확인한다
  // (대칭 키 프로젝트는 예전처럼 getUser 와 같이 한 번 부른다). 페이지의 사용자 확인은 lib/data.ts getUser 가 한다
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // 정적 파일(트리 그림 .webp 등)에는 세션 갱신이 필요 없다 — 로그인한 주인이 그림마다 로그인 확인을 하지 않게
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|json|woff2|txt|xml)$).*)"],
};
