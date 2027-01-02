// 부기홈 3D 방. engine.js(Three.js)를 React에 붙이는 얇은 껍데기
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom, type RoomHandle, type RoomOptions } from "./engine";

type Props = Omit<RoomOptions, "editable" | "onPost"> & {
  /** 꾸미기 중인지 */
  editing?: boolean;
  /** 값이 바뀌면 꾸미기 시작 전 배치로 되돌림 (취소) */
  cancelN?: number;
  /** 글 제목 → 글 번호 (말풍선을 누르면 그 글로) */
  postIds?: Record<string, number>;
  postCards?: Record<string, { cat?: string; date?: string; sum?: string }>;
};

export default function Room3D({ editing = false, cancelN = 0, postIds, postCards, ...opts }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const room = useRef<RoomHandle | null>(null);
  const before = useRef<string | null>(null);
  const navigate = useNavigate();
  const optsRef = useRef(opts);
  const editRef = useRef(editing);
  const idsRef = useRef(postIds);
  useEffect(() => { idsRef.current = postIds; }, [postIds]);
  const cardsRef = useRef(postCards);
  useEffect(() => { cardsRef.current = postCards; }, [postCards]);

  useEffect(() => {
    if (!box.current) return;
    const r = createRoom(box.current, { ...optsRef.current, editable: editRef.current, postInfo: (title: string) => cardsRef.current?.[title], onPost: (title: string) => { const id = idsRef.current?.[title]; navigate(id ? `/v2/posts?post=${id}` : "/v2/posts"); } });
    room.current = r;
    return () => { r.destroy(); room.current = null; };
  }, [navigate]);

  useEffect(() => {
    const r = room.current;
    if (!r) return;
    if (editing) before.current = r.snapshot();
    r.setEditable(editing);
  }, [editing]);

  useEffect(() => {
    if (cancelN && before.current) room.current?.restore(before.current);
  }, [cancelN]);

  return <div ref={box} />;
}
