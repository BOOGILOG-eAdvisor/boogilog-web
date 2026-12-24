import { academicSummary, semesterOptions } from "../mainPage/data/mockMainPage";

export const academicOptions = {
  school: "한성대학교",
  admissionYears: [2027, 2026, 2025, 2024, 2023, 2022],
  colleges: ["IT공과대학", "크리에이티브인문예술대학", "미래융합사회과학대학", "디자인대학", "기타"],
};

export const mockStudent = {
  entry: "2023학년도", year: "4학년", college: academicOptions.colleges[0],
  track: "트랙 탐색 중", credits: academicSummary.earnedCredits,
  completed: ["프로그래밍 기초", "컴퓨터 개론", "객체지향 프로그래밍", "이산수학", "대학 글쓰기"],
  semester: semesterOptions[0], appliedCredits: academicSummary.appliedCredits,
  gpa: academicSummary.gpa, maxGpa: academicSummary.maxGpa,
};

const graduationRequirements = {
  creditTarget: academicSummary.requiredCredits,
  pointTarget: academicSummary.requiredExtracurricularPoints,
  earnedPoints: academicSummary.recognizedTotal,
  requiredCourses: ["캡스톤 디자인"],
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

// 과목 검색용 목록의 초기 과목들. 실제 학기 배치는 roadmapApi에서 조회한다.
const catalogSeed = [
  ["프로그래밍 기초", "컴퓨터 개론", "대학 글쓰기"],
  ["객체지향 프로그래밍", "이산수학", "대학영어"],
  ["자료구조", "웹 프로그래밍", "기술과 사회"],
  ["데이터베이스", "운영체제", "알고리즘"],
  ["웹프레임워크", "컴퓨터 비전", "소프트웨어공학"],
  ["네트워크", "웹 서비스 설계", "기술문서 작성법"],
  ["캡스톤 디자인", "오픈소스 프로젝트", "진로와 취업"],
  ["캡스톤 디자인 심화", "현장실습", "창업과 혁신"],
];

const generalCourses = ["대학 글쓰기", "대학영어", "기술과 사회", "진로와 취업", "창업과 혁신", "발표와 토론"];
const majorCourses = [...new Set([
  ...catalogSeed.flat(), ...careers.flatMap(career => career.subjects), "모바일 앱 개발", "클라우드 컴퓨팅",
])].filter(name => !generalCourses.includes(name));

export const catalog = [
  ...majorCourses.map((name, i) => ({ name, code: `CS${String(i + 1).padStart(3, "0")}`, category: "전공", credits: 3 })),
  ...generalCourses.map((name, i) => ({ name, code: `GE${String(i + 1).padStart(3, "0")}`, category: "교양", credits: 2 })),
];

export interface PlanCourse {
  id: string;
  serverId?: number;
  name: string;
  blockType?: "COURSE" | "EXTRACURRICULAR" | "ACADEMIC_SYSTEM" | "EMPTY";
  status?: "COMPLETED" | "IN_PROGRESS" | "PLANNED";
  reason?: string;
  note?: string;
  credits?: number;
  code?: string;
  category?: string;
}

const legacyPlaceholders = ["교양 필수", "기초 교양", "교양 선택", "전공 선택", "자유 선택"];
export function courseCredits(name: string) {
  return catalog.find(course => course.name === name)?.credits ?? (legacyPlaceholders.includes(name) ? 3 : 0);
}

export function plannedCourseCredits(course: PlanCourse) {
  if (course.blockType && course.blockType !== "COURSE") return 0;
  return course.credits ?? courseCredits(course.name);
}

export function moveRoadmapCourse(plan: PlanCourse[][], id: string, destinationIndex: number, completed: string[], beforeId?: string) {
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
