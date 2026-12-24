import { catalog, isRoadmapId, nextRoadmapBlockId } from "./planData";
import schoolData from "./schoolData.json";
import type { PlanCourse } from "./planData";

export type RoadmapPlan = PlanCourse[][];
export type CourseOption = (typeof catalog)[number];
export type RoadmapDetail = { id: number; userId: number; title: string; isPrimary: boolean; postgradPlan?: string; shortfalls?: unknown; plan: RoadmapPlan };
export type RoadmapCreationMode = "RECOMMENDED" | "EMPTY";
export type AcademicSummary = { requiredCredits: number; earnedCredits: number; appliedCredits: number; gpa: number; maxGpa: number; recognizedTotal: number; requiredExtracurricularPoints: number; missingRequiredCourses: { name: string; courseCode: string; track: string }[] };
const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/$/, "");
export const liveRoadmap = Boolean(baseUrl);
const userId = Number((import.meta.env.VITE_API_USER_ID ?? "2").trim());

export async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (!isRoadmapId(userId)) throw new Error("사용자 ID는 양의 정수여야 해요.");
  const token = sessionStorage.getItem("boogilog-auth-token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  else headers.set("X-User-Id", String(userId)); // 구버전 시연 서버 호환
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers, cache: "no-store" });
  if (!response.ok) {
    if (response.status === 401) throw new Error("로그인이 필요해요. 최신 백엔드는 Bearer 토큰을 요구합니다.");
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
        (block.blockType === "COURSE" && typeof block.courseCode !== "string") ||
        (block.credits != null && (typeof block.credits !== "number" || !Number.isFinite(block.credits) || block.credits < 0))) {
        throw new Error("로드맵 블록 응답 형식이 올바르지 않아요.");
      }
      ids.add(block.id);
      plan[index].push({ id: block.id, name: block.title, blockType: block.blockType,
        status: block.status, code: block.courseCode, category: block.category, credits: block.credits ?? 0,
        reason: block.reason, note: block.note });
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

export async function fetchCourses(signal: AbortSignal): Promise<CourseOption[]> {
  const data = await request("/courses?keyword=", { signal });
  if (!Array.isArray(data)) throw new Error("과목 목록 응답 형식이 올바르지 않아요.");
  return data.map(course => {
    if (!course || typeof course.courseCode !== "string" || typeof (course.name ?? course.title) !== "string" || typeof course.credits !== "number") throw new Error("과목 검색 응답 형식이 올바르지 않아요.");
    return { code: course.courseCode, name: course.name ?? course.title, credits: course.credits, category: course.category ?? "전공" };
  });
}

export async function fetchAcademicSummary(signal: AbortSignal): Promise<AcademicSummary> {
  const data = await request("/me/academic-summary", { signal });
  if (!data || typeof data !== "object") throw new Error("학업 현황 응답 형식이 올바르지 않아요.");
  const summary = data as AcademicSummary;
  if (![summary.requiredCredits, summary.earnedCredits, summary.appliedCredits, summary.gpa, summary.maxGpa,
    summary.recognizedTotal, summary.requiredExtracurricularPoints].every(value => typeof value === "number" && Number.isFinite(value) && value >= 0) ||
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
