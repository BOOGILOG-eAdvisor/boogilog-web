import { useEffect, useRef, useState } from "react";
import { Group, Layer, Rect, Stage, Text } from "react-konva";
import type Konva from "konva";
import type { CharacterPreferences } from "../../../../api/characterPreferences";
import MiniRoomCharacter from "./MiniRoomCharacter";
import type { MiniHomeObjectView, MiniHomeRoomTheme } from "../../types/miniHome";
import {
  canDragRoomObject,
  canOpenRoomObjectPost,
  clampRoomPosition,
  commitRoomPosition,
  getRoomPosition,
  ROOM_OBJECT_HEIGHT,
  ROOM_OBJECT_WIDTH,
  ROOM_COORDINATE_HEIGHT,
  ROOM_COORDINATE_WIDTH,
  roomPositionToScreen,
  screenPositionToRoom,
  type RoomPosition,
} from "./roomCoordinates";
import "./MiniRoomView.css";

const objectSymbols: Record<string, string> = {
  LAPTOP: "💻", TROPHY: "🏆", EVENT_POSTER: "🎭", SKETCHBOOK: "🎨",
  PROJECT_BOARD: "📋", ACTIVITY_BADGE: "🎟️", BLUEPRINT: "📐", PHOTO_ALBUM: "📷",
};

interface MiniRoomViewProps {
  theme?: MiniHomeRoomTheme;
  objects: MiniHomeObjectView[];
  compact?: boolean;
  emptyPreview?: boolean;
  isOwner?: boolean;
  editing?: boolean;
  character?: CharacterPreferences;
  onObjectClick?: (postId: number) => void;
  onPositionChange?: (objectId: number, position: RoomPosition) => Promise<RoomPosition>;
  onError?: (message: string) => void;
}

export default function MiniRoomView({
  theme = "cozy", objects, compact = false, emptyPreview = false, isOwner = false, editing = false, character,
  onObjectClick, onPositionChange, onError,
}: MiniRoomViewProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const recentDragRef = useRef(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const draggable = canDragRoomObject(isOwner, editing, compact);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setSize({ width: element.clientWidth, height: element.clientHeight });
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);

  const moveObject = async (object: MiniHomeObjectView, node: Konva.Node, requested: RoomPosition) => {
    if (!onPositionChange || size.width <= 0 || size.height <= 0) return;
    const previous = getRoomPosition(object);
    const apply = (position: RoomPosition) => {
      const screen = roomPositionToScreen(position, size.width, size.height);
      node.position(screen);
      node.getLayer()?.batchDraw();
    };
    try {
      await commitRoomPosition(previous, requested, (position) => onPositionChange(object.id, position), apply);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "오브젝트 위치를 저장하지 못했습니다.");
    }
  };

  const openObject = (object: MiniHomeObjectView) => {
    if (canOpenRoomObjectPost(object.postId, recentDragRef.current)) onObjectClick?.(object.postId);
  };

  return (
    <div className="mini-room-view">
    <div className={`mini-room-stage theme-${theme}${compact ? " is-compact" : ""}${emptyPreview ? " is-preview-empty" : ""}`}>
      {emptyPreview ? <p className="mini-room-empty-preview">방 미리보기 정보가 없습니다.</p> : <>
        <div className="mini-room-background-pending" aria-label="Room illustration asset is not yet available">
          <span>ROOM ILLUSTRATION</span>
          <strong>Room artwork is being prepared</strong>
          <small>Selected room objects remain interactive</small>
        </div>
        {character && <MiniRoomCharacter preferences={character} />}
        <div ref={stageRef} className="mini-room-canvas-layer" aria-hidden="true">
        {size.width > 0 && size.height > 0 && <Stage width={size.width} height={size.height}>
          <Layer>
            {objects.map((object) => {
              const position = getRoomPosition(object);
              const screen = roomPositionToScreen(position, size.width, size.height);
              const scaleX = size.width / ROOM_COORDINATE_WIDTH;
              const scaleY = size.height / ROOM_COORDINATE_HEIGHT;
              const label = object.typeLabel || object.postTitle || `오브젝트 ${object.id}`;
              const symbol = objectSymbols[object.type ?? ""] ?? "📦";
              return <Group
                key={object.id}
                x={screen.x}
                y={screen.y}
                scaleX={scaleX}
                scaleY={scaleY}
                draggable={draggable}
                onDragEnd={(event) => {
                  recentDragRef.current = true;
                  window.setTimeout(() => { recentDragRef.current = false; }, 300);
                  const requested = screenPositionToRoom(event.target.position(), size.width, size.height);
                  void moveObject(object, event.target, requested);
                }}
                onClick={() => openObject(object)}
                onTap={() => openObject(object)}
              >
                <Rect width={ROOM_OBJECT_WIDTH} height={ROOM_OBJECT_HEIGHT} cornerRadius={12} fill="#ffffff" stroke={editing ? "#6478a8" : "#d9d5e4"} strokeWidth={2} shadowColor="#2a234b" shadowBlur={9} shadowOpacity={0.12} />
                <Text x={8} y={5} width={ROOM_OBJECT_WIDTH - 16} height={33} text={symbol} fontSize={25} align="center" verticalAlign="middle" />
                <Text x={8} y={41} width={ROOM_OBJECT_WIDTH - 16} height={24} text={label} fontSize={12} fill="#454052" align="center" verticalAlign="middle" ellipsis />
              </Group>;
            })}
          </Layer>
        </Stage>}
        </div></>}
    </div>
      {!compact && !emptyPreview && <ul className="mini-room-accessible-list" aria-label="방 오브젝트 목록">
        {objects.map((object) => {
          const label = object.typeLabel || object.postTitle || `오브젝트 ${object.id}`;
          const linkedTitle = object.postTitle || (object.postId ? `게시글 ${object.postId}` : null);
          return <li key={object.id}>
            <button
              type="button"
              disabled={object.postId == null && !draggable}
              aria-label={linkedTitle ? `${label}, 연결된 게시글 ${linkedTitle}` : `${label}${draggable ? ", 화살표 키로 이동" : ""}`}
              onClick={() => openObject(object)}
              onKeyDown={(event) => {
                if (!draggable || !onPositionChange || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
                event.preventDefault();
                const previous = getRoomPosition(object);
                const delta = 10;
                const requested = clampRoomPosition({
                  x: previous.x + (event.key === "ArrowLeft" ? -delta : event.key === "ArrowRight" ? delta : 0),
                  y: previous.y + (event.key === "ArrowUp" ? -delta : event.key === "ArrowDown" ? delta : 0),
                });
                void onPositionChange(object.id, requested).catch((error: unknown) => onError?.(error instanceof Error ? error.message : "오브젝트 위치를 저장하지 못했습니다."));
              }}
            >{label}{linkedTitle && <span> · 게시글: {linkedTitle}</span>}</button>
          </li>;
        })}
      </ul>}
    </div>
  );
}
