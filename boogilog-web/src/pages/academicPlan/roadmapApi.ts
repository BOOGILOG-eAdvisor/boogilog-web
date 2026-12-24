import { careers, catalog } from "./planData";
import type { PlanCourse } from "./planData";

export type RoadmapPlan = PlanCourse[][];
export type CourseOption = (typeof catalog)[number];
export type RoadmapDetail = { id: number; title: string; isPrimary: boolean; plan: RoadmapPlan };
export type AcademicSummary = { requiredCredits: number; earnedCredits: number; appliedCredits: number; gpa: number; maxGpa: number; recognizedTotal: number; requiredExtracurricularPoints: number; missingRequiredCourses: { name: string; courseCode: string; track: string }[] };
const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/$/, "");
export const liveRoadmap = Boolean(baseUrl);
const userId = (import.meta.env.VITE_API_USER_ID ?? "2").trim();

async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  headers.set("X-User-Id", userId);
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers, cache: "no-store" });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(typeof error?.message === "string" ? error.message : `API 요청 실패 (${response.status})`);
  }
  if (response.status === 204) return null;
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

// API v0.1: 학기 목록은 일부만 반환될 수 있으므로 빈 학기도 채운다.
export function parseRoadmap(payload: unknown): RoadmapDetail {
  if (!payload || typeof payload !== "object" || !("id" in payload) || !isId(payload.id) ||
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
      if (!block || !isId(block.id) || ids.has(block.id) || typeof block.title !== "string" ||
        !["COURSE", "EXTRACURRICULAR", "ACADEMIC_SYSTEM", "EMPTY"].includes(block.blockType) ||
        !["COMPLETED", "IN_PROGRESS", "PLANNED"].includes(block.status) ||
        (block.blockType === "COURSE" && typeof block.courseCode !== "string") ||
        (block.credits != null && (typeof block.credits !== "number" || !Number.isFinite(block.credits) || block.credits < 0))) {
        throw new Error("로드맵 블록 응답 형식이 올바르지 않아요.");
      }
      ids.add(block.id);
      plan[index].push({ id: String(block.id), serverId: block.id, name: block.title, blockType: block.blockType,
        status: block.status, code: block.courseCode, category: block.category, credits: block.credits ?? 0,
        reason: block.reason, note: block.note });
    }
  }
  return { id: payload.id, title: payload.title, isPrimary: payload.isPrimary, plan };
}

export async function fetchRoadmap(career: number, signal: AbortSignal): Promise<RoadmapDetail | null> {
  if (liveRoadmap) {
    const list = await request("/me/roadmaps", { signal });
    if (!Array.isArray(list) || !list.every(item => item && isId(item.id))) throw new Error("로드맵 목록 응답 형식이 올바르지 않아요.");
    const primary = list.find(item => item.isPrimary === true) ?? list[0];
    return primary ? fetchRoadmapDetail(primary.id, signal) : null;
  }
  const response = await fetch(`${import.meta.env.BASE_URL}mock/roadmap.json`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`Mock 로드맵 조회 실패 (${response.status})`);
  const detail = parseRoadmap(await response.json());
  careers[career].subjects.forEach((name, index) => {
    if (!detail.plan.flat().some(course => course.name === name)) {
      const info = catalog.find(course => course.name === name);
      detail.plan[index + 3].push({ id: `recommended-${index}`, name, blockType: "COURSE", status: "PLANNED", code: info?.code, credits: info?.credits, category: info?.category });
    }
  });
  return detail;
}

export async function fetchRoadmapDetail(id: number, signal?: AbortSignal) {
  return parseRoadmap(await request(`/roadmaps/${id}`, { signal }));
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
  { type: "add"; course: CourseOption; destination: number; order: number } | { type: "delete"; block: PlanCourse };

// v0.1은 경로와 이동 내용만 정의함. order는 0부터 시작한다고 가정(백엔드 확인 필요).
export async function persistRoadmapEdit(roadmapId: number, edit: RoadmapEdit) {
  if (edit.type === "add") {
    await request(`/roadmaps/${roadmapId}/blocks`, { method: "POST", body: JSON.stringify({
      blockType: "COURSE", courseCode: edit.course.code, year: Math.floor(edit.destination / 2) + 1,
      semester: edit.destination % 2 + 1, order: edit.order, status: "PLANNED" }) });
  } else {
    if (!isId(edit.block.serverId)) throw new Error("저장할 블록 ID가 없어요.");
    const path = `/roadmap-blocks/${edit.block.serverId}`;
    if (edit.type === "delete") await request(path, { method: "DELETE" });
    else await request(path, { method: "PATCH", body: JSON.stringify({ year: Math.floor(edit.destination / 2) + 1,
      semester: edit.destination % 2 + 1, order: edit.order }) });
  }
}

export async function createRoadmap() {
  await request("/me/roadmaps", { method: "POST", body: JSON.stringify({ title: "나의 4년 로드맵" }) });
}
