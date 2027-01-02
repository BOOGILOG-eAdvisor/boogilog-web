import { isRoadmapId, nextRoadmapBlockId } from "./planData";
import schoolData from "./schoolData.json";
import type { PlanCourse } from "./planData";
import { apiBaseUrl, liveApi, getAuthToken, clearAuthToken } from "../auth/authApi";

export type RoadmapPlan = PlanCourse[][];
export type CourseOption = { code: string; name: string; credits: number | null; category: string | null };
export type SuggestedCourse = CourseOption & { track: string | null; reason: string; semesters: number[] };
export type CourseSuggestions = { remainingCredits: number | null; freeCredits: number | null; message: string; courses: SuggestedCourse[] };
export type RoadmapDetail = { id: number; userId: number; title: string; isPrimary: boolean; postgradPlan?: string; shortfalls?: unknown; plan: RoadmapPlan };
export type RoadmapCreationMode = "RECOMMENDED" | "EMPTY";
export type CreditCategory = { name: string; earned: number; required: number | null; remaining: number | null };
// 성적이 아직 없으면 gpa, 졸업요건 자료가 없으면 required 값이 null로 온다.
export type AcademicSummary = { requiredCredits: number | null; earnedCredits: number; appliedCredits: number; gpa: number | null; maxGpa: number; recognizedTotal: number; requiredExtracurricularPoints: number | null; creditCategories?: CreditCategory[]; missingRequiredCourses: { name: string; courseCode: string; track: string }[] };
export const liveRoadmap = liveApi;

export async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  headers.delete("X-User-Id");
  const token = getAuthToken();
  // 학과·트랙 목록처럼 공개된 정보는 로그인 없이도 받는다 (로그인이 필요한 건 서버가 401 로 알려 줌)
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers, cache: "no-store" });
  if (!response.ok) {
    if (response.status === 401) {
      if (!token) throw new Error("로그인이 필요해요. 로그인 화면에서 다시 로그인해 주세요.");
      if (getAuthToken() === token) {
        clearAuthToken();
        window.dispatchEvent(new Event("boogilog-auth-expired"));
      }
      throw new Error("로그인 인증이 만료되었거나 유효하지 않아요. 다시 로그인해 주세요.");
    }
    const error = await response.json().catch(() => null);
    throw new Error(typeof error?.message === "string" ? error.message : `API 요청 실패 (${response.status})`);
  }
  if (response.status === 204) return null;
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}

// API v0.2: 학기 목록은 일부만 반환될 수 있으므로 빈 학기도 채운다.
export function parseRoadmap(payload: unknown): RoadmapDetail {
  if (!payload || typeof payload !== "object" || !("id" in payload) || !isRoadmapId(payload.id) ||
    !("userId" in payload) || !isRoadmapId(payload.userId) ||
    !("title" in payload) || typeof payload.title !== "string" || !("isPrimary" in payload) ||
    typeof payload.isPrimary !== "boolean" || !("semesters" in payload) || !Array.isArray(payload.semesters)) {
    throw new Error("로드맵 상세 응답 형식이 올바르지 않아요.");
  }
  const plan: RoadmapPlan = Array.from({ length: 8 }, () => []);
  const terms = new Set<number>(), ids = new Set<number>();
  for (const term of payload.semesters) {
    if (!term || !Number.isInteger(term.year) || term.year < 1 || term.year > 4 ||
      ![1, 2].includes(term.semester) || !Array.isArray(term.blocks)) throw new Error("학기 데이터 형식이 올바르지 않아요.");
    const index = (term.year - 1) * 2 + term.semester - 1;
    if (terms.has(index)) throw new Error("중복 학기가 있어요.");
    terms.add(index);
    for (const block of term.blocks) {
      if (!block || !isRoadmapId(block.id) || ids.has(block.id) || typeof block.title !== "string" ||
        !["COURSE", "EXTRACURRICULAR", "ACADEMIC_SYSTEM", "EMPTY"].includes(block.blockType) ||
        !["COMPLETED", "IN_PROGRESS", "PLANNED"].includes(block.status) ||
        (block.blockType === "COURSE" && block.courseCode != null && typeof block.courseCode !== "string") ||
        (block.credits != null && (typeof block.credits !== "number" || !Number.isFinite(block.credits) || block.credits < 0))) {
        throw new Error("로드맵 블록 응답 형식이 올바르지 않아요.");
      }
      ids.add(block.id);
      plan[index].push({ id: block.id, name: block.title, blockType: block.blockType,
        status: block.status, code: block.courseCode ?? undefined, category: block.category, credits: block.credits ?? null,
        trackLabel: typeof block.trackLabel === "string" ? block.trackLabel : null,
        reason: block.reason, note: block.note,
        programId: typeof block.programId === "string" ? block.programId : null, points: typeof block.points === "number" ? block.points : null });
    }
  }
  return { id: payload.id, userId: payload.userId, title: payload.title, isPrimary: payload.isPrimary,
    postgradPlan: "postgradPlan" in payload && typeof payload.postgradPlan === "string" ? payload.postgradPlan : undefined,
    shortfalls: "shortfalls" in payload ? payload.shortfalls : undefined, plan };
}

export async function fetchRoadmap(unitId: string, signal: AbortSignal): Promise<RoadmapDetail | null> {
  if (liveRoadmap) {
    const list = await request("/me/roadmaps", { signal });
    if (!Array.isArray(list) || !list.every(item => item && isRoadmapId(item.id))) throw new Error("로드맵 목록 응답 형식이 올바르지 않아요.");
    const primary = list.find(item => item.isPrimary === true) ?? list[0];
    return primary ? fetchRoadmapDetail(primary.id, signal) : null;
  }
  const response = await fetch(`${import.meta.env.BASE_URL}mock/roadmap.json`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`Mock 로드맵 조회 실패 (${response.status})`);
  const detail = parseRoadmap(await response.json());
  // 서버 없이도 실제 학교 교육과정의 과목명과 코드를 사용한다.
  // 학기당 대표 과목을 최대 3개 선택한 시연용 계획이며 공식 자동 배치 결과가 아니다.
  detail.plan = detail.plan.map(term => term.filter(block => block.blockType !== "COURSE"));
  const used = new Set<string>();
  for (let index = 0; index < 8; index++) {
    const courses = schoolData.courses.filter(course => course.unitId === unitId && course.year === Math.floor(index / 2) + 1 && course.semester === index % 2 + 1)
      .sort((a, b) => Number(b.category === "전필" || b.category === "전기") - Number(a.category === "전필" || a.category === "전기"));
    let count = 0;
    for (const course of courses) {
      if (count >= 3 || used.has(course.code)) continue;
      used.add(course.code); count++;
      detail.plan[index].push({ id: nextRoadmapBlockId(detail.plan), name: course.name, code: course.code, credits: course.credits, category: course.category, blockType: "COURSE", status: "PLANNED" });
    }
  }
  return detail;
}

export async function fetchRoadmapDetail(id: number, signal?: AbortSignal) {
  return parseRoadmap(await request(`/roadmaps/${id}`, { signal }));
}

// v0.2에는 검사 응답의 세부 JSON 구조가 정의되어 있지 않아 원본 응답을 보존한다.
export async function fetchRoadmapCheck(id: number, signal?: AbortSignal): Promise<unknown> {
  if (!isRoadmapId(id)) throw new Error("로드맵 ID 형식이 올바르지 않아요.");
  return request(`/roadmaps/${id}/check`, { signal });
}

export const courseSearchPageSize = 50;

function isNullableCredits(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0);
}

export function parseCourseOption(course: unknown): CourseOption {
  if (!course || typeof course !== "object") throw new Error("과목 검색 응답 형식이 올바르지 않아요.");
  const item = course as Record<string, unknown>;
  const code = item.courseCode ?? item.code;
  const name = item.name ?? item.courseName ?? item.title;
  const credits = item.credits;
  const category = item.category === undefined ? item.completionType ?? item.courseType ?? null : item.category;
  if (typeof code !== "string" || typeof name !== "string" || !isNullableCredits(credits) || (category !== null && typeof category !== "string")) {
    throw new Error("과목 검색 응답 형식이 올바르지 않아요.");
  }
  return { code, name, credits, category };
}

export async function fetchCourses(signal: AbortSignal, keyword = "", page = 0): Promise<CourseOption[]> {
  const params = new URLSearchParams({ keyword: keyword.trim(), page: String(page), size: String(courseSearchPageSize) });
  const data = await request(`/courses?${params}`, { signal });
  if (!Array.isArray(data)) throw new Error("과목 목록 응답 형식이 올바르지 않아요.");
  return data.map(parseCourseOption);
}

export async function fetchCourseSuggestions(id: number, keyword: string, signal: AbortSignal): Promise<CourseSuggestions> {
  const query = keyword.trim() ? `?${new URLSearchParams({ keyword: keyword.trim() })}` : "";
  const data = await request(`/roadmaps/${id}/course-suggestions${query}`, { signal });
  if (!data || typeof data !== "object") throw new Error("추천 과목 응답 형식이 올바르지 않아요.");
  const result = data as Record<string, unknown>;
  if (!isNullableCredits(result.remainingCredits) || !isNullableCredits(result.freeCredits) || typeof result.message !== "string" || !Array.isArray(result.courses)) {
    throw new Error("추천 과목 응답 형식이 올바르지 않아요.");
  }
  const courses = result.courses.map(course => {
    const option = parseCourseOption(course);
    if (typeof course.reason !== "string" || !Array.isArray(course.semesters) || !course.semesters.every((semester: unknown) => semester === 1 || semester === 2)) {
      throw new Error("추천 과목 응답 형식이 올바르지 않아요.");
    }
    return { ...option, reason: course.reason, track: typeof course.track === "string" ? course.track : null, semesters: course.semesters as number[] };
  });
  return { remainingCredits: result.remainingCredits, freeCredits: result.freeCredits, message: result.message, courses };
}

export function capstoneMessages(shortfalls: unknown): string[] {
  if (!Array.isArray(shortfalls)) return [];
  return shortfalls.filter(item => item && item.area === "CAPSTONE" && typeof item.message === "string").map(item => item.message);
}

export async function fetchAcademicSummary(signal: AbortSignal): Promise<AcademicSummary> {
  const data = await request("/me/academic-summary", { signal });
  if (!data || typeof data !== "object") throw new Error("학업 현황 응답 형식이 올바르지 않아요.");
  const summary = data as AcademicSummary;
  const isCount = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0;
  if (![summary.earnedCredits, summary.appliedCredits, summary.maxGpa, summary.recognizedTotal].every(isCount) ||
    ![summary.requiredCredits, summary.gpa, summary.requiredExtracurricularPoints].every(value => value == null || isCount(value)) ||
    summary.requiredCredits === 0 || summary.maxGpa === 0 || summary.requiredExtracurricularPoints === 0 ||
    !Array.isArray(summary.missingRequiredCourses) || !summary.missingRequiredCourses.every(course => course && typeof course.name === "string")) throw new Error("학업 현황 응답 형식이 올바르지 않아요.");
  return summary;
}

export type RoadmapEdit = { type: "move"; block: PlanCourse; destination: number; order: number } |
  { type: "add"; course: CourseOption; destination: number; order: number } |
  { type: "addActivity"; block: PlanCourse; destination: number; order: number } | { type: "delete"; block: PlanCourse };

// 백엔드 develop DTO: 추가는 학기 맨 뒤, PATCH sortOrder는 1부터 시작.
export async function persistRoadmapEdit(roadmapId: number, edit: RoadmapEdit) {
  if (edit.type === "add") {
    await request(`/roadmaps/${roadmapId}/blocks`, { method: "POST", body: JSON.stringify({
      blockType: "COURSE", courseCode: edit.course.code, year: Math.floor(edit.destination / 2) + 1,
      semester: edit.destination % 2 + 1, status: "PLANNED" }) });
  } else if (edit.type === "addActivity") {
    const { block, destination } = edit;
    await request(`/roadmaps/${roadmapId}/blocks`, { method: "POST", body: JSON.stringify({
      blockType: block.blockType, title: block.name, note: block.note,
      year: Math.floor(destination / 2) + 1, semester: destination % 2 + 1, status: "PLANNED" }) });
  } else {
    if (!isRoadmapId(edit.block.id)) throw new Error("저장할 블록 ID가 없어요.");
    const path = `/roadmap-blocks/${edit.block.id}`;
    if (edit.type === "delete") await request(path, { method: "DELETE" });
    else await request(path, { method: "PATCH", body: JSON.stringify({ year: Math.floor(edit.destination / 2) + 1,
      semester: edit.destination % 2 + 1, sortOrder: edit.order + 1 }) });
  }
}

export async function createRoadmap(mode: RoadmapCreationMode, creditsPerSemester: number, track1Id: string) {
  if (!Number.isSafeInteger(creditsPerSemester) || creditsPerSemester < 3 || creditsPerSemester > 24) throw new Error("학기당 학점은 3~24 사이의 정수로 입력하세요.");
  await request("/me/roadmaps", { method: "POST", body: JSON.stringify({ title: "나의 4년 로드맵", mode, creditsPerSemester, track1Id }) });
}

export async function savePostgradPlan(id: number, postgradPlan: string) {
  await request(`/roadmaps/${id}`, { method: "PATCH", body: JSON.stringify({ postgradPlan }) });
}
