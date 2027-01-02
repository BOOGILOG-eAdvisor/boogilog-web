import { RoadmapPickLogic } from "../roadmapPick";
import { chip, localStore } from "../ui";
import { errorMessage, fetchPrograms, getCompletions, getPosts, getProgramCompletions } from "../api/studentApi";
import type { Completion, Me, NewBlock, Post, Program, ProgramCompletion } from "../api/studentApi";
import { externalVals } from "./Activities.external";

const CONTEST = "공모전·대회";
const fieldOf = (p: Program) => /창업|스타트업|비즈니스/.test(p.name + p.category) ? "창업" : /SW|AI|코딩|프로그래밍|해커톤|개발|데이터|알고리즘|로봇|소프트웨어/i.test(p.name) ? "SW" : /아이디어|기획|디자인|제안/.test(p.name) ? "아이디어" : "기타";
const blockOf = (p: Program): NewBlock => ({ blockType: "EXTRACURRICULAR", programId: p.programId, title: p.name, points: p.minPoints, note: "공모전" });

type Records = { posts: Post[]; programs: ProgramCompletion[]; courses: Completion[] };
/** AI 분석 API가 없어서 내 기록 개수로만 강점·부족을 정해요. TODO(API): AI 활동 분석이 생기면 교체. */
function analyze({ posts, programs, courses }: Records) {
  const count = (...kinds: Post["category"][]) => posts.filter(p => kinds.includes(p.category)).length;
  const done = (pattern: RegExp) => courses.filter(c => c.status === "COMPLETED" && pattern.test(c.name)).length;
  const points = programs.reduce((sum, p) => sum + p.points, 0), projects = count("PROJECT"), contests = count("HACKATHON", "CONTEST"), certs = count("CERTIFICATE");
  const areas: [string, boolean, boolean][] = [
    ["웹 개발", done(/웹/) >= 2, false], ["데이터 분석", done(/데이터/) >= 2, false],
    ["프로젝트", projects >= 2, !projects], ["해커톤·공모전", contests >= 2, !contests],
    ["비교과", points >= 200, !points], ["자격증", certs >= 1, !certs],
  ];
  return {
    stats: [{ k: "프로젝트", v: projects }, { k: "해커톤·공모전", v: contests }, { k: "비교과", v: points + "P" }, { k: "수상", v: posts.filter(p => p.achieved && p.category !== "CERTIFICATE").length }],
    strong: areas.filter(a => a[1]).map(a => a[0]), weak: areas.filter(a => a[2]).map(a => a[0]),
  };
}

export default class ActivitiesLiveLogic extends RoadmapPickLogic {
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { ...this.state, f: "전체", programs: [] as Program[], loading: true, error: "", records: null as Records | null, recordError: "", ext: "전체", extSaved: {}, extOn: {} };
  }
  didMount() { super.didMount(); void this.load(); }
  async load() {
    this.setState({ loading: true, error: "" });
    try { const programs = await fetchPrograms(CONTEST); if (this.alive) this.setState({ programs, loading: false }); }
    catch (e) { if (this.alive) this.setState({ error: errorMessage(e), loading: false }); }
  }
  async onMe(me: Me) {
    this.setState({ extSaved: localStore.read("external-saved", me.userId, {}) });
    void localStore.pull("external-saved", me.userId, {}).then(extSaved => { if (this.alive) this.setState({ extSaved }); });
    try {
      const [posts, programs, courses] = await Promise.all([getPosts(me.userId), getProgramCompletions(), getCompletions()]);
      if (this.alive) this.setState({ records: { posts, programs, courses } });
    } catch (e) { if (this.alive) this.setState({ recordError: errorMessage(e) }); }
  }
  renderVals() {
    const s = this.state, programs = s.programs as Program[], ids = new Set(programs.map(p => p.programId));
    const result = s.records ? analyze(s.records as Records) : null;
    return {
      ...this.pickVals(b => b.note === "공모전" || (!!b.programId && ids.has(b.programId))),
      badge: "기록 기준", stats: result?.stats ?? ["프로젝트", "해커톤·공모전", "비교과", "수상"].map(k => ({ k, v: "—" })),
      strong: !result ? ["—"] : result.strong.length ? result.strong : ["기록이 더 필요해요"], weak: !result ? ["—"] : result.weak.length ? result.weak : ["없음"], recordError: s.recordError,
      ...externalVals(s, patch => { this.setState(patch); if (patch.extSaved) localStore.write("external-saved", s.me?.userId ?? null, patch.extSaved); }, true),
      fs: ["전체", "SW", "아이디어", "창업", "기타"].map(f => chip(f, f === s.f, () => this.setState({ f }))),
      source: "교내 대회는 2026 가이드북 기준 · 모집 일정은 미확인", loading: s.loading, error: s.error, reload: () => void this.load(),
      list: programs.filter(p => s.f === "전체" || fieldOf(p) === s.f).map(p => ({ field: fieldOf(p), org: p.category, name: p.name, when: [p.period ?? "일정 미정", p.points ? `비교과 ${p.points}P` : ""].filter(Boolean).join(" · "), ...this.button(blockOf(p)) })),
    };
  }
}
