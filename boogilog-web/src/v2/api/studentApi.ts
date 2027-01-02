import { request, parseRoadmap } from "../../pages/academicPlan/roadmapApi";
import type { RoadmapCreationMode } from "../../pages/academicPlan/roadmapApi";
import { apiBaseUrl } from "../../pages/auth/authApi";

export type Me = { userId: number; displayName: string | null; profileCompleted: boolean; currentGrade: number | null };
export type Profile = { studentNumber: string; admissionYear: number; currentGrade: number; admissionUnitId: string; admissionType: string | null; desiredCareer: string; interests: string[]; bio: string | null; avatarKey: string | null };
export type Tracks = { track1: string | null; track2: string | null };
export type Completion = { id: number; courseCode: string; name: string; academicYear: number; semester: number; category: string; credits: number; grade: string | null; status: "COMPLETED" | "IN_PROGRESS" | "FAILED" };
export type CompletionInput = { courseCode: string; courseName?: string; academicYear: number; semester: number; category?: string | null; credits?: number | null; grade?: string | null; status: Completion["status"] };
export type RoadmapListItem = { id: number; title: string; isPrimary: boolean };

export const getMe = () => request("/me") as Promise<Me>;
export const getProfile = () => request("/me/profile") as Promise<Profile>;
export const getTracks = () => request("/me/tracks") as Promise<Tracks>;
export const saveProfile = (profile: Profile) => request("/me/profile", { method: "PUT", body: JSON.stringify(profile) });
export const saveTracks = (tracks: Tracks) => request("/me/tracks", { method: "PUT", body: JSON.stringify(tracks) });
export const getCompletions = () => request("/me/course-completions") as Promise<Completion[]>;
export const addCompletion = (input: CompletionInput) => request("/me/course-completions", { method: "POST", body: JSON.stringify(input) });
export const deleteCompletion = (id: number) => request(`/me/course-completions/${id}`, { method: "DELETE" });
export const listRoadmaps = () => request("/me/roadmaps") as Promise<RoadmapListItem[]>;
export async function createV2Roadmap(title: string, mode: RoadmapCreationMode, creditsPerSemester = 18) {
  return parseRoadmap(await request("/me/roadmaps", { method: "POST", body: JSON.stringify({ title, mode, creditsPerSemester }) }));
}
export const updateRoadmap = (id: number, patch: { title?: string; isPrimary?: boolean }) => request(`/roadmaps/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
export const deleteRoadmap = (id: number) => request(`/roadmaps/${id}`, { method: "DELETE" });
export const errorMessage = (e: unknown) => e instanceof Error ? e.message : String(e);
export type Privacy = { visibility: "PRIVATE"|"HOMEPAGE"|"FORK"; showStudentNumber:boolean; showCourseCompletions:boolean; showProgramPoints:boolean };
export const getPrivacy = () => request("/me/privacy") as Promise<Privacy>;
export const savePrivacy = (privacy:Privacy) => request("/me/privacy",{method:"PUT",body:JSON.stringify(privacy)});

// ---- 비교과·게시글·로드맵 블록 (비교과/공모전/자격증/포트폴리오 화면) ----
export type Program = { programId: string; name: string; category: string; activityType: string | null; period: string | null; points: string | null; minPoints: number | null; maxPoints: number | null; note: string | null };
export type ProgramCompletion = { id: number; programId: string | null; name: string; academicYear: number; semester: number; points: number; completionDate: string | null };
export type Post = { id: number; category: "CLASS" | "HACKATHON" | "CONTEST" | "CERTIFICATE" | "EXTRACURRICULAR" | "PROJECT" | "ETC"; categoryLabel: string; title: string; content: string | null; achieved: boolean; myRole: string | null; resultUrl: string | null; learned: string | null; aiSummary: string | null; createdAt: string };
export type NewBlock = { blockType: "EXTRACURRICULAR" | "ACADEMIC_SYSTEM"; title: string; programId?: string; points?: number | null; note?: string };

const programPageSize = 100; // 서버 최댓값
/** 비교과 목록은 로그인 없이도 볼 수 있어요. 여러 페이지를 끝까지 모아서 돌려줘요. */
export async function fetchPrograms(category = "", signal?: AbortSignal): Promise<Program[]> {
  const all: Program[] = [];
  for (let page = 0; ; page++) {
    const params = new URLSearchParams({ page: String(page), size: String(programPageSize) });
    if (category) params.set("category", category);
    const response = await fetch(`${apiBaseUrl}/programs?${params}`, { signal, headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) throw new Error(`비교과 목록을 불러오지 못했어요. (${response.status})`);
    const items: unknown = await response.json();
    if (!Array.isArray(items)) throw new Error("비교과 목록 응답 형식이 올바르지 않아요.");
    all.push(...items as Program[]);
    if (items.length < programPageSize) return all;
  }
}
export const getProgramCompletions = () => request("/me/program-completions") as Promise<ProgramCompletion[]>;
export const getPosts = (userId: number) => request(`/users/${userId}/posts`) as Promise<Post[]>;
/** semester는 0(1학년 1학기)부터 7(4학년 2학기)까지. */
export const addBlock = (roadmapId: number, semester: number, block: NewBlock) => request(`/roadmaps/${roadmapId}/blocks`, { method: "POST", body: JSON.stringify({ ...block, year: Math.floor(semester / 2) + 1, semester: semester % 2 + 1, status: "PLANNED" }) });
export const updateBlockStatus = (blockId: number, status: "COMPLETED" | "IN_PROGRESS" | "PLANNED") => request(`/roadmap-blocks/${blockId}`, { method: "PATCH", body: JSON.stringify({ status }) });
export const deleteBlock = (blockId: number) => request(`/roadmap-blocks/${blockId}`, { method: "DELETE" });
