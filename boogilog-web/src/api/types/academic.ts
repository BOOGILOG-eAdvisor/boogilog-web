export interface UnitResponse { id: string; name: string; type?: string }
export interface CourseCompletionResponse { id: number; courseCode: string; name: string; category: string; credits: number; year?: number; semester?: 1 | 2 }

export interface TrackRecommendationRequest {
  admissionUnitId: string;
  careerCategory: string;
  interests: string[];
  assessment?: { source: string; topJobs: string[] };
}
export interface TrackRecommendationItem { unitId: string; name: string; score: number; reason: string }
export interface TrackRecommendationSenior { userId: number; displayName: string; unitId: string }
export interface TrackRecommendationResponse {
  byGrades: TrackRecommendationItem[];
  byCareer: TrackRecommendationItem[];
  seniors: TrackRecommendationSenior[];
}
