import { request, parseRoadmap } from "../../pages/academicPlan/roadmapApi";
import type { RoadmapCreationMode } from "../../pages/academicPlan/roadmapApi";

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
