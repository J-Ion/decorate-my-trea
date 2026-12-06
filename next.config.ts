import type { NextConfig } from "next";

// public/ 그림은 파일 이름에 해시가 없어 Vercel 기본값(max-age=0)이면 다시 올 때마다 서버에 확인한다.
// 1시간 동안은 묻지 않고 쓰고, 그 뒤 하루는 쓰면서 새로 받는다. 오픈 주에 그림(장식 WebP 등)을 바꿀 수 있어
// 하루가 아니라 1시간으로 둔다 — 바꾼 그림은 이미 온 사람에게 최대 1시간(+다음 방문 한 번) 늦게 보인다.
const STATIC_CACHE = [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }];

// 실서버(Vercel Production)에 Supabase 변수가 빠지면 조용히 데모 모드(가짜 로그인·저장 안 됨)로 뜬다 — 빌드를 멈춘다.
// QA 데모 프로젝트는 변수 없이 배포하므로 SITE_URL 이 실제 도메인일 때만 (spec.md 1.1)
if (process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")
  && !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
  throw new Error("실서버 빌드인데 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY 가 없음 — Vercel 환경변수를 확인하세요");
}

const nextConfig: NextConfig = {
  async headers() {
    return [
      // 관리자 화면 등을 다른 사이트가 iframe 에 넣어 누르게 하는 것(클릭재킹)을 막는다
      { source: "/:path*", headers: [{ key: "X-Frame-Options", value: "DENY" }] },
      { source: "/:dir(tree|ornaments|letter|ui|fonts)/:path*", headers: STATIC_CACHE },
      { source: "/:file(ponix.*\\.svg)", headers: STATIC_CACHE },
    ];
  },
};

export default nextConfig;
