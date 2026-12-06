"use client";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { IN_APP } from "@/components/InAppNotice";
import LineIcon from "@/components/LineIcon";
import { kakaoEnabled, loadKakao, shareKakao } from "@/lib/kakao";
import { canShareFile, COPY_FAILED_MESSAGE, copyLink, makeStoryImage, shareFile, shareLink, type StoryImage } from "@/lib/share";

const MAKING = "이미지 만드는 중…";

type Target = "copy" | "kakao" | "instagram";

// Tab은 창 안에서만 돈다 (spec.md 4.2 접근성, LetterModal과 같음).
// Safari는 설정에 따라 Tab으로 링크·버튼을 건너뛰고 창 밖으로 나가므로 다음 자리를 직접 정한다
function trapTab(e: ReactKeyboardEvent<HTMLDivElement>) {
  if (e.key !== "Tab") return;
  e.preventDefault();
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button, a[href]"));
  const i = items.findIndex((el) => el === document.activeElement);
  const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length;
  items[next]?.focus();
}

/**
 * 내 트리 아래: [내 트리 링크 공유하기] 위, [스토리용 이미지 저장] 아래 (D7, F1). 공유하기는 아래에서 올라오는 공유 창
 * (링크 복사 · 카카오톡 · 인스타그램 DM) — spec.md 3장 "공유 창", F12.
 * 카카오톡은 키가 있으면 카카오 SDK 카드 공유(C11), 없거나 실패하면 인스타 DM처럼 휴대폰 공유 시트로 넘긴다.
 * 공유 시트도 없으면 링크를 복사해 붙여넣기를 안내한다.
 * story(StoryCard)는 저장할 때만 화면 밖에 그려서 찍는다 (C7). 없으면 저장 버튼이 없다.
 */
export default function ShareButtons({ url, title, story, paused }: {
  url: string;
  title: string;
  story?: ReactNode;
  /** 다른 창(편지)이 열려 있음: 다 만든 이미지 창은 그 창이 닫힌 뒤에 띄운다 */
  paused?: boolean;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false); // 복사가 막힌 브라우저: 길게 눌러 복사할 주소를 남겨 둔다
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const firstRef = useRef<HTMLButtonElement>(null);
  const shareBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  // 스토리 이미지: shooting 은 누른 순간의 카드 (만드는 동안 화면이 바뀌어도 그대로 찍는다), image 는 직접 저장할 창에 띄울 결과
  const [shooting, setShooting] = useState<ReactNode>(null);
  const [image, setImage] = useState<StoryImage | null>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const saveBtnRef = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  // 스토리 이미지 라이브러리는 누른 뒤가 아니라 화면이 한가할 때 미리 받아 둔다 (spec.md 4.2 "누름 반응").
  // 이 컴포넌트는 주인 화면에만 있어 방문자는 받지 않는다
  const hasStory = !!story;
  useEffect(() => {
    if (!hasStory) return;
    const load = () => { void import("html-to-image").catch(() => {}); };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(load, 2000);
    return () => clearTimeout(t);
  }, [hasStory]);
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

  // 누른 뒤에 SDK를 받으면 팝업이 막힐 수 있어 공유 창을 열 때 미리 받는다 (C11)
  const [kakaoReady, setKakaoReady] = useState(kakaoEnabled);
  useEffect(() => {
    if (!open || !kakaoEnabled) return;
    let on = true;
    loadKakao().then((ok) => { if (on) setKakaoReady(ok); });
    return () => { on = false; };
  }, [open]);

  async function pick(target: Target) {
    close();
    if (target === "copy") {
      const r = await copyLink(url);
      say(r === "copied" ? "링크를 복사했어요! 🔗" : COPY_FAILED_MESSAGE);
      return;
    }
    // 이 앞에 다른 await 를 두지 않는다 (팝업 막힘). true 여도 카카오톡이 실제로 열렸는지는 알 수 없어 다른 방법을 알려 준다
    if (target === "kakao" && (await shareKakao(url))) return say("카카오톡이 열리지 않으면 링크 복사를 써 주세요");
    const app = target === "kakao" ? "카카오톡" : "인스타그램 DM";
    // 휴대폰 공유 시트에서 그 앱을 고르면 된다 (앱 연동 불필요). 시트가 없으면 복사 후 붙여넣기 안내
    const r = await shareLink(url, title);
    if (r === "copied") say(`링크를 복사했어요! ${app}에 붙여넣어 주세요`);
    else if (r === "copy_failed") say(COPY_FAILED_MESSAGE);
  }

  async function saveImage() {
    if (!story || busy.current) return;
    busy.current = true;
    clearTimeout(timer.current);
    flushSync(() => { setMsg(MAKING); setShooting(story); });
    let made: StoryImage | null = null;
    try {
      if (storyRef.current) made = await makeStoryImage(storyRef.current);
    } catch {
      // 아래에서 안내한다
    }
    busy.current = false;
    if (!alive.current) return; // 만드는 동안 다른 화면으로 갔다
    setShooting(null);
    if (!made) return say("이미지를 만들지 못했어요. 화면을 캡처해 주세요!");
    setMsg((m) => (m === MAKING ? null : m)); // 그 사이 뜬 다른 안내는 남긴다
    const r = await shareFile(made.file);
    if (!alive.current) return;
    if (r === "shared") say("이미지를 공유했어요! 📸");
    else if (r === "failed") {
      setOpen(false); // 만드는 동안 공유 창을 열었어도 창은 하나만
      setImage(made);
    }
  }

  function closeImage() {
    setImage(null);
    saveBtnRef.current?.focus();
  }

  const option = "flex min-h-18 flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-sm font-bold text-slate-900";

  return (
    <div className="relative flex w-full flex-col gap-2">
      {/* D7: 내 트리 링크 공유하기(Red) 위, 스토리용 이미지 저장(크림) 아래 — 둘 다 눈 얹은 버튼 */}
      <div className="flex flex-col gap-3">
        <button ref={shareBtnRef} type="button" className="btn btn-primary btn-lg btn-snow w-full" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
          <LineIcon name="link" />내 트리 링크 공유하기
        </button>
        {story && (
          // disabled 는 키보드 포커스를 잃게 하므로 aria-disabled 로 두고, 두 번 누르기는 busy 로 막는다
          <button ref={saveBtnRef} type="button" className="btn btn-cream btn-lg btn-snow w-full whitespace-nowrap aria-disabled:opacity-60" onClick={saveImage} aria-disabled={!!shooting}>
            <LineIcon name="camera" />{shooting ? "만드는 중…" : "스토리용 이미지 저장"}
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
            <p className="mt-3 text-center text-xs text-slate-500">{kakaoReady ? "인스타는" : "카카오톡·인스타는"} 휴대폰 공유 화면에서 앱을 골라 주세요</p>
            <button type="button" className="btn btn-light mt-3 w-full !bg-slate-100" onClick={close}>닫기</button>
          </div>
        </div>
      )}

      {/* 찍을 카드: 화면 밖(왼쪽)이라 보이지 않고 가로 스크롤도 생기지 않는다. display:none 이면 찍히지 않는다 */}
      {shooting && createPortal(
        <div inert aria-hidden className="pointer-events-none fixed left-[-9999px] top-0">
          <div ref={storyRef} className="h-[640px] w-[360px]">{shooting}</div>
        </div>,
        document.body,
      )}
      {image && !paused && <ImageDialog image={image} onClose={closeImage} onShared={() => { closeImage(); say("이미지를 공유했어요! 📸"); }} />}
    </div>
  );
}

/** 바로 공유하지 못했을 때: 이미지를 띄워 길게 눌러 저장하게 한다. 공유할 수 있으면 새로 누를 버튼, 인앱이 아니면 내려받기도 준다 */
function ImageDialog({ image, onClose, onShared }: { image: StoryImage; onClose: () => void; onShared: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const [failed, setFailed] = useState(false);
  const [href, setHref] = useState<string | null>(null);
  const shareable = canShareFile(image.file);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCloseRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 인앱 브라우저는 내려받기를 막는 경우가 많아 링크를 보이지 않는다
  useEffect(() => {
    if (IN_APP.test(navigator.userAgent)) return;
    const u = URL.createObjectURL(image.file);
    setHref(u);
    return () => { setTimeout(() => URL.revokeObjectURL(u), 60_000); }; // 내려받는 중에 창을 닫아도 끊기지 않게
  }, [image.file]);

  async function share() {
    setFailed(false);
    const r = await shareFile(image.file);
    if (!dialogRef.current) return; // 그 사이 창을 닫았다
    if (r === "shared") onShared();
    else if (r === "failed") setFailed(true);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div
        ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="story-image-title" aria-describedby="story-image-help" tabIndex={-1} onKeyDown={trapTab}
        className="pop-in flex max-h-full w-full max-w-sm flex-col items-center overflow-y-auto rounded-3xl bg-white px-4 py-4 text-slate-900 outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="story-image-title" className="font-display text-lg">스토리용 이미지</h2>
        <p id="story-image-help" className="mt-1 text-center text-sm">이미지를 <b>길게 눌러 저장</b>한 뒤 스토리에 올려 주세요</p>
        {/* 인앱 WebView 의 길게 누르기 메뉴는 blob: 보다 data: 그림에서 잘 뜬다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.dataUrl} alt="내 트리 스토리용 이미지" className="mt-3 aspect-[9/16] h-[min(56dvh,500px)] w-auto shrink-0 select-auto rounded-xl [-webkit-touch-callout:default]" />
        <p role="status" className={failed ? "mt-2 text-center text-sm text-red-700" : "sr-only"}>
          {failed ? "공유하지 못했어요. 이미지를 길게 눌러 저장해 주세요" : ""}
        </p>
        <div className="mt-3 flex w-full gap-2">
          {shareable && <button type="button" className="btn btn-primary min-w-0 flex-1 whitespace-nowrap !px-2" onClick={share}>공유하기</button>}
          {href && <a href={href} download={image.file.name} className="btn btn-light !bg-slate-100 min-w-0 flex-1 whitespace-nowrap !px-2">내려받기</a>}
          <button type="button" className="btn btn-light !bg-slate-100 min-w-0 flex-1 whitespace-nowrap !px-2" onClick={onClose}>닫기</button>
        </div>
      </div>
    </div>
  );
}
