"use client";
import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import OrnamentIcon from "@/components/OrnamentIcon";
import Snow from "@/components/Snow";
import TreeScene, { SLOTS_PER_PAGE, themeBackground, type SceneOrnament, type SceneSeason } from "@/components/TreeScene";
import {
  DEPARTMENTS, ORNAMENTS, deptOrnament, findKeywordEgg, findOrnament, type Ornament,
} from "@/lib/constants";
import { withNim } from "@/lib/names";

type Tree = {
  id: string; slug: string; title: string; owner_name: string; theme: string; kind: string;
  department?: string | null; tree_color?: string | null;
};
type Props = { tree: Tree; ornaments: SceneOrnament[]; season: SceneSeason };
type FormError = { title: string; body: string };
type Draft = { tab?: string; ornament?: string; nickname?: string; content?: string; confession?: boolean };

const DEFAULT_NICK = "익명의 산타";
// 미리보기는 TreeScene(300×370)을 그대로 그리고 줄인다 — 글자·별 크기가 함께 줄어 트리 화면과 같은 비율로 보인다
const PREVIEW_SCALE = 0.5;
// 2단계일 때 history.state 에 붙이는 표시 (폰의 뒤로 가기 = "장식 다시 고르기", spec.md 3장)
const STEP_KEY = "writeStep";

// 동작 줄이기면 폭죽·하트를 띄우지 않는다 (spec.md 4.2). 안내 문구는 그대로
function reducedMotion() {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}

// 응답 코드별 오류 제목 (spec.md 3장 5). 본문은 서버 문구를 그대로 쓴다 — 응답 형식(5.2)은 그대로
// crypto.randomUUID 가 없는 예전 인앱 브라우저(iOS 15.4 미만 등)에서도 중복 방지가 동작하게 v4 UUID 를 직접 만든다
function newLetterId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function errorTitle(status: number, code?: unknown) {
  if (status === 400 && code === "invalid_ornament") return "고를 수 없는 장식이에요"; // 선택지에서 빠진 장식 (예전 화면)
  if (status === 400) return "쓸 수 없는 말이 들어 있어요"; // 길이는 보내기 전에 검사(submit)하므로 나머지 400은 대부분 금칙어
  if (status === 404) return "트리를 찾을 수 없어요";
  if (status === 429) return "잠시만 쉬었다 써 주세요";
  return "편지를 달지 못했어요";
}

export default function WriteForm({ tree, ornaments, season }: Props) {
  const router = useRouter();
  const isProfessor = tree.kind === "professor";

  const tabs = useMemo(() => {
    const t: { id: string; name: string; items: Ornament[] }[] = [];
    // findOrnament로 그림 경로(img)를 채운다 (C4)
    t.push({ id: "basic", name: "기본", items: ORNAMENTS.filter((o) => o.group === "basic" && !o.retired).map((o) => findOrnament(o.id)) });
    t.push({ id: "postech", name: "🦁 POSTECH", items: ORNAMENTS.filter((o) => o.group === "postech" && !o.retired).map((o) => findOrnament(o.id)) });
    t.push({ id: "dept", name: "학과", items: DEPARTMENTS.filter((d) => !d.retired).map((d) => deptOrnament(d.id)!) });
    return t;
  }, []);
  const allItems = useMemo(() => tabs.flatMap((t) => t.items), [tabs]);

  const [step, setStep] = useState<1 | 2>(1);
  const [tab, setTab] = useState(tabs[0].id);
  const [ornament, setOrnament] = useState<string>(tabs[0].items[0].id);
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [confession, setConfession] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [egg, setEgg] = useState<string | null>(null);
  const [hearts, setHearts] = useState(false);
  const [draftReady, setDraftReady] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const sent = useRef(false);
  // 다시 보내도 같은 값: 응답만 잃은 편지가 두 장 달리지 않게. 내용을 고쳐 보내면 새 id —
  // 같은 id면 서버가 먼저 저장된 편지를 성공으로 돌려주어 고친 내용이 조용히 버려진다
  const letterId = useRef<{ id: string; key: string } | undefined>(undefined);
  const firstStep = useRef(true);

  const egged = findKeywordEgg(content);
  const draftKey = `write-draft:${tree.id}`;

  // 임시 저장 되살리기: 같은 탭에서 다시 들어오면 (인앱 브라우저 새로 고침 포함). 서버로는 보내지 않는다
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(draftKey);
      const d = raw ? (JSON.parse(raw) as Draft) : null;
      if (d && typeof d === "object") {
        if (typeof d.ornament === "string" && allItems.some((o) => o.id === d.ornament)) setOrnament(d.ornament);
        if (typeof d.tab === "string" && tabs.some((t) => t.id === d.tab)) setTab(d.tab);
        if (typeof d.nickname === "string") setNickname(d.nickname.slice(0, 20));
        if (typeof d.content === "string") setContent(d.content.slice(0, 1000));
        if (d.confession === true && !isProfessor) setConfession(true);
      }
    } catch { /* 저장소를 못 쓰면 임시 저장 없이 동작 */ }
    setDraftReady(true);
  }, [draftKey, allItems, tabs, isProfessor]);

  // 임시 저장 (되살린 뒤부터, 보낸 뒤에는 하지 않음)
  useEffect(() => {
    if (!draftReady || sent.current) return;
    try {
      const empty = !nickname && !content && !confession && ornament === tabs[0].items[0].id;
      if (empty) window.sessionStorage.removeItem(draftKey);
      else window.sessionStorage.setItem(draftKey, JSON.stringify({ tab, ornament, nickname, content, confession } satisfies Draft));
    } catch { /* 무시 */ }
  }, [draftReady, draftKey, tab, ornament, nickname, content, confession, tabs]);

  // 폰의 뒤로 가기: 2단계 기록에서 벗어나면 1단계로
  useEffect(() => {
    // 2단계에서 새로 고치면 화면은 1단계로 시작하지만 기록에는 2단계 표시가 남는다.
    // 지우지 않으면 다시 2단계로 갔다가 "← 장식 다시 고르기"를 눌러도 2단계에 머문다 (두 번 눌러야 1단계)
    const st = window.history.state;
    if (st?.[STEP_KEY] === 2) {
      const rest = { ...st };
      delete rest[STEP_KEY];
      window.history.replaceState(rest, "");
    }
    const onPop = () => setStep(window.history.state?.[STEP_KEY] === 2 ? 2 : 1);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // 단계가 바뀌면 맨 위로 + 제목에 초점 (스크린 리더가 새 단계를 읽도록)
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // 오류는 2단계 위쪽에 뜨므로 그 자리로 스크롤
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [error]);

  function goWrite() {
    setError(null);
    window.history.pushState({ ...window.history.state, [STEP_KEY]: 2 }, "");
    setStep(2);
  }

  function goPick() {
    if (window.history.state?.[STEP_KEY] === 2) window.history.back(); // popstate 가 1단계로 바꾼다
    else setStep(1);
  }

  async function submit() {
    setError(null);
    const length = content.trim().length; // 서버(route.ts)와 같은 셈법
    if (!length) return setError({ title: "편지를 써 주세요", body: "한 글자 이상 써야 트리에 달 수 있어요." });
    // 한글 입력 중에는 maxLength 를 한 글자 넘길 수 있다
    if (length > 1000) return setError({ title: "편지가 너무 길어요", body: `${length - 1000}자를 줄여 주세요.` });
    const key = JSON.stringify([ornament, nickname, content, confession]);
    if (letterId.current?.key !== key) letterId.current = { id: newLetterId(), key };
    setSending(true);
    let res: Response;
    try {
      res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ treeId: tree.id, ornamentType: ornament, nickname, content, isConfession: confession, letterId: letterId.current.id }),
      });
    } catch {
      setSending(false);
      return setError({ title: "인터넷 연결을 확인해 주세요", body: "연결이 돌아오면 다시 눌러 주세요. 쓴 편지는 그대로 있어요." });
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSending(false);
      const title = errorTitle(res.status, json.code);
      const same = typeof json.error === "string" && json.error.replace(/[.!\s]+$/, "") === title; // 제목과 같은 문구면 본문은 안내로
      const body = json.error && !same ? json.error : res.status === 404 ? "링크가 맞는지 확인해 주세요." : "문제가 생겼어요. 다시 시도해주세요.";
      return setError({ title, body });
    }

    sent.current = true;
    try { window.sessionStorage.removeItem(draftKey); } catch { /* 무시 */ }

    // 숨은 키워드 이스터에그
    const e = findKeywordEgg(content);
    const still = reducedMotion();
    // 안내 문구가 없으면 바로 트리로 간다: 폭죽은 body 위 캔버스라 이동 중·이동 뒤에도 이어진다.
    // 예전에는 0.6초를 기다린 뒤에야 트리 화면을 요청해 그만큼 늦게 넘어갔다 (spec.md 4.2 "누름 반응")
    let delay = 0;
    if (e) {
      setEgg(e.message);
      delay = 2200;
      if (e.effect === "confetti" && !still) confetti({ particleCount: 180, spread: 100, origin: { y: 0.7 } });
      if (e.effect === "heart" && !still) setHearts(true);
    } else if (confession) {
      if (!still) setHearts(true);
      setEgg("💘 두근두근... 크리스마스에 전해질 거예요");
      delay = 2000;
    } else if (!still) {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.8 }, colors: ["#c8102e", "#1f7a45", "#ffd36b"] });
    }
    const q = e && (e.effect === "aplus" || e.effect === "cry") ? `&egg=${e.effect}` : "";
    const next = `/t/${tree.slug}?added=1${q}`;
    if (delay) setTimeout(() => router.push(next), delay);
    else router.push(next);
  }

  // 장식 종류 탭: ←/→/Home/End 로 옮기고 Tab 순서에는 고른 탭 하나만 (spec.md 4.2 접근성)
  function onTabKey(e: KeyboardEvent<HTMLButtonElement>) {
    const i = tabs.findIndex((t) => t.id === tab);
    const to = e.key === "ArrowRight" ? (i + 1) % tabs.length
      : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length
      : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setTab(tabs[to].id);
    e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus();
  }

  const current = tabs.find((t) => t.id === tab)!;
  const selected = allItems.find((o) => o.id === ornament) ?? current.items[0];

  // 미리보기: 트리 화면의 마지막 페이지 + 고른 장식을 다음 자리에 (꽉 찼으면 새 페이지에 하나만)
  const previewOrnaments = useMemo(() => {
    const start = Math.floor(ornaments.length / SLOTS_PER_PAGE) * SLOTS_PER_PAGE;
    return [
      ...ornaments.slice(start),
      { id: `preview-${selected.id}`, ornament_type: selected.id, nickname: nickname.trim() || DEFAULT_NICK, isNew: true },
    ];
  }, [ornaments, selected.id, nickname]);

  return (
    <main className="relative flex min-h-dvh flex-col" style={themeBackground(tree.theme)}>
      <Snow density={30} />
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-[max(20px,env(safe-area-inset-bottom))]">
        <header className="flex h-14 items-center justify-between border-b border-current/20">
          <SiteLogo />
          {step === 1 ? (
            <Link href={`/t/${tree.slug}`} className="-mr-2 flex min-h-11 items-center px-2 text-sm">← 트리로</Link>
          ) : (
            <button type="button" onClick={goPick} className="-mr-2 flex min-h-11 items-center px-2 text-sm">← 장식 다시 고르기</button>
          )}
        </header>
        <p className="mt-2 text-[14px] opacity-80">{step === 1 ? "1 / 2 장식 고르기" : "2 / 2 편지 쓰기"}</p>

        {step === 1 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className="font-display mt-4 text-2xl outline-none">{withNim(tree.owner_name, tree.kind)}의 트리 꾸며주기</h1>
            <p className="mt-1 text-sm opacity-85">로그인 없이, 익명으로 달 수 있어요.</p>

            <div
              className="mt-3 flex flex-col items-center gap-2 rounded-2xl bg-black/15 py-3"
              role="img" aria-label={`트리 미리보기: ${selected.label} 장식이 달릴 자리`}
            >
              <div className="overflow-hidden" style={{ width: 300 * PREVIEW_SCALE, height: 370 * PREVIEW_SCALE }}>
                <div inert className="pointer-events-none w-[300px] origin-top-left" style={{ transform: `scale(${PREVIEW_SCALE})` }}>
                  <TreeScene
                    theme={tree.theme}
                    treeColor={tree.tree_color}
                    ornaments={previewOrnaments}
                    season={season}
                    lockedIcons={!season.revealed}
                  />
                </div>
              </div>
              <span aria-hidden className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800 shadow"><OrnamentIcon orn={selected} className="h-4 w-4" emojiClassName="text-[10px]" /> {selected.label} 달 자리</span>
            </div>

            <section className="card mt-3 p-4">
              <div role="tablist" aria-label="장식 종류" className="mb-3 flex gap-1.5 overflow-x-auto">
                {tabs.map((t) => (
                  <button key={t.id} type="button" role="tab" id={`ornament-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="ornament-panel"
                    tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)} onKeyDown={onTabKey}
                    className={`min-h-10 shrink-0 rounded-full px-3.5 text-sm ${tab === t.id ? "bg-[#c8102e] font-bold text-white" : "bg-slate-100"}`}>
                    {t.name}
                  </button>
                ))}
              </div>
              <div id="ornament-panel" role="tabpanel" aria-labelledby={`ornament-tab-${current.id}`} className="grid grid-cols-4 gap-2">
                {current.items.map((o) => (
                  <button key={o.id} type="button" aria-pressed={ornament === o.id} onClick={() => setOrnament(o.id)}
                    className={`flex min-h-[84px] flex-col items-center justify-center gap-1 rounded-2xl p-2 ${ornament === o.id ? "ring-3 ring-[#c8102e]" : ""}`}>
                    <OrnamentIcon orn={o} className="h-12 w-12" emojiClassName="text-2xl" />
                    <span className="text-center text-[12px] leading-tight">{o.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <div className="mt-auto pt-4">
              <button type="button" className="btn btn-primary min-h-[52px] w-full" onClick={goWrite}>이 장식으로 편지 쓰기</button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className="sr-only">편지 쓰기</h1>
            {error && (
              <div ref={errorRef} role="alert" className="mt-4 flex flex-col gap-0.5 rounded-xl border-[1.5px] border-[#b42318] bg-[#fff5f4] px-3.5 py-3">
                <span className="text-sm font-bold text-[#b42318]">{error.title}</span>
                <span className="text-[14px] leading-normal text-slate-700">{error.body}</span>
              </div>
            )}

            <section className={`card mt-4 flex flex-col gap-4 p-4 ${egged?.effect === "cry" ? "shake" : ""}`}>
              <div className="flex items-center gap-3 rounded-xl border-[1.5px] border-slate-200 px-3 py-2.5">
                <OrnamentIcon orn={selected} emoji={egged?.effect === "cry" ? "😭" : undefined} className="h-11 w-11 shrink-0" emojiClassName="text-2xl" />
                <span className="flex flex-col">
                  <span className="text-xs text-slate-500">고른 장식</span>
                  <span className="font-bold">{selected.label}</span>
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="write-nick" className="text-sm font-bold">닉네임 <span className="font-normal text-slate-500">(선택)</span></label>
                <input
                  id="write-nick" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={20}
                  placeholder={DEFAULT_NICK} enterKeyHint="next" aria-describedby="write-nick-help"
                  className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base focus:border-[#c8102e]"
                />
                <span id="write-nick-help" className="text-xs text-slate-500">비워 두면 &lsquo;{DEFAULT_NICK}&rsquo;로 달려요. 다른 사람도 볼 수 있으니 실명은 쓰지 마세요.</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="write-letter" className="text-sm font-bold">편지</label>
                <textarea
                  id="write-letter" value={content} onChange={(e) => setContent(e.target.value)} maxLength={1000} rows={7}
                  placeholder={isProfessor ? "교수님, 한 학기 동안 감사했습니다..." : "크리스마스에 전하고 싶은 말을 적어 주세요"}
                  className="min-h-[150px] w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base leading-7 focus:border-[#c8102e]"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>{egged ? "✨ 뭔가 일어날 것 같은 예감..." : ""}</span>
                  <span>{content.length} / 1000</span>
                </div>
              </div>

              {!isProfessor && (
                <label className={`flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl p-3 ${confession ? "bg-pink-100" : "bg-slate-50"}`}>
                  <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-pink-500" checked={confession} onChange={(e) => setConfession(e.target.checked)} />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-bold">💘 이 편지는 고백이에요</span>
                    <span className="text-xs leading-normal text-slate-500">트리 주인도 크리스마스 전에는 몰라요. 홈의 고백 수에만 세어져요.</span>
                  </span>
                </label>
              )}
            </section>

            {/* 아래 고정이 아니라 내용 끝 — 인앱 브라우저 키보드가 버튼·입력창을 가리지 않게 (spec.md 3장) */}
            <div className="mt-auto flex flex-col gap-2 pt-4">
              <p className="text-center text-xs leading-normal opacity-85">편지는 12월 25일 0시에 트리 주인만 읽을 수 있어요.</p>
              <button type="button" className="btn btn-primary min-h-[52px] w-full" onClick={submit} disabled={sending}>
                {sending ? "트리에 다는 중..." : "🎄 트리에 달기"}
              </button>
            </div>
          </>
        )}
      </div>

      {egg && (
        <div aria-hidden className="pop-in fixed inset-x-0 top-1/3 z-50 mx-auto w-max max-w-[90%] rounded-2xl bg-black/80 px-5 py-3 text-center text-white">{egg}</div>
      )}
      <p className="sr-only" role="status">{egg ?? ""}</p>
      {hearts && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className="float-heart absolute bottom-0 text-3xl"
              style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.15}s` }}>💗</span>
          ))}
        </div>
      )}
    </main>
  );
}
