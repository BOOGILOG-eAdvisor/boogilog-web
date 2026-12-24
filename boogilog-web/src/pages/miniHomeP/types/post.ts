
/** 게시글 카테고리 */
export type PostCategory =
  | "class"         // 수업
  | "hackathon"     // 해커톤
  | "contest"       // 공모전
  | "certificate"   // 자격증
  | "extracurricular" // 비교과
  | "project";      // 프로젝트

/** 게시글 공개 범위 */
export type PostVisibility =
  | "public"  // 전체 공개
  | "private"; // 비공개

/** 게시글 장식 아이템 */
export interface PostDecoration {
  itemId: number;
  itemType: "furniture" | "icon";
}

export type PostContentBlock =
  | {
      id: number;
      type: "text";
      text: string;
      fontFamily: "sans" | "serif" | "mono";
      fontSize: "small" | "medium" | "large";
      align: "left" | "center" | "right";
    }
  | { id: number; type: "image"; src: string; alt: string }
  | { id: number; type: "video"; url: string }
  | { id: number; type: "link"; label: string; url: string };

/** 게시글 데이터 */
export interface MiniHomePost {
  id: number;
  authorId: number;

  // 게시글 기본 정보
  title: string;
  content: string;
  contentBlocks?: PostContentBlock[];
  category: PostCategory;
  tags?: string[];

  // 첨부 이미지
  images: string[];

  // 작성 및 수정 일시
  createdAt: string;
  updatedAt: string;

  // 소셜 기능
  likeCount: number;
  commentCount: number;
  viewCount: number;

  // 사용자별 상태
  isLiked: boolean;
  isPinned: boolean;

  // 공개 범위
  visibility: PostVisibility;

  // 미니홈피 장식 아이템
  decoration: PostDecoration | null;
  achieved?: boolean;
  myRole?: string;
  resultUrl?: string;
  learned?: string;
  kind?: string;
}

export interface MiniHomePostDraft {
  authorId: number;
  title: string;
  content: string;
  contentBlocks: PostContentBlock[];
  category: PostCategory;
  tags: string[];
  visibility: PostVisibility;
  decoration: PostDecoration | null;
  achieved?: boolean;
  myRole?: string;
  resultUrl?: string;
  learned?: string;
  kind?: string;
}

/** 게시글 카테고리 표시 정보 */
export const postCategories: {
  value: PostCategory;
  label: string;
}[] = [
  { value: "class", label: "수업" },
  { value: "hackathon", label: "해커톤" },
  { value: "contest", label: "공모전" },
  { value: "certificate", label: "자격증" },
  { value: "extracurricular", label: "비교과" },
  { value: "project", label: "프로젝트" },
];

/** 기존 세부 분류에서 태그로 옮긴 선택지 */
export const postTagOptions = [
  "학습·수업", "창작·제작", "연구·탐구", "동아리", "수상", "대외활동",
  "자격·어학", "진로·취업", "봉사·사회참여", "전시·발표", "기타",
];

