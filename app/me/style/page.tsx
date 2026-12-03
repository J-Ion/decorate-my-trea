import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";
import { redirect } from "next/navigation";
import TreeForm from "@/components/TreeForm";
import { getMyTree, getOrnaments, getRevealAt, getUser, loginPath } from "@/lib/data";
import { getSeason } from "@/lib/season";

export const dynamic = "force-dynamic";

// 내 트리 수정하기: 이름·트리 색·배경 테마 (spec.md 4.7·5.1, F12). 트리 주인만
export default async function MyTreeEditPage() {
  const user = await getUser();
  if (!user) redirect(loginPath("/me/style"));
  const tree = await getMyTree(user.id);
  if (!tree) redirect("/create");
  const [ornaments, revealAt] = await Promise.all([getOrnaments(tree.id), getRevealAt()]);
  const { progress, bulbsOn, daysLeft, revealed } = getSeason(Date.now(), revealAt);

  return (
    <main className="min-h-dvh" style={{ background: "linear-gradient(#0f2a44,#1c4566)" }}>
      <header className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
        <SiteLogo />
        <Link href="/me" className="flex min-h-11 items-center px-2 text-sm opacity-85">← 내 트리</Link>
      </header>
      <div className="mx-auto max-w-md px-4 pb-6 pt-2">
        <TreeForm
          mode="edit"
          initialName={tree.owner_name}
          initialColor={tree.tree_color}
          initialTheme={tree.theme}
          ornaments={ornaments.slice(0, 18)}
          season={{ progress, bulbsOn, daysLeft, revealed }}
        />
      </div>
    </main>
  );
}
