// 카카오톡 카드 공유 (C11, spec.md 2.2 · 3장 "내 트리 아래", 브라우저 전용 — SSR 에서 import 해도 안전하다)
// 2026-12-07 공유 창을 없애면서 지금은 어느 화면도 부르지 않는다 (spec.md 3장 "링크 공유"). C11을 하면 카드 공유 버튼을 따로 더한다.
// 버튼을 보여 줄 때 loadKakao() 로 미리 준비하고, 버튼을 누르면 shareKakao() 를 부른다.
// 어떤 실패도 throw 하지 않고 false 를 돌려준다 → 화면은 lib/share.ts 의 shareLink() 로 넘어간다.

// 버전을 올릴 때는 URL 과 integrity 를 함께 바꾼다: https://developers.kakao.com/docs/ko/javascript/download
const SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
const SDK_INTEGRITY = "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";
const LOAD_TIMEOUT_MS = 8000;

type KakaoSdk = {
  init(key: string): void;
  isInitialized(): boolean;
  Share?: { sendScrap(settings: { requestUrl: string }): void }; // init() 뒤에 생긴다
};

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

const KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY?.trim() ?? "";

export const kakaoEnabled: boolean = KEY !== "";

/** SDK 가 이미 와 있으면 한 번만 초기화하고 공유 모듈을 돌려준다. 기다리지 않는다 */
function readyShare(): KakaoSdk["Share"] {
  if (!kakaoEnabled || typeof window === "undefined") return undefined;
  try {
    const kakao = window.Kakao;
    if (!kakao) return undefined;
    if (!kakao.isInitialized()) kakao.init(KEY);
    return kakao.Share;
  } catch {
    return undefined;
  }
}

function insertScript(): Promise<boolean> {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    const finish = (loaded: boolean) => {
      clearTimeout(timer);
      script.onload = script.onerror = null;
      const ok = loaded && !!readyShare();
      if (!ok) script.remove(); // 다음에 공유 창을 열 때 다시 시도할 수 있게
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), LOAD_TIMEOUT_MS);
    script.onload = () => finish(true);
    script.onerror = () => finish(false);
    script.async = true;
    script.integrity = SDK_INTEGRITY;
    script.crossOrigin = "anonymous";
    script.src = SDK_URL;
    document.head.appendChild(script);
  });
}

let loading: Promise<boolean> | null = null;

/** SDK 를 준비한다. 여러 번 불러도 한 번만 받고, 실패했으면 다음 호출에서 다시 받는다 */
export async function loadKakao(): Promise<boolean> {
  if (!kakaoEnabled || typeof window === "undefined") return false;
  if (readyShare()) return true;
  try {
    loading ??= insertScript().finally(() => { loading = null; });
    return await loading;
  } catch {
    return false;
  }
}

/**
 * 트리 페이지의 OG 태그로 카카오톡 카드 공유를 연다.
 * SDK 가 아직 없으면 기다리지 않고 바로 false: 탭한 뒤 오래 기다리면 팝업과 공유 시트가 막힌다.
 * true 는 "SDK 에 공유를 넘겼다"는 뜻이다. sendScrap 은 결과를 돌려주지 않아
 * 팝업 차단, 도메인 미등록, 사용자가 취소한 경우는 알 수 없다.
 */
export async function shareKakao(url: string): Promise<boolean> {
  // sendScrap 앞에 await 를 두지 않는다 (탭한 순간에 바로 불러야 팝업이 열린다)
  const share = readyShare();
  if (!share) return false;
  try {
    share.sendScrap({ requestUrl: url });
    return true;
  } catch {
    return false;
  }
}
