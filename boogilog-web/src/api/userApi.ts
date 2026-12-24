import { apiRequest, isLiveApi } from "./request";
import type { UserSummaryResponse } from "./types/user";
import { mockUsers } from "../pages/miniHomeP/data/mockUsers";

export async function getMe(signal?: AbortSignal): Promise<UserSummaryResponse> {
  if (!isLiveApi("users")) {
    const user = mockUsers[0];
    return { id: user.id, nickname: user.name, grade: 2, tracks: [], privacy: "HOMEPAGE", profileComplete: false };
  }
  const result = await apiRequest<UserSummaryResponse>("/me", { signal });
  if (!result) throw new Error("사용자 응답이 비어 있어요.");
  return result;
}
export async function getProfile(signal?: AbortSignal): Promise<unknown> { return isLiveApi("users") ? apiRequest<unknown>("/me/profile", { signal }) : null; }
export async function updateProfile(input: unknown, signal?: AbortSignal): Promise<unknown> { return isLiveApi("users") ? apiRequest<unknown>("/me/profile", { method: "PUT", body: JSON.stringify(input), signal }) : input; }
export async function getTracks(signal?: AbortSignal): Promise<unknown> { return isLiveApi("users") ? apiRequest<unknown>("/me/tracks", { signal }) : []; }
export async function updateTracks(input: unknown, signal?: AbortSignal): Promise<unknown> { return isLiveApi("users") ? apiRequest<unknown>("/me/tracks", { method: "PUT", body: JSON.stringify(input), signal }) : input; }
export async function getPrivacy(signal?: AbortSignal): Promise<unknown> { return isLiveApi("users") ? apiRequest<unknown>("/me/privacy", { signal }) : { privacy: "HOMEPAGE" }; }
export async function updatePrivacy(input: unknown, signal?: AbortSignal): Promise<unknown> { return isLiveApi("users") ? apiRequest<unknown>("/me/privacy", { method: "PUT", body: JSON.stringify(input), signal }) : input; }
