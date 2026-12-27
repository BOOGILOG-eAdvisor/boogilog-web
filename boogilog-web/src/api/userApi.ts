import { apiRequest, isLiveApi } from "./request";
import type { UserSummaryResponse } from "./types/user";
import { mapMeDto, type MeDto } from "./contractMappers";
import { getMiniHomeDirectory } from "./miniHomeApi";

export interface PostAuthorView { id: number; name: string; department: string }

export async function getMe(signal?: AbortSignal): Promise<UserSummaryResponse> {
  if (!isLiveApi("users")) {
    const user = getMiniHomeDirectory()[0];
    if (!user) throw new Error("사용자 Mock 데이터가 비어 있어요.");
    return { id: user.id, nickname: user.name, grade: user.grade ?? null, tracks: [], privacy: "HOMEPAGE", profileComplete: false };
  }
  const result = await apiRequest<MeDto>("/me", { signal });
  if (!result) throw new Error("사용자 응답이 비어 있어요.");
  return mapMeDto(result);
}
export interface ProfileRequest { studentNumber: string; admissionYear: number; currentGrade: number; admissionUnitId: string; admissionType?: string | null; desiredCareer?: string | null; interests?: string[] | null; bio?: string | null; avatarKey?: string | null }
export interface ProfileResponse extends ProfileRequest { userId: number; updatedAt: string }
export interface TrackResponse { track1: string | null; track2: string | null }
export interface TrackRequest { track1: string; track2?: string | null }
export interface PrivacyRequest { visibility: "PRIVATE" | "HOMEPAGE" | "FORK"; showStudentNumber?: boolean; showCourseCompletions?: boolean; showProgramPoints?: boolean }
export interface PrivacyResponse extends PrivacyRequest { showStudentNumber: boolean; showCourseCompletions: boolean; showProgramPoints: boolean }
export async function getProfile(signal?: AbortSignal): Promise<ProfileResponse | null> { return isLiveApi("users") ? apiRequest<ProfileResponse>("/me/profile", { signal }) : null; }
export async function updateProfile(input: ProfileRequest, signal?: AbortSignal): Promise<ProfileResponse | ProfileRequest | null> { return isLiveApi("users") ? apiRequest<ProfileResponse>("/me/profile", { method: "PUT", body: JSON.stringify(input), signal }) : input; }
export async function getTracks(signal?: AbortSignal): Promise<TrackResponse | null> { return isLiveApi("users") ? apiRequest<TrackResponse>("/me/tracks", { signal }) : { track1: null, track2: null }; }
export async function updateTracks(input: TrackRequest, signal?: AbortSignal): Promise<TrackResponse | null> { return isLiveApi("users") ? apiRequest<TrackResponse>("/me/tracks", { method: "PUT", body: JSON.stringify(input), signal }) : { track1: input.track1, track2: input.track2 ?? null }; }
export async function getPrivacy(signal?: AbortSignal): Promise<PrivacyResponse | null> { return isLiveApi("users") ? apiRequest<PrivacyResponse>("/me/privacy", { signal }) : { visibility: "HOMEPAGE", showStudentNumber: false, showCourseCompletions: false, showProgramPoints: false }; }
export async function updatePrivacy(input: PrivacyRequest, signal?: AbortSignal): Promise<PrivacyResponse | PrivacyRequest | null> { return isLiveApi("users") ? apiRequest<PrivacyResponse>("/me/privacy", { method: "PUT", body: JSON.stringify(input), signal }) : input; }
export async function getPostAuthors(): Promise<PostAuthorView[]> { return getMiniHomeDirectory().map((user) => ({ id: user.id, name: user.name, department: user.department ?? "" })); }
