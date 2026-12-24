import { apiRequest, isLiveApi } from "./request";
import type { CreatePostResponse, PostCategory, PostRequest, PostResponse } from "./types/post";
import { mockPosts } from "../pages/miniHomeP/data/mockPosts";

export async function createPost(input: PostRequest, signal?: AbortSignal): Promise<CreatePostResponse> {
  if (!isLiveApi("posts")) {
    const post: PostResponse = { id: Math.max(0, ...mockPosts.map((item) => item.id)) + 1, userId: Number(import.meta.env.VITE_API_USER_ID ?? 2), category: input.category, categoryLabel: input.category, title: input.title, content: input.content, aiSummary: null, createdAt: new Date().toISOString().slice(0, 19) };
    return { post, grantedObject: null };
  }
  const result = await apiRequest<CreatePostResponse>("/posts", { method: "POST", body: JSON.stringify(input), signal });
  if (!result) throw new Error("게시글 생성 응답이 비어 있어요.");
  return result;
}
export async function getPost(postId: number, signal?: AbortSignal): Promise<unknown> {
  if (!isLiveApi("posts")) {
    const item = mockPosts.find((post) => post.id === postId);
    if (!item) throw new Error("게시글을 찾을 수 없어요.");
    return toApiPost(item);
  }
  const result = await apiRequest<PostResponse>(`/posts/${postId}`, { signal });
  if (!result) throw new Error("게시글 응답이 비어 있어요.");
  return result;
}
export async function getUserPosts(userId: number, category?: PostCategory, signal?: AbortSignal): Promise<unknown[]> {
  if (!isLiveApi("posts")) return mockPosts.filter((post) => post.authorId === userId && (!category || toApiCategory(post.category) === category)).map(toApiPost);
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  const result = await apiRequest<PostResponse[]>(`/users/${userId}/posts${query}`, { signal });
  if (!result) throw new Error("게시글 목록 응답이 비어 있어요.");
  return result;
}
export async function updatePost(postId: number, input: Partial<PostRequest>, signal?: AbortSignal): Promise<PostResponse | null> {
  if (!isLiveApi("posts")) return null;
  return apiRequest<PostResponse>(`/posts/${postId}`, { method: "PATCH", body: JSON.stringify(input), signal });
}
export async function deletePost(postId: number, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("posts")) await apiRequest<null>(`/posts/${postId}`, { method: "DELETE", signal });
}
export async function setPinnedPosts(input: unknown, signal?: AbortSignal): Promise<void> {
  if (isLiveApi("posts")) await apiRequest<null>("/me/pinned-posts", { method: "PUT", body: JSON.stringify(input), signal });
}

function toApiCategory(category: string): PostCategory {
  return category.toUpperCase() as PostCategory;
}
function toApiPost(post: (typeof mockPosts)[number]): PostResponse {
  return { id: post.id, userId: post.authorId, category: toApiCategory(post.category), categoryLabel: post.category,
    title: post.title, content: post.content, aiSummary: null, createdAt: post.createdAt };
}
