import { apiRequest, isLiveApi } from "./request";
import type { CreatePostResponse, PostCategory as ApiPostCategory, PostRequest, PostResponse } from "./types/post";
import type { GrantedObjectResponse } from "./types/post";
import { mapPostDto, type PostDto } from "./contractMappers";
import type { MiniHomePost, MiniHomePostDraft, PostCategory } from "../pages/miniHomeP/types/post";
import { postCategories } from "../pages/miniHomeP/types/post";
import rawPosts from "./mocks/posts.json";
import rawManyPosts from "./mocks/posts-many.json";
import rawPresentation from "./mocks/post-presentation.json";

const mockCreatedPosts: MiniHomePost[] = [];
interface PostPresentation { postId: number; updatedAt: string; likeCount: number; commentCount: number; viewCount: number; isLiked: boolean; isPinned: boolean; visibility: "public" | "private"; decoration: MiniHomePost["decoration"]; tags: string[] }
function parsePostPresentation(value: unknown): PostPresentation {
  if (!value || typeof value !== "object" || !("postId" in value) || typeof value.postId !== "number" ||
    !("updatedAt" in value) || typeof value.updatedAt !== "string" || !("likeCount" in value) || typeof value.likeCount !== "number" ||
    !("commentCount" in value) || typeof value.commentCount !== "number" || !("viewCount" in value) || typeof value.viewCount !== "number" ||
    !("isLiked" in value) || typeof value.isLiked !== "boolean" || !("isPinned" in value) || typeof value.isPinned !== "boolean" ||
    !("visibility" in value) || (value.visibility !== "public" && value.visibility !== "private") || !("tags" in value) || !Array.isArray(value.tags) || !("decoration" in value)) {
    throw new Error("게시글 화면 부가 Mock 형식이 올바르지 않아요.");
  }
  const decoration = value.decoration;
  if (decoration !== null && (!decoration || typeof decoration !== "object" || !("itemId" in decoration) || typeof decoration.itemId !== "number" ||
    !("itemType" in decoration) || (decoration.itemType !== "furniture" && decoration.itemType !== "icon"))) throw new Error("게시글 장식 Mock 형식이 올바르지 않아요.");
  if (!value.tags.every((tag) => typeof tag === "string")) throw new Error("게시글 태그 Mock 형식이 올바르지 않아요.");
  return value as PostPresentation;
}
const postPresentation = new Map(rawPresentation.map(parsePostPresentation).map((item) => [item.postId, item]));
const categoryToApi: Record<PostCategory, ApiPostCategory> = {
  class: "CLASS", hackathon: "HACKATHON", contest: "CONTEST", certificate: "CERTIFICATE", extracurricular: "EXTRACURRICULAR", project: "PROJECT",
};
const categoryFromApi = Object.fromEntries(Object.entries(categoryToApi).map(([view, api]) => [api, view])) as Record<ApiPostCategory, PostCategory>;
const categoryLabels = Object.fromEntries(postCategories.map(({ value, label }) => [value, label])) as Record<PostCategory, string>;

function localDateTime(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).format(new Date()).replace(" ", "T");
}

function toApiRequest(draft: MiniHomePostDraft): PostRequest {
  return {
    category: categoryToApi[draft.category], title: draft.title, content: draft.content,
    ...(draft.achieved === undefined ? {} : { achieved: draft.achieved }),
    ...(draft.visibility === undefined ? {} : { visibility: draft.visibility.toUpperCase() as "PUBLIC" | "PRIVATE" }),
    ...(draft.myRole?.trim() ? { myRole: draft.myRole.trim() } : {}),
    ...(draft.resultUrl?.trim() ? { resultUrl: draft.resultUrl.trim() } : {}),
    ...(draft.learned?.trim() ? { learned: draft.learned.trim() } : {}),
    ...(draft.kind?.trim() ? { kind: draft.kind.trim() } : {}),
  };
}

function parsePostResponse(value: unknown): PostResponse {
  if (!value || typeof value !== "object" || !("id" in value) || typeof value.id !== "number" || !Number.isSafeInteger(value.id) ||
    !("userId" in value) || typeof value.userId !== "number" || !Number.isSafeInteger(value.userId) ||
    !("category" in value) || typeof value.category !== "string") throw new Error("게시글 Mock 형식이 올바르지 않아요.");
  const categories: ApiPostCategory[] = ["CLASS", "HACKATHON", "CONTEST", "CERTIFICATE", "EXTRACURRICULAR", "PROJECT"];
  if (!categories.includes(value.category as ApiPostCategory) || !("categoryLabel" in value) || typeof value.categoryLabel !== "string" ||
    !("title" in value) || typeof value.title !== "string" || !("content" in value) || typeof value.content !== "string" ||
    !("aiSummary" in value) || (value.aiSummary !== null && typeof value.aiSummary !== "string") ||
    !("createdAt" in value) || typeof value.createdAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value.createdAt)) throw new Error("게시글 Mock 형식이 올바르지 않아요.");
  for (const key of ["myRole", "resultUrl", "learned", "kind", "visibility"] as const) {
    if (key in value && typeof (value as Record<string, unknown>)[key] !== "string") throw new Error("게시글 선택 필드 Mock 형식이 올바르지 않아요.");
  }
  if ("achieved" in value && typeof value.achieved !== "boolean") throw new Error("게시글 선택 필드 Mock 형식이 올바르지 않아요.");
  return value as PostResponse;
}
const staticPosts = [...rawPosts, ...rawManyPosts].map(parsePostResponse);

export function toViewPost(post: PostResponse, draft?: MiniHomePostDraft, includeMockPresentation = true): MiniHomePost {
  const category = categoryFromApi[post.category];
  const presentation = includeMockPresentation ? postPresentation.get(post.id) : undefined;
  return {
    id: post.id, authorId: post.userId, title: post.title, content: post.content,
    ...(draft ? { contentBlocks: draft.contentBlocks, tags: draft.tags } : { tags: presentation?.tags ?? [] }), category,
    images: [], createdAt: post.createdAt, updatedAt: presentation?.updatedAt ?? post.createdAt,
    likeCount: presentation?.likeCount ?? null, commentCount: presentation?.commentCount ?? null, viewCount: presentation?.viewCount ?? null,
    isLiked: presentation?.isLiked ?? null, isPinned: presentation?.isPinned ?? null,
    visibility: post.visibility === "private" ? "private" : presentation?.visibility ?? "public", decoration: presentation?.decoration ?? null,
    achieved: post.achieved, myRole: post.myRole, resultUrl: post.resultUrl, learned: post.learned, kind: post.kind,
  };
}

function toMockResponse(draft: MiniHomePostDraft): CreatePostResponse {
  const id = Math.max(0, ...staticPosts.map((item) => item.id), ...mockCreatedPosts.map((item) => item.id)) + 1;
  const category = categoryToApi[draft.category];
  const createdAt = localDateTime();
  return {
    post: {
      id, userId: draft.authorId, category, categoryLabel: categoryLabels[draft.category], title: draft.title, content: draft.content,
      aiSummary: null, createdAt,
      ...(draft.achieved === undefined ? {} : { achieved: draft.achieved }),
      ...(draft.visibility ? { visibility: draft.visibility } : {}),
      ...(draft.myRole?.trim() ? { myRole: draft.myRole.trim() } : {}),
      ...(draft.resultUrl?.trim() ? { resultUrl: draft.resultUrl.trim() } : {}),
      ...(draft.learned?.trim() ? { learned: draft.learned.trim() } : {}),
      ...(draft.kind?.trim() ? { kind: draft.kind.trim() } : {}),
    },
    // v0.2 does not say whether an object is always granted or whether this field may be null.
    grantedObject: null,
  };
}

export interface CreatedPostResult { post: MiniHomePost; grantedObject: GrantedObjectResponse | null }

export async function createPost(draft: MiniHomePostDraft, signal?: AbortSignal): Promise<CreatedPostResult> {
  const request = toApiRequest(draft);
  if (isLiveApi("posts")) {
    const response = await apiRequest<{ post: PostDto; grantedObject: CreatePostResponse["grantedObject"] }>("/posts", { method: "POST", body: JSON.stringify(request), signal });
    if (!response) throw new Error("게시글 생성 응답이 비어 있어요.");
    return { post: toViewPost(parsePostResponse(mapPostDto(response.post)), undefined, false), grantedObject: response.grantedObject };
  }
  const response = toMockResponse(draft);
  const post = toViewPost(response.post, draft);
  mockCreatedPosts.unshift(post);
  return { post, grantedObject: response.grantedObject };
}

export async function getPost(postId: number, signal?: AbortSignal): Promise<MiniHomePost | null> {
  if (isLiveApi("posts")) {
    const response = await apiRequest<PostDto>(`/posts/${postId}`, { signal });
    return response ? toViewPost(parsePostResponse(mapPostDto(response)), undefined, false) : null;
  }
  const created = mockCreatedPosts.find((item) => item.id === postId);
  if (created) return { ...created };
  const post = staticPosts.find((item) => item.id === postId);
  return post ? toViewPost(post) : null;
}

/** `/posts` feed is not defined in v0.2; preserve the current aggregate feed in Mock mode. */
export async function getExplorePosts(): Promise<MiniHomePost[]> {
  return [...mockCreatedPosts, ...staticPosts.map((post) => toViewPost(post))];
}

export async function getUserPosts(userId: number, category?: ApiPostCategory, signal?: AbortSignal): Promise<MiniHomePost[]> {
  if (isLiveApi("posts")) {
    const query = category ? `?category=${encodeURIComponent(category)}` : "";
    const response = await apiRequest<PostDto[]>(`/users/${userId}/posts${query}`, { signal });
    return (response ?? []).map((post) => toViewPost(parsePostResponse(mapPostDto(post)), undefined, false));
  }
  const records = staticPosts.filter((post) => post.userId === userId && (!category || post.category === category));
  return [...mockCreatedPosts.filter((post) => post.authorId === userId).map((post) => ({ ...post })), ...records.map((post) => toViewPost(post))];
}

export interface PostUpdateRequest { title?: string; content?: string; visibility?: "PUBLIC" | "PRIVATE"; myRole?: string; resultUrl?: string; learned?: string }
export async function updatePost(postId: number, input: PostUpdateRequest, signal?: AbortSignal): Promise<PostResponse | null> {
  if (isLiveApi("posts")) {
    const response = await apiRequest<PostDto>(`/posts/${postId}`, { method: "PATCH", body: JSON.stringify(input), signal });
    return response ? parsePostResponse(mapPostDto(response)) : null;
  }
  return null;
}
export async function deletePost(postId: number, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("posts")) await apiRequest<null>(`/posts/${postId}`, { method: "DELETE", signal });
  else {
    const index = mockCreatedPosts.findIndex((post) => post.id === postId);
    if (index >= 0) mockCreatedPosts.splice(index, 1);
  }
}
export async function setPinnedPosts(input: number[], signal?: AbortSignal): Promise<void> {
  if (isLiveApi("posts")) await apiRequest<null>("/me/pinned-posts", { method: "PUT", body: JSON.stringify(input), signal });
}
