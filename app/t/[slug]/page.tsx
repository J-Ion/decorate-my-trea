import { notFound } from "next/navigation";
import type { Metadata } from "next";
import OwnerMenu from "@/components/OwnerMenu";
import ReaderEmailLogin from "@/components/ReaderEmailLogin";
import TreeView from "@/components/TreeView";
import { demoMode, getIsRevealed, getLetters, getLettersByReadKey, getOrnaments, getProfile, getRevealAt, getTreeBySlug, getUser } from "@/lib/data";
import { getSeason, parseForcedDday, TOTAL_BULBS } from "@/lib/season";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/constants";
import { withNim } from "@/lib/names";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<{ added?: string; dday?: string; owner?: string; toast?: string; key?: string }> };

/** 교수님 비밀 열람 링크의 키 (spec.md 4.6). 맞는지는 DB가 판단하고, 여기서는 모양만 거른다 */
function readKeyParam(key: unknown) {
  return typeof key === "string" ? key.trim().slice(0, 64) : "";
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { key } = await searchParams;
  const tree = await getTreeBySlug(slug);
  if (!tree) return { title: "트리를 찾을 수 없어요" };
  const title = `${withNim(tree.owner_name, tree.kind)}의 크리스마스 트리 🎄`;
  const description = `${tree.title}에 익명 편지를 달아 주세요. 편지는 12월 25일 0시에 열려요.`;
  // OG 주소에는 키를 넣지 않는다. 키가 붙은 주소는 검색에 잡히지 않게 (spec.md 4.6)
  // 여기서 openGraph·twitter 를 정하면 루트의 것(app/opengraph-image.jpg 포함)이 통째로 바뀐다.
  // 그래서 같은 이미지·siteName·type 을 다시 적는다 (spec.md 5.1 "링크 미리보기", F2)
  return {
    title, description,
    openGraph: { title, description, url: `${SITE_URL}/t/${slug}`, siteName: SITE_NAME, locale: "ko_KR", type: "website", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
    // 다른 사이트로 이동·리소스 요청 시 키가 든 주소가 Referer 로 새지 않게 (오래된 인앱 WebView 기본값 대비)
    ...(readKeyParam(key) ? { robots: { index: false, follow: false }, referrer: "no-referrer" as const } : {}),
  };
}

export default async function TreePage({ params, searchParams }: Params) {
  const { slug } = await params;
  const { added, dday, owner, toast, key } = await searchParams;
  const tree = await getTreeBySlug(slug);
  if (!tree) notFound();

  // 교수님 비밀 열람 링크 (spec.md 4.6, T9): null = 키가 틀림 → 그냥 방문자 화면. 본문 공개 시점과
  // 교수님 메일 인증(S22)은 DB가 강제한다 — 인증 전이면 letters 가 비고 status 로 인증 카드를 그린다.
  const readKey = tree.kind === "professor" ? readKeyParam(key) : "";
  const [user, revealAt, dbRevealed, keyResult] = await Promise.all([
    getUser(), getRevealAt(), getIsRevealed(), readKey ? getLettersByReadKey(tree.slug, readKey) : null,
  ]);
  // ?owner=1 은 데모 모드 전용 주인 화면 미리보기 (인앱 브라우저 QA 용: 공유 버튼·스토리 이미지 저장 확인).
  // 기준은 NODE_ENV 가 아니라 demoMode — Supabase 가 설정된 서버에서는 항상 false 라 완전히 무시된다.
  // 화면만 주인용으로 그릴 뿐 편지 본문 권한과는 무관하다 (본문은 DB RLS is_revealed() + 소유자 검사가 강제).
  // ?owner=0 은 데모 로그인한 주인이 방문자 화면을 볼 때 (spec.md 4.2, 데모 모드 전용)
  const ownerPreview = demoMode && owner === "1";
  const visitorPreview = demoMode && owner === "0";
  const isOwner = !visitorPreview && (ownerPreview || (!!user && user.id === tree.owner_id));
  // "공개됨" 화면은 RLS 와 같은 기준(DB is_revealed())으로 정한다. 서버 시계가 DB 보다 앞서거나
  // 캐시된 reveal_at 이 낡았을 때, 공개 화면인데 편지가 비는 일을 막는다. 조회 실패·데모는 시계로.
  const revealed = dbRevealed ?? Date.now() >= revealAt.getTime();
  // ?dday=N 은 연출 미리보기 전용 (개발/데모 모드). 편지 열람 권한에는 영향 없음.
  const forced = parseForcedDday(dday, demoMode || process.env.NODE_ENV !== "production");
  const clockSeason = getSeason(Date.now(), revealAt, forced);
  // 공개 전으로 맞추면 TreeView 의 useRevealRefresh 가 DB 가 열릴 때까지 다시 새로 고친다 (C12)
  const season = forced == null && clockSeason.revealed !== revealed
    ? { ...clockSeason, revealed, bulbsOn: revealed ? TOTAL_BULBS : clockSeason.bulbsOn, daysLeft: revealed ? 0 : Math.max(1, clockSeason.daysLeft) }
    : clockSeason;
  // 서버에서도 한 번 더: 주인 + 공개 이후에만 본문 요청 (DB RLS 가 최종 방어선)
  // 데모 주인 미리보기에서는 ?dday=0 으로 공개 후를 흉내 낼 때도 (가짜) 데모 편지를 넘긴다.
  // demoMode 가 아니면 이 조건은 revealed 그대로라 실서버의 열람 판단은 바뀌지 않는다.
  // 열람 링크(reader)는 주인이 아닐 때만. 본문은 DB가 공개 이후에만 주므로 실서버에서는 받은 그대로 넘긴다.
  // 데모는 가짜 편지가 늘 오므로 ?dday 로 흉내 낸 공개 전에는 넘기지 않는다.
  const reader = !isOwner && keyResult !== null;
  const keyLetters = keyResult?.letters ?? null;
  const readerStatus = reader && keyResult ? keyResult.status : null;
  const ownerReads = !reader && isOwner && (revealed || (demoMode && season.revealed));
  // 공개 뒤 주인은 편지 목록이 장식 목록을 다 담고 있어 get_ornaments 를 따로 부르지 않는다 (0시에 가장 몰리는 요청).
  // 데모는 getOrnaments 의 공개 실패 흉내(DEMO_REVEAL_FAILURES, C12)를 지나도록 그대로 부른다.
  const reuse = ownerReads && !demoMode;
  // 주인 화면 = 내 트리: 예전 "내 페이지" 메뉴를 트리 아래에 붙인다 (spec.md 5.1, F10)
  const [fetchedOrnaments, ownerLetters, profile] = await Promise.all([
    reuse ? null : getOrnaments(tree.id),
    ownerReads ? getLetters(tree.id) : null,
    isOwner && user ? getProfile() : null,
  ]);
  // 편지가 0통이면 get_ornaments 로 한 번 더 확인한다: 화면은 "공개됨"인데 DB(RLS is_revealed())는 아직이면
  // (getIsRevealed 의 1분 기억·조회 실패 시 시계 판단, 예: 리허설에서 reveal_at 을 되돌린 직후) 편지가 비어 트리까지 텅 빈다
  const ornaments = fetchedOrnaments
    ?? (ownerLetters?.length
      ? ownerLetters.map(({ id, ornament_type, nickname, created_at }) => ({ id, ornament_type, nickname, created_at }))
      : await getOrnaments(tree.id));
  const letters = reader ? (demoMode && !season.revealed ? null : keyLetters) : ownerLetters;
  const shareUrl = `${SITE_URL}/t/${tree.slug}`;

  return (
    <TreeView
      tree={tree}
      ornaments={ornaments}
      letters={letters}
      isOwner={isOwner}
      isLoggedIn={!!user}
      season={season}
      revealAt={revealAt.toISOString()}
      serverNow={Date.now()}
      shareUrl={shareUrl}
      justAdded={added === "1"}
      demo={demoMode}
      reader={reader}
      readerGate={readerStatus && readerStatus !== "ok"
        ? <ReaderEmailLogin status={readerStatus} demo={demoMode} next={`/t/${tree.slug}?key=${encodeURIComponent(readKey)}`} />
        : undefined}
      ownerMenu={isOwner ? <OwnerMenu shareUrl={shareUrl} isAdmin={!!profile?.is_admin} demo={demoMode} toast={toast} /> : undefined}
    />
  );
}
