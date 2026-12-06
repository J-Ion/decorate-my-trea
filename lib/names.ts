/**
 * 이름 뒤에 "님"을 붙인다 (spec.md 4.6 "이름 뒤 님").
 * 교수님·특별 트리(kind !== "user")의 주인 이름은 "OO 교수님"으로 저장하므로, 이미 "님"으로 끝나면 그대로 둔다 — "OO 교수님님" 방지.
 * 학생 트리(kind === "user")는 이름이 무엇이든 그대로 "님"을 붙인다.
 */
export function withNim(name: string, kind: string): string {
  if (kind !== "user" && name.trim().endsWith("님")) return name.trim();
  return `${name}님`;
}
