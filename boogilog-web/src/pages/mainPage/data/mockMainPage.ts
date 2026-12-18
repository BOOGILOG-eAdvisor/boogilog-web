
export interface AcademicSummaryData {
  track1: string;
  track2: string;

  requiredCredits: number;
  appliedCredits: number;
  earnedCredits: number;

  gpa: number;
  majorGpa: number;
  maxGpa: number;

  earnedTotal: number;
  recognizedThisSemester: number;
  carryOver: number;
  recognizedTotal: number;
  requiredExtracurricularPoints: number;
}

export const academicSummary: AcademicSummaryData = {
  track1: "소프트웨어",
  track2: "게임",

  requiredCredits: 130,
  appliedCredits: 18,
  earnedCredits: 108,

  gpa: 3.85,
  majorGpa: 3.92,
  maxGpa: 4.5,

  earnedTotal: 300,
  recognizedThisSemester: 200,
  carryOver: 100,
  recognizedTotal: 200,
  requiredExtracurricularPoints: 800,
};

export interface CreditCategory {
  name: string;
  earned: number;
  required: number;
}

export interface CalendarEvent {
  id: number;
  date: string;
  title: string;
  category:
    | "academic"
    | "class"
    | "extracurricular"
    | "personal"
    | "assignment";
}

export interface Goal {
  id: number;
  title: string;
  category: string;
  progress: number;
}

export interface Todo {
  id: number;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface Course {
  id: number;
  name: string;
  professor: string;
  time: string;
  type: string;
  track: string;
  credits: number;
  section: string;
  room: string;
}

export const graduationRequirements = {
  track1: {
    name: "1트랙",
    items: [
      { name: "전공필수", earned: 18, required: 24 },
      { name: "전공선택", earned: 36, required: 42 },
    ],
  },

  track2: {
    name: "2트랙",
    items: [
      { name: "전공필수", earned: 6, required: 12 },
      { name: "전공선택", earned: 12, required: 18 },
    ],
  },

  commonRequirements: [
    { name: "필수교양", earned: 18, required: 18 },
    { name: "선이수교과", earned: 12, required: 12 },
    { name: "선택교양", earned: 24, required: 34 },
    { name: "총 취득학점", earned: 108, required: 130 },
  ],
};

export const creditCategories: CreditCategory[] = [
  { name: "전공필수", earned: 18, required: 24 },
  { name: "전공선택", earned: 36, required: 42 },
  { name: "필수교양", earned: 18, required: 18 },
  { name: "선이수교과", earned: 12, required: 12 },
  { name: "선택교양", earned: 24, required: 34 },
];

export const calendarEvents: CalendarEvent[] = [
  {
    id: 1,
    date: "2026-12-18",
    title: "자료구조 과제 제출",
    category: "assignment",
  },
  {
    id: 2,
    date: "2026-12-19",
    title: "비교과 프로그램 신청",
    category: "extracurricular",
  },
  {
    id: 3,
    date: "2026-12-21",
    title: "알고리즘 수업",
    category: "class",
  },
  {
    id: 4,
    date: "2026-12-22",
    title: "프로젝트 발표",
    category: "assignment",
  },
  {
    id: 5,
    date: "2026-12-24",
    title: "개인 일정",
    category: "personal",
  },
  {
    id: 6,
    date: "2026-12-28",
    title: "성적 확인 기간",
    category: "academic",
  },
];

export const goals: Goal[] = [
  {
    id: 1,
    title: "정보처리기사 취득",
    category: "자격증",
    progress: 80,
  },
  {
    id: 2,
    title: "OPIc IH 달성",
    category: "어학",
    progress: 55,
  },
  {
    id: 3,
    title: "게임 프로젝트 완성",
    category: "프로젝트",
    progress: 70,
  },
];

export const todos: Todo[] = [
  {
    id: 1,
    title: "자료구조 과제 제출",
    dueDate: "12.18",
    completed: false,
  },
  {
    id: 2,
    title: "프로젝트 발표 자료 준비",
    dueDate: "12.22",
    completed: false,
  },
  {
    id: 3,
    title: "비교과 프로그램 신청",
    dueDate: "12.19",
    completed: true,
  },
];

export const courses: Course[] = [
  {
    id: 1,
    name: "자료구조",
    professor: "김교수",
    time: "화 10:00 - 12:00",
    type: "전공필수",
    track: "1트랙",
    credits: 3,
    section: "C반",
    room: "공학관 101호",
  },
  {
    id: 2,
    name: "알고리즘",
    professor: "이교수",
    time: "수 13:00 - 15:00",
    type: "전공필수",
    track: "1트랙",
    credits: 3,
    section: "A반",
    room: "공학관 202호",
  },
  {
    id: 3,
    name: "컴퓨터그래픽스",
    professor: "박교수",
    time: "목 14:00 - 16:00",
    type: "전공선택",
    track: "2트랙",
    credits: 3,
    section: "B반",
    room: "상상관 302호",
  },
  {
    id: 4,
    name: "대학영어",
    professor: "최교수",
    time: "월 10:00 - 12:00",
    type: "교양",
    track: "공통",
    credits: 3,
    section: "C반",
    room: "탐구관 105호",
  },
  {
    id: 5,
    name: "웹프로그래밍",
    professor: "정교수",
    time: "화 13:00 - 15:00",
    type: "전공선택",
    track: "1트랙",
    credits: 3,
    section: "A반",
    room: "공학관 301호",
  },
  {
    id: 6,
    name: "게임기획",
    professor: "윤교수",
    time: "금 10:00 - 12:00",
    type: "전공선택",
    track: "2트랙",
    credits: 3,
    section: "B반",
    room: "상상관 201호",
  },
];

export const semesterOptions = [
  "2026학년도 2학기",
  "2026학년도 1학기",
  "2025학년도 2학기",
];
