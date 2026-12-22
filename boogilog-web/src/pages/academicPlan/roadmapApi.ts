import { careers } from "./planData";
import type { PlanCourse } from "./planData";

export type RoadmapPlan = PlanCourse[][];

// 검증된 API 응답을 화면에서 사용하는 8개 학기 배열로 변환한다.
export function parseRoadmap(payload: unknown): RoadmapPlan {
  if (!payload || typeof payload !== "object" || !("semesters" in payload) ||
    !Array.isArray(payload.semesters) || payload.semesters.length !== 8) {
    throw new Error("로드맵 응답에는 8개 학기가 필요해요.");
  }
  const plan: RoadmapPlan = Array.from({ length: 8 }, () => []);
  const terms = new Set<number>();
  const ids = new Set<number>();
  for (const term of payload.semesters) {
    if (!term || !Number.isInteger(term.year) || term.year < 1 || term.year > 4 ||
      ![1, 2].includes(term.semester) || !Array.isArray(term.courses)) {
      throw new Error("학기 데이터 형식이 올바르지 않아요.");
    }
    const index = (term.year - 1) * 2 + term.semester - 1;
    if (terms.has(index)) throw new Error("중복 학기가 있어요.");
    terms.add(index);
    for (const course of term.courses) {
      if (!course || !Number.isSafeInteger(course.id) || course.id <= 0 || ids.has(course.id) ||
        typeof course.name !== "string" || !course.name.trim() ||
        (course.credits !== undefined && (typeof course.credits !== "number" || !Number.isFinite(course.credits) || course.credits < 0)) ||
        (course.code !== undefined && typeof course.code !== "string") ||
        (course.category !== undefined && typeof course.category !== "string")) {
        throw new Error("과목 데이터 형식이 올바르지 않아요.");
      }
      ids.add(course.id);
      plan[index].push({ id: course.id, name: course.name, credits: course.credits, code: course.code, category: course.category });
    }
  }
  return plan;
}

// API 주소가 지정되지 않은 개발 환경에서는 실제 HTTP 요청으로 Mock JSON을 읽는다.
export async function fetchRoadmap(entry: string, career: number, signal: AbortSignal): Promise<RoadmapPlan> {
  const endpoint = import.meta.env.VITE_ROADMAP_API_URL?.trim();
  const url = new URL(endpoint || `${import.meta.env.BASE_URL}mock/roadmap.json`, window.location.origin);
  if (endpoint) {
    url.searchParams.set("entry", entry);
    url.searchParams.set("career", careers[career].label);
  }
  const response = await fetch(url, { signal, headers: { Accept: "application/json" }, cache: "no-store" });
  if (!response.ok) throw new Error(`로드맵 조회에 실패했어요. (${response.status})`);
  const plan = parseRoadmap(await response.json());

  // Mock 응답에만 기존 진로별 추천 과목을 추가한다. 실 API 응답은 그대로 표시한다.
  if (!endpoint) {
    careers[career].subjects.forEach((name, index) => {
      if (!plan.flat().some(course => course.name === name)) {
        let id = 100000 + career * 100 + index;
        while (plan.flat().some(course => course.id === id)) id += 1;
        plan[index + 3].push({ id, name });
      }
    });
  }
  return plan;
}
