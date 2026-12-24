export type MiniHomeRoomTheme = "cozy" | "study" | "creative" | "nature" | "night";

export interface MiniHomeUser {
  id: number;
  name: string;
  studentNumber: string;
  admissionYear: number;
  grade: 1 | 2 | 3 | 4;
  department: string;
  followerCount: number;
  totalVisitors: number;
  recommendationScore: number;
  createdAt: string;
  room: {
    theme: MiniHomeRoomTheme;
  };
}
