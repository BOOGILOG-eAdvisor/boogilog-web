// 교양 졸업요건 API (boogilog-api /general-education/*, /me/general-education)
import { request } from "../../pages/academicPlan/roadmapApi";
import { apiBaseUrl } from "../../pages/auth/authApi";

export type GeCourse = { code: string; name: string; credits: number; category: string; area: string | null; areaName: string | null; areaCandidate: string | null; verification: string; recommendable: boolean };
export type GeGroup = { id: string; label: string; done: boolean; doneBy: string | null; options: { code: string; name: string; credits: number }[] };
export type GeArea = { code: string; name: string; done: boolean; credits: number; courses: string[] };
export type GeEval = {
  requiredGroups: GeGroup[]; requiredCredits: number; requiredCreditsMin: number | null;
  areas: GeArea[]; areasDone: number; areasMin: number; distributionCredits: number; distributionCreditsMin: number | null;
  flexibleCredits: number; totalCredits: number; totalCreditsMin: number;
  reviewCourses: string[]; shortfalls: string[]; passed: boolean; provisional: boolean;
};
export type GeStatus = { supported: boolean; ruleId: string | null; ruleLabel: string | null; admissionYear: number | null; exception: string | null; current: GeEval | null; planned: GeEval | null; notes: string[] };

let cache: Promise<GeCourse[]> | null = null;
/** 교양 과목 319개 (로그인 없이). 한 번 받으면 다시 안 부름 */
export function fetchGeCourses(): Promise<GeCourse[]> {
  if (!cache) {
    cache = fetch(`${apiBaseUrl}/general-education/courses`, { headers: { Accept: "application/json" }, cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error(`교양 과목을 불러오지 못했어요. (${r.status})`); return r.json(); })
      .then(d => { if (!Array.isArray(d)) throw new Error("교양 과목 응답 형식이 올바르지 않아요."); return d as GeCourse[]; })
      .catch(e => { cache = null; throw e; });
  }
  return cache;
}

export const getGeneralEducation = (roadmapId?: number) =>
  request(`/me/general-education${roadmapId ? `?roadmapId=${roadmapId}` : ""}`) as Promise<GeStatus>;

export const GE_TABS = [
  { code: "REQUIRED", label: "교양필수" },
  { code: "HUMANITIES", label: "인문학" },
  { code: "SOCIAL", label: "사회과학" },
  { code: "NATURAL", label: "과학기술" },
  { code: "ART", label: "예술·스포츠" },
  { code: "CONVERGENCE", label: "융합" },
  { code: "OTHER", label: "일반교양·기타" },
];

/** 첫 로그인 교필 체크리스트 (서버 GeneralEducationRules 와 같은 기준) */
export function requiredCodes(admissionYear: number, unitName: string): string[] {
  if (!admissionYear || admissionYear < 2019) return [];
  const english = ["REQ0311", "REQ0312", "REQ0313", "REQ0421", "REQ0422", "REQ0423"];
  if (admissionYear <= 2023) return ["GEN0925", "REQ0021", "REQ0022", ...english, "GEN0926", "REQ0018"];
  const imagination = admissionYear >= 2025 && unitName.includes("상상력인재학부");
  return ["GEN0925", ...english, "GEN0926", imagination ? "GEN1041" : "GEN0924"];
}

export function geTab(c: GeCourse): string {
  if (c.category === "교필") return "REQUIRED";
  if (c.category === "선필교" && c.area) return c.area;
  return "OTHER";
}
