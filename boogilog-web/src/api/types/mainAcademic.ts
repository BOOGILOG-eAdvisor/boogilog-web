export interface AcademicCreditBucket {
  category: string;
  earned: number;
  required: number | null;
  remaining: number | null;
}

export interface AcademicCreditCategory {
  name: string;
  unitId: string | null;
  earned: number;
  required: number | null;
  remaining: number | null;
  details: AcademicCreditBucket[] | null;
}

export interface MissingRequiredCourse {
  courseCode: string;
  name: string;
  track: string;
  recommendedYear: number;
  recommendedSemester: number;
}

export interface MainAcademicSummaryResponse {
  track1: string | null;
  track2: string | null;
  requiredCredits: number | null;
  earnedCredits: number;
  remainingCredits: number | null;
  appliedCredits: number;
  gpa: number | null;
  majorGpa: number | null;
  maxGpa: number;
  major: AcademicCreditCategory | null;
  creditCategories: AcademicCreditCategory[] | null;
  unassignedCredits: number;
  missingRequiredCourses: MissingRequiredCourse[] | null;
  earnedTotal: number;
  recognizedThisSemester: number;
  carryOver: number;
  recognizedTotal: number;
  requiredExtracurricularPoints: number | null;
  notes: string[] | null;
}
