// 12/7(배포일) → 12/25 진행도. 전구는 12/7에 0개로 시작해 12/24에 24개가 다 켜진다 (spec.md 4.2).
export const TOTAL_BULBS = 24;
// 공개 며칠 전부터 시작하는지. 공개가 12/25 0시면 12/7 0시
export const LIGHTS_FROM_DAYS = 18;
const DAY = 86_400_000;

export type Season = {
  progress: number; // 0 ~ 1
  bulbsOn: number; // 0 ~ 24
  daysLeft: number; // 공개까지 남은 일수(올림)
  revealed: boolean;
  started: boolean; // 12/7 이 지났는지
};

export function getSeason(now: number, revealAt: Date, forcedDaysLeft?: number | null): Season {
  const end = revealAt.getTime();
  const start = end - LIGHTS_FROM_DAYS * DAY;
  const t = forcedDaysLeft != null ? end - forcedDaysLeft * DAY : now;
  const revealed = t >= end;
  const progress = Math.min(1, Math.max(0, (t - start) / (end - start)));
  const daysLeft = Math.max(0, Math.ceil((end - t) / DAY));
  // 12/7 = 0일째 0개, 12/24 = 17일째 24개. 그 사이는 하루 1~2개씩 고르게 (24 / 17)
  const day = Math.floor((t - start) / DAY);
  const lastDay = LIGHTS_FROM_DAYS - 1;
  const bulbsOn = revealed ? TOTAL_BULBS : t < start ? 0 : Math.min(TOTAL_BULBS, Math.round((day * TOTAL_BULBS) / lastDay));
  return { progress, bulbsOn, daysLeft, revealed, started: t >= start };
}
/** ?dday=N 미리보기 — 개발/데모 모드에서만 허용 */
export function parseForcedDday(raw: string | undefined, allow: boolean): number | null {
  if (!allow || raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 60 ? n : null;
}
