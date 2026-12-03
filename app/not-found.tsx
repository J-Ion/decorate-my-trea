import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";

// 트리가 아닌 없는 페이지 (없는 트리는 app/t/[slug]/not-found.tsx)
export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center p-6 text-center">
      <header className="absolute inset-x-0 top-0 mx-auto flex h-14 max-w-md items-center px-4 text-left"><SiteLogo /></header>
      <div>
        <p className="text-6xl" aria-hidden>🎄❓</p>
        <h1 className="font-display mt-4 text-2xl">페이지를 찾을 수 없어요</h1>
        <Link href="/" className="btn btn-primary mt-6">홈으로</Link>
      </div>
    </main>
  );
}
