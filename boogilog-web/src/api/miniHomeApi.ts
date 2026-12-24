import { apiRequest, isLiveApi } from "./request";
import { mockProfile, mockPosts } from "../pages/miniHomeP/data/mockMiniHome";

/** Minihome composite DTO has no field-level schema in v0.2; preserve raw server shape. */
export async function getMiniHome(userId: number, signal?: AbortSignal): Promise<unknown> {
  if (!isLiveApi("minihome")) return { profile: mockProfile, posts: mockPosts };
  return apiRequest<unknown>(`/users/${userId}/minihome`, { signal });
}
export async function getUserObjects(userId: number, signal?: AbortSignal): Promise<unknown> {
  if (!isLiveApi("objects")) return [];
  return apiRequest<unknown>(`/users/${userId}/objects`, { signal });
}
export async function updateObjectPost(objectId: number, input: unknown, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("objects") ? apiRequest<unknown>(`/objects/${objectId}/post`, { method: "PATCH", body: JSON.stringify(input), signal }) : null;
}
export async function updateObjectPosition(objectId: number, x: number, y: number, signal?: AbortSignal): Promise<unknown> {
  return isLiveApi("objects") ? apiRequest<unknown>(`/objects/${objectId}/position`, { method: "PATCH", body: JSON.stringify({ x, y }), signal }) : null;
}
export async function searchMiniHomes(query = "", sort: "likes" | "recent" = "likes", signal?: AbortSignal): Promise<unknown[]> {
  if (!isLiveApi("minihome")) return [];
  const params = new URLSearchParams({ sort }); if (query) params.set("keyword", query);
  return await apiRequest<unknown[]>(`/minihomes?${params}`, { signal }) ?? [];
}
export async function getGuestbook(userId: number, signal?: AbortSignal): Promise<unknown[]> {
  return isLiveApi("social") ? (await apiRequest<unknown[]>(`/users/${userId}/guestbook`, { signal }) ?? []) : [];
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
