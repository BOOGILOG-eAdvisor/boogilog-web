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

export type NotificationResponse = {
  id: number;
  kind: string;
  kindLabel: string;
  content: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

export type NotificationListResponse = {
  unreadCount: number;
  items: NotificationResponse[];
};

export type CalendarResponse = {
  id: number;
  title: string;
  startsOn: string;
  endsOn: string | null;
  kind: string;
  link: string | null;
  note: string | null;
  dDay: number;
};

export type BannerResponse = {
  kind: string;
  title: string;
  why: string;
  cta: string;
  href: string;
  dday: string;
  basis: string[];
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

export type PostListSort = "new" | "like" | "manual";

export type QuestionResponse = {
  id: number;
  content: string;
  anonymous: boolean;
  authorName: string;
  authorUserId: number | null;
  answer: string | null;
  answered: boolean;
  mine: boolean;
  answeredAt: string | null;
  createdAt: string;
};

export type QuestionListResponse = {
  openCount: number;
  items: QuestionResponse[];
};

export type GoalRequest = {
  title: string;
  dueDate?: string | null;
  progress?: number;
};

export type GoalUpdateRequest = {
  title?: string;
  dueDate?: string;
  clearDueDate?: boolean;
  progress?: number;
};

export type HomeIntroResponse = {
  intro: string | null;
  bgmTitle: string | null;
  bgmUrl: string | null;
  nickname: string | null;
};

export type HomeIntroRequest = Partial<HomeIntroResponse>;

export type FieldScope = "ALL" | "TRACK" | "ME";
export type PrivacyVisibility = "PRIVATE" | "HOMEPAGE" | "FORK";

export type PrivacyRequest = {
  visibility: PrivacyVisibility;
  showStudentNumber: boolean;
  showCourseCompletions: boolean;
  showProgramPoints: boolean;
  displayNameMode: "REAL" | "NICK" | "ANON";
  fieldVisibility: Record<string, FieldScope>;
  smallGroupGuard: boolean;
};

export type PrivacyResponse = PrivacyRequest;

export type PostLikeResponse = {
  likeCount: number;
  likedByMe: boolean;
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

export function fetchNotifications() {
  return call<NotificationListResponse>("/me/notifications", { headers: headers() });
}

export function readNotification(notificationId: number) {
  return call<NotificationResponse>(`/me/notifications/${notificationId}/read`, {
    method: "PATCH",
    headers: headers(),
  });
}

export function readAllNotifications() {
  return call<void>("/me/notifications/read-all", { method: "PATCH", headers: headers() });
}

export function fetchAcademicCalendar(from: string, to: string) {
  const params = new URLSearchParams({ from, to });
  return call<CalendarResponse[]>(`/academic-calendar?${params}`, { headers: headers() });
}

export function fetchBanners() {
  return call<BannerResponse[]>("/me/banners", { headers: headers() });
}

export function fetchMinihomes(unitId?: string, sort: "likes" | "recent" = "likes") {
  const params = new URLSearchParams({ sort });
  if (unitId) params.set("unitId", unitId);
  return call<MinihomeCard[]>(`/minihomes?${params}`, { headers: headers() });
}

export function fetchMinihome(userId: number) {
  return call<MinihomeResponse>(`/users/${userId}/minihome`, { headers: headers() });
}

export function fetchUserPosts(userId: number, category?: string, sort: PostListSort = "new") {
  const params = new URLSearchParams({ sort });
  if (category) params.set("category", category);
  return call<PostResponse[]>(`/users/${userId}/posts?${params}`, { headers: headers() });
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

export function likePost(postId: number) {
  return call<PostLikeResponse>(`/posts/${postId}/like`, { method: "POST", headers: headers() });
}

export function unlikePost(postId: number) {
  return call<PostLikeResponse>(`/posts/${postId}/like`, { method: "DELETE", headers: headers() });
}

export function setPostOrder(postIds: number[]) {
  return call<PostResponse[]>("/me/post-order", {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(postIds),
  });
}

export function fetchQuestions(userId: number, status?: "OPEN" | "ANSWERED") {
  const params = status ? `?status=${status}` : "";
  return call<QuestionListResponse>(`/users/${userId}/questions${params}`, { headers: headers() });
}

export function createQuestion(userId: number, content: string, anonymous: boolean) {
  return call<QuestionResponse>(`/users/${userId}/questions`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify({ content, anonymous }),
  });
}

export function answerQuestion(questionId: number, answer: string) {
  return call<QuestionResponse>(`/questions/${questionId}/answer`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ answer }),
  });
}

export function hideQuestion(questionId: number) {
  return call<void>(`/questions/${questionId}/hide`, { method: "PATCH", headers: headers() });
}

export function fetchGoals(userId: number) {
  return call<GoalResponse[]>(`/users/${userId}/goals`, { headers: headers() });
}

export function createGoal(request: GoalRequest) {
  return call<GoalResponse>("/me/goals", {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(request),
  });
}

export function updateGoal(goalId: number, request: GoalUpdateRequest) {
  return call<GoalResponse>(`/goals/${goalId}`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify(request),
  });
}

export function deleteGoal(goalId: number) {
  return call<void>(`/goals/${goalId}`, { method: "DELETE", headers: headers() });
}

export function fetchHomeIntro() {
  return call<HomeIntroResponse>("/me/intro", { headers: headers() });
}

export function saveHomeIntro(request: HomeIntroRequest) {
  return call<HomeIntroResponse>("/me/intro", {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(request),
  });
}

export function fetchPrivacy() {
  return call<PrivacyResponse>("/me/privacy", { headers: headers() });
}

export function savePrivacy(request: PrivacyRequest) {
  return call<PrivacyResponse>("/me/privacy", {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(request),
  });
}

export function linkRoomObjectPost(objectId: number, postId: number) {
  return call<RoomObjectResponse>(`/objects/${objectId}/post`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ postId }),
  });
}

export function moveRoomObject(objectId: number, x: number, y: number) {
  return call<RoomObjectResponse>(`/objects/${objectId}/position`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ x, y }),
  });
}
