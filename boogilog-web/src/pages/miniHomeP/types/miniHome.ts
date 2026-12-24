export type MiniHomeRoomTheme = "cozy" | "study" | "creative" | "nature" | "night";

export interface MiniHomeUser {
  id: number;
  name: string;
  studentNumber: string;
  admissionYear: number;
  grade: 1 | 2 | 3 | 4;
  department: string;
  followerCount: number;
  likeCount?: number;
  totalVisitors: number;
  recommendationScore: number;
  createdAt: string;
  room: {
    theme: MiniHomeRoomTheme;
  };
}

export interface MiniHomeObjectView {
  id: number;
  postId: number;
}

export interface MiniHomeProfile { name: string; department: string; studentId: string; introduction: string; profileImage?: string }
export interface MiniHomePostSummary { id: number; title: string; category: string; date: string; description: string; likes: number; pinned: boolean }
export interface GuestbookEntry { id: number; writer: string; content: string; date: string }
