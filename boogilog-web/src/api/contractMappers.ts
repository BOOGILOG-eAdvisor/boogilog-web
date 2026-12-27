import type { UserSummaryResponse } from "./types/user.ts";

export interface MeDto {
  userId: number;
  displayName: string | null;
  currentGrade: number | null;
  track1: string | null;
  track2: string | null;
  avatarKey: string | null;
  visibility: UserSummaryResponse["privacy"];
  profileCompleted: boolean;
}

export function mapMeDto(dto: MeDto): UserSummaryResponse {
  return {
    id: dto.userId,
    nickname: dto.displayName ?? "",
    grade: dto.currentGrade,
    tracks: [dto.track1, dto.track2].filter((track): track is string => track !== null),
    privacy: dto.visibility,
    profileComplete: dto.profileCompleted,
  };
}

export interface MinihomeCardDto {
  userId: number;
  displayName: string;
  currentGrade: number | null;
  track1: string | null;
  track2: string | null;
  bio: string | null;
  avatarKey: string | null;
  canFork: boolean;
  likeCount: number;
  totalVisits: number;
  postCount: number;
  lastPostAt: string | null;
}

export function mapMinihomeCard(dto: MinihomeCardDto) {
  return {
    id: dto.userId,
    name: dto.displayName,
    grade: dto.currentGrade,
    track1: dto.track1,
    track2: dto.track2,
    bio: dto.bio,
    avatarKey: dto.avatarKey,
    canFork: dto.canFork,
    likeCount: dto.likeCount,
    totalVisitors: dto.totalVisits,
    postCount: dto.postCount,
    lastPostAt: dto.lastPostAt,
  };
}

export function matchesMinihomeNameAndTrack(name: string, tracks: string[], keyword: string, selectedTrack?: string): boolean {
  const normalizedKeyword = keyword.trim().toLocaleLowerCase("ko-KR");
  const searchable = [name, ...tracks].join(" ").toLocaleLowerCase("ko-KR");
  return (!normalizedKeyword || searchable.includes(normalizedKeyword)) && (!selectedTrack || selectedTrack === "all" || tracks.includes(selectedTrack));
}

export interface PostDto {
  id: number;
  userId: number;
  category: string;
  categoryLabel: string;
  title: string;
  content: string;
  achieved: boolean;
  visibility: "PUBLIC" | "PRIVATE";
  myRole: string | null;
  resultUrl: string | null;
  learned: string | null;
  aiSummary: string | null;
  createdAt: string;
}

export function mapPostDto(dto: PostDto) {
  const { myRole, resultUrl, learned, ...requiredFields } = dto;
  return {
    ...requiredFields,
    visibility: dto.visibility.toLowerCase(),
    ...(myRole === null ? {} : { myRole }),
    ...(resultUrl === null ? {} : { resultUrl }),
    ...(learned === null ? {} : { learned }),
    aiSummary: dto.aiSummary,
  };
}
