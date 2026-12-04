/**
 * 버튼 왼쪽에 붙는 선 아이콘 (내 트리 버튼 셋 — spec.md 3장). 색은 글자색(currentColor)을 따른다.
 * 장식이라 화면 낭독기에서는 숨기고, 버튼 이름은 글자로 읽힌다.
 */
const PATHS = {
  // 연필: 내 트리 수정하기
  edit: <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></>,
  // 링크 고리: 내 트리 링크 공유하기
  link: <><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></>,
  // 카메라: 스토리용 이미지 저장
  camera: <><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.4" /></>,
};

export type LineIconName = keyof typeof PATHS;

export default function LineIcon({ name, className = "" }: { name: LineIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" className={`shrink-0 ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
}
