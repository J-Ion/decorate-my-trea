"use client";
import { useEffect, useRef, useState } from "react";
import type { Ornament } from "@/lib/constants";

type Props = {
  orn: Ornament;
  /** 크기·모양 (예: "h-[34px] w-[34px]"). 그림과 이모지 원에 똑같이 붙는다 */
  className?: string;
  /** 이모지로 그릴 때 글자 크기 (예: "text-2xl") */
  emojiClassName?: string;
  /** 그림 대신 이 이모지를 그린다 (우는 장식 이스터에그 등) */
  emoji?: string;
};

/**
 * 장식 아이콘 (C4, spec.md 2.2-4). `findOrnament`가 채운 `img`(`/ornaments/<id>.svg`)가 있으면 그림,
 * 없거나(선택지에서 뺀 장식) 그림을 불러오지 못하면 장식 배경색 원 위에 이모지. 장식 이름은 부모 버튼·글자가 주므로 여기서는 숨긴다.
 */
export default function OrnamentIcon({ orn, className = "", emojiClassName = "", emoji }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // 하이드레이션 전에 이미 실패한 그림은 onError를 놓친다 → 다시 불러 보고, 또 실패하면 onError가 이모지로 바꾼다
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) el.src = el.getAttribute("src") ?? "";
  }, []);
  if (orn.img && !emoji && failedSrc !== orn.img) {
    return (
      // SVG 정적 파일이라 next/image 최적화가 필요 없다
      // eslint-disable-next-line @next/next/no-img-element
      <img ref={imgRef} src={orn.img} onError={() => setFailedSrc(orn.img ?? null)} alt="" aria-hidden draggable={false} decoding="async" className={`block object-contain ${className}`} />
    );
  }
  return (
    <span aria-hidden className={`grid place-items-center rounded-full border-2 border-white/80 shadow-md ${emojiClassName} ${className}`} style={{ background: orn.bg }}>
      {emoji ?? orn.emoji}
    </span>
  );
}
