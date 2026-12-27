import type { GrantedObjectResponse } from "./types/post.ts";

export function getGrantedObjectNotice(item: GrantedObjectResponse | null | undefined): string | null {
  const label = item?.typeLabel?.trim();
  if (!label) return null;
  const lastCharacter = Array.from(label).at(-1);
  const codePoint = lastCharacter?.codePointAt(0) ?? 0;
  const hasFinalConsonant = codePoint >= 0xac00 && codePoint <= 0xd7a3 && (codePoint - 0xac00) % 28 !== 0;
  return `🎁 ${label}${hasFinalConsonant ? "을" : "를"} 받았어요!`;
}
