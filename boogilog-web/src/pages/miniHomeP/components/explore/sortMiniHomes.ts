import type { MiniHomeUser } from "../../types/miniHome";
import type { MiniHomeSort } from "./MiniHomeFilter";

export function sortMiniHomes(users: MiniHomeUser[], sort: MiniHomeSort): MiniHomeUser[] {
  const sorted = [...users];
  switch (sort) {
    case "recent":
      return sorted.sort((a, b) => Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""));
    default:
      return sorted.sort((a, b) => (b.likeCount ?? 0) - (a.likeCount ?? 0));
  }
}
