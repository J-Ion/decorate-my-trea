"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { COPY_FAILED_MESSAGE, shareLink } from "@/lib/share";

export default function ShareButtons({ url, title, captureRef }: { url: string; title: string; captureRef?: RefObject<HTMLElement | null> }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = (m: string) => {
    clearTimeout(timer.current);
    setMsg(m);
    timer.current = setTimeout(() => setMsg(null), m === COPY_FAILED_MESSAGE ? 4000 : 2000);
  };

  async function share() {
    // 공유 시트를 닫으면(AbortError) 복사로 넘어가지 않고, 복사가 막힌 인앱 WebView 에서는 안내를 띄운다
    const r = await shareLink(url, title);
    if (r === "copied") say("링크를 복사했어요! 인스타 스토리 링크 스티커에 붙여넣어 주세요 🔗");
    else if (r === "copy_failed") say(COPY_FAILED_MESSAGE);
  }

  async function saveImage() {
    if (!captureRef?.current) return;
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(captureRef.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "my-christmas-tree.png";
      a.click();
      say("이미지를 저장했어요! 스토리에 올려보세요 📸");
    } catch {
      say("이미지 저장에 실패했어요. 화면을 캡처해주세요!");
    }
  }

  return (
    <div className="relative flex w-full flex-col gap-2">
      <button type="button" className="btn btn-primary w-full" onClick={share}><span aria-hidden>🔗</span> 내 트리 링크 공유하기</button>
      {captureRef && <button type="button" className="btn btn-light w-full" onClick={saveImage}><span aria-hidden>📸</span> 스토리용 이미지 저장</button>}
      <p role="status" className={msg ? "pop-in text-center text-sm" : "sr-only"}>{msg ?? ""}</p>
    </div>
  );
}
