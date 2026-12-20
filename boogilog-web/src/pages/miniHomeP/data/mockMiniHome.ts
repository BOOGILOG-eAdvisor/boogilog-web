
export interface MiniHomeProfile {
  name: string;
  department: string;
  studentId: string;
  introduction: string;
  profileImage?: string;
}

export interface MiniHomePost {
  id: number;
  title: string;
  category: string;
  date: string;
  description: string;
  likes: number;
  pinned: boolean;
}

export interface GuestbookEntry {
  id: number;
  writer: string;
  content: string;
  date: string;
}

export const mockProfile: MiniHomeProfile = {
  name: "홍길동",
  department: "컴퓨터공학부",
  studentId: "20201234",
  introduction: "나만의 대학생활을 기록하는 공간입니다.",
};

export const mockPosts: MiniHomePost[] = [
  {
    id: 1,
    title: "교내 프로그래밍 경진대회 수상",
    category: "수상",
    date: "2026.12.10",
    description: "교내 프로그래밍 경진대회에서 좋은 결과를 얻었습니다.",
    likes: 12,
    pinned: true,
  },
  {
    id: 2,
    title: "게임 개발 프로젝트",
    category: "프로젝트",
    date: "2026.12.05",
    description: "Unity를 활용한 팀 프로젝트 개발 기록입니다.",
    likes: 8,
    pinned: true,
  },
  {
    id: 3,
    title: "전공 공부 기록",
    category: "학습",
    date: "2026.11.28",
    description: "이번 학기 공부한 내용을 정리했습니다.",
    likes: 5,
    pinned: true,
  },
  {
    id: 4,
    title: "학교 축제 참여 후기",
    category: "대외활동",
    date: "2026.11.20",
    description: "학교 축제에서 진행한 활동을 기록했습니다.",
    likes: 3,
    pinned: false,
  },
  {
    id: 5,
    title: "새로운 프로젝트 시작",
    category: "프로젝트",
    date: "2026.11.15",
    description: "새로운 팀 프로젝트를 시작했습니다.",
    likes: 6,
    pinned: false,
  },
];

export const mockGuestbook: GuestbookEntry[] = [
  {
    id: 1,
    writer: "김학생",
    content: "방 너무 예쁘게 꾸몄네요!",
    date: "2026.12.16",
  },
  {
    id: 2,
    writer: "이학생",
    content: "프로젝트 잘 보고 갑니다!",
    date: "2026.12.15",
  },
];
