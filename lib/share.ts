// 트리 링크 공유 (홈 ShareLinkButtons · 트리 화면 ShareButtons 공용, 브라우저 전용)
// 공유 시트 → 없거나 실패하면 클립보드 복사. 인앱 WebView 는 둘 다 막혀 있을 수 있어 결과를 돌려준다.
export type ShareResult = "shared" | "aborted" | "copied" | "copy_failed";

export async function copyLink(url: string): Promise<"copied" | "copy_failed"> {
  try {
    if (!navigator.clipboard) return "copy_failed";
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "copy_failed";
  }
}

export async function shareLink(url: string, title: string): Promise<ShareResult> {
  if (navigator.share) {
    try {
      await navigator.share({ title, text: "내 트리에 편지를 달아줘! 🎄", url });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "aborted"; // 사용자가 공유 시트를 닫음
    }
  }
  return copyLink(url);
}

export const COPY_FAILED_MESSAGE = "복사하지 못했어요. 주소를 길게 눌러 복사해 주세요";
