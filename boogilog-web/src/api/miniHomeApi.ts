import { apiRequest, isLiveApi } from "./request";
import { getPost } from "./postApi";
import rawMiniHomes from "./mocks/mini-homes.json";
import rawScenarios from "./mocks/mini-home-scenarios.json";
import type { GuestbookEntry, MiniHomePostSummary, MiniHomeProfile, MiniHomeObjectView, MiniHomeUser, MiniHomeRoomTheme } from "../pages/miniHomeP/types/miniHome";
import { postCategories } from "../pages/miniHomeP/types/post";
import { getProfilePreferences } from "./profilePreferences";

export interface MiniHomePageData {
  userId: number;
  profile: MiniHomeProfile;
  posts: MiniHomePostSummary[];
  guestbook: GuestbookEntry[];
  visitors: number;
  todayVisitors: number;
  follows: number;
  objects: MiniHomeObjectView[];
}
export interface MiniHomeSearch { sort: "likes" | "recent"; keyword?: string; grade?: number | "all"; department?: string }
interface MiniHomeScenario extends Omit<MiniHomePageData, "posts"> { postIds: number[]; pinnedPostIds: number[] }

const themes: MiniHomeRoomTheme[] = ["cozy", "study", "creative", "nature", "night"];
function parseMiniHomeUser(value: unknown): MiniHomeUser {
  if (!value || typeof value !== "object" || !("id" in value) || typeof value.id !== "number" || !Number.isSafeInteger(value.id) ||
    !("name" in value) || typeof value.name !== "string") throw new Error("미니홈피 탐색 Mock 형식이 올바르지 않아요.");
  if (!("studentNumber" in value) || typeof value.studentNumber !== "string" || !("admissionYear" in value) || typeof value.admissionYear !== "number" ||
    !("grade" in value) || ![1, 2, 3, 4].includes(value.grade as number) || !("department" in value) || typeof value.department !== "string" ||
    !("followerCount" in value) || typeof value.followerCount !== "number") throw new Error("미니홈피 탐색 Mock 형식이 올바르지 않아요.");
  if (!("likeCount" in value) || typeof value.likeCount !== "number" || !("totalVisitors" in value) || typeof value.totalVisitors !== "number" ||
    !("recommendationScore" in value) || typeof value.recommendationScore !== "number" || !("createdAt" in value) || typeof value.createdAt !== "string") throw new Error("미니홈피 탐색 Mock 형식이 올바르지 않아요.");
  if (!("room" in value)) throw new Error("미니홈피 방 Mock 형식이 올바르지 않아요.");
  const room = value.room;
  if (!room || typeof room !== "object" || !("theme" in room) || !themes.includes(room.theme as MiniHomeRoomTheme)) throw new Error("미니홈피 방 Mock 형식이 올바르지 않아요.");
  return value as MiniHomeUser;
}

function parseScenario(value: unknown): MiniHomeScenario {
  if (!value || typeof value !== "object" || !("userId" in value) || typeof value.userId !== "number" ||
    !("profile" in value) || !value.profile || typeof value.profile !== "object") throw new Error("미니홈피 시나리오 Mock 형식이 올바르지 않아요.");
  const profile = value.profile;
  if (!("name" in profile) || typeof profile.name !== "string" || !("department" in profile) || typeof profile.department !== "string" ||
    !("studentId" in profile) || typeof profile.studentId !== "string" || !("introduction" in profile) || typeof profile.introduction !== "string") throw new Error("프로필 Mock 형식이 올바르지 않아요.");
  if (!("postIds" in value) || !Array.isArray(value.postIds) || !value.postIds.every((id) => typeof id === "number") ||
    !("pinnedPostIds" in value) || !Array.isArray(value.pinnedPostIds) || !value.pinnedPostIds.every((id) => typeof id === "number") ||
    !("guestbook" in value) || !Array.isArray(value.guestbook) || !("objects" in value) || !Array.isArray(value.objects) ||
    !("visitors" in value) || typeof value.visitors !== "number" || !("todayVisitors" in value) || typeof value.todayVisitors !== "number" ||
    !("follows" in value) || typeof value.follows !== "number") throw new Error("미니홈피 시나리오 Mock 형식이 올바르지 않아요.");
  if (!value.guestbook.every((entry) => entry && typeof entry === "object" && "id" in entry && typeof entry.id === "number" &&
    "writer" in entry && typeof entry.writer === "string" && "content" in entry && typeof entry.content === "string" && "date" in entry && typeof entry.date === "string") ||
    !value.objects.every((item) => item && typeof item === "object" && "id" in item && typeof item.id === "number" && "postId" in item && typeof item.postId === "number")) {
    throw new Error("미니홈피 하위 Mock 형식이 올바르지 않아요.");
  }
  return value as MiniHomeScenario;
}

const miniHomeDirectory = rawMiniHomes.map(parseMiniHomeUser);
const scenarios = rawScenarios.map(parseScenario);
export function getMiniHomeDirectory(): MiniHomeUser[] {
  const preferences = getProfilePreferences();
  return miniHomeDirectory.map((user) => ({ ...user, ...(user.id === 1 && preferences.displayName ? { name: preferences.displayName } : {}), room: { ...user.room } }));
}

function toPostSummary(post: NonNullable<Awaited<ReturnType<typeof getPost>>>, pinnedPostIds: number[]): MiniHomePostSummary {
  return {
    id: post.id, title: post.title, category: postCategories.find((item) => item.value === post.category)?.label ?? post.category,
    date: post.createdAt.slice(0, 10).replaceAll("-", "."), description: post.content, likes: post.likeCount,
    pinned: pinnedPostIds.includes(post.id),
  };
}

/** The composite minihome DTO is not defined in v0.2. Its fixture remains a typed frontend view model. */
export async function getMiniHome(userId: number, signal?: AbortSignal): Promise<MiniHomePageData | null> {
  if (isLiveApi("minihome")) {
    const payload = await apiRequest<unknown>(`/users/${userId}/minihome`, { signal });
    if (payload) throw new Error("미니홈피 응답 DTO를 백엔드와 확인해야 합니다.");
    return null;
  }
  const scenario = scenarios.find((item) => item.userId === userId);
  if (!scenario) return null;
  const preferences = userId === 1 ? getProfilePreferences() : null;
  const profile = preferences ? { ...scenario.profile, ...(preferences.displayName ? { name: preferences.displayName } : {}), ...(preferences.profileImage ? { profileImage: preferences.profileImage } : {}) } : scenario.profile;
  const posts = await Promise.all(scenario.postIds.map((id) => getPost(id, signal)));
  return { ...scenario, profile, posts: posts.filter((post): post is NonNullable<typeof post> => post !== null).map((post) => toPostSummary(post, scenario.pinnedPostIds)) };
}

export async function getUserObjects(userId: number, signal?: AbortSignal): Promise<MiniHomeObjectView[]> {
  if (isLiveApi("objects")) {
    const payload = await apiRequest<unknown>(`/users/${userId}/objects`, { signal });
    if (payload) throw new Error("오브젝트 응답 DTO를 백엔드와 확인해야 합니다.");
    return [];
  }
  return (scenarios.find((item) => item.userId === userId)?.objects ?? []).map((item) => ({ ...item }));
}
export async function updateObjectPost(objectId: number, input: unknown, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("objects") ? apiRequest<unknown>(`/objects/${objectId}/post`, { method: "PATCH", body: JSON.stringify(input), signal }) : null;
}
export async function updateObjectPosition(objectId: number, x: number, y: number, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("objects") ? apiRequest<unknown>(`/objects/${objectId}/position`, { method: "PATCH", body: JSON.stringify({ x, y }), signal }) : null;
}

/** Search text/grade/department stay client-side because v0.2 only names sort, not filter query keys. */
export async function searchMiniHomes(filters: MiniHomeSearch, signal?: AbortSignal): Promise<MiniHomeUser[]> {
  void signal;
  if (isLiveApi("minihome")) {
    const payload = await apiRequest<unknown>(`/minihomes?sort=${filters.sort}`, { signal });
    if (payload) throw new Error("미니홈피 탐색 응답 DTO와 필터 파라미터를 백엔드와 확인해야 합니다.");
    return [];
  }
  const keyword = filters.keyword?.trim().toLocaleLowerCase("ko-KR") ?? "";
  return miniHomeDirectory
    .filter((user) => {
      const cohort = `${String(user.admissionYear).slice(-2)}학번`;
      const textMatches = !keyword || [user.name, user.studentNumber, cohort, user.department].some((item) => item.toLocaleLowerCase("ko-KR").includes(keyword));
      return textMatches && (filters.grade === undefined || filters.grade === "all" || user.grade === filters.grade) &&
        (!filters.department || filters.department === "all" || user.department === filters.department);
    })
    .sort((a, b) => filters.sort === "likes" ? (b.likeCount ?? 0) - (a.likeCount ?? 0) : Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export async function getGuestbook(userId: number, signal?: AbortSignal): Promise<GuestbookEntry[]> {
  void signal;
  return isLiveApi("social") ? [] : (scenarios.find((item) => item.userId === userId)?.guestbook ?? []).map((entry) => ({ ...entry }));
}
export async function addGuestbookEntry(userId: number, input: unknown, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("social") ? apiRequest<unknown>(`/users/${userId}/guestbook`, { method: "POST", body: JSON.stringify(input), signal }) : null;
}
export async function likeMiniHome(userId: number, unlike = false, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("social")) await apiRequest<null>(`/users/${userId}/like`, { method: unlike ? "DELETE" : "POST", signal });
}
export async function likePost(postId: number, unlike = false, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("social")) await apiRequest<null>(`/posts/${postId}/like`, { method: unlike ? "DELETE" : "POST", signal });
}
