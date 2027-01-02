import { apiBaseUrl, getAuthToken } from "../pages/auth/authApi";
import { plainText } from "./richHtml";

export const IMAGE_LINE = /^!\[([^\]]*)\]\((\/images\/\d+)\)$/;

/** 본문에서 사진 줄(![설명](/images/12))을 뺀 글만 (요약·미리보기용) */
export function stripImages(text?: string | null): string {
  return plainText(text).split("\n").filter(line => !IMAGE_LINE.test(line.trim())).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function imageSrc(path: string) {
  return `${apiBaseUrl}${path}`;
}

/** 사진을 줄여서(긴 변 1600px, JPEG) 올리고 "/images/12" 를 돌려준다 */
export async function uploadImage(file: File): Promise<string> {
  const blob = file.type === "image/gif" ? file : await shrink(file);
  const form = new FormData();
  form.append("file", blob, file.type === "image/gif" ? file.name : "photo.jpg");
  const token = getAuthToken();
  const res = await fetch(`${apiBaseUrl}/me/images`, { method: "POST", body: form, headers: token ? { Authorization: `Bearer ${token}` } : {} });
  const data = await res.json().catch(() => null);
  if (!res.ok || typeof data?.url !== "string") throw new Error(typeof data?.message === "string" ? data.message : "사진을 올리지 못했어요.");
  return data.url;
}

async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("사진 파일을 읽지 못했어요."));
      el.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve) => canvas.toBlob(b => resolve(b ?? file), "image/jpeg", 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}
