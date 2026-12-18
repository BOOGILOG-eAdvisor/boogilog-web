
/** 게시글 카테고리 */
export type PostCategory =
  | "study"       // 학습·수업
  | "project"     // 프로젝트
  | "creation"    // 창작·제작
  | "research"    // 연구·탐구
  | "club"        // 동아리
  | "award"       // 수상
  | "activity"    // 대외활동
  | "certificate" // 자격·어학
  | "career"      // 진로·취업
  | "volunteer"   // 봉사·사회참여
  | "exhibition"  // 전시·발표
  | "etc";        // 기타

/** 게시글 공개 범위 */
export type PostVisibility =
  | "public"  // 전체 공개
  | "private"; // 비공개

/** 게시글 장식 아이템 */
export interface PostDecoration {
  itemId: string;
  itemType: "furniture" | "icon";
}

export type PostContentBlock =
  | {
      id: string;
      type: "text";
      text: string;
      fontFamily: "sans" | "serif" | "mono";
      fontSize: "small" | "medium" | "large";
      align: "left" | "center" | "right";
    }
  | { id: string; type: "image"; src: string; alt: string }
  | { id: string; type: "video"; url: string }
  | { id: string; type: "link"; label: string; url: string };

/** 게시글 데이터 */
export interface MiniHomePost {
  id: string;
  authorId: string;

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
}

/** 게시글 카테고리 표시 정보 */
export const postCategories: {
  value: PostCategory;
  label: string;
}[] = [
  { value: "study", label: "학습·수업" },
  { value: "project", label: "프로젝트" },
  { value: "creation", label: "창작·제작" },
  { value: "research", label: "연구·탐구" },
  { value: "club", label: "동아리" },
  { value: "award", label: "수상" },
  { value: "activity", label: "대외활동" },
  { value: "certificate", label: "자격·어학" },
  { value: "career", label: "진로·취업" },
  { value: "volunteer", label: "봉사·사회참여" },
  { value: "exhibition", label: "전시·발표" },
  { value: "etc", label: "기타" },
];

