export type PostCategory = "CLASS" | "HACKATHON" | "CONTEST" | "CERTIFICATE" | "EXTRACURRICULAR" | "PROJECT";
export interface PostRequest { category: PostCategory; title: string; content: string; achieved?: boolean; visibility?: "PUBLIC" | "PRIVATE"; myRole?: string; resultUrl?: string; learned?: string; kind?: string }
export interface PostResponse { id: number; userId: number; category: PostCategory; categoryLabel: string; title: string; content: string; aiSummary: string | null; createdAt: string; achieved?: boolean; visibility?: string; myRole?: string; resultUrl?: string; learned?: string; kind?: string }
export interface GrantedObjectResponse { id: number; type: string; typeLabel: string; postId: number | null; postTitle: string | null; x: number | null; y: number | null }
export interface CreatePostResponse { post: PostResponse; grantedObject: GrantedObjectResponse | null }
