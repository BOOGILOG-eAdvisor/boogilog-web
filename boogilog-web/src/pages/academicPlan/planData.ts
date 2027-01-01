import { academicSummary, semesterOptions } from "../mainPage/data/mockMainPage";
import schoolData from "./schoolData.json";

export const academicOptions = {
  school: "한성대학교",
  admissionYears: [2027, 2026, 2025, 2024, 2023, 2022],
  colleges: ["IT공과대학", "크리에이티브인문예술대학", "미래융합사회과학대학", "디자인대학", "기타"],
};

export const mockStudent = {
  entry: "2023학년도", year: "4학년", college: academicOptions.colleges[0],
  track: "트랙 탐색 중", credits: academicSummary.earnedCredits,
  completed: ["웹프로그래밍기초", "객체지향언어1", "자료구조"],
  semester: semesterOptions[0], appliedCredits: academicSummary.appliedCredits,
  gpa: academicSummary.gpa, maxGpa: academicSummary.maxGpa,
};

const graduationRequirements = {
  creditTarget: academicSummary.requiredCredits,
  pointTarget: academicSummary.requiredExtracurricularPoints,
  earnedPoints: academicSummary.recognizedTotal,
  requiredCourses: ["웹서버프로그래밍"],
};

export const careers = [
  { label: "웹 개발", icon: "WEB", description: "웹 서비스와 인터페이스를 만들어요.", track: "웹공학 트랙", subjects: ["웹 프로그래밍", "데이터베이스", "웹프레임워크"] },
  { label: "데이터 · AI", icon: "AI", description: "데이터 분석과 AI 모델을 다뤄요.", track: "지능시스템 트랙", subjects: ["데이터베이스", "데이터 분석", "컴퓨터 비전"] },
  { label: "디지털 콘텐츠 · XR", icon: "XR", description: "게임과 실감형 콘텐츠를 제작해요.", track: "디지털콘텐츠·가상현실 트랙", subjects: ["컴퓨터그래픽스", "컴퓨터 비전", "가상현실 콘텐츠"] },
  { label: "보안 · 인프라", icon: "SEC", description: "안전한 시스템과 네트워크를 설계해요.", track: "사이버보안 트랙", subjects: ["운영체제", "네트워크", "정보보호 개론"] },
  { label: "기획 · UX", icon: "UX", description: "사용자 문제를 찾고 서비스를 설계해요.", track: "UX 기획 트랙", subjects: ["웹 서비스 설계", "사용자 경험 디자인", "소프트웨어공학"] },
  { label: "아직 탐색 중", icon: "+", description: "기초 과목을 바탕으로 먼저 살펴봐요.", track: "기초 탐색 과정", subjects: ["컴퓨터 개론", "프로그래밍 기초", "웹 프로그래밍"] },
];

export const semesterNames = [1, 2, 3, 4].flatMap(year =>
  [1, 2].map(term => `${year}학년 ${term}학기`),
);

// 실제 백엔드 학교 교육과정 시드의 오프라인 사본. 과목코드 기준 중복 제거.
export const catalog = [...new Map(schoolData.courses.map(({ code, name, category, credits }) => [code, { code, name, category, credits }])).values()];

export interface PlanCourse {
  id: number;
  name: string;
  blockType?: "COURSE" | "EXTRACURRICULAR" | "ACADEMIC_SYSTEM" | "EMPTY";
  status?: "COMPLETED" | "IN_PROGRESS" | "PLANNED";
  reason?: string;
  note?: string;
  credits?: number | null;
  code?: string;
  category?: string | null;
  trackLabel?: string | null;
  programId?: string | null;
  points?: number | null;
}

export function isRoadmapId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function allocateId(used: Set<number>) {
  const max = Math.max(0, ...used);
  if (max < Number.MAX_SAFE_INTEGER) return max + 1;
  let id = 1;
  while (used.has(id)) id++;
  return id;
}

export function nextRoadmapBlockId(plan: PlanCourse[][]): number {
  return allocateId(new Set(plan.flat().map(block => block.id)));
}

// 기존 브라우저 저장값의 문자열 ID를 숫자로 이관해 편집 내용을 유지한다.
export function normalizeStoredPlan(value: unknown): PlanCourse[][] | null {
  if (!Array.isArray(value) || value.length !== 8 || !value.every(Array.isArray)) return null;
  const candidates = new Set<number>();
  const used = new Set<number>();
  const legacyId = (block: { id?: unknown; serverId?: unknown }) => {
    if (isRoadmapId(block.id)) return block.id;
    if (isRoadmapId(block.serverId)) return block.serverId;
    const numeric = typeof block.id === "string" && /^\d+$/.test(block.id) ? Number(block.id) : undefined;
    return isRoadmapId(numeric) ? numeric : undefined;
  };
  for (const block of value.flat()) {
    if (!block || typeof block !== "object" || typeof block.name !== "string") return null;
    const id = legacyId(block);
    if (id !== undefined) candidates.add(id);
  }
  return value.map(semester => semester.map(block => {
    let id = legacyId(block);
    if (id === undefined || used.has(id)) { id = allocateId(candidates); candidates.add(id); }
    used.add(id);
    const normalized: PlanCourse = { ...block, id };
    // API와 내부 상태에서 동일한 id만 사용한다.
    delete (normalized as PlanCourse & { serverId?: unknown }).serverId;
    return normalized;
  }));
}

const legacyPlaceholders = ["교양 필수", "기초 교양", "교양 선택", "전공 선택", "자유 선택"];
export function courseCredits(name: string) {
  return catalog.find(course => course.name === name)?.credits ?? (legacyPlaceholders.includes(name) ? 3 : 0);
}

export function plannedCourseCredits(course: PlanCourse) {
  if (course.blockType && course.blockType !== "COURSE") return 0;
  if (course.credits === null) return 0; // 학점 미정 과목은 합계에 포함하지 않는다.
  return course.credits ?? courseCredits(course.name);
}

export function formatCourseCredits(credits: number | null) {
  return credits === null ? "학점 미정" : `${credits}학점`;
}

export function plannedCourseCreditLabel(course: PlanCourse) {
  return formatCourseCredits(course.credits === null ? null : plannedCourseCredits(course));
}

export function moveRoadmapCourse(plan: PlanCourse[][], id: number, destinationIndex: number, completed: string[], beforeId?: number) {
  const course = plan.flat().find(item => item.id === id);
  if (!course || beforeId === id || course.status === "COMPLETED" || completed.includes(course.name) || !plan[destinationIndex]) return plan;
  const next = plan.map(semester => semester.filter(item => item.id !== id));
  const destination = next[destinationIndex];
  const anchor = beforeId ? destination.findIndex(item => item.id === beforeId) : -1;
  destination.splice(anchor < 0 ? destination.length : anchor, 0, course);
  return next;
}

export function graduationProgress(earnedCredits: number, completed: string[], plan: PlanCourse[][] = [], requirements = graduationRequirements) {
  const completedNames = new Set(completed);
  const planned = new Map(plan.flat().filter(course => (!course.blockType || course.blockType === "COURSE") && course.status !== "COMPLETED" && !completedNames.has(course.name)).map(course => [course.name, course]));
  const plannedNames = new Set(planned.keys());
  const { creditTarget, earnedPoints, pointTarget, requiredCourses } = requirements;
  const projectedCredits = earnedCredits + [...planned.values()].reduce((total, course) => total + plannedCourseCredits(course), 0);
  return {
    creditTarget, earnedPoints, pointTarget, projectedCredits,
    missingCredits: Math.max(0, creditTarget - earnedCredits),
    missingProjectedCredits: Math.max(0, creditTarget - projectedCredits),
    missingPoints: Math.max(0, pointTarget - earnedPoints),
    missingCourses: requiredCourses.filter(name => !completedNames.has(name)),
    missingPlannedCourses: requiredCourses.filter(name => !completedNames.has(name) && !plannedNames.has(name)),
  };
}

export const themes = [
  { label: "한성 블루", color: "#054594", highlight: "#9fbbff" },
  { label: "스카이 블루", color: "#1e83c5", highlight: "#b3e6fa" },
  { label: "네이비 블루", color: "#001b54", highlight: "#92b6ff" },
  { label: "빨강", color: "#b83448", highlight: "#ffc6cd" },
  { label: "초록", color: "#087650", highlight: "#a9eace" },
  { label: "노랑", color: "#996100", highlight: "#ffe19a" },
];
