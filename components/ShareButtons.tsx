"use client";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import { COPY_FAILED_MESSAGE, copyLink, shareLink } from "@/lib/share";
import LineIcon from "@/components/LineIcon";

type Target = "copy" | "kakao" | "instagram";

/**
 * 내 트리 아래: [내 트리 링크 공유하기] 위, [스토리용 이미지 저장] 아래 (D7, F1). 공유하기는 아래에서 올라오는 공유 창
 * (링크 복사 · 카카오톡 · 인스타그램 DM) — spec.md 3장 "공유 창", F12.
 * 카카오톡·인스타 DM은 앱 연동 없이 휴대폰 공유 시트로 넘기고, 없으면 링크를 복사해 붙여넣기를 안내한다.
 */
export default function ShareButtons({ url, title, captureRef }: { url: string; title: string; captureRef?: RefObject<HTMLElement | null> }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false); // 복사가 막힌 브라우저: 길게 눌러 복사할 주소를 남겨 둔다
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const firstRef = useRef<HTMLButtonElement>(null);
  const shareBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = (m: string) => {
    clearTimeout(timer.current);
    setMsg(m);
    if (m === COPY_FAILED_MESSAGE) setCopyFailed(true);
    timer.current = setTimeout(() => setMsg(null), m === COPY_FAILED_MESSAGE ? 4000 : 2500);
  };

  // 공유 창: 열리면 첫 버튼으로 포커스, Esc로 닫고 공유하기 버튼으로 돌아간다
  useEffect(() => {
    if (!open) return;
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  function close() {
    setOpen(false);
    shareBtnRef.current?.focus();
  }

  // Tab은 공유 창 안에서만 돈다 (spec.md 4.2 접근성, LetterModal과 같음)
  function trapTab(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab") return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button"));
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const inside = items.some((el) => el === active);
    if (e.shiftKey && (active === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (active === last || !inside)) { e.preventDefault(); first.focus(); }
  }

  async function pick(target: Target) {
    close();
    if (target === "copy") {
      const r = await copyLink(url);
      say(r === "copied" ? "링크를 복사했어요! 🔗" : COPY_FAILED_MESSAGE);
      return;
    }
    const app = target === "kakao" ? "카카오톡" : "인스타그램 DM";
    // 휴대폰 공유 시트에서 그 앱을 고르면 된다 (앱 연동 불필요). 시트가 없으면 복사 후 붙여넣기 안내
    const r = await shareLink(url, title);
    if (r === "copied") say(`링크를 복사했어요! ${app}에 붙여넣어 주세요`);
    else if (r === "copy_failed") say(COPY_FAILED_MESSAGE);
  }

  async function saveImage() {
    if (!captureRef?.current) return;
    try {
      const { toPng } = await import("html-to-image");
      // 장식 그림 하나를 못 불러와도 저장 전체가 실패하지 않게 한다
      const dataUrl = await toPng(captureRef.current, { pixelRatio: 2, cacheBust: true, onImageErrorHandler: () => {} });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "my-christmas-tree.png";
      a.click();
      say("이미지를 저장했어요! 스토리에 올려보세요 📸");
    } catch {
      say("이미지 저장에 실패했어요. 화면을 캡처해주세요!");
    }
  }

  const option = "flex min-h-18 flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-sm font-bold text-slate-900";

  return (
    <div className="relative flex w-full flex-col gap-2">
      {/* D7: 내 트리 링크 공유하기(Red) 위, 스토리용 이미지 저장(크림) 아래 — 둘 다 눈 얹은 버튼 */}
      <div className="flex flex-col gap-3">
        <button ref={shareBtnRef} type="button" className="btn btn-primary btn-lg btn-snow w-full" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
          <LineIcon name="link" />내 트리 링크 공유하기
        </button>
        {captureRef && (
          <button type="button" className="btn btn-cream btn-lg btn-snow w-full" onClick={saveImage}>
            <LineIcon name="camera" />스토리용 이미지 저장
          </button>
        )}
      </div>
      <p role="status" className={msg ? "pop-in text-center text-sm" : "sr-only"}>{msg ?? ""}</p>
      {copyFailed && <p className="select-all break-all rounded-lg bg-white/10 px-3 py-2.5 text-center text-sm">{url}</p>}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={close}>
          <div
            role="dialog" aria-modal="true" aria-labelledby="share-sheet-title" tabIndex={-1} onKeyDown={trapTab}
            className="pop-in w-full max-w-md rounded-t-3xl bg-white px-4 outline-none pb-[max(20px,env(safe-area-inset-bottom))] pt-4 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="share-sheet-title" className="font-display text-center text-lg">내 트리 공유하기</h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button ref={firstRef} type="button" className={option} onClick={() => pick("copy")}>
                <span className="text-2xl" aria-hidden>🔗</span>링크 복사
              </button>
              <button type="button" className={option} onClick={() => pick("kakao")}>
                <span className="text-2xl" aria-hidden>💬</span>카카오톡
              </button>
              <button type="button" className={option} onClick={() => pick("instagram")}>
                <span className="text-2xl" aria-hidden>📷</span>인스타 DM
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">카카오톡·인스타는 휴대폰 공유 화면에서 앱을 골라 주세요</p>
            <button type="button" className="btn btn-light mt-3 w-full" onClick={close}>닫기</button>
          </div>
        </div>
      )}
    </div>
  );
}
