import { apiRequest, isLiveApi } from "./request";
import { academicSummary } from "../pages/mainPage/data/mockMainPage";
export async function getDashboard(signal?: AbortSignal): Promise<unknown> {
  if (!isLiveApi("dashboard")) return { academicSummary };
  return apiRequest<unknown>("/me/dashboard", { signal });
}
export async function getProgramAlerts(signal?: AbortSignal): Promise<unknown[]> {
  return isLiveApi("program-alerts") ? (await apiRequest<unknown[]>("/me/program-alerts", { signal }) ?? []) : [];
}
