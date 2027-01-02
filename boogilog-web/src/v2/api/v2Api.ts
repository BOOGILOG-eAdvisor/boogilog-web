import { call, headers } from "./client";
import { uploadImage } from "../postImages";
export { V2ApiError } from "./client";
export { liveApi } from "../../pages/auth/authApi";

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
  track1Name?: string | null;
  track2Name?: string | null;
  classOf?: string | null;
  desiredCareer?: string | null;
  objectTypes?: string[];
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
  category: "CLASS" | "HACKATHON" | "CONTEST" | "CERTIFICATE" | "EXTRACURRICULAR" | "PROJECT" | "ETC";
  title: string;
  content: string;
  achieved?: boolean;
  kind?: string;
  visibility?: "PUBLIC" | "PRIVATE";
  myRole?: string;
  resultUrl?: string;
  learned?: string;
};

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

/** 3D 방 배치. userId 를 주면 그 사람 부기홈 것 (공개일 때만). 저장한 적 없으면 null */
export async function fetchRoomLayout(userId?: number): Promise<unknown[] | null> {
  const path = userId == null ? "/me/prefs/room3d" : `/users/${userId}/prefs/room3d`;
  const data = await call<unknown>(path, { headers: headers() }).catch(() => null);
  return Array.isArray(data) ? data : null;
}

let roomTimer: ReturnType<typeof setTimeout> | undefined;
export function saveRoomLayout(layout: unknown[]) {
  clearTimeout(roomTimer);
  roomTimer = setTimeout(() => {
    void call<void>("/me/prefs/room3d", { method: "PUT", headers: headers(true), body: JSON.stringify(layout) }).catch(() => undefined);
  }, 500);
}

/** 방 물건(게시글로 받은 것) → 3D 방 가방: 종류 → 연결된 글 제목 */
export function roomOwn(objects: { type: string; postTitle?: string | null }[]): Record<string, string[]> {
  const own: Record<string, string[]> = {};
  for (const o of objects) (own[o.type] ??= []).push(o.postTitle || "게시글");
  return own;
}

export type AiAdvice = { source: "AI" | "RULE"; headline: string; items: { kind: string; title: string; why: string; action: string; href: string }[]; paths: { path: string; why: string }[]; createdAt: string; pending?: boolean };
export function fetchAiAdvice(refresh = false) {
  return call<AiAdvice>(`/me/ai/advice${refresh ? "?refresh=true" : ""}`, { headers: headers(), signal: AbortSignal.timeout(20000) });
}
export type AiPortfolio = { source: "AI" | "RULE"; intro: string; strengths: string[] };
export function fetchAiPortfolio(target: string, items: string[]) {
  return call<AiPortfolio>("/me/ai/portfolio", { method: "POST", headers: headers(true), body: JSON.stringify({ target, items }), signal: AbortSignal.timeout(40000) });
}

/** 탐색 카드용 방 그림 주소. userId 없으면 내 것 */
export async function fetchRoomThumb(userId?: number): Promise<string | null> {
  const path = userId == null ? "/me/prefs/room3d-thumb" : `/users/${userId}/prefs/room3d-thumb`;
  const data = await call<{ url?: string }>(path, { headers: headers() }).catch(() => null);
  return typeof data?.url === "string" ? data.url : null;
}
export async function saveRoomThumb(dataUrl: string) {
  const blob = await (await fetch(dataUrl)).blob();
  const url = await uploadImage(new File([blob], "room.jpg", { type: "image/jpeg" }));
  await call<void>("/me/prefs/room3d-thumb", { method: "PUT", headers: headers(true), body: JSON.stringify({ url }) });
}

/** 학적 상태: 재학 · 휴학 · 졸업 (서버 /me/prefs/enrollment) */
export type Enrollment = "ENROLLED" | "LEAVE" | "GRADUATED";
export type EnrollmentInfo = { status: Enrollment; returnTerm?: string };
export async function fetchEnrollment(userId?: number | null): Promise<EnrollmentInfo | null> {
  const v = await readPref<EnrollmentInfo>("enrollment", userId);
  return v && typeof v === "object" && "status" in v ? v : null;
}
export async function saveEnrollment(info: EnrollmentInfo) {
  await call<void>("/me/prefs/enrollment", { method: "PUT", headers: headers(true), body: JSON.stringify(info) });
}
export const enrollmentLabel = (s?: Enrollment | null) => s === "LEAVE" ? "휴학" : s === "GRADUATED" ? "졸업" : "재학";

/** 모두의 게시글 (로그인 안 해도 공개 글) */
export type FeedItem = { post: PostResponse; authorName: string; avatarKey: string | null; objectType: string | null; objectLabel: string | null };
export function fetchFeed(page = 0, category?: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (category) params.set("category", category);
  return call<FeedItem[]>(`/posts?${params}`, { headers: headers() });
}

/** 방 물건 → {글 제목: 글 번호} (말풍선 링크용) */
export function roomPostIds(objects: RoomObjectResponse[]) {
  const out: Record<string, number> = {};
  for (const o of objects) if (o.postTitle && o.postId != null) out[o.postTitle] = o.postId;
  return out;
}

/** 방 말풍선 글 카드용: 글 제목 → 분류·날짜·요약 */
export function postCardsOf(posts: { title: string; categoryLabel?: string | null; createdAt?: string | null; aiSummary?: string | null; content?: string | null }[]) {
  const out: Record<string, { cat?: string; date?: string; sum?: string }> = {};
  for (const p of posts) if (p && p.title && !out[p.title]) out[p.title] = {
    cat: p.categoryLabel ?? undefined,
    date: p.createdAt ? p.createdAt.slice(0, 10).replaceAll("-", ".") : undefined,
    sum: (p.aiSummary || String(p.content ?? "").replace(/<[^>]+>/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\s+/g, " ").trim().slice(0, 120)) || undefined,
  };
  return out;
}

/** 다른 학생의 대표 로드맵 (공개 설정이 FORK 일 때, 로그인 필요) */
export type SeniorRoadmap = { roadmapId: number; userId: number; displayName: string; title: string; postgradPlan: string | null;
  semesters: { year: number; semester: number; credits: number; blocks: { title: string; blockType: string; category: string | null; credits: number | null; status: string | null }[] }[] };
export function fetchUserRoadmap(userId: number) {
  return call<SeniorRoadmap>(`/users/${userId}/roadmap`, { headers: headers() });
}

/** 학우 대표 로드맵을 내 로드맵으로 가져오기 (Fork) */
export type ForkResult = { forkId: number; roadmapId: number; sourceRoadmapId: number; changes: unknown[]; warnings: string[] };
export function forkRoadmap(roadmapId: number, body: { title?: string; fromYear?: number; asIs?: boolean } = {}) {
  return call<ForkResult>(`/roadmaps/${roadmapId}/fork`, { method: "POST", headers: headers(true), body: JSON.stringify(body) });
}

/** 설정 값 읽기. 서버가 JSON 을 글자(text/plain)로 줄 때도 객체로 바꿔 준다 */
export async function readPref<T>(key: string, userId?: number | null): Promise<T | null> {
  const path = userId == null ? `/me/prefs/${key}` : `/users/${userId}/prefs/${key}`;
  const v = await call<unknown>(path, { headers: headers(), cache: "no-store" }).catch(() => null);
  if (typeof v === "string") { try { return JSON.parse(v) as T; } catch { return null; } }
  return (v ?? null) as T | null;
}
