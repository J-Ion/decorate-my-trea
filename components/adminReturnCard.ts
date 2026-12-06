// /admin "교수님 목록"에서 버튼을 누른 카드와 그때의 검색어를 잠깐 기억한다 (spec.md 3장 "교수님 트리 (관리자)").
// 서버 액션이 /admin?tab=list&toast=… 로 보내면 목록이 새로 그려지므로, 돌아와서 그 카드로 스크롤하고 검색어를 되살린다.
// 저장이 막힌 브라우저에서는 아무것도 하지 않는다 (그냥 맨 위에 머문다).
const RETURN_KEY = "admin-return-card";
const RETURN_TTL_MS = 30_000;

/** edited: 정보 수정 폼으로 제출했는지 — 저장해 돌아오면 그 카드의 수정 폼을 접는다 */
export type ReturnCard = { id: string; q: string; edited: boolean };

export function rememberCard(id: string, q: string, edited: boolean) {
  try { sessionStorage.setItem(RETURN_KEY, JSON.stringify({ id, q, edited, at: Date.now() })); } catch {}
}

/** 이동하지 않고 끝난 제출(예: 정보 수정 저장 실패)은 기억을 지운다 — 나중에 엉뚱하게 그 카드로 가지 않게 */
export function forgetCard() {
  try { sessionStorage.removeItem(RETURN_KEY); } catch {}
}

export function takeRememberedCard(): ReturnCard | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    if (!raw) return null;
    const { id, q, edited, at } = JSON.parse(raw) as { id?: unknown; q?: unknown; edited?: unknown; at?: unknown };
    if (typeof id !== "string" || typeof at !== "number" || Date.now() - at >= RETURN_TTL_MS) return null;
    return { id, q: typeof q === "string" ? q : "", edited: edited === true };
  } catch { return null; }
}
