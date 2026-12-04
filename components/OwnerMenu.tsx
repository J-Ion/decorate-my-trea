import Link from "next/link";
import Toast from "@/components/Toast";
import { demoSignOut } from "@/app/actions";

// 서버 액션이 성공 후 /me?toast=… → 내 트리로 넘어오면 화면 아래 알림 (spec.md 5.1)
const TOASTS: Record<string, string> = {
  renamed: "트리 이름을 바꿨어요",
  styled: "트리 색·테마를 바꿨어요",
  saved: "내 트리를 수정했어요",
};

const ROW = "flex min-h-12 w-full items-center justify-between px-4 text-left text-[15px]";

/**
 * 내 트리(주인 화면) 맨 아래 관리 카드 (D7, spec.md 3장·5.1): 관리자 페이지(관리자만) · 로그아웃.
 * 내 트리 수정하기는 위쪽 버튼 셋으로 옮겼다 (TreeView). TreeView의 ownerMenu로 넘긴다
 */
export default function OwnerMenu({ isAdmin, demo, toast }: {
  shareUrl?: string;
  isAdmin: boolean;
  demo: boolean;
  toast?: string;
}) {
  return (
    <>
    <nav aria-label="내 트리 관리" className="mt-2 w-full divide-y divide-white/15 overflow-hidden rounded-2xl bg-black/20">
      {isAdmin && (
        <Link href="/admin" className={ROW}>관리자 페이지 <span aria-hidden className="opacity-70">›</span></Link>
      )}
      <form {...(demo ? { action: demoSignOut } : { action: "/auth/signout", method: "post" })}>
        <button className={`${ROW} opacity-80`}>로그아웃</button>
      </form>
    </nav>
    <Toast message={(toast && TOASTS[toast]) || null} clearQuery />
    </>
  );
}
