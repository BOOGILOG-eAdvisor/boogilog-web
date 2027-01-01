import { apiBaseUrl, getAuthToken, liveApi } from "../../pages/auth/authApi";

export type DashboardResponse = {
  me: {
    userId: number;
    displayName: string | null;
    currentGrade: number | null;
    track1: string | null;
    track2: string | null;
    avatarKey: string | null;
    visibility: string;
    profileCompleted: boolean;
  } | null;
  academic: {
    track1: string | null;
    track2: string | null;
    requiredCredits: number | null;
    earnedCredits: number;
    remainingCredits: number | null;
    gpa: number | null;
    maxGpa: number;
    missingRequiredCourses: { courseName: string; credit: number }[];
  } | null;
  programs: {
    recognizedPoints: number;
    requiredPoints: number | null;
    remainingPoints: number | null;
    items: { program: { name: string; points?: string; minPoints?: number | null; maxPoints?: number | null }; reason: string }[];
  } | null;
  seniors: {
    userId: number;
    displayName: string;
    avatarKey: string | null;
    grade: number | null;
    tracks: string[];
    career: string | null;
    match: string;
    likeCount: number;
    visitCount: number;
    canFork: boolean;
    roadmapId: number | null;
    roadmapTitle: string | null;
    reason: string;
  }[];
  notes: string[];
};

export type MinihomeCard = {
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
};

export type MinihomeLikeResponse = {
  count: number;
  likedByMe: boolean;
};

export type GoalResponse = {
  id: number;
  title: string;
  dueDate: string | null;
  progress: number;
  dDay: number | null;
  done: boolean;
};

export type MinihomeResponse = {
  owner: {
    userId: number;
    displayName: string;
    studentNumber: string | null;
    classOf: string | null;
    currentGrade: number | null;
    admissionUnitId: string | null;
    track1: string | null;
    track2: string | null;
    desiredCareer: string | null;
    interests: string[];
    bio: string | null;
    avatarKey: string | null;
    intro: string | null;
    bgmTitle: string | null;
    bgmUrl: string | null;
  };
  visibility: string;
  isOwner: boolean;
  canFork: boolean;
  visits: { today: number; total: number };
  likes: MinihomeLikeResponse;
  pinnedPosts: PostResponse[];
  recentPosts: PostResponse[];
  objects: RoomObjectResponse[];
  goals: GoalResponse[];
  badges: unknown[];
};

export type RoomObjectResponse = {
  id: number;
  type: string;
  typeLabel: string;
  postId: number | null;
  postTitle: string | null;
  x: number;
  y: number;
};

export type PostResponse = {
  id: number;
  userId: number;
  category: string;
  categoryLabel: string;
  title: string;
  content: string;
  achieved: boolean;
  visibility: string;
  myRole: string | null;
  resultUrl: string | null;
  learned: string | null;
  aiSummary: string | null;
  likeCount: number;
  likedByMe: boolean;
  displayOrder: number | null;
  createdAt: string;
};

export type PostCreateResponse = {
  post: PostResponse;
  grantedObject: RoomObjectResponse;
};

export type PostCreateRequest = {
  category: "CLASS" | "HACKATHON" | "CONTEST" | "CERTIFICATE" | "EXTRACURRICULAR" | "PROJECT";
  title: string;
  content: string;
  achieved?: boolean;
  kind?: string;
  visibility?: "PUBLIC" | "PRIVATE";
  myRole?: string;
  resultUrl?: string;
  learned?: string;
};

export class V2ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export { liveApi };

function headers(json = false): HeadersInit {
  const result: Record<string, string> = { Accept: "application/json" };
  const token = getAuthToken();
  if (token) result.Authorization = `Bearer ${token}`;
  if (json) result["Content-Type"] = "application/json";
  return result;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store", ...init });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new V2ApiError(
      response.status,
      typeof body?.message === "string" ? body.message : `요청 실패 (${response.status})`,
    );
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export function fetchDashboard() {
  return call<DashboardResponse>("/me/dashboard", { headers: headers() });
}

export function fetchMinihomes(unitId?: string, sort: "likes" | "recent" = "likes") {
  const params = new URLSearchParams({ sort });
  if (unitId) params.set("unitId", unitId);
  return call<MinihomeCard[]>(`/minihomes?${params}`, { headers: headers() });
}

export function fetchMinihome(userId: number) {
  return call<MinihomeResponse>(`/users/${userId}/minihome`, { headers: headers() });
}

export function fetchUserPosts(userId: number, category?: string) {
  const params = category ? `?category=${encodeURIComponent(category)}` : "";
  return call<PostResponse[]>(`/users/${userId}/posts${params}`, { headers: headers() });
}

export function fetchPost(postId: number) {
  return call<PostResponse>(`/posts/${postId}`, { headers: headers() });
}

export function likeMinihome(userId: number) {
  return call<MinihomeLikeResponse>(`/users/${userId}/like`, {
    method: "POST",
    headers: headers(),
  });
}

export function unlikeMinihome(userId: number) {
  return call<void>(`/users/${userId}/like`, {
    method: "DELETE",
    headers: headers(),
  });
}

export function createPost(request: PostCreateRequest) {
  return call<PostCreateResponse>("/posts", {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(request),
  });
}
