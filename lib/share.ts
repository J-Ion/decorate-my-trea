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

// ── 스토리 이미지 (C7, 트리 화면 ShareButtons 전용) ──────────────────────────

/** 파일 공유 결과. failed: 지원 안 함·탭 권한 만료(NotAllowedError)·그 밖의 실패 → 이미지를 띄워 직접 저장하게 한다 */
export type ShareFileResult = "shared" | "aborted" | "failed";

export function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === "function" && !!navigator.canShare?.({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareFile(file: File): Promise<ShareFileResult> {
  if (!canShareFile(file)) return "failed";
  try {
    // 글·주소를 같이 넘기면 이미지를 빼고 받는 앱이 있어 파일만 넘긴다
    await navigator.share({ files: [file] });
    return "shared";
  } catch (e) {
    return (e as Error | undefined)?.name === "AbortError" ? "aborted" : "failed";
  }
}

const SCALE = 3; // 360×640 → 1080×1920

export type StoryImage = { dataUrl: string; file: File };

/** 정해진 시간 안에 안 끝나면 실패로 본다 (그림·글꼴·캡처 어느 단계도 버튼을 영영 막지 않게) */
function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), ms); });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

/** 그림이 모두 그려질 준비가 될 때까지 기다린다. 못 불러온 그림은 빼고 진행한다 */
async function imagesReady(node: HTMLElement) {
  await Promise.allSettled(Array.from(node.querySelectorAll("img"), (img) => {
    img.loading = "eager"; // 화면 밖이라 lazy 그림은 스스로 불러오지 않는다
    return img.decode();
  }));
}

/**
 * 카드의 그림을 모두 data: 주소로 바꿔 끼운다. html-to-image 는 한 번 못 받은 주소를 새로고침 전까지 빈 그림으로 기억하므로,
 * 직접 받아 넘겨야 다시 눌렀을 때 복구된다. SVG 는 찍을 크기(3배)의 PNG 로 바꾼다. WebKit(iOS)은 SVG 안의 필터(장식의 글리터)를 확대 전 크기로 그려 흐려진다.
 * 저장할 때만 잠깐 그린 카드라 원래 src 로 되돌리지 않는다. 실패한 그림은 SVG 그대로 둔다.
 */
async function inlineImages(node: HTMLElement) {
  const made = new Map<string, Promise<string>>(); // 같은 장식이 여러 개면 한 번만
  const draw = async (src: string, width: number) => {
    const res = await fetch(src, { cache: "force-cache" });
    if (!res.ok) throw new Error(`${res.status}`);
    const doc = new DOMParser().parseFromString(await res.text(), "image/svg+xml");
    const box = doc.documentElement.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
    if (!box || !(box[2] > 0) || !(box[3] > 0)) throw new Error("viewBox");
    const height = Math.round((width * box[3]) / box[2]);
    doc.documentElement.setAttribute("width", String(width));
    doc.documentElement.setAttribute("height", String(height));
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(doc))}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL();
  };
  await Promise.allSettled(Array.from(node.querySelectorAll("img"), async (img) => {
    const src = img.currentSrc || img.src;
    const width = Math.round(img.offsetWidth * SCALE);
    if (!src || src.startsWith("data:") || !img.complete || !width) return;
    const svg = /\.svg(\?|$)/.test(src);
    const key = svg ? `${width} ${src}` : src;
    if (!made.has(key)) made.set(key, svg ? draw(src, width) : fetchDataUrl(src));
    img.src = await made.get(key)!;
    await img.decode();
  }));
}

const familyName = (s: string) => s.trim().replace(/^["']|["']$/g, "");

/** unicode-range 가 글자 중 하나라도 담는지. 범위가 없으면 모든 글자 */
function coversText(cssText: string, text: string) {
  const range = /unicode-range:\s*([^;}]+)/i.exec(cssText)?.[1];
  if (!range) return true;
  const spans = range.split(",").map((r) => {
    const [a, b = a] = r.trim().replace(/^U\+/i, "").split("-");
    return [parseInt(a.replace(/\?/g, "0"), 16), parseInt(b.replace(/\?/g, "F"), 16)];
  });
  return Array.from(text).some((ch) => {
    const c = ch.codePointAt(0)!;
    return spans.some(([from, to]) => c >= from && c <= to);
  });
}

async function fetchDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * 카드에 쓴 글자가 들어 있는 글꼴 조각만 불러와 CSS에 담는다.
 * 한글 글꼴은 unicode-range 로 백 개 넘게 나뉘어 있어, html-to-image 기본 동작은 그 전부를 받아 이미지에 넣는다
 * (수 MB, 휴대폰에서 느리고 메모리가 모자랄 수 있다).
 */
async function storyFontCss(node: HTMLElement): Promise<string> {
  const textByFamily = new Map<string, string>();
  const loads: Promise<unknown>[] = [];
  for (const el of node.querySelectorAll<HTMLElement>("*")) {
    const text = Array.from(el.childNodes, (n) => (n.nodeType === Node.TEXT_NODE ? n.nodeValue ?? "" : "")).join("");
    if (!text.trim()) continue;
    const { fontFamily, fontSize } = getComputedStyle(el);
    loads.push(document.fonts.load(`${fontSize} ${fontFamily}`, text));
    for (const f of fontFamily.split(",").map(familyName)) textByFamily.set(f, (textByFamily.get(f) ?? "") + text);
  }
  await Promise.allSettled(loads);
  await document.fonts.ready;

  const faces: Promise<string>[] = [];
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; } // 다른 출처의 CSS
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const text = textByFamily.get(familyName(rule.style.getPropertyValue("font-family")));
      if (!text || !coversText(rule.cssText, text)) continue;
      const url = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(rule.cssText)?.[1];
      faces.push(!url ? Promise.resolve(rule.cssText)
        : fetchDataUrl(new URL(url, sheet.href ?? location.href).href).then((d) => rule.cssText.replace(url, d)));
    }
  }
  const done = await Promise.allSettled(faces);
  return done.map((r) => (r.status === "fulfilled" ? r.value : "")).join("\n");
}

function pngFile(dataUrl: string, name: string): File {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type: "image/png" });
}

const BLANK_IMAGE = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** 화면 밖에 그려 둔 스토리 카드(360×640)를 1080×1920 PNG 로 만든다. 늦어도 약 40초 안에 끝나거나 실패한다 */
export async function makeStoryImage(node: HTMLElement): Promise<StoryImage> {
  const { toPng } = await withTimeout(import("html-to-image"), 8000);
  const [fonts] = await Promise.allSettled([
    withTimeout(storyFontCss(node), 6000),
    withTimeout(imagesReady(node), 6000),
  ]);
  await withTimeout(inlineImages(node), 5000).catch(() => {});
  // 나무는 CSS 배경(TreeScene 의 Layer)이라 아래 <img> 검사에 걸리지 않는다. 미리 받아 보고 못 받으면 저장하지 않는다
  for (const el of node.querySelectorAll<HTMLElement>("[style*='/tree/tree-']")) {
    const url = /url\(\s*["']?([^"')]+)/.exec(el.style.backgroundImage)?.[1];
    if (!url) continue;
    const res = await withTimeout(fetch(url, { cache: "force-cache" }), 6000).catch(() => null);
    if (!res?.ok) throw new Error("tree image");
  }
  for (const img of node.querySelectorAll("img")) {
    if (img.src.startsWith("data:")) continue;
    if (img.src.includes("/tree/tree-")) throw new Error("tree image"); // 나무가 빠진 이미지는 저장하지 않는다
    if (img.complete && !img.naturalWidth) img.src = BLANK_IMAGE; // 그 밖의 못 받은 그림은 빼고 찍되, html-to-image 가 실패로 기억하지 않게 한다
  }
  // 새 WebKit 은 corner-*-shape 를 같이 복사하면 border-radius 를 잃는다 (둥근 전구가 네모로 찍힘)
  const styleProps = Array.from(getComputedStyle(document.documentElement)).filter((name) => !name.startsWith("corner-"));
  const shoot = () => toPng(node, {
    // pixelRatio: 3 과 같은 1080×1920. WebKit(iOS)은 다 그린 그림을 늘리면 빛 번짐이 어긋나고 장식이 흐려져서, 처음부터 3배로 그린다
    pixelRatio: 1,
    width: 360 * SCALE,
    height: 640 * SCALE,
    style: { zoom: String(SCALE), width: "360px", height: "640px" },
    includeStyleProperties: styleProps,
    fontEmbedCSS: fonts.status === "fulfilled" ? fonts.value : "", // 글꼴을 못 담아도 기본 글꼴로 만든다
    filter: (n) => !(n instanceof HTMLImageElement && !n.complete), // 끝내 응답이 없는 그림은 빼고 찍는다
    fetchRequestInit: { cache: "force-cache" }, // 방금 화면에 그린 그림이라 다시 받지 않는다
    imagePlaceholder: BLANK_IMAGE, // 그림 하나를 못 불러와도 저장 전체가 실패하지 않게 한다
    onImageErrorHandler: () => {},
  });
  // iOS Safari 는 첫 캡처에서 그림이 빠질 수 있어 두 번 찍고 나중 것을 쓴다. 두 번째가 실패하면 첫 번째라도 쓴다
  const first = await withTimeout(shoot(), 12000);
  const dataUrl = await withTimeout(shoot(), 8000).catch(() => first);
  return { dataUrl, file: pngFile(dataUrl, "my-christmas-tree.png") };
}
