"use client";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import {
  COPY_FAILED_MESSAGE, STORY_COPY_FAILED_MESSAGE, STORY_DOWNLOAD_MESSAGE, STORY_SHARE_COPY_FAILED_MESSAGE, STORY_SHARE_MESSAGE,
  copyLink, createStoryFile, downloadImage, shareLink, shareStoryImage, storyFileName,
} from "@/lib/share";

type Target = "copy" | "kakao" | "instagram";

/**
 * 내 트리 아래: [인스타 스토리] [공유하기] 나란히, 공유하기는 아래에서 올라오는 공유 창
 * (링크 복사 · 카카오톡 · 인스타그램 DM) — spec.md 3장 "내 트리 아래", F12.
 * 카카오톡·인스타 DM은 앱 연동 없이 휴대폰 공유 시트로 넘기고, 없으면 링크를 복사해 붙여넣기를 안내한다.
 * 인스타 스토리(C7): 기존 '스토리 저장' 캐처 영역(보고 있는 트리)을 그대로 PNG로 만들어 → 내 트리 링크를 복사
 * → 기기 공유 시트로 넘기고, 공유 시트가 없거나 취소되면 이미지를 저장한 뒤 "링크 스티커로 붙여넣기"를 안내한다.
 */
export default function ShareButtons({ url, title, captureRef }: { url: string; title: string; captureRef?: RefObject<HTMLElement | null> }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false); // 스토리 이미지를 만드는 동안 버튼을 잠근다
  const [copyFailed, setCopyFailed] = useState(false); // 복사가 막힌 브라우저: 길게 눌러 복사할 주소를 남겨 둔다
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const firstRef = useRef<HTMLButtonElement>(null);
  const shareBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = (m: string) => {
    clearTimeout(timer.current);
    setMsg(m);
    if (m === COPY_FAILED_MESSAGE || m === STORY_COPY_FAILED_MESSAGE) setCopyFailed(true);
    // 안내가 긴 문구는 읽을 시간을 더 준다
    const long = m.length > 30;
    timer.current = setTimeout(() => setMsg(null), long ? 6000 : 2500);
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

  // 인스타 스토리: 기존 스토리 캐처 영역을 PNG로 → 링크 복사 → 공유 시트 → (안 되면) 이미지 저장
  async function shareStory() {
    const node = captureRef?.current;
    if (!node || busy) return;
    setBusy(true);
    setCopyFailed(false);
    try {
      const file = await createStoryFile(node, storyFileName(url));
      const copied = (await copyLink(url)) === "copied";
      const r = await shareStoryImage(file, title, url);
      if (r === "shared") {
        // 공유 시트로 이미지가 넘어갔다. 링크 복사까지 됐을 때만 링크 스티커 안내를 한다
        if (copied) say(STORY_SHARE_MESSAGE);
        else {
          setCopyFailed(true);
          say(STORY_SHARE_COPY_FAILED_MESSAGE);
        }
        return;
      }
      // 데스크톱·공유 시트 없음·사용자가 닫음: 이미지를 저장해 직접 올릴 수 있게 한다
      downloadImage(file);
      say(copied ? STORY_DOWNLOAD_MESSAGE : STORY_COPY_FAILED_MESSAGE);
    } catch {
      say("스토리 이미지를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요");
    } finally {
      setBusy(false);
    }
  }

  const option = "flex min-h-18 flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-sm font-bold text-slate-900";

  return (
    <div className="relative flex w-full flex-col gap-2">
      <div className={`grid gap-2 ${captureRef ? "grid-cols-2" : "grid-cols-1"}`}>
        {captureRef && (
          <button
            type="button" className="btn btn-light w-full !px-2" onClick={shareStory} disabled={busy}
            aria-label="인스타 스토리로 공유 (스토리 이미지를 만들고 내 트리 링크를 복사해요)"
          >
            <span aria-hidden>📸</span> {busy ? "만드는 중…" : "인스타 스토리"}
          </button>
        )}
        <button ref={shareBtnRef} type="button" className="btn btn-primary w-full !px-2" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
          <span aria-hidden>🔗</span> 공유하기
        </button>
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
