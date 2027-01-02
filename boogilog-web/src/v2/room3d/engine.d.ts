export interface RoomHandle {
  setEditable(on: boolean): void;
  snapshot(): string;
  restore(json: string): void;
  /** 지금 모습 그림 (data URL) */
  image(): string;
  destroy(): void;
}
export interface RoomOptions {
  /** 꾸미기 모드 (끌기·가방 보임) */
  editable?: boolean;
  /** 남의 방: 저장 안 함 */
  readOnly?: boolean;
  charSrc?: string;
  charName?: string;
  /** 처음 배치 (없으면 기본 배치) */
  layout?: unknown[];
  /** 게시글로 받은 오브젝트: 종류 → 연결된 글 제목 목록 */
  own?: Record<string, string[]>;
  storageKey?: string;
  /** 서버에 저장된 내 방 배치 (있으면 브라우저 저장보다 먼저) */
  saved?: unknown[];
  /** 배치가 바뀔 때마다 (서버 저장용) */
  onSave?: (layout: unknown[]) => void;
  /** 배치가 바뀌고 잠시 뒤 방 그림 (data URL, 탐색 카드용) */
  onShot?: (dataUrl: string) => void;
  /** 처음 열 때도 한 번 찍기 */
  shotOnLoad?: boolean;
  maxHeight?: number;
  onPost?: (post: string) => void;
  postInfo?: (post: string) => { cat?: string; date?: string; sum?: string } | undefined;
}
export function createRoom(root: HTMLElement, opts?: RoomOptions): RoomHandle;
