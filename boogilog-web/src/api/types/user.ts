export type PrivacyScope = "PRIVATE" | "HOMEPAGE" | "FORK";
export interface UserSummaryResponse { id: number; nickname: string; grade: number | null; tracks: string[]; privacy: PrivacyScope; profileComplete: boolean }
