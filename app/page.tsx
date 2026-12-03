import Link from "next/link";
import Snow from "@/components/Snow";
import SiteLogo from "@/components/SiteLogo";
import TreeScene from "@/components/TreeScene";
import { demoMode, getMyTree, errorInfo, getRevealAt, getStats, getUser } from "@/lib/data";
import { getSeason, parseForcedDday } from "@/lib/season";

export const dynamic = "force-dynamic";

const PREVIEW = ["ball-red", "emblem", "sock", "ponix-cookie", "coffee", "aplus", "gift", "flask", "snowman", "dept-cse"].map(
  (t, i) => ({ id: `p${i}`, ornament_type: t, nickname: ["룸메", "동기", "익명의 산타", "과대", "조원"][i % 5] }),
);

/**
 * 홈의 "내 트리" 카드용 조회. `getMyTree()`는 /me·/create 처럼 내 트리가 반드시 있어야 하는 화면을 위해
 * 조회 실패를 throw 한다 (spec.md 2.3). 그런데 홈은 로그인한 모든 방문자가 부르는 화면이라, DB 가 잠깐
 * 느려지기만 해도 전원이 "잠시 문제가 생겼어요"를 보게 된다.
 * 홈에서만 실패를 삼키고 "내 트리" 카드만 빼고 나머지를 그린다 (숫자가 틀려도 홈은 떠야 한다).
 * 실패를 "트리 없음"과 섞지 않으려고 failed 를 따로 돌려준다 — "내 트리 만들기"로 잘못 안내하지 않게.
 */
async function getHomeTreeState(
  userId: string | undefined,
): Promise<{ tree: Awaited<ReturnType<typeof getMyTree>>; failed: boolean }> {
  if (!userId) return { tree: null, failed: false };
  try {
    return { tree: await getMyTree(userId), failed: false };
  } catch (error) {
    console.error("[home] getMyTree", errorInfo(error));
    return { tree: null, failed: true };
  }
}

export default async function Home({ searchParams }: { searchParams: Promise<{ dday?: string }> }) {
  const { dday } = await searchParams;
  const [user, stats, revealAt] = await Promise.all([getUser(), getStats(), getRevealAt()]);
  const season = getSeason(Date.now(), revealAt, parseForcedDday(dday, demoMode || process.env.NODE_ENV !== "production"));
  const { tree: myTree, failed: treeLoadFailed } = await getHomeTreeState(user?.id);
  const primary = myTree
    ? { href: `/t/${myTree.slug}`, label: "🎄 내 트리 보러 가기" }
    : { href: user ? "/create" : "/login?next=/create", label: "🎄 내 트리 만들기" };

  return (
    <main className="relative min-h-dvh overflow-x-hidden" style={{ background: "linear-gradient(#0b2036, #1c4566 55%, #2b5d7d)" }}>
      <Snow density={Math.round(30 + 70 * season.progress)} />
      <header className="relative z-10 mx-auto flex h-14 max-w-md items-center justify-between px-4">
        <SiteLogo />
        <Link href={user ? "/me" : "/login"} className="flex min-h-11 items-center px-2 text-sm">{user ? "내 트리" : "로그인"}</Link>
      </header>

      {/* 홈 (spec.md 5.1, F11): 제목 → 설명 → D-N → 트리 → 버튼 → 숫자. 버튼이 첫 화면에 보이게 숫자보다 위 */}
      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center px-4 pb-10 pt-2 text-center">
        <h1 className="font-display text-[34px] leading-tight tracking-wide">POSTECH CHRISTMAS</h1>
        <p className="mt-1.5 text-[15px] leading-6 opacity-90">
          내 트리를 공유하면 친구들이 <b>익명 편지</b>로 꾸며줘요.<br />편지는 <b>12월 25일</b>에 열려요.
        </p>
        <p className="font-display mt-3 text-[44px] leading-none tabular-nums" aria-label={season.revealed ? "메리 크리스마스" : `크리스마스까지 ${season.daysLeft}일`}>
          {season.revealed ? "메리 크리스마스!" : `D-${season.daysLeft}`}
        </p>

        <div className="mt-3 w-full max-w-[300px]">
          <TreeScene theme="classic" ornaments={PREVIEW} season={season} lockedIcons />
        </div>

        <section className="mt-4 flex w-full flex-col gap-3">
          {treeLoadFailed ? (
            // 내 트리 조회만 잠깐 실패한 경우 (spec.md 2.3): "내 트리 만들기"로 잘못 안내하지 않는다
            <div className="card flex items-center justify-between gap-3 px-4 py-3 text-left">
              <p className="text-sm text-slate-600">내 트리를 잠시 불러오지 못했어요.</p>
              <Link href="/" className="shrink-0 text-sm font-bold text-[#c8102e] underline">다시 불러오기</Link>
            </div>
          ) : (
            <Link href={primary.href} className="btn btn-primary w-full text-lg">{primary.label}</Link>
          )}
          <Link href="/professors" className="btn btn-light w-full">👨‍🏫 교수님 트리에 편지 달기</Link>
        </section>

        <section aria-label="지금까지" className="mt-6 grid w-full grid-cols-3 gap-2">
          {[["트리", stats.tree_count], ["편지", stats.letter_count], ["고백", stats.confession_count]].map(([l, n]) => (
            <div key={String(l)} className="rounded-2xl bg-white/12 px-2 py-3 backdrop-blur">
              <p className="text-xs opacity-80">{l}</p>
              <p className="font-display text-2xl tabular-nums">{Number(n).toLocaleString()}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
