import { stripImages } from "../postImages";
import { fetchAiPortfolio } from "../api/v2Api";
import { DCLogic } from "../runtime";
import { chip, kindStyle, localStore } from "../ui";
import { fetchUnits } from "../../pages/academicPlan/advisingApi";
import { fetchAcademicSummary, fetchRoadmapDetail, request } from "../../pages/academicPlan/roadmapApi";
import type { AcademicSummary, RoadmapDetail } from "../../pages/academicPlan/roadmapApi";
import { errorMessage, getCompletions, getMe, getPosts, getProfile, getProgramCompletions, getTracks, listRoadmaps } from "../api/studentApi";
import type { Completion, Me, Post, Profile, ProgramCompletion, Tracks } from "../api/studentApi";

const GROUPS = ["수업", "프로젝트·게시글", "비교과", "자격증·어학"] as const;
type Item = { id: string; g: typeof GROUPS[number]; title: string; when: string; grade?: string; pts?: string; desc: string; text: string; post?: Post; major?: boolean };
/** 직무별로 먼저 보여줄 기록을 고르는 단어. 목록에 없는 진로는 진로 이름의 단어로 찾아요. */
const JOB_WORDS: [RegExp, RegExp][] = [
  [/백엔드|서버/, /서버|웹|데이터베이스|자료구조|알고리즘|프로그래밍|클라우드|네트워크|운영체제/],
  [/프론트|웹/, /웹|프레임워크|UI|UX|디자인|프로그래밍/],
  [/데이터|AI|인공지능/, /데이터|통계|인공지능|머신러닝|AI|수학|대수|프로그래밍/],
  [/전산|공공/, /데이터베이스|자료구조|운영체제|네트워크|보안|프로그래밍|컴퓨터/],
];
const SKILLS: [string, RegExp][] = [["Python", /python|파이썬/i], ["Java", /\bjava\b|자바(?!스크립트)/i], ["C", /C언어|\bC\b(?![+#])/], ["JavaScript", /javascript|자바스크립트/i], ["TypeScript", /typescript|타입스크립트/i], ["React", /react|리액트/i], ["Spring Boot", /spring|스프링/i], ["SQL", /\bsql\b|데이터베이스/i], ["AWS", /\baws\b/i], ["Docker", /docker|도커/i], ["Figma", /figma|피그마/i], ["크롤링", /크롤/]];
const wordsFor = (job: string) => JOB_WORDS.find(([name]) => name.test(job))?.[1] ?? new RegExp(job.split(/\s+/).filter(w => w.length >= 2).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") || "$^");
const month = (value: string) => value.slice(0, 7).replace("-", ".");
const clip = (value: string) => value.length > 220 ? value.slice(0, 220) + "…" : value;

function toItems(courses: Completion[], posts: Post[], programs: ProgramCompletion[]): Item[] {
  return [
    ...courses.filter(c => c.status === "COMPLETED").map(c => ({ id: "c" + c.id, g: "수업" as const, title: c.name, when: `${c.academicYear}-${c.semester}`, grade: c.grade ?? undefined, desc: `${kindStyle(c.category).kind} · ${c.credits}학점`, text: c.name, major: /^전/.test(c.category) })),
    ...posts.map(p => ({ id: "p" + p.id, g: p.category === "CERTIFICATE" ? "자격증·어학" as const : "프로젝트·게시글" as const, title: p.title, when: month(p.createdAt), desc: p.achieved ? (p.category === "CERTIFICATE" ? "합격" : "수상") : p.categoryLabel, text: [p.title, stripImages(p.content), p.learned].join(" "), post: p })),
    ...programs.map(p => ({ id: "x" + p.id, g: "비교과" as const, title: p.name, when: p.completionDate ? month(p.completionDate) : `${p.academicYear}-${p.semester}`, pts: p.points + "P", desc: "비교과 이수", text: p.name })),
  ];
}
/** 서버 추천(/me/portfolio/recommendations)을 못 받을 때만 쓰는 간단 규칙: 직무 단어·성적·수상 여부 */
function recommend(items: Item[], job: string) {
  const words = wordsFor(job);
  return items.map(i => {
    const related = words.test(i.text);
    const why = i.post?.achieved ? i.desc : i.post?.category === "PROJECT" ? "프로젝트" : related ? "직무 관련" : i.major && i.grade?.startsWith("A") ? "전공 · " + i.grade : "";
    return { id: i.id, title: i.title, pick: !!why, why: why || "직무 거리" };
  });
}
type Saved = { on: Record<string, boolean>; grade: boolean; target: string; asked: Record<string, boolean>; aiIntro?: string; aiStrengths?: string[] };

export default class PortfolioLiveLogic extends DCLogic {
  alive = false;
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { mode: "web", grade: true, on: {}, asked: {}, target: "", ai: false, applied: false, loading: true, errors: [] as string[], me: null as Me | null, profile: null as Profile | null, tracks: null as Tracks | null, items: [] as Item[], summary: null as AcademicSummary | null, roadmap: null as RoadmapDetail | null, units: {} as Record<string, string> };
  }
  didMount() { this.alive = true; void this.load(); }
  willUnmount() { this.alive = false; }
  async load() {
    this.setState({ loading: true, errors: [] });
    const errors: string[] = [], signal = new AbortController().signal;
    const safe = <T,>(label: string, work: Promise<T>, fallback: T) => work.catch(e => { errors.push(`${label}: ${errorMessage(e)}`); return fallback; });
    try {
      const me = await getMe();
      const [profile, tracks, courses, programs, posts, summary, units, roadmap] = await Promise.all([
        me.profileCompleted ? safe("학적 정보", getProfile(), null) : null, safe("트랙", getTracks(), null),
        safe("이수 과목", getCompletions(), []), safe("비교과", getProgramCompletions(), []), safe("게시글", getPosts(me.userId), []),
        me.profileCompleted ? safe("졸업 현황", fetchAcademicSummary(signal), null) : null, safe("학과 이름", fetchUnits(signal), []),
        safe("로드맵", listRoadmaps().then(list => { const r = list.find(x => x.isPrimary) ?? list[0]; return r ? fetchRoadmapDetail(r.id) : null; }), null),
      ]);
      if (!this.alive) return;
      const items = toItems(courses, posts, programs), target = profile?.desiredCareer || "백엔드 개발자";
      const saved = await localStore.pull<Partial<Saved>>("portfolio", me.userId, {});
      const on = saved.on ?? Object.fromEntries(recommend(items, saved.target ?? target).filter(r => r.pick).map(r => [r.id, true]));
      this.setState({ me, profile, tracks, items, summary, roadmap, units: Object.fromEntries(units.map(u => [u.unitId, u.name])), target, ...saved, on, errors, loading: false });
    } catch (e) { if (this.alive) this.setState({ errors: [errorMessage(e)], loading: false }); }
  }
  /** 고른 항목은 내 설정(portfolio)에 저장해요. */
  keep(patch: Partial<Saved>) {
    this.setState(patch);
    const { me, on, grade, target, asked, aiIntro, aiStrengths } = this.state;
    if (me) localStore.write("portfolio", me.userId, { on, grade, target, asked, aiIntro, aiStrengths });
  }
  async aiWrite(texts: string[]) {
    if (this.state.aiBusy) return;
    this.setState({ aiBusy: true, aiError: "" });
    try {
      const r = await fetchAiPortfolio(this.state.target, texts);
      this.keep({ aiIntro: r.intro, aiStrengths: r.strengths });
      this.setState({ aiBusy: false, aiSource: r.source });
    } catch (e) { this.setState({ aiBusy: false, aiError: errorMessage(e) }); }
  }
  renderVals() {
    const s = this.state, items = s.items as Item[], on = s.on as Saved["on"], sel = items.filter(i => on[i.id]);
    const profile = s.profile as Profile | null, summary = s.summary as AcademicSummary | null, tracks = s.tracks as Tracks | null;
    const unit = (id?: string | null) => id ? (s.units as Record<string, string>)[id] ?? id : "";
    const trackNames = [unit(tracks?.track1), unit(tracks?.track2)].filter(Boolean).map(n => n.replace(/\s*트랙$/, "")), trackText = trackNames.join(" / ") || "트랙 미정";
    const isProject = (i: Item) => !!i.post && ["PROJECT", "HACKATHON", "CONTEST"].includes(i.post.category);
    const server = s.serverRecs as null | { job: string; items: { type: string; id: number; title: string; pick: boolean; reason: string }[] };
    const pre: Record<string, string> = { COURSE: "c", POST: "p", PROGRAM: "x" };
    const recs = (server && server.job === s.target ? server.items.map(r => ({ id: pre[r.type] + r.id, title: r.title, pick: r.pick, why: r.reason })) : recommend(items, s.target)).sort((a, b) => Number(b.pick) - Number(a.pick)), exps = sel.filter(i => i.g !== "수업" && !isProject(i));
    const text = sel.map(i => i.text).join(" "), skills = SKILLS.filter(([, p]) => p.test(text)).map(([n]) => n);
    const missing = summary?.missingRequiredCourses ?? [];
    const gaps = [
      ...[...new Set(missing.map(m => m.track))].map(t => { const names = missing.filter(m => m.track === t).map(m => m.name); return `${t} 전공필수 ${names.length}과목 남음 · ${names.slice(0, 3).join(", ")}${names.length > 3 ? " 등" : ""}`; }),
      ...(summary?.requiredCredits != null && summary.earnedCredits < summary.requiredCredits ? [`졸업학점 ${summary.requiredCredits - summary.earnedCredits}학점 남음`] : []),
      ...(summary?.requiredExtracurricularPoints != null && summary.recognizedTotal < summary.requiredExtracurricularPoints ? [`비교과 ${summary.requiredExtracurricularPoints - summary.recognizedTotal}P 남음`] : []),
    ];
    const roadmap = s.roadmap as RoadmapDetail | null;
    const plan = (roadmap?.plan ?? []).map((term, i) => ({ s: `${Math.floor(i / 2) + 1}-${i % 2 + 1}`, blocks: term.filter(b => b.status !== "COMPLETED" && b.blockType !== "EMPTY") })).filter(t => t.blocks.length).map(t => { const credits = t.blocks.reduce((n, b) => n + (b.credits ?? 0), 0); return { s: t.s, v: t.blocks.map(b => b.name).join(" · ") + (credits ? ` (${credits}학점)` : "") }; });
    const after = (roadmap?.postgradPlan ?? "").split("\n").map(l => l.replace(/^\d년차:\s*/, "").trim()).filter(Boolean);
    const today = new Date(), year = today.getMonth() < 2 ? today.getFullYear() - 1 : today.getFullYear(), term = today.getMonth() >= 2 && today.getMonth() < 8 ? 1 : 2;
    const per = (have: number, need: number | null | undefined, unitName = "") => need == null ? `${have}${unitName}` : `${have} / ${need}${unitName}`;
    return {
      live: true, loading: s.loading, errors: s.errors, reload: () => void this.load(), needProfile: !s.loading && !!s.me && !profile, noItems: !s.loading && !items.length,
      targets: [...new Set([profile?.desiredCareer, s.target, "데이터 분석가", "공공기관 전산직"].filter(Boolean) as string[])].map(k => chip(k, k === s.target, () => { this.keep({ target: k }); this.setState({ ai: false, applied: false }); })),
      aiBadge: "직무별 추천", runAi: () => { this.setState({ ai: true, applied: false }); void request(`/me/portfolio/recommendations?job=${encodeURIComponent(s.target)}`).then(r => { if (this.alive) this.setState({ serverRecs: r }); }).catch(() => undefined); }, aiLabel: s.ai ? "다시 추천" : "추천 받기", aiOn: s.ai,
      aiList: recs.map(r => ({ verb: r.pick ? "담기" : "빼기", fg: r.pick ? "#003C8F" : "#9CA3AF", title: r.title, why: r.why })),
      applyAi: () => { this.keep({ on: Object.fromEntries(recs.filter(r => r.pick).map(r => [r.id, true])) }); this.setState({ applied: true }); }, applyLabel: s.applied ? "추천대로 담음" : "추천대로 담기",
      name: s.me?.displayName ?? "이름 없음", role: s.target, intro: s.aiIntro || profile?.bio || `${trackText}에서 공부하며 ${s.target} 진로를 준비하고 있습니다.`, aiStrengths: s.aiStrengths ?? [], aiBusy: !!s.aiBusy, aiError: s.aiError || "", aiWrite: () => void this.aiWrite(sel.map(i => [i.title, i.desc].filter(Boolean).join(" · "))), aiClear: s.aiIntro ? () => this.keep({ aiIntro: undefined, aiStrengths: undefined }) : null, links: ["부기홈"], address: "공유 주소 준비 중", verified: "내 기록 미리보기",
      modes: [["web", "웹 포트폴리오"], ["consult", "상담용 한 장"]].map(([k, l]) => chip(l, k === s.mode, () => this.setState({ mode: k }))), isWeb: s.mode === "web", isConsult: s.mode === "consult",
      // 공유는 내 부기홈 주소로 (포트폴리오 자체 공유 링크는 아직 없음)
      copyOff: !s.me, copyLabel: s.copied ? "복사됨" : "부기홈 링크 복사", copyLink: () => { if (!s.me) return; void navigator.clipboard?.writeText(`${window.location.origin}/v2/home/senior?userId=${s.me.userId}`).then(() => { this.setState({ copied: true }); setTimeout(() => this.setState({ copied: false }), 1500); }).catch(() => undefined); }, savePdf: () => window.print(), pdfLabel: "PDF로 저장",
      toggleGrade: () => this.keep({ grade: !s.grade }), gLabel: s.grade ? "성적 표시 켜짐" : "성적 숨김", gBg: s.grade ? "#003C8F" : "#FFFFFF", gFg: s.grade ? "#FFFFFF" : "#4B5563", pickedCount: sel.length,
      groups: GROUPS.map(g => ({ name: g, items: items.filter(i => i.g === g).map(i => { const o = !!on[i.id]; return { title: i.title, tag: i.grade ?? i.pts ?? i.when, tagFg: i.grade?.startsWith("A") ? "#003C8F" : "#6B7280", bg: o ? "#F4F8FE" : "#FFFFFF", box: o ? "1px solid #003C8F" : "1px solid #CBD2DC", fill: o ? "#003C8F" : "#FFFFFF", mark: o ? "✓" : "", toggle: () => this.keep({ on: { ...on, [i.id]: !o } }) }; }) })).filter(g => g.items.length),
      skills: skills.length ? skills : ["없음"],
      projects: sel.filter(isProject).map(i => ({ title: i.title, meta: [i.post!.categoryLabel, i.post!.myRole, i.when, i.post!.achieved ? "수상" : ""].filter(Boolean).join(" · "), lines: [{ k: "한 일", v: clip(stripImages(i.post!.content)) }, { k: "배운 점", v: clip(i.post!.learned ?? "") }, { k: "결과물", v: i.post!.resultUrl ?? "" }].filter(l => l.v) })), hasProj: sel.some(isProject),
      courses: sel.filter(i => i.g === "수업").map(i => ({ title: i.title, learn: `${i.when} · ${i.desc}`, gradeShown: s.grade ? i.grade ?? "" : "" })), hasCourse: sel.some(i => i.g === "수업"),
      exps: exps.map(i => ({ date: i.when, title: i.title, desc: i.desc, tag: i.pts ?? i.g })), hasExp: exps.length > 0,
      school: `한성대학교 ${unit(profile?.admissionUnitId)}`.trim(), schoolMeta: `${trackText} · ${profile ? `${profile.admissionYear}.03 ~ 재학 (${profile.currentGrade}학년)` : "학적 정보 없음"}`,
      schoolSub: summary ? `졸업학점 ${per(summary.earnedCredits, summary.requiredCredits)} · 비교과 ${per(summary.recognizedTotal, summary.requiredExtracurricularPoints, "P")}` : "졸업 현황 없음",
      sheetTerm: `${year}-${term}학기 기준`, sid: profile?.studentNumber ?? "—", tracks: trackText, career: profile?.desiredCareer ?? "—",
      status: summary ? [{ k: "졸업학점", v: per(summary.earnedCredits, summary.requiredCredits) }, ...(summary.creditCategories ?? []).map(c => ({ k: c.name, v: per(c.earned, c.required) })), { k: "비교과", v: per(summary.recognizedTotal, summary.requiredExtracurricularPoints, "P") }, ...(s.grade ? [{ k: "평점", v: summary.gpa == null ? "없음" : `${summary.gpa.toFixed(2)} / ${summary.maxGpa}` }] : [])] : [],
      gaps: gaps.length ? gaps : [summary ? "남은 요건 없음" : "학적 정보를 입력하면 보여요"],
      plan: [...(plan.length ? plan : [{ s: "재학", v: "비어 있음" }]), { s: "졸업 후", v: after.join(" → ") || "비어 있음" }],
      done: sel.length ? sel.map(i => i.title + (i.grade && s.grade ? ` (${i.grade})` : "") + (i.pts ? ` · ${i.pts}` : "")) : ["고른 기록 없음"],
      asks: ["남은 전공필수를 어느 학기에 들으면 좋을지", "현장실습(인턴) 신청 시기", "공인외국어 준비 시기"].map(t => ({ t, mark: s.asked[t] ? "✓" : "", toggle: () => this.keep({ asked: { ...s.asked, [t]: !s.asked[t] } }) })),
    };
  }
}
