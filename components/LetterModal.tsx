"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type Letter = {
  id: string;
  ornament_type: string;
  nickname: string;
  content: string;
  is_confession: boolean;
  created_at: string;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** 편지 창. 열면 포커스를 창 안으로 옮기고 Tab 을 가두며, 닫으면 열었던 장식으로 포커스를 돌려준다 (spec.md 4.2 접근성) */
export default function LetterModal({
  letter, onClose, onReport,
}: { letter: Letter; onClose: () => void; onReport?: (id: string) => void }) {
  // 닫힌 봉투 → 열린 봉투 → 편지지 (D5). 연출을 다듬는 건 C8
  const [stage, setStage] = useState<"closed" | "open" | "letter">("closed");
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reported = useRef(false);
  // 부모가 렌더마다 새 onClose 를 넘겨도 봉투 타이머가 다시 시작되지 않게 ref 로 최신 값만 본다
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const timers = [setTimeout(() => setStage("open"), 450), setTimeout(() => setStage("letter"), 900)];
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => { timers.forEach(clearTimeout); window.removeEventListener("keydown", onKey); };
  }, []);

  // 연 버튼 기억 → 창으로 포커스 → 닫히면 되돌리기. 신고했으면 그 장식은 곧 사라지므로 되돌리지 않는다
  // (포커스는 TreeView 가 트리 제목으로 옮긴다)
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    return () => { if (!reported.current && opener?.isConnected) opener.focus({ preventScroll: true }); };
  }, []);

  // 봉투가 펼쳐지면 편지 제목("From. 닉네임")으로 — 스크린 리더가 제목부터 본문 순서로 읽는다
  useEffect(() => {
    if (stage === "letter") headingRef.current?.focus();
  }, [stage]);

  function trapTab(e: KeyboardEvent) {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === dialogRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }

  const date = new Date(letter.created_at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
  const confession = letter.is_confession;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-4" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${letter.nickname}의 편지`}
        tabIndex={-1}
        onKeyDown={trapTab}
        className="w-full max-w-[360px] outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {stage !== "letter" ? (
          // 봉투 (D5 public/letter/envelope-*.svg). 보내는 사람만 화면 코드가 쓴다 (docs/d5/README.md 글자 자리)
          <div
            key={stage}
            className="pop-in relative w-full bg-contain bg-no-repeat"
            style={{
              aspectRatio: stage === "closed" ? "360 / 260" : "360 / 420",
              backgroundImage: `url(/letter/envelope-${stage === "closed" ? "closed" : "open"}.svg)`,
            }}
          >
            <p
              aria-hidden
              className="absolute truncate font-display leading-none text-[#3A3633]"
              style={stage === "closed"
                ? { left: "15%", right: "15%", bottom: pct(260 - 212, 260), textAlign: "center", fontSize: u(15) }
                : { left: pct(76, 360), right: "12%", bottom: pct(420 - 222, 420), fontSize: u(17) }}
            >
              From. {letter.nickname}
            </p>
            <span className="sr-only">편지 봉투를 여는 중</span>
          </div>
        ) : (
          <div className="pop-in">
            {/* 편지지 (D5 letter.svg · 고백 편지는 letter-confession.svg). 글자 자리는 docs/d5/README.md, 360px 폭 기준 좌표를 비율로 */}
            <div
              className="relative w-full bg-contain bg-no-repeat text-[#3A3633]"
              style={{ aspectRatio: "360 / 540", backgroundImage: `url(/letter/${confession ? "letter-confession" : "letter"}.svg)` }}
            >
              <div className="absolute flex flex-col" style={{ left: pct(50, 360), right: pct(50, 360), top: pct(confession ? 148 : 156, 540) }}>
                {confession && (
                  <p className="mb-[0.5em] flex w-max items-center gap-1 rounded-full bg-[#F8DCE7] px-2.5 py-0.5 font-bold text-[#8A0F4A]" style={{ fontSize: u(13) }}>
                    <HeartIcon />고백 편지
                  </p>
                )}
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="truncate font-display leading-tight outline-none"
                  style={{ fontSize: u(21), maxWidth: confession ? u(210) : undefined }}
                >
                  From. {letter.nickname}
                </h2>
                {/* 본문: 줄 간격 32px, 넘치면 이 칸만 스크롤. 스크롤되는 칸은 키보드로도 내릴 수 있게 Tab 으로 갈 수 있다 */}
                <div
                  tabIndex={0}
                  aria-label="편지 본문"
                  className="overflow-y-auto overscroll-contain whitespace-pre-wrap break-words"
                  style={{
                    marginTop: u(10),
                    height: u(confession ? 192 : 224),
                    fontSize: u(15),
                    lineHeight: u(32),
                    backgroundImage: `repeating-linear-gradient(transparent 0 calc(${u(32)} - 1px), ${confession ? "#EFD3DE" : "#E9DDC4"} calc(${u(32)} - 1px) ${u(32)})`,
                    backgroundAttachment: "local",
                  }}
                >
                  {letter.content}
                </div>
                <p className="text-right text-[#6B6661]" style={{ marginTop: u(10), fontSize: u(12) }}>{date}에 달린 편지</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              {onReport ? (
                <button type="button" className="min-h-11 px-1 text-xs text-white underline" onClick={() => {
                  if (confirm("이 편지를 숨기고 신고할까요?")) { reported.current = true; onReport(letter.id); }
                }}>신고/숨기기</button>
              ) : <span />}
              <button type="button" className="btn btn-primary min-h-11 !py-2" onClick={onClose}>닫기</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** 360px 폭 편지지 기준 길이 → 화면 길이. 편지지 폭은 min(화면 폭 - 32px, 360px) (바깥 p-4) */
function u(px: number) {
  return `calc(${px} * min(1px, (100vw - 32px) / 360))`;
}
function pct(n: number, of: number) {
  return `${(n / of) * 100}%`;
}

/** 고백 편지 라벨의 하트 (이모지 💘 대신, docs/d5) */
function HeartIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-[1em] w-[1em] shrink-0" aria-hidden>
      <path d="M8 14.2 6.9 13.2C3 9.7.5 7.4.5 4.6.5 2.3 2.3.5 4.6.5c1.3 0 2.5.6 3.4 1.6C8.9 1.1 10.1.5 11.4.5c2.3 0 4.1 1.8 4.1 4.1 0 2.8-2.5 5.1-6.4 8.6L8 14.2Z" fill="currentColor" />
    </svg>
  );
}
