import Link from "next/link";

/** 모든 화면 왼쪽 위 로고. 누르면 언제나 홈으로 (spec.md 5.1 공통 로고, F11). 로고 그림은 D2 확정 뒤 여기서만 바꾼다 */
export default function SiteLogo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="포스텍 트리 홈" className={`font-display -ml-1 flex min-h-11 shrink-0 items-center px-1 text-lg ${className}`}>
      <span aria-hidden>🎄</span>&nbsp;포스텍 트리
    </Link>
  );
}
