// 관리자 API (boogilog-api /admin/*). VITE_API_BASE_URL 이 없으면 시안 가짜 데이터로 보여 줌
import { call, headers, V2ApiError as ApiError } from "./client";
import { apiBaseUrl, getAuthToken, liveApi } from "../../pages/auth/authApi";

export type AdminRange = "MONTH" | "SEMESTER" | "ALL";
export type RoadmapBadge = "NONE" | "ALUMNI" | "PROFESSOR";

export type AdminStats = {
  range: AdminRange;
  since: string | null;
  kpis: {
    students: number;
    totalStudents: number;
    roadmapStudents: number;
    roadmapRate: number;
    forks: number;
    forksPrevious: number | null;
    posts: number;
    aiSummaryRate: number;
  };
  combos: { track1Id: string; track1: string; track2Id: string; track2: string; viewed: number; chosen: number }[];
  topCourses: { rank: number; courseCode: string; courseName: string; students: number }[];
  roadmaps: {
    roadmapId: number;
    userId: number;
    ownerName: string;
    career: string | null;
    tracks: string[];
    forks: number;
    badge: RoadmapBadge;
  }[];
};

export { liveApi, ApiError };

export function fetchAdminStats(range: AdminRange) {
  return call<AdminStats>(`/admin/stats?range=${range}`, { headers: headers() });
}

export function setRoadmapBadge(roadmapId: number, badge: RoadmapBadge) {
  return call<{ roadmapId: number; badge: RoadmapBadge }>(`/admin/roadmaps/${roadmapId}/badge`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify({ badge }),
  });
}

export async function downloadAdminCsv(range: AdminRange) {
  const res = await fetch(`${apiBaseUrl}/admin/stats.csv?range=${range}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new ApiError(res.status, `CSV 실패 (${res.status})`);
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `boogilog-admin-${range.toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** 화면 사용 기록. 로그인 안 했거나 API 없으면 조용히 넘어감 */
export function recordActivity(eventType: string, entityId?: string, entityType?: string) {
  if (!liveApi || !getAuthToken()) return;
  fetch(`${apiBaseUrl}/me/activity`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify({ eventType, entityId, entityType }),
  }).catch(() => undefined);
}
