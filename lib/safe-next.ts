/**
 * 로그인 뒤 돌아갈 `next` 경로 검사 (spec.md 5.1). 같은 사이트의 경로만 받고, 아니면 `fallback`.
 * - `//evil.com`, `/\evil.com`: 브라우저가 다른 사이트 주소로 읽는다 (`\`는 `/`로 바뀐다)
 * - 탭·줄바꿈 같은 제어 문자: URL 해석 때 지워져 `/\t/evil.com` → `//evil.com`이 된다
 */
export function safeNext(next: unknown, fallback = "/me"): string {
  if (typeof next !== "string" || !next.startsWith("/")) return fallback;
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;
  return next;
}
