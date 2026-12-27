import { apiRequest, isLiveApi } from "./request";
import { getPost } from "./postApi";
import rawMiniHomes from "./mocks/mini-homes.json";
import rawScenarios from "./mocks/mini-home-scenarios.json";
import type { GuestbookEntry, MiniHomePostSummary, MiniHomeProfile, MiniHomeObjectView, MiniHomeUser, MiniHomeRoomTheme } from "../pages/miniHomeP/types/miniHome";
import { postCategories } from "../pages/miniHomeP/types/post";
import { getProfilePreferences } from "./profilePreferences";
import { readMockRoomObjectPositions, saveMockRoomObjectPosition, withMockRoomObjectPosition } from "./mockRoomPositions";
import { mapMinihomeCard, mapPostDto, matchesMinihomeNameAndTrack, type MinihomeCardDto, type PostDto } from "./contractMappers";

export interface MiniHomePageData {
  userId: number;
  profile: MiniHomeProfile;
  posts: MiniHomePostSummary[];
  guestbook: GuestbookEntry[];
  visitors: number;
  todayVisitors: number;
  follows?: number;
  likes?: number;
  roomTheme?: MiniHomeRoomTheme;
  objects: MiniHomeObjectView[];
}
export interface MiniHomeSearch { sort: "likes" | "recent"; keyword?: string; grade?: number | "all"; track?: string }
interface MiniHomeScenario extends Omit<MiniHomePageData, "posts" | "profile"> {
  profile: { name: string; department: string; studentId: string; introduction: string };
  postIds: number[];
  pinnedPostIds: number[];
  track1?: string | null;
  track2?: string | null;
  desiredCareer?: string | null;
  interests?: string[];
  roomTheme?: MiniHomeRoomTheme;
}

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
  const mockPositions = readMockRoomObjectPositions();
  return miniHomeDirectory.map((user) => {
    const scenario = scenarios.find((item) => item.userId === user.id);
    const tracks = user.tracks ?? [scenario?.track1, scenario?.track2].filter((track): track is string => Boolean(track));
    return {
      ...user,
      ...(user.id === 1 && preferences.displayName ? { name: preferences.displayName } : {}),
      tracks,
      ...(user.room ? { room: { ...user.room } } : {}),
      roomObjects: scenario?.objects.map((object) => withMockRoomObjectPosition(object, mockPositions)) ?? [],
    };
  });
}
function toPostSummary(post: NonNullable<Awaited<ReturnType<typeof getPost>>>, pinnedPostIds: number[]): MiniHomePostSummary {
  return {
    id: post.id, title: post.title, category: postCategories.find((item) => item.value === post.category)?.label ?? post.category,
    date: post.createdAt.slice(0, 10).replaceAll("-", "."), description: post.content, ...(post.likeCount !== null && post.likeCount > 0 ? { likes: post.likeCount } : {}),
    pinned: pinnedPostIds.includes(post.id),
  };
}

/** Converts the server composite response into the mini-home page view model. */
export async function getMiniHome(userId: number, signal?: AbortSignal): Promise<MiniHomePageData | null> {
  if (isLiveApi("minihome")) {
    const payload = await apiRequest<{
      owner: { userId: number; displayName: string; classOf: string | null; track1: string | null; track2: string | null; desiredCareer: string | null; interests: string[]; bio: string | null; avatarKey: string | null };
      visits: { today: number; total: number };
      likes: { count: number; likedByMe: boolean };
      pinnedPosts: PostDto[];
      recentPosts: PostDto[];
      objects: MiniHomeObjectView[];
    }>(`/users/${userId}/minihome`, { signal });
    if (!payload) return null;
    const pinnedIds = new Set(payload.pinnedPosts.map((post) => post.id));
    const postsById = new Map([...payload.pinnedPosts, ...payload.recentPosts].map((post) => [post.id, mapPostDto(post)]));
    return {
      userId: payload.owner.userId,
      profile: {
        name: payload.owner.displayName,
        department: "",
        classOf: payload.owner.classOf,
        introduction: payload.owner.bio ?? "",
        tracks: [payload.owner.track1, payload.owner.track2].filter((track): track is string => Boolean(track)),
        desiredCareer: payload.owner.desiredCareer,
        interests: payload.owner.interests ?? [],
      },
      posts: [...postsById.values()].map((post) => ({
        id: post.id, title: post.title, category: post.categoryLabel,
        date: post.createdAt.slice(0, 10).replaceAll("-", "."), description: post.content,
        pinned: pinnedIds.has(post.id),
      })),
      guestbook: [], visitors: payload.visits.total, todayVisitors: payload.visits.today,
      likes: payload.likes.count,
      objects: payload.objects,
    };
  }
  const scenario = scenarios.find((item) => item.userId === userId);
  if (!scenario) return null;
  const preferences = userId === 1 ? getProfilePreferences() : null;
  const rawProfile = preferences ? { ...scenario.profile, ...(preferences.displayName ? { name: preferences.displayName } : {}), ...(preferences.profileImage ? { profileImage: preferences.profileImage } : {}) } : scenario.profile;
  const profile: MiniHomeProfile = {
    name: rawProfile.name,
    department: rawProfile.department,
    classOf: rawProfile.studentId.length >= 4 ? `${rawProfile.studentId.slice(2, 4)}${String.fromCodePoint(0xd559, 0xbc88)}` : null,
    introduction: rawProfile.introduction,
    tracks: [scenario.track1, scenario.track2].filter((track): track is string => Boolean(track)),
    desiredCareer: scenario.desiredCareer ?? null,
    interests: scenario.interests ?? [],
    ...(preferences?.profileImage ? { profileImage: preferences.profileImage } : {}),
  };
  const posts = await Promise.all(scenario.postIds.map((id) => getPost(id, signal)));
  return { ...scenario, profile, roomTheme: scenario.roomTheme, posts: posts.filter((post): post is NonNullable<typeof post> => post !== null).map((post) => toPostSummary(post, scenario.pinnedPostIds)) };
}
export async function getUserObjects(userId: number, signal?: AbortSignal): Promise<MiniHomeObjectView[]> {
  if (isLiveApi("objects")) {
    return await apiRequest<MiniHomeObjectView[]>(`/users/${userId}/objects`, { signal }) ?? [];
  }
  const positions = readMockRoomObjectPositions();
  return (scenarios.find((item) => item.userId === userId)?.objects ?? []).map((item) => withMockRoomObjectPosition(item, positions));
}
export async function updateObjectPost(objectId: number, input: { postId: number }, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("objects") ? apiRequest<unknown>(`/objects/${objectId}/post`, { method: "PATCH", body: JSON.stringify(input), signal }) : null;
}
export async function updateObjectPosition(objectId: number, x: number, y: number, signal?: AbortSignal): Promise<MiniHomeObjectView> {
  const position = { x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)) };
  if (isLiveApi("objects")) {
    const result = await apiRequest<MiniHomeObjectView>(`/objects/${objectId}/position`, { method: "PATCH", body: JSON.stringify(position), signal });
    if (!result) throw new Error("오브젝트 위치 저장 응답이 비어 있습니다.");
    return result;
  }
  const object = scenarios.flatMap((scenario) => scenario.objects).find((item) => item.id === objectId);
  if (!object) throw new Error("오브젝트를 찾을 수 없습니다.");
  const saved = saveMockRoomObjectPosition(objectId, position.x, position.y);
  return { ...object, x: saved.x, y: saved.y };
}

/** Search uses the server track filter and locally matches names and returned track fields. */
export async function searchMiniHomes(filters: MiniHomeSearch, signal?: AbortSignal): Promise<MiniHomeUser[]> {
  if (isLiveApi("minihome")) {
    const params = new URLSearchParams({ sort: filters.sort });
    if (filters.track && filters.track !== "all") params.set("unitId", filters.track);
    const payload = await apiRequest<MinihomeCardDto[]>(`/minihomes?${params}`, { signal });
    return (payload ?? []).map((raw) => {
      const card = mapMinihomeCard(raw);
      return {
        id: card.id,
        name: card.name,
        grade: card.grade,
        tracks: [card.track1, card.track2].filter((track): track is string => Boolean(track)),
        likeCount: card.likeCount,
        totalVisitors: card.totalVisitors,
        createdAt: card.lastPostAt ?? undefined,
      };
    }).filter((user) => {
      return matchesMinihomeNameAndTrack(user.name, user.tracks ?? [], filters.keyword ?? "", filters.track) &&
        (filters.grade === undefined || filters.grade === "all" || user.grade === filters.grade);
    });
  }
  const keyword = filters.keyword?.trim().toLocaleLowerCase("ko-KR") ?? "";
  return getMiniHomeDirectory()
    .filter((user) => {
      return matchesMinihomeNameAndTrack(user.name, user.tracks ?? [], keyword, filters.track) &&
        (filters.grade === undefined || filters.grade === "all" || user.grade === filters.grade);
    })
    .sort((a, b) => filters.sort === "likes" ? (b.likeCount ?? 0) - (a.likeCount ?? 0) : Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""));
}
export async function getGuestbook(userId: number, signal?: AbortSignal): Promise<GuestbookEntry[]> {
  void signal;
  return isLiveApi("social") ? [] : (scenarios.find((item) => item.userId === userId)?.guestbook ?? []).map((entry) => ({ ...entry }));
}
export async function addGuestbookEntry(userId: number, input: unknown, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("social") ? apiRequest<unknown>(`/users/${userId}/guestbook`, { method: "POST", body: JSON.stringify(input), signal }) : null;
}
export async function likeMiniHome(userId: number, unlike = false, signal?: AbortSignal): Promise<{ count: number; likedByMe: boolean } | null> {
  if (isLiveApi("minihome-likes")) return apiRequest<{ count: number; likedByMe: boolean }>(`/users/${userId}/like`, { method: unlike ? "DELETE" : "POST", signal });
  return null;
}
export async function likePost(postId: number, unlike = false, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("social")) await apiRequest<null>(`/posts/${postId}/like`, { method: unlike ? "DELETE" : "POST", signal });
}
