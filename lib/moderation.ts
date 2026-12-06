// 아주 기본적인 금칙어 필터. 운영하면서 추가하세요.
// 부분 문자열로 찾으므로 흔한 표현에 들어가는 말(예: "죽어" → "보고 싶어 죽어")은 넣지 않는다. 그런 편지는 신고로 처리
const BANNED = ["시발", "씨발", "ㅅㅂ", "병신", "ㅂㅅ", "좆", "개새", "지랄"];

export function hasBannedWord(text: string): boolean {
  const t = text.replace(/\s+/g, "").toLowerCase();
  return BANNED.some((w) => t.includes(w));
}
