import Link from "next/link";
import Toast from "@/components/Toast";
import { demoSignOut } from "@/app/actions";

// 서버 액션이 성공 후 /me?toast=… → 내 트리로 넘어오면 화면 아래 알림 (spec.md 5.1)
const TOASTS: Record<string, string> = {
  renamed: "트리 이름을 바꿨어요",
  styled: "트리 색·테마를 바꿨어요",
  saved: "내 트리를 수정했어요",
};

/** 내 트리(주인 화면) 맨 아래 작은 메뉴: 관리자·로그아웃·알림 (spec.md 3장, F10·F12). TreeView의 ownerMenu로 넘긴다 */
export default function OwnerMenu({ isAdmin, demo, toast }: {
  shareUrl?: string;
  isAdmin: boolean;
  demo: boolean;
  toast?: string;
}) {
  return (
    <div className="mt-4 flex w-full items-center justify-center gap-4 border-t border-white/15 pt-3 text-sm">
      {isAdmin && <Link href="/admin" className="flex min-h-11 items-center px-2 underline opacity-80">관리자 페이지</Link>}
      <form {...(demo ? { action: demoSignOut } : { action: "/auth/signout", method: "post" })}>
        <button className="min-h-11 px-2 underline opacity-80">로그아웃</button>
      </form>
      <Toast message={(toast && TOASTS[toast]) || null} clearQuery />
    </div>
  );
}
