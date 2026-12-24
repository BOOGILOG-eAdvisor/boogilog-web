export type RoadmapBlockType = "COURSE" | "EXTRACURRICULAR" | "ACADEMIC_SYSTEM" | "EMPTY";
export type RoadmapBlockStatus = "COMPLETED" | "IN_PROGRESS" | "PLANNED";
export interface RoadmapBlockResponse { id: number; blockType: RoadmapBlockType; courseCode?: string | null; title: string; category?: string | null; credits?: number | null; status: RoadmapBlockStatus; reason?: string | null; note?: string | null }
export interface RoadmapSemesterResponse { year: number; semester: 1 | 2; credits: number; blocks: RoadmapBlockResponse[] }
export interface RoadmapDetailResponse { id: number; userId: number; title: string; isPrimary: boolean; postgradPlan?: string | null; semesters: RoadmapSemesterResponse[]; shortfalls?: unknown[] }
export interface AcademicSummaryResponse {
  track1: string;
  track2: string;
  requiredCredits: number;
  earnedCredits: number;
  appliedCredits: number;
  gpa: number;
  majorGpa: number;
  maxGpa: number;
  creditCategories: { name: string; earned: number; required: number }[];
  missingRequiredCourses: { courseCode: string; name: string; track: string }[];
  earnedTotal: number;
  recognizedThisSemester: number;
  carryOver: number;
  recognizedTotal: number;
  requiredExtracurricularPoints: number;
}
export interface CourseResponse { courseCode: string; name: string; credits: number; category: string }
