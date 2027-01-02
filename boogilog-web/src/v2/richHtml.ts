import { apiBaseUrl } from "../pages/auth/authApi";

/** 블로그식 에디터로 쓴 글은 본문 맨 앞에 이 표시를 붙여 HTML 로 저장한다 */
export const HTML_MARK = "<!--boogi-html-->";
export const isRich = (t?: string | null) => String(t ?? "").startsWith(HTML_MARK);

const TAGS = new Set(["P", "DIV", "BR", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "SPAN", "FONT", "H2", "H3", "BLOCKQUOTE", "HR", "UL", "OL", "LI", "A", "IMG", "FIGURE", "FIGCAPTION", "TABLE", "THEAD", "TBODY", "TR", "TD", "TH", "PRE", "CODE", "IFRAME", "SUB", "SUP"]);
const STYLE_OK = /^(color|background-color|font-size|text-align|font-weight|font-style|text-decoration(-line)?)$/;
const YT = /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\/[\w-]+$/;

function cleanStyle(style: string) {
  return style.split(";").map(s => s.trim()).filter(Boolean).filter(s => {
    const [k, ...v] = s.split(":"); const val = v.join(":").trim();
    return STYLE_OK.test(k.trim().toLowerCase()) && !/url\(|expression|javascript/i.test(val);
  }).join("; ");
}

/** 허용한 태그·속성만 남긴다 (보여 줄 때와 저장할 때 둘 다) */
export function sanitize(html: string, forStorage = false): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild as HTMLElement;
  const walk = (el: Element) => {
    for (const child of [...el.children]) {
      if (!TAGS.has(child.tagName)) { child.replaceWith(...[...child.childNodes]); continue; }
      for (const a of [...child.attributes]) {
        const n = a.name.toLowerCase(), v = a.value;
        const keep = n === "style" ? (child.setAttribute("style", cleanStyle(v)), true)
          : n === "href" && child.tagName === "A" ? /^https?:\/\//.test(v)
          : n === "src" && child.tagName === "IMG" ? /^(https?:\/\/|\/images\/\d+$)/.test(v)
          : n === "src" && child.tagName === "IFRAME" ? YT.test(v)
          : n === "data-src" ? /^\/images\/\d+$/.test(v)
          : n === "alt" || n === "colspan" || n === "rowspan" || (n === "color" && child.tagName === "FONT") || (n === "size" && child.tagName === "FONT");
        if (!keep) child.removeAttribute(a.name);
      }
      if (child.tagName === "A") { child.setAttribute("target", "_blank"); child.setAttribute("rel", "noopener noreferrer"); }
      if (child.tagName === "IMG") {
        const rel = child.getAttribute("data-src") || (child.getAttribute("src") ?? "").replace(apiBaseUrl, "");
        if (/^\/images\/\d+$/.test(rel)) { child.setAttribute("data-src", rel); child.setAttribute("src", forStorage ? rel : apiBaseUrl + rel); }
        child.setAttribute("loading", "lazy");
      }
      if (child.tagName === "IFRAME") { child.setAttribute("allowfullscreen", ""); child.setAttribute("frameborder", "0"); }
      walk(child);
    }
  };
  walk(root);
  return root.innerHTML;
}

/** 저장용: 표시 + 정리한 HTML (사진 주소는 /images/N 으로) */
export const toStorage = (html: string) => HTML_MARK + sanitize(html, true);
/** 보여 주기용: 사진 주소를 서버 주소로 */
export const toDisplay = (stored: string) => sanitize(stored.slice(HTML_MARK.length), false);
/** 요약·미리보기용 글자만 */
export function plainText(stored?: string | null) {
  const t = String(stored ?? "");
  if (!isRich(t)) return t;
  const doc = new DOMParser().parseFromString(t.slice(HTML_MARK.length).replace(/<(br|\/p|\/div|\/li|\/h[23]|\/blockquote)[^>]*>/gi, "$&\n"), "text/html");
  return (doc.body.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}
