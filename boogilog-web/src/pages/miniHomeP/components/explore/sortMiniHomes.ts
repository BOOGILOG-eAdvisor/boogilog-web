import type { MiniHomeUser } from "../../types/miniHome";
import type { MiniHomeSort } from "./MiniHomeFilter";

export function sortMiniHomes(users: MiniHomeUser[], sort: MiniHomeSort): MiniHomeUser[] {
  const sorted = [...users];
  switch (sort) {
    case "followers":
      return sorted.sort((a, b) => b.followerCount - a.followerCount);
    case "visitors":
      return sorted.sort((a, b) => b.totalVisitors - a.totalVisitors);
    case "latest":
      return sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    case "recommended":
    default:
      return sorted.sort((a, b) => b.recommendationScore - a.recommendationScore);
  }
}
