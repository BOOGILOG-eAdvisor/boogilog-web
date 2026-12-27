export type MiniHomeRoomTheme = "cozy" | "study" | "creative" | "nature" | "night";

export interface MiniHomeUser {
  id: number;
  name: string;
  studentNumber?: string;
  admissionYear?: number;
  grade?: number | null;
  department?: string;
  tracks?: string[];
  followerCount?: number;
  likeCount?: number;
  totalVisitors?: number;
  recommendationScore?: number;
  createdAt?: string;
  room?: {
    theme: MiniHomeRoomTheme;
  };
  roomObjects?: MiniHomeObjectView[];
}

export interface MiniHomeObjectView {
  id: number;
  postId: number | null;
  type?: string;
  typeLabel?: string;
  postTitle?: string | null;
  x?: number | null;
  y?: number | null;
}

export interface MiniHomeProfile { name: string; department: string; classOf: string | null; introduction: string; tracks: string[]; desiredCareer: string | null; interests: string[]; profileImage?: string }
export interface MiniHomePostSummary { id: number; title: string; category: string; date: string; description: string; likes?: number; pinned: boolean }
export interface GuestbookEntry { id: number; writer: string; content: string; date: string }
