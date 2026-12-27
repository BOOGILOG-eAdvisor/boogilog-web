import type { MiniHomeObjectView } from "../../types/miniHome";

// RoomObject stores non-negative integer room coordinates. The server has no
// upper bound yet, so the frontend room uses this stable logical canvas size.
export const ROOM_COORDINATE_WIDTH = 1000;
export const ROOM_COORDINATE_HEIGHT = 600;
export const ROOM_OBJECT_WIDTH = 150;
export const ROOM_OBJECT_HEIGHT = 76;

export interface RoomPosition { x: number; y: number }

export function defaultRoomPosition(id: number): RoomPosition {
  const seed = Math.abs(Math.trunc(id)) || 1;
  const column = seed % 5;
  const row = Math.floor(seed / 5) % 3;
  return {
    x: 45 + column * 177 + ((seed * 37) % 31),
    y: 105 + row * 137 + ((seed * 19) % 29),
  };
}

export function clampRoomPosition(position: RoomPosition): RoomPosition {
  return {
    x: Math.round(Math.max(0, Math.min(ROOM_COORDINATE_WIDTH - ROOM_OBJECT_WIDTH, position.x))),
    y: Math.round(Math.max(0, Math.min(ROOM_COORDINATE_HEIGHT - ROOM_OBJECT_HEIGHT, position.y))),
  };
}

export function getRoomPosition(object: Pick<MiniHomeObjectView, "id" | "x" | "y">): RoomPosition {
  if (Number.isFinite(object.x) && Number.isFinite(object.y) && object.x! >= 0 && object.y! >= 0) {
    return clampRoomPosition({ x: object.x!, y: object.y! });
  }
  return clampRoomPosition(defaultRoomPosition(object.id));
}

export function roomPositionToScreen(position: RoomPosition, width: number, height: number): RoomPosition {
  return { x: (position.x / ROOM_COORDINATE_WIDTH) * width, y: (position.y / ROOM_COORDINATE_HEIGHT) * height };
}

export function screenPositionToRoom(position: RoomPosition, width: number, height: number): RoomPosition {
  if (width <= 0 || height <= 0) return { x: 0, y: 0 };
  return clampRoomPosition({ x: (position.x / width) * ROOM_COORDINATE_WIDTH, y: (position.y / height) * ROOM_COORDINATE_HEIGHT });
}

export function canDragRoomObject(isOwner: boolean, editing: boolean, compact: boolean): boolean {
  return isOwner && editing && !compact;
}

export function canOpenRoomObjectPost(postId: number | null | undefined, draggedRecently: boolean): postId is number {
  return postId !== null && postId !== undefined && !draggedRecently;
}

export async function commitRoomPosition(
  previous: RoomPosition,
  requested: RoomPosition,
  persist: (position: RoomPosition) => Promise<RoomPosition>,
  apply: (position: RoomPosition) => void,
): Promise<RoomPosition> {
  try {
    const saved = await persist(requested);
    apply(saved);
    return saved;
  } catch (error) {
    apply(previous);
    throw error;
  }
}
