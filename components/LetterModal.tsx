"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { preload } from "react-dom";
import { findOrnament } from "@/lib/constants";
import OrnamentIcon from "./OrnamentIcon";

export type Letter = {
  id: string;
  ornament_type: string;
  nickname: string;
  content: string;
  is_confession: boolean;
  created_at: string;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// public/letter/*.svg 를 2배로 구운 WebP. SVG 의 grain 필터(feTurbulence)는 움직이는 동안 다시 그리면 무겁다 (spec.md 4.2 성능 규칙).
// SVG 를 다시 만들면 WebP 도 다시 굽는다.
const ART = {
  closed: "/letter/envelope-closed.webp",
  open: "/letter/envelope-open.webp",
  paper: "/letter/letter.webp",
  confession: "/letter/letter-confession.webp",
};

/** 편지를 열기 전에 봉투와 기본 편지지를 미리 받는다 (TreeView) */
export function preloadLetterArt() {
  for (const href of [ART.closed, ART.open, ART.paper]) preload(href, { as: "image", fetchPriority: "low" });
}

// 봉투 연출 (C8 후속, spec.md 3장 트리 주인 5번): 닫힌 봉투(0.4초 등장)는 봉투를 눌러야 열린다(봉투 바깥은 닫기).
// 누른 뒤 열린 봉투 장면 650 + 편지지가 나오는 600. 봉투 안의 움직임은 globals.css "편지 창"
const OPENING_MS = 650;
const PAPER_MS = 600;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  letter: Letter;
  onClose: () => void;
  onReport?: (id: string) => void;
  /** 여러 통 이어 읽기 (C8, spec.md 2.2): index 는 1부터. 처음·마지막이면 onPrev·onNext 를 넘기지 않는다 */
  position?: { index: number; total: number };
  onPrev?: () => void;
  onNext?: () => void;
};

/** 편지 창. 열면 포커스를 창 안으로 옮기고 Tab 을 가두며, 닫으면 열었던 장식으로 포커스를 돌려준다 (spec.md 4.2 접근성) */
export default function LetterModal({ letter, onClose, onReport, position, onPrev, onNext }: Props) {
  // 닫힌 봉투(누를 때까지 기다림) → 열린 봉투 → 편지지가 올라오며 봉투가 사라짐 → 편지지. 동작 줄이기면 바로 편지지.
  // 창을 열 때 한 번만 나온다: 이어 읽을 때는 창이 그대로 있고 letter 만 바뀐다
  const [stage, setStage] = useState<"closed" | "opening" | "leaving" | "paper">(() => (reducedMotion() ? "paper" : "closed"));
  const opened = stage === "leaving" || stage === "paper";
  const envelopeRef = useRef<HTMLButtonElement>(null);
  // 넘긴 방향 (0 = 아직 넘기지 않음)
  const [turn, setTurn] = useState<-1 | 0 | 1>(0);
  // 봉투가 나오는 동안 편지지를 미리 받는다. 이어 읽을 편지가 있으면 두 편지지 모두
  const many = !!position && position.total > 1;
  if (many || !letter.is_confession) preload(ART.paper, { as: "image" });
  if (many || letter.is_confession) preload(ART.confession, { as: "image" });
  const orn = findOrnament(letter.ornament_type);
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reported = useRef(false);
  const [reporting, setReporting] = useState(false); // 신고 응답을 기다리는 동안 넘기기·다시 신고를 막는다 (끝나면 TreeView 가 창을 닫는다)
  // 부모가 렌더마다 새 onClose 를 넘겨도 키 이벤트를 다시 걸지 않게 ref 로 최신 값만 본다
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 닫힌 봉투는 누를 때까지 그대로. 그 뒤 단계마다 타이머 하나 — 다시 눌러 건너뛰거나 창을 닫으면 정리된다
  useEffect(() => {
    if (stage === "closed" || stage === "paper") return;
    const t = setTimeout(() => setStage(stage === "opening" ? "leaving" : "paper"), stage === "opening" ? OPENING_MS : PAPER_MS);
    return () => clearTimeout(t);
  }, [stage]);
  // 닫힌 봉투 → 열기, 여는 중 → 편지지로 건너뛰기
  const skip = () => setStage((s) => (s === "closed" ? "opening" : s === "opening" ? "leaving" : s));

  // 연 버튼 기억 → 창으로 포커스 → 닫히면 되돌리기. 신고했으면 그 장식은 곧 사라지므로 되돌리지 않는다
  // (포커스는 TreeView 가 트리 제목으로 옮긴다)
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    (envelopeRef.current ?? dialogRef.current)?.focus({ preventScroll: true });
    return () => { if (!reported.current && opener?.isConnected) opener.focus({ preventScroll: true }); };
  }, []);

  // 봉투를 누르면 버튼이 사라지므로 창으로 — 포커스가 창 밖(body)으로 빠지지 않게
  useEffect(() => {
    if (stage === "opening") dialogRef.current?.focus({ preventScroll: true });
  }, [stage]);

  // 봉투가 펼쳐지거나 다른 편지로 넘기면 편지 제목("From. 닉네임")으로 — 스크린 리더가 제목부터 본문 순서로 읽는다
  useEffect(() => {
    if (opened) headingRef.current?.focus({ preventScroll: true });
  }, [opened, letter.id]);

  function page(dir: -1 | 1) {
    const move = dir < 0 ? onPrev : onNext;
    if (!opened || !move || reporting) return;
    setTurn(dir);
    move();
  }

  function onKeyDown(e: KeyboardEvent) {
    trapTab(e);
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    // 본문은 세로로만 스크롤하므로 ←/→ 는 편지 넘기기에 쓴다
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (!position) return;
      e.preventDefault();
      page(e.key === "ArrowLeft" ? -1 : 1);
    } else if (!opened && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      skip();
    }
  }

  function trapTab(e: KeyboardEvent) {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    // 제목·창 자체는 Tab 목록에 없지만 포커스를 받는다(tabIndex -1). 거기서 Shift+Tab 하면 창 밖으로 나가지 않게 끝으로 보낸다
    if (e.shiftKey && (active === first || !items.includes(active as HTMLElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }

  const date = new Date(letter.created_at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-black/70 p-2" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${letter.nickname}의 편지`}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={`letter-stage outline-none ${letter.is_confession ? "letter-confession" : ""}`}
        // 봉투 바깥(창 안의 빈 곳 포함)은 닫힌 봉투 단계에서 닫기, 여는 중에는 편지지로 건너뛰기
        onClick={(e) => { e.stopPropagation(); if (stage === "closed") onClose(); else skip(); }}
      >
        {/* 스크린 리더용 위치 알림: 항상 붙여 두고 글자만 바꾼다 (spec.md 4.2 접근성) */}
        <p className="sr-only" role="status">{opened && position ? `편지 ${position.total}통 중 ${position.index}번째` : ""}</p>
        {stage !== "paper" && (
          <div className={`letter-envelope ${stage === "closed" ? "" : "letter-envelope-opened"} ${stage === "leaving" ? "letter-envelope-leaving" : ""}`}>
            {stage === "opening" && <span className="sr-only">편지 봉투를 여는 중</span>}
            {/* 닫힌 봉투: 이 버튼을 누르거나 Enter·Space 로만 열린다 */}
            {stage === "closed" ? (
              <button ref={envelopeRef} type="button" className="letter-envelope-closed" aria-label="편지 열기" onClick={(e) => { e.stopPropagation(); skip(); }}>
                <Art src={ART.closed} width={360} height={260} />
                <span aria-hidden className="letter-envelope-name font-display">From. {letter.nickname}</span>
              </button>
            ) : (
              <div aria-hidden className="letter-envelope-closed">
                <Art src={ART.closed} width={360} height={260} />
                <span className="letter-envelope-name font-display">From. {letter.nickname}</span>
              </div>
            )}
            <div aria-hidden className="letter-envelope-open">
              <Art src={ART.open} width={360} height={420} />
              <span className="letter-envelope-name font-display">From. {letter.nickname}</span>
            </div>
          </div>
        )}
        {opened && (
          <div className="letter-sheet">
            <div className="letter-paper">
              <Art src={letter.is_confession ? ART.confession : ART.paper} width={360} height={540} />
              {/* key: 편지가 바뀌면 글자를 새로 만든다 → 본문 스크롤이 맨 위로, 넘김 효과가 다시 나온다 */}
              <div key={letter.id} className={`letter-text ${turn ? "letter-turn" : ""}`} style={{ ["--turn" as string]: turn }}>
                {letter.is_confession && (
                  <p className="letter-pill">
                    <svg aria-hidden viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 21S2.5 14.6 2.5 8.4A5.2 5.2 0 0 1 12 5.5a5.2 5.2 0 0 1 9.5 2.9C21.5 14.6 12 21 12 21Z" /></svg>
                    고백 편지
                  </p>
                )}
                <h2 ref={headingRef} tabIndex={-1} className="letter-from font-display outline-none">From. {letter.nickname}</h2>
                <LetterBody content={letter.content} />
                <div className="letter-date">
                  <OrnamentIcon orn={orn} className="h-6 w-6 shrink-0" emojiClassName="text-xs" />
                  <p>{date}에 달린 편지</p>
                </div>
              </div>
            </div>
            <div className="letter-actions">
              {onReport ? (
                <button type="button" className="letter-action shrink-0 px-2 text-xs underline" aria-disabled={reporting} onClick={() => {
                  if (!reporting && confirm("이 편지를 숨기고 신고할까요?")) { reported.current = true; setReporting(true); onReport(letter.id); }
                }}>신고/숨기기</button>
              ) : <span className="letter-action-space" />}
              {position && (
                <div role="group" aria-label="편지 넘기기" className="flex items-center">
                  <button type="button" className="letter-action" disabled={!onPrev || reporting} onClick={() => page(-1)} aria-label="이전 편지">◀</button>
                  <span aria-hidden className="letter-count">{position.index} / {position.total}</span>
                  <button type="button" className="letter-action" disabled={!onNext || reporting} onClick={() => page(1)} aria-label="다음 편지">▶</button>
                </div>
              )}
              <button type="button" className="btn btn-primary shrink-0 min-h-11 !px-4 !py-2" onClick={onClose}>닫기</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** 편지 본문 칸: 여기만 스크롤한다. 긴 편지를 키보드로도 스크롤할 수 있게 포커스를 받는다 */
function LetterBody({ content }: { content: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const check = useCallback(() => {
    const el = ref.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 4);
  }, []);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(check); // 붙자마자 한 번, 화면을 돌리면 다시 부른다
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [check]);
  return (
    <div ref={ref} onScroll={check} className={`letter-body ${more ? "letter-body-more" : ""}`} role="group" aria-label="편지 본문" tabIndex={0}>
      <p>{content}</p>
    </div>
  );
}

/** 편지지·봉투 그림 (D5). 장식이라 이름이 없다 */
function Art({ src, width, height }: { src: string; width: number; height: number }) {
  // 정적 파일이라 next/image 최적화가 필요 없다
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={width} height={height} alt="" draggable={false} className="letter-art" />;
}
