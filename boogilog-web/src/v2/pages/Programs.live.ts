import { DCLogic } from "../runtime";
import { getAuthToken } from "../../pages/auth/authApi";
import { chip, localStore } from "../ui";
import { errorMessage, fetchPrograms, getMe, getProfile } from "../api/studentApi";
import type { Program } from "../api/studentApi";

const AREAS = ["SW·코딩", "진로·취업", "학습", "창업", "상담"];
const PAGE = 30;
/** 서버 분류(지원영역)를 시안의 알림 분야로 묶어요. 코딩 관련은 프로그램 이름으로 찾아요. */
const areaOf = (p: Program) => /창업/.test(p.category) ? "창업" : /심리|상담/.test(p.category) ? "상담" : /SW|AI|코딩|프로그래밍|해커톤|소프트웨어|알고리즘|빅데이터/i.test(p.name) ? "SW·코딩" : /진로|취업/.test(p.category) ? "진로·취업" : "학습";
const POINTS: Record<string, (p: Program) => boolean> = {
  "전체": () => true,
  "5P": p => p.minPoints === 5,
  "10~30P": p => p.minPoints != null && p.minPoints >= 10 && p.minPoints <= 30,
  "40P 이상": p => (p.maxPoints ?? 0) >= 40,
};
type Prefs = { subs: Record<string, boolean>; saved: Record<string, boolean> };

export default class ProgramsLiveLogic extends DCLogic {
  controller?: AbortController;
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { userId: null as number | null, subs: {}, saved: {}, view: "전체", pf: "전체", shown: PAGE, programs: [] as Program[], keywords: [] as string[], loading: true, error: "" };
  }
  didMount() { this.controller = new AbortController(); void this.load(); void this.loadMine(); }
  willUnmount() { this.controller?.abort(); }
  async load() {
    const signal = this.controller?.signal;
    this.setState({ loading: true, error: "" });
    try { const programs = await fetchPrograms("", signal); if (!signal?.aborted) this.setState({ programs, loading: false }); }
    catch (e) { if (!signal?.aborted) this.setState({ error: errorMessage(e), loading: false }); }
  }
  async loadMine() {
    const signal = this.controller?.signal;
    let userId: number | null = null;
    if (getAuthToken()) {
      try {
        const me = await getMe(); userId = me.userId;
        if (me.profileCompleted) { const profile = await getProfile(); if (!signal?.aborted) this.setState({ keywords: [...(profile.interests ?? []), ...profile.desiredCareer.split(/\s+/).filter(k => k.length >= 2 && !/개발자|엔지니어|전문가/.test(k))] }); }
      } catch { /* 내 정보가 없어도 비교과 목록은 볼 수 있어요. */ }
    }
    const prefs = await localStore.pull<Partial<Prefs>>("programs", userId, {});
    if (!signal?.aborted) this.setState({ userId, ...prefs, ...(prefs.subs && Object.values(prefs.subs).some(Boolean) ? { view: "알림 분야" } : {}) });
  }
  /** 관심 저장·알림 분야는 /me/prefs/programs 에 저장 (localStore) */
  keep(patch: Partial<Prefs>) {
    this.setState(patch);
    localStore.write("programs", this.state.userId, { subs: this.state.subs, saved: this.state.saved });
  }
  renderVals() {
    const s = this.state, all = s.programs as Program[], subs = s.subs as Prefs["subs"], saved = s.saved as Prefs["saved"];
    const list = all.filter(p => s.view === "알림 분야" ? subs[areaOf(p)] : s.view === "관심 저장" ? saved[p.programId] : true).filter(POINTS[s.pf]);
    const on = AREAS.filter(a => subs[a]);
    return {
      live: true, loading: s.loading, error: s.error, reload: () => void this.load(),
      subs: AREAS.map(a => ({ label: a, mark: subs[a] ? "●" : "○", go: () => this.keep({ subs: { ...subs, [a]: !subs[a] } }), bg: subs[a] ? "#EEF3FB" : "#FFFFFF", fg: subs[a] ? "#003C8F" : "#6B7280", border: subs[a] ? "1px solid #2C82C9" : "1px solid #E5E9F0" })),
      ptsF: Object.keys(POINTS).map(k => chip(k, k === s.pf, () => this.setState({ pf: k, shown: PAGE }))),
      rule: [on.join(" · ") || "아직 고른 분야 없음", s.pf === "전체" ? "" : s.pf].filter(Boolean).join(" · "),
      source: "2026 비교과 가이드북 기준 · 모집 일정과 방식은 스마트자기관리시스템에서 확인 · 알림 분야와 관심 저장은 내 계정에 저장",
      views: ["알림 분야", "전체", "관심 저장"].map(k => chip(k, k === s.view, () => this.setState({ view: k, shown: PAGE }))),
      total: list.length, none: !s.loading && !s.error && !list.length, more: list.length > s.shown ? () => this.setState({ shown: s.shown + PAGE }) : null,
      list: list.slice(0, s.shown).map(p => ({
        name: p.name, d: p.period ?? "일정 미정", dBg: "#F3F4F6", dFg: "#374151", area: areaOf(p), match: (s.keywords as string[]).some(k => p.name.includes(k)),
        meta: [p.category, p.activityType, p.points ? p.points + "P" : "포인트 미정"].filter(Boolean).join(" · "),
        save: () => this.keep({ saved: { ...saved, [p.programId]: !saved[p.programId] } }), sLabel: saved[p.programId] ? "저장됨" : "관심 저장", sBg: saved[p.programId] ? "#EEF3FB" : "#FFFFFF",
      })),
    };
  }
}
