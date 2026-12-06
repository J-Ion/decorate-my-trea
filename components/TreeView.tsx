"use client";
import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode, type TouchEvent } from "react";
import { useRouter } from "next/navigation";
import TreeScene, { SLOTS_PER_PAGE, themeBackground, type SceneOrnament, type SceneSeason } from "@/components/TreeScene";
import LetterModal, { preloadLetterArt, type Letter } from "@/components/LetterModal";
import ShareButtons from "@/components/ShareButtons";
import StoryCard from "@/components/StoryCard";
import LineIcon from "@/components/LineIcon";
import Countdown from "@/components/Countdown";
import Snow from "@/components/Snow";
import { TOTAL_BULBS } from "@/lib/season";
import { useRevealRefresh } from "@/components/useRevealRefresh";
import { withNim } from "@/lib/names";

type Props = {
  tree: { id: string; slug: string; title: string; owner_name: string; theme: string; tree_color?: string | null; kind: string; description: string | null; is_open?: boolean };
  ornaments: SceneOrnament[];
  letters: Letter[] | null;
  isOwner: boolean;
  isLoggedIn: boolean;
  season: SceneSeason & { started: boolean };
  revealAt: string;
  serverNow: number; // 폰 시계가 틀려도 0시 새로 고침을 서버 시각에 맞춘다
  shareUrl: string;
  justAdded: boolean;
  egg?: string;
  demo: boolean;
  /** 주인 화면(= 내 트리) 아래 메뉴. 프론트엔드 OwnerMenu (spec.md 2.2, F10) */
  ownerMenu?: ReactNode;
  /** 교수님 비밀 열람 링크(`?key=`)가 맞을 때: 주인처럼 편지를 읽지만 공유·주인 메뉴·신고는 없다 (spec.md 2.2, 4.6) */
  reader?: boolean;
};

// 스와이프로 인정하는 최소 가로 이동(px). 세로 스크롤과 구분하려고 가로가 세로의 1.5배 이상일 때만 넘긴다.
const SWIPE_MIN = 40;
const noSubscribe = () => () => {};

/** 데모 모드 전용: `?fill=60`이면 데모 장식을 복제해 60개로 채운다 (페이지 넘김 확인용, 실서버에서는 무시). */
function useDemoFill(demo: boolean, search: string) {
  if (!demo) return 0;
  const n = Number(new URLSearchParams(search).get("fill"));
  return Number.isInteger(n) && n > 0 ? Math.min(n, 500) : 0;
}

export default function TreeView(p: Props) {
  const router = useRouter();
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  const fill = useDemoFill(p.demo, search);
  // 데모 모드 전용: 주인 화면 ↔ 방문자 화면 전환 링크 (?dday·?fill 등 나머지 쿼리는 유지).
  // demo && isOwner 는 `?owner=1` 미리보기 또는 데모 로그인한 주인이다. 방문자 화면으로는 `?owner=0` (실서버에서는 서버가 무시).
  const ownerToggleHref = useMemo(() => {
    const q = new URLSearchParams(search);
    q.set("owner", p.isOwner ? "0" : "1");
    const qs = q.toString();
    return `/t/${p.tree.slug}${qs ? `?${qs}` : ""}`;
  }, [search, p.isOwner, p.tree.slug]);
  const base = useMemo(() => {
    if (!fill || p.ornaments.length === 0) return p.ornaments;
    return Array.from({ length: fill }, (_, i) => {
      const o = p.ornaments[i % p.ornaments.length];
      return i < p.ornaments.length ? o : { ...o, id: `${o.id}-fill${i}` };
    });
  }, [p.ornaments, fill]);
  const count = base.length;
  const pages = Math.max(1, Math.ceil(count / SLOTS_PER_PAGE));
  // null = 아직 넘긴 적 없음: 방금 편지를 달고 왔으면 새 장식이 있는 마지막 트리, 아니면 첫 트리.
  const [picked, setPicked] = useState<{ page: number; dir: 1 | -1 } | null>(null);
  // 신고 등으로 장식이 줄어 페이지 수가 줄어도 범위를 벗어나지 않게 한다.
  const page = Math.min(picked?.page ?? (p.justAdded ? pages - 1 : 0), pages - 1);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [crying, setCrying] = useState(p.egg === "cry");
  // 포닉스 이스터에그의 빨간 배경 (spec.md 4.3). null 이면 한 번도 안 눌러서 층을 만들지 않는다
  const [ponixRed, setPonixRed] = useState<boolean | null>(null);
  useEffect(() => {
    if (!crying) return;
    const t = setTimeout(() => setCrying(false), 2600);
    return () => clearTimeout(t);
  }, [crying]);

  const ornaments = useMemo(
    () => base.map((o, i) => ({ ...o, isNew: p.justAdded && i === base.length - 1 })),
    [base, p.justAdded],
  );
  // 방금 숨긴 편지: 새로 고침이 끝나기 전에 이어 읽기로 다시 보이지 않게 바로 뺀다
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const letterMap = useMemo(() => new Map((p.letters ?? []).filter((l) => !hiddenIds.includes(l.id)).map((l) => [l.id, l])), [p.letters, hiddenIds]);
  // 이어 읽기 목록 (C8): 트리의 장식 순서(모든 페이지)에서 서버가 준 letters 에 있는 것만. 열람 권한은 서버·DB가 이미 판단했다
  const readable = useMemo(() => base.flatMap((o) => letterMap.get(o.id) ?? []), [base, letterMap]);
  const openIndex = openId === null ? -1 : readable.findIndex((l) => l.id === openId);
  const openIdRef = useRef<string | null>(null);
  useEffect(() => { openIdRef.current = openId; }, [openId]);
  const isSpecial = p.tree.kind !== "user";
  // 닫힌 트리(is_open = false — 철회, 또는 결정 전 허락 대기)에는 편지를 쓸 수 없다 (spec.md 4.6). 주인·관리자가 미리 보는 화면에서도
  // "편지 쓰기" 버튼을 숨긴다 — 버튼이 보여 쓴 편지는 submit_letter 가 거부해 사라진다.
  const canWrite = p.tree.is_open !== false;
  const revealed = p.season.revealed;
  // 편지를 읽을 수 있는 화면: 주인 또는 교수님 열람 링크 (권한은 서버·DB가 이미 판단해 letters 로 넘겼다)
  const reader = !p.isOwner && !!p.reader;
  const canRead = p.isOwner || reader;
  // 느린 망에서도 첫 봉투가 보이게 미리 받는다. 읽을 편지가 있는 사람만 (0시에 방문자 요청을 늘리지 않는다)
  const canOpen = canRead && revealed && readable.length > 0;
  useEffect(() => { if (canOpen) preloadLetterArt(); }, [canOpen]);
  // 0시에 요청을 흩는 범위: 편지를 읽을 주인·열람 링크는 짧게, 방문자는 길게 (spec.md 4.5)
  const reveal = useRevealRefresh(p.revealAt, revealed, canRead ? 30_000 : 120_000, p.serverNow);

  // 같은 문구를 연달아 띄워도 스크린 리더가 다시 읽게 한 번 비웠다가 넣고, 앞 타이머는 지운다
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastLetterRefresh = useRef(0);
  useEffect(() => () => clearTimeout(noticeTimer.current), []);
  function say(m: string) {
    clearTimeout(noticeTimer.current);
    setNotice(null);
    noticeTimer.current = setTimeout(() => {
      setNotice(m);
      noticeTimer.current = setTimeout(() => setNotice(null), 2200);
    }, 50);
  }

  function onOrnament(o: SceneOrnament) {
    if (!revealed && reveal.phase !== "idle") return say("🎁 편지를 꺼내는 중이에요. 조금만 기다려 주세요");
    if (!revealed) return say(`🔒 편지는 크리스마스에 열려요! (D-${p.season.daysLeft})`);
    if (!canRead) return say("🤫 편지는 트리 주인만 읽을 수 있어요");
    const l = letterMap.get(o.id);
    if (l) return setOpenId(l.id);
    // 공개 화면인데 이 장식의 편지가 없다: 편지 조회가 장식보다 늦었거나 잠깐 실패한 경우.
    // 조용히 무시하면 "편지가 사라졌다"로 보이므로 안내하고 다시 받아 온다 (5초에 한 번까지)
    say("🎁 편지를 꺼내는 중이에요. 조금만 기다려 주세요");
    if (Date.now() - lastLetterRefresh.current > 5_000) {
      lastLetterRefresh.current = Date.now();
      router.refresh();
    }
  }

  async function report(id: string) {
    // 신고 때만 불러온다: Supabase 브라우저 클라이언트(약 67KB)를 방문자 첫 로딩에서 뺀다
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    const { error } = await supabase.rpc("report_letter", { p_letter_id: id });
    // 응답을 기다리는 동안 창을 닫고 다른 편지를 열었으면 그 창과 포커스는 건드리지 않는다
    if (openIdRef.current === null || openIdRef.current === id) {
      // 숨긴 장식은 새로 고침으로 사라지므로 포커스를 트리 제목으로 옮긴다 (LetterModal 은 신고 뒤엔 되돌리지 않는다)
      headingRef.current?.focus({ preventScroll: true });
      setOpenId(null);
    }
    if (error) return say("신고에 실패했어요");
    setHiddenIds((ids) => [...ids, id]);
    say("편지를 숨겼어요");
    router.refresh();
  }

  function go(to: number) {
    const next = Math.max(0, Math.min(pages - 1, to));
    if (next !== page) setPicked({ page: next, dir: next > page ? 1 : -1 });
  }

  function onTouchStart(e: TouchEvent) {
    const t = e.touches[0];
    swipeStart.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  }
  function onTouchEnd(e: TouchEvent) {
    const s = swipeStart.current;
    swipeStart.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(page + (dx < 0 ? 1 : -1));
  }
  // 장식 묶음은 페이지마다 다시 만들어져(key) 그 안의 포커스가 사라진다 → 키보드로 넘겼으면 새 페이지 첫 장식으로
  const sceneRef = useRef<HTMLDivElement>(null);
  const refocusAfterPage = useRef(false);
  useEffect(() => {
    if (!refocusAfterPage.current) return;
    refocusAfterPage.current = false;
    const active = document.activeElement;
    if (active && active !== document.body && sceneRef.current?.contains(active)) return;
    sceneRef.current?.querySelector<HTMLElement>(".orn-page button")?.focus({ preventScroll: true });
  }, [page]);
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") refocusAfterPage.current = true;
    if (e.key === "ArrowLeft") go(page - 1);
    else if (e.key === "ArrowRight") go(page + 1);
    else return;
    e.preventDefault();
  }

  return (
    <main className="relative min-h-dvh overflow-x-hidden" style={themeBackground(p.tree.theme)}>
      {/* 포닉스 빨간 배경: 테마 배경 위·눈 아래에 겹쳐 opacity 만 바꾼다 (배경색 애니메이션 금지, spec.md 4.2) */}
      {ponixRed !== null && <div aria-hidden className="ponix-red-bg pointer-events-none fixed inset-0" style={{ opacity: ponixRed ? 1 : 0 }} />}
      <Snow density={Math.round(30 + 70 * p.season.progress)} />
      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center px-4 pb-10 pt-5">
        <nav className="mb-2 flex w-full items-center justify-between text-sm">
          <SiteLogo className="text-base" />
          {/* D-day 배지 (D7): POSTECH Red */}
          <span className="rounded-full bg-postech-red px-3 py-1 text-white">
            {revealed ? "🎁 편지 오픈!" : <Countdown target={p.revealAt} />}
          </span>
        </nav>

        {p.demo && (
          <>
            <p className="mb-2 rounded-full bg-yellow-300 px-3 py-1 text-xs text-black">데모 모드 — Supabase 연결 전 미리보기</p>
            {!reader && <p className="mb-2 flex items-center gap-2 text-xs">
              {p.isOwner && <span className="rounded-full bg-pink-300 px-3 py-1 text-black">데모: 주인 화면 미리보기</span>}
              <Link href={ownerToggleHref} className="rounded-full bg-white/15 px-3 py-1 underline">
                {p.isOwner ? "방문자 화면으로 보기" : "주인 화면으로 보기"}
              </Link>
            </p>}
          </>
        )}

        <div className="flex w-full flex-col items-center px-2 pb-2 pt-3">
          {/* 주인 화면(= 내 트리, D7): "내 트리" + 트리 이름만. 받은 편지 수·전구 안내는 뺀다 (spec.md 3장, 5.1) */}
          {p.isOwner && <p className="text-sm opacity-85">내 트리</p>}
          <h1 ref={headingRef} tabIndex={-1} className="font-display text-center text-[26px] leading-tight outline-none">
            {isSpecial && <span className="mr-1" aria-hidden>{p.tree.kind === "professor" ? "👨‍🏫" : "✨"}</span>}
            {p.tree.title}
          </h1>
          {!p.isOwner && (
            <>
              <p className="mt-1 text-sm opacity-90">
                <b className="font-display text-lg">{count}</b>개의 편지가 달렸어요
              </p>
              <p className="mt-1 text-xs opacity-80">
                {revealed ? "🎄 메리 크리스마스! 모든 전구가 켜졌어요"
                  : p.season.started ? `💡 전구 ${p.season.bulbsOn}/${TOTAL_BULBS}개 켜짐 · 크리스마스까지 매일 켜져요`
                  : "💡 12월 7일부터 트리에 불이 하나씩 켜져요"}
              </p>
            </>
          )}
          {p.tree.description && <p className="mt-1 text-center text-xs opacity-80">{p.tree.description}</p>}

          <div
            ref={sceneRef}
            className={`mt-3 w-full ${picked ? "page-anim" : ""}`}
            style={pages > 1 ? { touchAction: "pan-y", ["--page-dir" as string]: picked?.dir ?? 1 } : undefined}
            onTouchStart={pages > 1 ? onTouchStart : undefined}
            onTouchEnd={pages > 1 ? onTouchEnd : undefined}
            onTouchCancel={() => { swipeStart.current = null; }}
            onKeyDown={pages > 1 ? onKeyDown : undefined}
          >
            <TreeScene
              theme={p.tree.theme}
              treeColor={p.tree.tree_color}
              ornaments={ornaments.slice(page * SLOTS_PER_PAGE, (page + 1) * SLOTS_PER_PAGE)}
              onOrnamentClick={onOrnament}
              season={p.season}
              lockedIcons={!revealed}
              starMode={p.egg === "aplus" ? "aplus" : "normal"}
              crying={crying}
              onPonixRed={setPonixRed}
            />
          </div>
        </div>

        {pages > 1 && (
          <nav aria-label="트리 넘기기" className="mt-2 flex items-center gap-2 text-sm">
            <button type="button" className="btn btn-ghost min-h-11 min-w-11 !px-3 !py-1 text-xs" disabled={page === 0} onClick={() => go(0)} aria-label="처음 트리">처음</button>
            <button type="button" className="btn btn-ghost min-h-11 min-w-11 !px-3 !py-1" disabled={page === 0} onClick={() => go(page - 1)} aria-label="이전 트리">◀</button>
            <span className="min-w-14 text-center tabular-nums" aria-hidden>{page + 1} / {pages}</span>
            <span className="sr-only" role="status">트리 {pages}개 중 {page + 1}번째 트리</span>
            <button type="button" className="btn btn-ghost min-h-11 min-w-11 !px-3 !py-1" disabled={page === pages - 1} onClick={() => go(page + 1)} aria-label="다음 트리">▶</button>
            <button type="button" className="btn btn-ghost min-h-11 min-w-11 !px-3 !py-1 text-xs" disabled={page === pages - 1} onClick={() => go(pages - 1)} aria-label="최신 트리">최신</button>
          </nav>
        )}

        {reveal.phase !== "idle" && (
          <div role="status" className="pop-in fixed inset-x-0 top-14 z-40 mx-auto flex w-max max-w-[90%] items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm text-white">
            {reveal.phase === "opening" ? (
              "🎁 산타가 편지를 꺼내는 중이에요…"
            ) : (
              <>
                <span>🎅 편지 상자가 붐벼요</span>
                <button type="button" onClick={reveal.retry} className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
                  다시 시도
                </button>
              </>
            )}
          </div>
        )}

        {/* 스크린 리더용 알림 영역은 항상 붙여 둔다 (조건부로 붙는 영역은 읽지 않는 경우가 있다, spec.md 4.2 접근성) */}
        <p className="sr-only" role="status">{notice ?? ""}</p>
        {notice && (
          <div aria-hidden className="pop-in fixed inset-x-0 bottom-24 z-40 mx-auto w-max max-w-[90%] rounded-full bg-black/75 px-4 py-2 text-sm text-white">
            {notice}
          </div>
        )}

        <div className="mt-5 flex w-full flex-col gap-3">
          {reader ? (
            <>
              <p className="text-center text-sm opacity-90">
                {revealed
                  ? count > 0 ? "장식을 눌러 학생들의 편지를 읽어보세요 💌" : "아직 달린 편지가 없어요"
                  : <>편지는 <b>12월 25일 0시</b>에 열려요. 그때 이 링크로 다시 와 주세요!</>}
              </p>
              <p className="text-center text-xs opacity-75">🔑 교수님 전용 열람 링크예요. 다른 사람에게 보내지 말아 주세요.</p>
              {p.demo && <p className="text-center text-xs"><span className="rounded-full bg-pink-300 px-3 py-1 text-black">데모: 교수님 열람 링크</span></p>}
              <Link href={p.isLoggedIn ? "/me" : "/login"} className="btn btn-light w-full">
                🎄 {p.isLoggedIn ? "내 트리 보러가기" : "나도 트리 만들기"}
              </Link>
            </>
          ) : p.isOwner ? (
            <>
              {/* 내 트리 아래 (spec.md 3장): 수정하기 → 링크 공유하기 → 스토리 저장 (같은 모양·아이콘) → 공개 안내 한 줄 → 관리 카드(ownerMenu) */}
              {/* /me/style 은 내 일반 트리를 고친다 → 관리자가 만든 교수님·특별 트리에서는 보이지 않게 */}
              {!isSpecial && (
                <Link href="/me/style" className="btn btn-cream btn-lg btn-snow w-full"><LineIcon name="edit" />내 트리 수정하기</Link>
              )}
              <ShareButtons
                url={p.shareUrl}
                title={p.tree.title}
                paused={openIndex >= 0}
                story={
                  <StoryCard
                    title={p.tree.title}
                    theme={p.tree.theme}
                    treeColor={p.tree.tree_color}
                    ornaments={base.slice(page * SLOTS_PER_PAGE, (page + 1) * SLOTS_PER_PAGE)}
                    count={count}
                    season={p.season}
                  />
                }
              />
              {!(revealed && count === 0) && (
                <p className="text-center text-sm opacity-90">
                  {revealed ? "장식을 눌러 편지를 읽어 보세요 💌" : <>편지는 <span className="text-postech-orange">12월 25일 0시</span>에 열려요</>}
                </p>
              )}
              {p.ownerMenu}
            </>
          ) : (
            <>
              {canWrite ? (
                <Link href={`/t/${p.tree.slug}/write`} className="btn btn-primary w-full text-lg">
                  🎁 {withNim(p.tree.owner_name, p.tree.kind)} 트리 꾸며주기
                </Link>
              ) : (
                <p className="text-center text-sm opacity-90">🔒 닫힌 트리예요. 관리자 화면에서 다시 열면 학생들이 편지를 남길 수 있어요.</p>
              )}
              {!isSpecial && (
                <Link href={p.isLoggedIn ? "/me" : "/login"} className="btn btn-light w-full">
                  🎄 {p.isLoggedIn ? "내 트리 보러가기" : "나도 트리 만들기"}
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {openIndex >= 0 && (
        <LetterModal
          letter={readable[openIndex]}
          onClose={() => setOpenId(null)}
          onReport={p.demo || reader ? undefined : report}
          position={readable.length > 1 ? { index: openIndex + 1, total: readable.length } : undefined}
          onPrev={openIndex > 0 ? () => setOpenId(readable[openIndex - 1].id) : undefined}
          onNext={openIndex < readable.length - 1 ? () => setOpenId(readable[openIndex + 1].id) : undefined}
        />
      )}
    </main>
  );
}
