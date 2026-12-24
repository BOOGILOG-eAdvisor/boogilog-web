import { apiRequest, isLiveApi } from "./request";
import { clearAuthSession, hasAuthSession, storeAuthSession } from "./authToken";

export interface LoginRequest { email: string; password: string }
export interface LoginResponse { token: string }

export async function login(input: LoginRequest, signal?: AbortSignal): Promise<LoginResponse> {
  if (isLiveApi("auth")) {
    const response = await apiRequest<LoginResponse>("/auth/login", {
      method: "POST", body: JSON.stringify(input), signal, skipAuth: true,
    });
    if (!response || typeof response.token !== "string" || !response.token) throw new Error("로그인 응답에 토큰이 없어요.");
    storeAuthSession(response.token, "live");
    return response;
  }
  if (input.email.trim().toLowerCase() !== "admin@hansung.ac.kr" || input.password !== "admin") {
    throw new Error("이메일 또는 비밀번호를 확인해 주세요.");
  }
  const response = { token: "mock-session-token" };
  storeAuthSession(response.token, "mock");
  return response;
}

export function logout(): void { clearAuthSession(); }
export { hasAuthSession };
