export interface UnitResponse { id: string; name: string; type?: string }
export interface CourseCompletionResponse { id: number; courseCode: string; name: string; category: string; credits: number; year?: number; semester?: 1 | 2 }
