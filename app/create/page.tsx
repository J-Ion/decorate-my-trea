import SiteLogo from "@/components/SiteLogo";
import { redirect } from "next/navigation";
import TreeForm from "@/components/TreeForm";
import { THEMES } from "@/lib/constants";
import { getMyTree, getProfile, getRevealAt, getUser, loginPath } from "@/lib/data";
import { getSeason } from "@/lib/season";

export const dynamic = "force-dynamic";

// 내 트리 만들기: 이름·트리 색·배경 테마까지 고른 뒤 완성 (spec.md 5.1, F12). 트리가 이미 있으면 수정하기로
export default async function CreatePage() {
  const user = await getUser();
  if (!user) redirect(loginPath("/create"));
  const [tree, profile, revealAt] = await Promise.all([getMyTree(user.id), getProfile(), getRevealAt()]);
  if (tree) redirect("/me/style");
  const { progress, bulbsOn, daysLeft, revealed } = getSeason(Date.now(), revealAt);

  return (
    <main className="min-h-dvh" style={{ background: THEMES.classic.bg }}>
      <header className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
        <SiteLogo />
      </header>
      <div className="mx-auto max-w-md px-4 pb-8 pt-2">
        <TreeForm
          mode="create"
          initialName={profile?.display_name ?? ""}
          initialColor={null}
          initialTheme="classic"
          ornaments={[]}
          season={{ progress, bulbsOn, daysLeft, revealed }}
        />
      </div>
    </main>
  );
}
