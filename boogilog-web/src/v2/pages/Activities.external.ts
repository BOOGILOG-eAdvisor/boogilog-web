import { chip } from "../ui";

/** TODO(API): 링커리어·요즘것들 제휴 목록 API가 생기면 이 예시 배열을 응답으로 바꿔요. */
const EXTERNAL = [
  { source: "링커리어", type: "서포터즈", fit: 92, title: "대학생 IT 서포터즈 12기", meta: "모아테크 · D-9 · 활동비 월 30만원", why: "웹 프로젝트 3 · 해커톤 1" },
  { source: "요즘것들", type: "공모전", fit: 88, title: "공공데이터 활용 아이디어 공모전", meta: "누리데이터재단 · D-21 · 대상 300만원", why: "빅데이터 트랙 · 데이터베이스설계 A0" },
  { source: "링커리어", type: "공모전", fit: 81, title: "캠퍼스 앱 서비스 기획전", meta: "해솔모빌리티 · D-14 · 인턴 연계", why: "학식 알림 웹 프로젝트" },
  { source: "요즘것들", type: "서포터즈", fit: 74, title: "개발자 커뮤니티 운영 서포터즈", meta: "코드온 · D-5 · 수료증", why: "질문함 답변 8 · 게시글 12" },
];

type State = { ext: string; extSaved: Record<string, boolean>; extOn: Record<string, boolean> };
type Patch = (patch: Partial<State>) => void;

/** 대외활동 추천 카드 값. live면 예시 활동이 실제 로드맵에 저장되지 않게 담기 버튼을 잠가요. */
export function externalVals(s: State, set: Patch, live: boolean) {
  return {
    extFs: ["전체", "서포터즈", "공모전"].map(k => chip(k, k === s.ext, () => set({ ext: k }))),
    exts: EXTERNAL.filter(e => s.ext === "전체" || e.type === s.ext).map(e => {
      const saved = !!s.extSaved[e.title], on = !!s.extOn[e.title];
      return { ...e, sBg: e.source === "링커리어" ? "#EEF3FB" : "#FCEDE2", sFg: e.source === "링커리어" ? "#003C8F" : "#9A3412",
        save: () => set({ extSaved: { ...s.extSaved, [e.title]: !saved } }), saveLabel: saved ? "저장됨" : "관심 저장", saveBg: saved ? "#EEF3FB" : "#FFFFFF",
        add: () => set({ extOn: { ...s.extOn, [e.title]: !on } }), off: live,
        addLabel: live ? "담기 준비 중" : on ? "담김" : "로드맵에 담기", addBg: live ? "#F3F4F6" : on ? "#EEF3FB" : "#003C8F", addFg: live ? "#6B7280" : on ? "#003C8F" : "#FFFFFF" };
    }),
  };
}
export const externalPicked = (s: State) => EXTERNAL.filter(e => s.extOn[e.title]).map(e => e.title);
