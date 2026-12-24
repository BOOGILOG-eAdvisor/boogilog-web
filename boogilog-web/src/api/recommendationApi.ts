import { apiRequest, isLiveApi } from "./request";
import type { TrackRecommendationRequest, TrackRecommendationResponse } from "./types/academic";
export async function recommendTracks(input: TrackRecommendationRequest, signal?: AbortSignal): Promise<TrackRecommendationResponse> {
  if (!isLiveApi("track-recommendations")) return { byGrades: [], byCareer: [], seniors: [] };
  const response = await apiRequest<TrackRecommendationResponse>("/recommendations/tracks", { method: "POST", body: JSON.stringify(input), signal });
  if (!response) throw new Error("트랙 추천 응답이 비어 있어요.");
  return response;
}
export async function getCareers(unitId: string, signal?: AbortSignal): Promise<unknown> { return isLiveApi("careers") ? apiRequest<unknown>(`/careers?unitId=${encodeURIComponent(unitId)}`, { signal }) : []; }
export async function suggestCareers(input: unknown, signal?: AbortSignal): Promise<unknown> { return isLiveApi("careers") ? apiRequest<unknown>("/careers/suggestions", { method: "POST", body: JSON.stringify(input), signal }) : { suggestions: [], popular: [] }; }
export async function getPopularCareers(unitId?: string, scope?: "TRACK" | "DEPARTMENT", signal?: AbortSignal): Promise<unknown[]> {
  if (!isLiveApi("careers")) return [];
  const params = new URLSearchParams(); if (unitId) params.set("unitId", unitId); if (scope) params.set("scope", scope);
  const query = params.size ? `?${params}` : "";
  return await apiRequest<unknown[]>(`/careers/popular${query}`, { signal }) ?? [];
}
export async function getRecommendedSeniors(limit = 6, signal?: AbortSignal): Promise<unknown[]> {
  if (!isLiveApi("seniors")) return [];
  return await apiRequest<unknown[]>(`/seniors?limit=${limit}`, { signal }) ?? [];
}
