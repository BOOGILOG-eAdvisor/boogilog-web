// 탐색 카드용 3D 방 그림. 숨은 칸에 방을 하나씩 만들어 찍고 바로 지운다 (WebGL 창을 여러 개 띄우지 않음)
import { createRoom } from "./engine";

export type ShotInput = { key: string; layout?: unknown[]; own?: Record<string, string[]>; charSrc?: string; charName?: string };

const cache = new Map<string, string>();
let queue: Promise<void> = Promise.resolve();

export function cachedShot(key: string) {
  return cache.get(key);
}

export function shootRoom(input: ShotInput): Promise<string | null> {
  const hit = cache.get(input.key);
  if (hit) return Promise.resolve(hit);
  const job = queue.then(() => take(input)).catch(() => null);
  queue = job.then(() => undefined);
  return job;
}

async function take(input: ShotInput): Promise<string | null> {
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  Object.assign(box.style, { position: "fixed", left: "-10000px", top: "0", width: "560px", pointerEvents: "none" });
  document.body.appendChild(box);
  const room = createRoom(box, { readOnly: true, layout: input.layout, own: input.own, charSrc: input.charSrc, charName: input.charName, maxHeight: 360 });
  try {
    await new Promise(r => setTimeout(r, 650)); // 캐릭터·가구 그림 불러오는 시간
    const url = room.image();
    cache.set(input.key, url);
    return url;
  } finally {
    room.destroy();
    box.remove();
  }
}
