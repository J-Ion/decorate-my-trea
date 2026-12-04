// 트리 링크·이미지 공유 (홈 ShareLinkButtons · 트리 화면 ShareButtons 공용, 브라우저 전용)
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

// ── 인스타 스토리 (C7) ──────────────────────────────────────────────
// 트리 화면의 '스토리 저장' 캡처 영역(보고 있는 트리 그대로)을 PNG 파일로 만들어 → 링크 복사 →
// 기기 공유 시트(파일) → 안 되면 이미지 저장. 그림을 따로 그리지 않고 기존 캡처(toPng)만 재사용한다.
// 공유 시트에 파일을 넘길 수 있는지는 navigator.canShare({ files })로 먼저 확인한다 (인앱 WebView는 대개 없다).

export const STORY_GUIDE = "내 트리에 편지를 남겨줘!";
export const STORY_DOWNLOAD_MESSAGE =
  "이미지가 저장되고 링크가 복사됐어요. 인스타 스토리에서 링크 스티커로 붙여넣으세요!";
export const STORY_SHARE_MESSAGE = "링크도 복사했어요! 스토리에 링크 스티커로 붙여넣으면 돼요 ✨";
export const STORY_COPY_FAILED_MESSAGE =
  "이미지는 저장했어요. 링크는 복사하지 못했으니 주소를 길게 눌러 복사해 주세요";
export const STORY_SHARE_COPY_FAILED_MESSAGE =
  "이미지를 공유했어요. 링크는 복사하지 못했으니 스토리에 주소를 직접 붙여넣어 주세요";

/** 공유 시트 결과: shared(넘김) · aborted(사용자가 닫음) · unsupported(파일 공유 불가) */
export type StoryShareResult = "shared" | "aborted" | "unsupported";

/** 스토리 캡처 영역(보고 있는 트리) 노드를 PNG 파일로 만든다 (실패하면 throw) */
export async function createStoryFile(node: HTMLElement, fileName: string): Promise<File> {
  const { toBlob } = await import("html-to-image");
  const blob = await toBlob(node, {
    // 스토리에 올려도 글씨가 깨지지 않게 2배(기존 저장)에서 3배로. 화면 크기가 커도 메모리는 한 장 분량
    pixelRatio: 3,
    cacheBust: true,
    // 장식 그림 하나를 못 불러와도 이미지 전체가 실패하지 않게 한다
    onImageErrorHandler: () => {},
  });
  if (!blob) throw new Error("story_capture_failed");
  return new File([blob], fileName, { type: "image/png" });
}

export function canShareImage(file: File): boolean {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") return false;
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** 기기 공유 시트에 이미지 파일을 넘긴다 (카톡·인스타 스토리 선택은 OS 화면에서) */
export async function shareStoryImage(file: File, title: string, url: string): Promise<StoryShareResult> {
  if (!canShareImage(file)) return "unsupported";
  try {
    await navigator.share({ files: [file], title, text: `${STORY_GUIDE} ${url}` });
    return "shared";
  } catch (e) {
    // 사용자가 공유 시트를 닫음 — 저장으로 이어 간다 (인스타가 목록에 없을 때도 여기로 온다)
    if ((e as Error).name === "AbortError") return "aborted";
    return "unsupported";
  }
}

/** 이미지 저장. 인앱 브라우저에서 <a download>가 막히면 새 탭에 띄워 길게 눌러 저장하게 한다 */
export function downloadImage(file: File): void {
  const objectUrl = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = file.name;
  if ("download" in a) {
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    window.open(objectUrl, "_blank", "noopener");
  }
  // 바로 지우면 다운로드가 끊기는 브라우저가 있어 잠시 뒤 정리한다
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}

/** /t/<slug> → "postech-tree-story-<slug>.png" (slug를 못 찾으면 기본 이름) */
export function storyFileName(url: string): string {
  let slug = "";
  try {
    slug = new URL(url).pathname.split("/").filter(Boolean).pop() ?? "";
  } catch {
    slug = "";
  }
  const safe = slug.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  return `postech-tree-story${safe ? `-${safe}` : ""}.png`;
}
