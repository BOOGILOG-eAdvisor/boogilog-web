import { liveRoadmap, request } from "./roadmapApi";
import type { CourseOption } from "./roadmapApi";
import { careers } from "./planData";
import schoolData from "./schoolData.json";

export type Unit = { unitId: string; name: string; type?: string; dataStatus?: string; department?: string | null };
export type PopularCareer = { career: string; count: number };
export type CareerSuggestion = { career: string; unitId: string; score: number; reason: string };
export type TrackSuggestion = { unitId: string; name: string; score: number; reason: string; dataStatus?: string };
export type TrackResults = { byGrades: TrackSuggestion[]; byCareer: TrackSuggestion[]; seniors: { userId: number; displayName: string; unitId: string }[]; preparing?: TrackSuggestion[]; combination?: { type: string; track1?: Unit | null; track2?: Unit | null; message: string } };
export type CareerInput = { career: string; admissionUnitId: string; trackUnitId: string; keywords: string[]; topJobs: string[] };
export const emptyCareer: CareerInput = { career: "", admissionUnitId: "", trackUnitId: "", keywords: [], topJobs: [] };

// 서버가 없는 경우 실제 학교 데이터 시드 사본에서 학과/트랙 및 교육과정을 조회한다.
const mockUnits: Unit[] = schoolData.units.map(unit => ({ ...unit, dataStatus: schoolData.courses.some(course => course.unitId === unit.unitId) ? "SUPPORTED" : "UNSUPPORTED" }));

function records(data: unknown, key: string): Record<string, unknown>[] {
  const list = Array.isArray(data) ? data : data && typeof data === "object" ? (data as Record<string, unknown>)[key] : undefined;
  if (!Array.isArray(list) || !list.every(item => item && typeof item === "object")) throw new Error(`${key} 응답 형식이 올바르지 않아요.`);
  return list;
}
function string(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${field} 데이터가 없어요.`);
  return value;
}
function number(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`${field} 데이터가 올바르지 않아요.`);
  return value;
}
export async function fetchUnits(signal: AbortSignal): Promise<Unit[]> {
  if (!liveRoadmap) return mockUnits;
  return records(await request("/units", { signal }), "units").map(unit => ({ unitId: string(unit.unitId ?? unit.id, "unitId"), name: string(unit.name ?? unit.unitName, "name"), type: typeof (unit.type ?? unit.unitType) === "string" ? String(unit.type ?? unit.unitType) : undefined, dataStatus: typeof unit.dataStatus === "string" ? unit.dataStatus : undefined, department: typeof unit.department === "string" ? unit.department : null }));
}
export async function fetchPopularCareers(unitId: string, scope: "TRACK" | "DEPARTMENT", signal: AbortSignal): Promise<PopularCareer[]> {
  if (!liveRoadmap) return (scope === "TRACK" ? ["백엔드 개발자", "클라우드 개발자"] : ["게임 개발자", "데이터 엔지니어"]).map((career, i) => ({ career, count: 5 - i * 2 }));
  const data = await request(`/careers/popular?${new URLSearchParams({ unitId, scope })}`, { signal });
  return records(data, "popular").map(item => ({ career: string(item.career, "career"), count: number(item.count, "count") }));
}
export async function fetchCareerList(unitId: string, signal: AbortSignal): Promise<string[]> {
  if (!liveRoadmap) return [...careers.slice(0, 5).map(item => item.label), "백엔드 개발자", "클라우드 개발자", "게임 개발자", "데이터 엔지니어"];
  const data = await request(`/careers?${new URLSearchParams({ unitId })}`, { signal });
  if (Array.isArray(data) && data.every(item => typeof item === "string")) return data;
  return records(data, "careers").map(item => string(item.career ?? item.name, "career"));
}
export async function suggestCareers(input: CareerInput, signal: AbortSignal): Promise<CareerSuggestion[]> {
  if (!liveRoadmap) {
    const list = [{ career: "백엔드 개발자", words: ["웹", "서버", "코딩"], unitId: "T038" }, { career: "클라우드 개발자", words: ["클라우드", "서버"], unitId: "T038" }, { career: "데이터 엔지니어", words: ["데이터", "AI", "코딩"], unitId: "T036" }, { career: "게임 개발자", words: ["게임", "그래픽", "디자인", "코딩"], unitId: "T030" }];
    return list.map(item => ({ career: item.career, unitId: item.unitId, score: item.words.filter(word => input.keywords.includes(word)).length * 25 + (input.topJobs.includes(item.career) ? 25 : 0), reason: "시연용 키워드 매칭" })).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  }
  const unitIds = [input.trackUnitId || input.admissionUnitId].filter(Boolean);
  const data = await request("/careers/suggestions", { method: "POST", signal, body: JSON.stringify({ keywords: input.keywords, unitIds, topJobs: input.topJobs }) });
  return records(data, "suggestions").map(item => ({ career: string(item.career, "career"), unitId: string(item.unitId, "unitId"), score: number(item.score, "score"), reason: string(item.reason, "reason") }));
}
export async function recommendTracks(input: CareerInput, signal: AbortSignal): Promise<TrackResults> {
  if (!liveRoadmap) {
    const target = /게임|그래픽|디자인/.test(input.career) ? "T030" : /데이터|AI/.test(input.career) ? "T036" : "T038";
    const unit = mockUnits.find(item => item.unitId === (input.trackUnitId || target) && item.dataStatus === "SUPPORTED") ?? mockUnits.find(item => item.unitId === target)!;
    return { byGrades: [], byCareer: [{ unitId: unit.unitId, name: unit.name, score: 85, reason: "시연용 추천 결과" }], seniors: [] };
  }
  const data = await request("/recommendations/tracks", { method: "POST", signal, body: JSON.stringify({ admissionUnitId: input.admissionUnitId, careerCategory: input.career, interests: input.keywords, ...(input.topJobs.length ? { assessment: { source: "고용24 직업선호도", topJobs: input.topJobs } } : {}) }) });
  if (!data || typeof data !== "object") throw new Error("트랙 추천 응답 형식이 올바르지 않아요.");
  const result = data as Record<string, unknown>;
  const parse = (value: unknown) => records(value, "tracks").map(item => ({ unitId: string(item.unitId, "unitId"), name: string(item.name, "name"), score: number(item.score, "score"), reason: string(item.reason, "reason"), dataStatus: typeof item.dataStatus === "string" ? item.dataStatus : undefined }));
  return { byGrades: parse(result.byGrades), byCareer: parse(result.byCareer), preparing: parse(result.preparing ?? []), combination: result.combination as TrackResults["combination"], seniors: records(result.seniors ?? [], "seniors").map(item => ({ userId: number(item.userId, "userId"), displayName: string(item.displayName, "displayName"), unitId: string(item.unitId, "unitId") })) };
}
export type CurriculumCourse = CourseOption & { year?: number; semester?: number };
export async function fetchCurriculum(unitId: string, signal: AbortSignal): Promise<CurriculumCourse[]> {
  if (!liveRoadmap) return schoolData.courses.filter(course => course.unitId === unitId);
  const data = await request(`/units/${encodeURIComponent(unitId)}/curriculum`, { signal });
  // v0.2는 교육과정 응답 세부 필드를 명시하지 않으므로 배열 또는 courses 래퍼를 허용한다.
  return records(data, "courses").map(item => ({ code: string(item.courseCode ?? item.code, "courseCode"), name: string(item.name ?? item.courseName ?? item.title, "name"), credits: number(item.credits, "credits"), category: string(item.category ?? item.completionType ?? item.courseType ?? "전공", "category"), year: typeof (item.year ?? item.recommendedYear) === "number" ? Number(item.year ?? item.recommendedYear) : undefined, semester: typeof (item.semester ?? item.recommendedSemester) === "number" ? Number(item.semester ?? item.recommendedSemester) : undefined }));
}
