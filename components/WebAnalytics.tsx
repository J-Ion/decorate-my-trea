"use client";

import { Analytics } from "@vercel/analytics/next";

/**
 * 페이지 방문 수집 (S15, spec.md 1.1 관측·4.5).
 * - 쿠키를 쓰지 않는다. 방문 경로만 센다.
 * - 주소에 붙은 검색어는 보내지 않는다. 교수님 열람 링크의 `?key=…` 가 수집되면 안 된다
 *   (spec.md 4.6·5.1). 라이브러리는 검색어까지 붙은 전체 주소를 보내므로, 아래 beforeSend 가
 *   키를 막는 **유일한** 장치다. 지우거나 단순화하지 말 것.
 * - referrer 는 beforeSend 가 다루지 않는다. 키 주소는 `referrer: no-referrer` 로 막는다 (spec.md 4.6).
 */
const stripQuery = ({ type, url }: { type: "pageview" | "event"; url: string }) => {
  const clean = url.split("?")[0].split("#")[0];
  return clean === url ? { type, url } : { type, url: clean };
};

export function WebAnalytics() {
  return <Analytics beforeSend={stripQuery} />;
}
