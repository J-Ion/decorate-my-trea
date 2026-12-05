import type { NextConfig } from "next";

// public/ 그림은 파일 이름에 해시가 없어 Vercel 기본값(max-age=0)이면 다시 올 때마다 서버에 확인한다.
// 1시간 동안은 묻지 않고 쓰고, 그 뒤 하루는 쓰면서 새로 받는다. 오픈 주에 그림(장식 WebP 등)을 바꿀 수 있어
// 하루가 아니라 1시간으로 둔다 — 바꾼 그림은 이미 온 사람에게 최대 1시간(+다음 방문 한 번) 늦게 보인다.
const STATIC_CACHE = [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:dir(tree|ornaments|letter|ui|fonts)/:path*", headers: STATIC_CACHE },
      { source: "/:file(ponix.*\\.svg)", headers: STATIC_CACHE },
    ];
  },
};

export default nextConfig;
