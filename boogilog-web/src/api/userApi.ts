import { apiRequest, isLiveApi } from "./request";
import type { UserSummaryResponse } from "./types/user";
import { getMiniHomeDirectory } from "./miniHomeApi";

export interface PostAuthorView { id: number; name: string; department: string }

export async function getMe(signal?: AbortSignal): Promise<UserSummaryResponse> {
  if (!isLiveApi("users")) {
    const user = getMiniHomeDirectory()[0];
    if (!user) throw new Error("사용자 Mock 데이터가 비어 있어요.");
    return { id: user.id, nickname: user.name, grade: user.grade, tracks: [], privacy: "HOMEPAGE", profileComplete: false };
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
export async function getPostAuthors(): Promise<PostAuthorView[]> { return getMiniHomeDirectory().map((user) => ({ id: user.id, name: user.name, department: user.department })); }
