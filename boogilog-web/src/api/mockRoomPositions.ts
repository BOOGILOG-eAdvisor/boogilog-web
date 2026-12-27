import type { MiniHomeObjectView } from "../pages/miniHomeP/types/miniHome";

const storageKey = "boogilog.mock-room-object-positions.v1";
export type MockRoomObjectPositions = Record<string, { x: number; y: number }>;
export interface KeyValueStorage { getItem(key: string): string | null; setItem(key: string, value: string): void }

export function readMockRoomObjectPositions(storage: KeyValueStorage = localStorage): MockRoomObjectPositions {
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return {};
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(Object.entries(value).filter(([, position]) => position && typeof position === "object" &&
      "x" in position && typeof position.x === "number" && "y" in position && typeof position.y === "number"));
  } catch {
    return {};
  }
}

export function withMockRoomObjectPosition(object: MiniHomeObjectView, positions: MockRoomObjectPositions): MiniHomeObjectView {
  const position = positions[String(object.id)];
  return position ? { ...object, ...position } : { ...object };
}

export function saveMockRoomObjectPosition(objectId: number, x: number, y: number, storage: KeyValueStorage = localStorage): MiniHomeObjectView {
  const positions = readMockRoomObjectPositions(storage);
  const position = { x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)) };
  positions[String(objectId)] = position;
  storage.setItem(storageKey, JSON.stringify(positions));
  return { id: objectId, postId: null, ...position };
}
