import { apiRequest, isLiveApi } from "./request";
import type { AcademicSummaryResponse, CourseResponse, CourseCompletionResponse, UnitResponse } from "./types";
import { academicSummary } from "../pages/mainPage/data/mockMainPage";
export async function getUnits(signal?: AbortSignal): Promise<UnitResponse[]> { return isLiveApi("units") ? (await apiRequest<UnitResponse[]>("/units", { signal }) ?? []) : []; }
export async function getUnitCurriculum(unitId: string, signal?: AbortSignal): Promise<unknown> { return isLiveApi("units") ? apiRequest<unknown>(`/units/${encodeURIComponent(unitId)}/curriculum`, { signal }) : []; }
export async function searchCourses(keyword = "", semester?: string, signal?: AbortSignal): Promise<CourseResponse[]> {
  // /courses is listed without a merged status in v0.2, so it stays Mock.
  void keyword; void semester; void signal;
  return [];
}
export async function getAcademicSummary(signal?: AbortSignal): Promise<AcademicSummaryResponse> {
  if (!isLiveApi("academic-summary")) return academicSummary as AcademicSummaryResponse;
  const result = await apiRequest<AcademicSummaryResponse>("/me/academic-summary", { signal });
  if (!result) throw new Error("학업 현황 응답이 비어 있어요."); return result;
}
export async function getCourseCompletions(signal?: AbortSignal): Promise<CourseCompletionResponse[]> { return isLiveApi("course-completions") ? (await apiRequest<CourseCompletionResponse[]>("/me/course-completions", { signal }) ?? []) : []; }
export async function addCourseCompletion(courseCode: string, signal?: AbortSignal): Promise<CourseCompletionResponse | null> {
  return isLiveApi("course-completions") ? apiRequest<CourseCompletionResponse>("/me/course-completions", { method: "POST", body: JSON.stringify({ courseCode }), signal }) : null;
}
export async function removeCourseCompletion(id: number, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("course-completions")) await apiRequest<null>(`/me/course-completions/${id}`, { method: "DELETE", signal });
}
export async function getPrograms(keyword = "", category = "", signal?: AbortSignal): Promise<unknown[]> {
  void keyword; void category; void signal;
  // /programs has no merged status in v0.2.
  return [];
}
export async function getProgramCompletions(signal?: AbortSignal): Promise<unknown[]> {
  void signal;
  // /me/program-completions has no merged status in v0.2.
  return [];
}
export async function addProgramCompletion(input: unknown, signal?: AbortSignal): Promise<unknown> {
  void input; void signal;
  return null;
}
