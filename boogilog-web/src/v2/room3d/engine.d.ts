export interface RoomHandle {
  setEditable(on: boolean): void;
  snapshot(): string;
  restore(json: string): void;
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
  maxHeight?: number;
  onPost?: (post: string) => void;
}
export function createRoom(root: HTMLElement, opts?: RoomOptions): RoomHandle;
