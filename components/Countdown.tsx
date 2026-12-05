"use client";
import { useEffect, useState } from "react";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    done: ms === 0,
    d: Math.floor(ms / 86_400_000),
    h: Math.floor((ms / 3_600_000) % 24),
    m: Math.floor((ms / 60_000) % 60),
    s: Math.floor((ms / 1000) % 60),
  };
}

// 트리 화면 위쪽 "D-N" (spec.md 4.5)
export default function Countdown({ target }: { target: string }) {
  const t = new Date(target).getTime();
  const [v, setV] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setV(diff(t));
    const id = setInterval(() => setV(diff(t)), 1000);
    return () => clearInterval(id);
  }, [t]);

  if (!v) return <div className="h-6" />;
  // 실제로 열린 화면을 받을 때까지 "곧 열려요". 열리면 TreeView가 "편지 오픈!"으로 바꾼다
  if (v.done) return <span className="font-display">🎁 곧 열려요</span>;
  return <span className="font-display">D-{v.d + (v.h || v.m || v.s ? 1 : 0)}</span>;
}
