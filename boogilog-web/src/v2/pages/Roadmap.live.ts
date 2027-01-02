import { DCLogic } from "../runtime";
import { getGeneralEducation } from "../api/geApi";
import type { GeStatus } from "../api/geApi";
import { capstoneMessages, fetchAcademicSummary, fetchCourseSuggestions, fetchCourses, fetchRoadmapCheck, fetchRoadmapDetail, persistRoadmapEdit, request, savePostgradPlan } from "../../pages/academicPlan/roadmapApi";
import type { AcademicSummary, CourseOption, RoadmapDetail, RoadmapEdit, RoadmapCreationMode, SuggestedCourse } from "../../pages/academicPlan/roadmapApi";
import type { PlanCourse } from "../../pages/academicPlan/planData";
import { addBlock, createV2Roadmap, deleteRoadmap, errorMessage, fetchPrograms, getMe, listRoadmaps, updateRoadmap } from "../api/studentApi";
import type { Me, NewBlock, Program } from "../api/studentApi";
import { currentSemesterIndex, kindStyle, semesterLabel } from "../ui";
import { CERTS, certBlock } from "./Certs.live";

const names = ["1-1","1-2","2-1","2-2","3-1","3-2","4-1","4-2","졸업 후"];
const credits = (blocks: PlanCourse[]) => blocks.reduce((sum, b) => sum + (b.credits ?? 0), 0);
const notePrefix = /^(자격증|교외활동):\s*/;
const category = (b: PlanCourse) => b.blockType === "EXTRACURRICULAR" ? notePrefix.exec(b.note ?? "")?.[1] ?? "비교과" : b.blockType === "ACADEMIC_SYSTEM" ? "학사제도" : b.blockType === "EMPTY" ? "빈칸" : b.category ?? "이수구분 미정";
/** 시안의 학사제도·교외 목록. TODO(API): 학사제도 목록 API가 생기면 교체. */
const SYSTEMS: { block: NewBlock; kind: string; note: string }[] = [
  { block: { blockType: "ACADEMIC_SYSTEM", title: "마이크로디그리" }, kind: "학사제도", note: "지정 과목 이수 시 인증" },
  { block: { blockType: "ACADEMIC_SYSTEM", title: "K-MOOC" }, kind: "학사제도", note: "온라인 강좌 · 학점 인정 여부 확인" },
  { block: { blockType: "EXTRACURRICULAR", title: "현장실습 (인턴)", note: "교외활동: 현장실습" }, kind: "교외활동", note: "방학 · 학점 인정 여부 확인" },
];
const COURSE_FILTERS = ["suggested", "all", "required"];
function unpackPlan(value = "") {
  const lines = value.split("\n");
  if (lines.length === 5 && lines.every((line, i) => line.startsWith((i+1)+"년차: "))) return lines.map(line => line.replace(/^\d년차: /,""));
  return [value,"","","",""];
}
export default class RoadmapLiveLogic extends DCLogic {
  lifecycle?: AbortController;
  searchController?: AbortController;
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { details: [] as RoadmapDetail[], selected: null as number | null, sem: 0, query: "", page: 0, filter: "suggested", results: [] as (CourseOption | SuggestedCourse)[], loading: true, busy: false, error: "", searchError: "", check: null, summary: null as AcademicSummary | null, ai5: null as null | { career: string | null; seniorCount: number; notice: string | null; years: { label: string; calendarYear: number | null; text: string; reason: string }[] }, ai5Busy: false, cmp: new URLSearchParams(window.location.search).get("cmp") === "1", cmpWith: null as number | null, y5: ["","","","",""], dirty: false, saved: false, creating: false, me: null as Me | null, programs: null as Program[] | null, allChecks: false, activityType: "ACADEMIC_SYSTEM", activityName: "", title: "나의 4년 로드맵", mode: "RECOMMENDED", goal: "18", dragged: null as PlanCourse | null, ge: null as GeStatus | null, geError: "" };
  }
  didMount() {
    this.lifecycle = new AbortController();
    const signal = this.lifecycle.signal;
    void this.load(Number(new URLSearchParams(window.location.search).get("rm")) || undefined);
    getMe().then(me => { if (!signal.aborted) this.setState({ me, sem: Math.min(7, currentSemesterIndex(me.currentGrade) + 1) }); }).catch(() => { /* 학년을 모르면 1학년 1학기부터 보여요. */ });
    fetchAcademicSummary(signal).then(summary => { if (!signal.aborted) this.setState({ summary }); }).catch(e => { if (!signal.aborted) this.setState({ summaryError: errorMessage(e) }); });
  }
  willUnmount() { this.lifecycle?.abort(); this.searchController?.abort(); }
  get selected(): RoadmapDetail | undefined { return this.state.details.find((d: RoadmapDetail) => d.id === this.state.selected); }
  async load(preferred?: number) {
    this.setState({ loading: true, error: "" });
    const signal = this.lifecycle?.signal;
    try {
      const list = await listRoadmaps();
      const details = await Promise.all(list.map(item => fetchRoadmapDetail(item.id, signal)));
      if (signal?.aborted) return;
      const selected = details.find(d => d.id === (preferred ?? this.state.selected)) ?? details.find(d => d.isPrimary) ?? details[0];
      this.setState({ details, selected: selected?.id ?? null, y5: unpackPlan(selected?.postgradPlan), dirty: false, loading: false, creating: !selected });
      if (selected) await this.refreshContext(selected.id);
    } catch (e) { if (!signal?.aborted) this.setState({ loading: false, error: errorMessage(e) }); }
  }
  async refreshContext(id: number, research = true) {
    const signal = this.lifecycle?.signal;
    if (research) { this.setState({ check: null, checkError: "" }); void this.search(); }
    getGeneralEducation(id).then(ge => { if (!signal?.aborted && this.state.selected === id) this.setState({ ge, geError: "" }); })
      .catch(e => { if (!signal?.aborted && this.state.selected === id) this.setState({ geError: errorMessage(e) }); });
    try { const check = await fetchRoadmapCheck(id, signal); if (!signal?.aborted && this.state.selected === id) this.setState({ check }); }
    catch (e) { if (!signal?.aborted && this.state.selected === id) this.setState({ checkError: errorMessage(e) }); }
  }
  async search() {
    this.searchController?.abort();
    const controller = new AbortController(); this.searchController = controller;
    const s = this.state, id = s.selected;
    if (!id || s.filter === "sys") return;
    this.setState({ searching: true, searchError: "", results: [] });
    try {
      if (s.filter === "cert") { this.setState({ searching: false }); return; }
      if (s.filter === "program") {
        const programs = s.programs ?? await fetchPrograms("", controller.signal);
        if (!controller.signal.aborted) this.setState({ programs, searching: false });
        return;
      }
      const results = s.filter === "suggested" ? (await fetchCourseSuggestions(id, s.query, controller.signal)).courses : await fetchCourses(controller.signal, s.query, s.page);
      if (!controller.signal.aborted) this.setState({ results, searching: false });
    } catch (e) { if (!controller.signal.aborted) this.setState({ searchError: errorMessage(e), searching: false }); }
  }
  choose(id: number) {
    if (this.state.busy || this.state.loading) return;
    if (this.state.dirty && !window.confirm("저장하지 않은 졸업 후 계획을 버릴까요?")) return;
    const d = this.state.details.find((x: RoadmapDetail) => x.id === id);
    if (!d) return;
    this.setState({ selected: id, y5: unpackPlan(d.postgradPlan), dirty: false, saved: false, page: 0 });
    void this.refreshContext(id);
  }
  async mutate(work: () => Promise<void>) {
    if (this.state.busy || this.state.loading) return;
    this.setState({ busy: true, error: "", saved: false });
    try { await work(); this.setState({ saved: true }); }
    catch (e) { this.setState({ error: errorMessage(e) }); }
    finally { this.setState({ busy: false }); }
  }
  async edit(edit: RoadmapEdit | { type: "block"; block: NewBlock; destination: number }, addingKey?: string) {
    const d = this.selected;
    if (!d) return;
    if (addingKey) this.setState({ adding: [...(this.state.adding ?? []), addingKey] });
    await this.mutate(async () => {
      if (edit.type === "block") await addBlock(d.id, edit.destination, edit.block);
      else await persistRoadmapEdit(d.id, edit);
      const updated = await fetchRoadmapDetail(d.id);
      this.setState({ details: this.state.details.map((x: RoadmapDetail) => x.id === d.id ? updated : x) });
      if (edit.type === "delete") {
        const warnings = capstoneMessages(updated.shortfalls); if (warnings.length) this.setState({ capstone: warnings.join(" · ") });
      }
      void this.refreshContext(d.id, false); // 담을 목록은 그대로 두고 검사만 다시
    });
    if (addingKey) this.setState({ adding: (this.state.adding ?? []).filter((k: string) => k !== addingKey) });
  }
  move(destination: number, before?: number) {
    const b = this.state.dragged as PlanCourse | null, d = this.selected;
    this.setState({ dragged: null });
    if (!d || !b || b.id === before || b.status === "COMPLETED") return;
    const blocks = d.plan[destination]?.filter(x => x.id !== b.id);
    if (!blocks) return;
    const index = before == null ? -1 : blocks.findIndex(x => x.id === before);
    void this.edit({ type: "move", block: b, destination, order: index < 0 ? blocks.length : index });
  }
  renderVals() {
    const s = this.state, d = this.selected, future = s.sem === 8, blocks = d?.plan[s.sem] ?? [], sum = credits(blocks);
    const summary = s.summary as AcademicSummary | null, check = s.check;
    const row = (b: PlanCourse) => ({
      name: b.name, ...kindStyle(category(b)), credit: b.blockType !== "COURSE" ? (b.points ? `+${b.points}P` : "—") : b.credits == null ? "학점 미정" : b.credits + "학점",
      note: [b.trackLabel, b.reason, b.note?.replace(notePrefix, "")].filter(Boolean).join(" · "),
      editable: b.status === "PLANNED" && !s.busy, done: b.status !== "PLANNED", grade: b.status === "COMPLETED" ? "이수" : "수강 중",
      remove: () => void this.edit({ type: "delete", block: b }),
      drag: () => this.setState({ dragged: b }), drop: () => this.move(s.sem, b.id),
    });
    const me = s.me as Me | null, grade = me?.currentGrade ?? null, today = new Date(), schoolYear = today.getMonth() < 2 ? today.getFullYear() - 1 : today.getFullYear();
    const termState = (term: PlanCourse[] = []) => !term.length ? "비어 있음" : term.every(b => b.status === "COMPLETED") ? "이수" : term.some(b => b.status === "IN_PROGRESS") ? "수강 중" : "계획 " + credits(term) + "학점";
    const activity = (block: NewBlock, kind: string, note: string) => {
      const key = "a:" + s.sem + ":" + (block.programId ?? block.title);
      const on = blocks.some(b => b.blockType === block.blockType && (block.programId ? b.programId === block.programId : b.name === block.title)) || (s.adding ?? []).includes(key);
      return { name: block.title, kind, note, btn: on ? "담김" : "+ 담기", btnBg: on ? "#EEF3FB" : "#003C8F", btnFg: on ? "#003C8F" : "#FFFFFF", disabled: on || s.busy, add: () => void this.edit({ type: "block", block, destination: s.sem }, key) };
    };
    const word = s.query.trim().toLowerCase(), hit = (name: string) => !word || name.toLowerCase().includes(word);
    const activities = s.filter === "sys" ? SYSTEMS.map(x => activity(x.block, x.kind, x.note)) : s.filter === "cert" ? CERTS.filter(c => hit(c.name)).map(c => activity(certBlock(c), "자격증", c.org)) : s.filter !== "program" ? [] : [
      ...((s.programs ?? []) as Program[]).filter(p => hit(p.name)).slice(0, 30).map(p => activity({ blockType: "EXTRACURRICULAR", programId: p.programId, title: p.name, points: p.minPoints, ...(p.activityType === "공모전·대회" ? { note: "공모전" } : {}) }, "비교과", [p.period ?? "일정 미정", p.points ? p.points + "P" : ""].filter(Boolean).join(" · "))),
    ];
    const planCodes = new Set((d?.plan.flat() ?? []).map(b => b.code).filter(Boolean)), left = summary?.missingRequiredCourses.filter(c => !planCodes.has(c.courseCode)) ?? [];
    const filt = [["suggested","추천 과목"],["all","전체 검색"],["required","전공필수"],["program","비교과"],["cert","자격증"],["sys","학사제도·교외"]];
    return {
      live: true, ...s, hasDetail: !!d, loading: s.loading, reload: () => void this.load(), summaryError: s.summaryError,
      rms: s.details.map((r: RoadmapDetail) => ({ label: (r.isPrimary ? "대표 · " : "") + r.title, go: () => this.choose(r.id), bg: r.id === s.selected ? "#003C8F" : "#FFFFFF", fg: r.id === s.selected ? "#FFFFFF" : "#4B5563", border: "1px solid #C9D6EA" })),
      newRm: () => { if(!s.dirty&&!s.busy)this.setState({ creating: !s.creating }); },
      setActivityType:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({activityType:e.target.value}),setActivityName:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({activityName:e.target.value}),addActivity:()=>{if(!d||!s.activityName.trim()||future)return;const block={id:1,name:s.activityName.trim(),blockType:s.activityType==="OUTSIDE"?"EXTRACURRICULAR":s.activityType,note:s.activityType==="OUTSIDE"?"교외활동: "+s.activityName.trim():undefined} as PlanCourse;void this.edit({type:"addActivity",block,destination:s.sem,order:blocks.length});this.setState({activityName:""});}, setTitle: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({ title: e.target.value }), setMode: (e: React.ChangeEvent<HTMLSelectElement>) => this.setState({ mode: e.target.value }), setGoal: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({ goal: e.target.value }),
      create: () => void this.mutate(async () => { const goal = Number(s.goal); if (!s.title.trim() || !Number.isInteger(goal) || goal < 3 || goal > 24) throw new Error("이름과 학기당 목표 학점(3~24)을 입력하세요."); const result = await createV2Roadmap(s.title.trim(), s.mode as RoadmapCreationMode, goal); await this.load(result.id); }),
      rename: () => { if (!d) return; const title = window.prompt("로드맵 이름", d.title); if (title?.trim()) void this.mutate(async () => { await updateRoadmap(d.id, { title: title.trim() }); await this.load(d.id); }); },
      primary: () => d && void this.mutate(async () => { await updateRoadmap(d.id, { isPrimary: true }); await this.load(d.id); }),
      deleteRm: () => { if (d && window.confirm("이 로드맵을 삭제할까요?")) void this.mutate(async () => { await deleteRoadmap(d.id); await this.load(); }); },
      sems: names.map((name,i) => ({ name, state: i === 8 ? "5년 계획" : termState(d?.plan[i]), go: () => this.setState({ sem: i }), drop: i < 8 ? () => this.move(i) : undefined, bg: s.sem===i?"#003C8F":grade!=null&&i<8&&i<=currentSemesterIndex(grade)?"#F7F8FA":"#FFFFFF", fg: s.sem===i?"#FFFFFF":"#111827", sub: s.sem===i?"#C9D9F2":"#6B7280", border:"1px solid #E5E9F0" })),
      toggleCmp: () => this.setState({ cmp: !s.cmp }), cmpBg: s.cmp?"#003C8F":"#FFFFFF", cmpFg: s.cmp?"#FFFFFF":"#003C8F",
      ...(() => {
        // 나란히 비교: 지금 보는 로드맵(A) ↔ 고른 로드맵(B, 기본은 대표 로드맵)
        const A = s.details.find((r: RoadmapDetail) => r.id === s.selected) ?? s.details[0];
        const others = s.details.filter((r: RoadmapDetail) => r.id !== A?.id);
        const B = others.find((r: RoadmapDetail) => r.id === s.cmpWith) ?? others.find((r: RoadmapDetail) => r.isPrimary) ?? others[0];
        const names8 = names.slice(0, 8);
        return {
          cmpA: A?.title ?? "-", cmpB: B?.title ?? "비교할 로드맵 없음", cmpHasB: !!B,
          cmpOptions: others.map((r: RoadmapDetail) => ({ id: r.id, label: (r.isPrimary ? "대표 · " : "") + r.title })), cmpWith: B?.id ?? "",
          setCmpWith: (e: { target: { value: string } }) => this.setState({ cmpWith: Number(e.target.value) || null }),
          cmpRows: names8.map((name, i) => {
            const a: string[] = (A?.plan[i] ?? []).map((b: PlanCourse) => b.name), b: string[] = (B?.plan[i] ?? []).map((x: PlanCourse) => x.name);
            return { s: name, a: a.join(", ") || "—", b: b.join(", ") || "—", onlyA: a.filter(n => !b.includes(n)).length, onlyB: b.filter(n => !a.includes(n)).length };
          }),
        };
      })(),
      forked: false, isFuture: !!d && future, notFuture: !!d && !future,
      years: s.y5.map((v: string,i: number)=>({label:(i+1)+"년차",v,set:(e: React.ChangeEvent<HTMLInputElement>)=>{const arr=[...s.y5];arr[i]=e.target.value;this.setState({y5:arr, dirty:true,saved:false});}})),
      apply5Label: "5년 계획에 넣기", ai5On: !!s.ai5, ai5Label: s.ai5Busy ? "추천 만드는 중" : "5년 계획 추천받기", ai5Busy: s.ai5Busy,
      ai5Head: s.ai5 ? [s.ai5.career ? `${s.ai5.career} 기준` : "진로 미설정", s.ai5.seniorCount ? `같은 트랙 학우 ${s.ai5.seniorCount}명 계획 참고` : "", s.ai5.notice ?? ""].filter(Boolean).join(" · ") : "",
      ai5: (s.ai5?.years ?? []).map((y: { label: string; calendarYear: number | null; text: string; reason: string }) => ({ y: y.calendarYear ? `${y.label} · ${y.calendarYear}` : y.label, t: y.text, why: y.reason })),
      runAi5: () => { if (!d || s.ai5Busy) return; this.setState({ ai5Busy: true, error: "" }); void request(`/roadmaps/${d.id}/postgrad-suggestions`).then((r: unknown) => this.setState({ ai5: r, ai5Busy: false })).catch((e: unknown) => this.setState({ ai5Busy: false, error: e instanceof Error ? e.message : "추천을 불러오지 못했어요." })); },
      applyAi5: () => { if (!s.ai5) return; const arr = [...s.y5]; s.ai5.years.forEach((y: { text: string }, i: number) => { if (i < 5) arr[i] = y.text; }); this.setState({ y5: arr, dirty: true, saved: false, ai5: null }); }, years5: grade == null ? "" : `${schoolYear + 5 - grade}~${schoolYear + 9 - grade}`, semName: future ? "졸업 후" : semesterLabel(s.sem), semTerm: grade == null || future ? "" : `${schoolYear - grade + 1 + Math.floor(s.sem / 2)}-${s.sem % 2 + 1}학기`, plan: blocks.map(row), isEmpty: !blocks.length, credits:sum, meterPct:Math.min(100,sum/21*100)+"%",meterColor:sum>21?"#C2410C":"#003C8F",
      filters: filt.map(([key,label])=>({label,go:()=>{this.setState({filter:key,page:0});void this.search();},bg:s.filter===key?"#111827":"#F3F4F6",fg:s.filter===key?"#FFFFFF":"#374151"})),
      setQuery: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({query:e.target.value}), searchNow: () => {this.setState({page:0});void this.search();},
      nextPage: () => {this.setState({page:s.page+1});void this.search();}, prevPage: () => {this.setState({page:Math.max(0,s.page-1)});void this.search();},
      courseFilter: COURSE_FILTERS.includes(s.filter), sysFilter: s.filter === "sys", pick: activities.length || !COURSE_FILTERS.includes(s.filter) ? activities : (s.results as (CourseOption|SuggestedCourse)[]).filter(c=>s.filter!=="required"||/전필|전공필수/.test(c.category??"")).map(c=>{const akey="c:"+s.sem+":"+c.code,existing=blocks.some(b=>b.code===c.code)||(s.adding??[]).includes(akey);return {name:c.name,kind:kindStyle(c.category).kind,note:["reason" in c?c.reason:"",c.credits==null?"학점 미정":c.credits+"학점"].filter(Boolean).join(" · "),btn:existing?"담김":"+ 담기",btnBg:existing?"#EEF3FB":"#003C8F",btnFg:existing?"#003C8F":"#FFFFFF",disabled:existing||s.busy,add:()=>{if(!existing)void this.edit({type:"add",course:c,destination:s.sem,order:blocks.length},akey);}};}),
      grad: summary ? summary.earnedCredits + credits((d?.plan.flat()??[]).filter(b=>b.status!=="COMPLETED")) : null, earned: summary?.earnedCredits, required: summary?.requiredCredits, lefts: summary ? [...new Set(summary.missingRequiredCourses.map(c=>c.track))].map(t=>({t:t.replace(/트랙$/,""),n:left.filter(c=>c.track===t).length})) : [],
      check: s.checkError?"검사 실패":check? (check.errorCount||check.warningCount ? "오류 "+check.errorCount+" · 경고 "+check.warningCount : "문제없음") : "검사 중", checkBg:check?.errorCount||s.checkError?"#FCD9C2":check&&!check.warningCount?"#BFE8D6":"#EEF3FB",
      checkTotal: check?.items?.length ?? 0, allChecks: s.allChecks, toggleChecks: () => this.setState({ allChecks: !s.allChecks }), checkItems: [...(check?.items ?? [])].sort((a,b)=>Number(b.severity==="ERROR")-Number(a.severity==="ERROR")).slice(0, s.allChecks ? undefined : 5).map((i: { severity: string; message: string }) => ({ m: i.message, l: i.severity === "ERROR" ? "오류" : i.severity === "WARNING" ? "경고" : "안내", bg: i.severity === "ERROR" ? "#FCEDE2" : i.severity === "WARNING" ? "#FFF4D6" : "#F3F4F6", fg: i.severity === "ERROR" ? "#9A3412" : i.severity === "WARNING" ? "#92400E" : "#374151" })),
      saveIt: () => {if(d && s.dirty) void this.mutate(async()=>{const value=s.y5.map((v:string,i:number)=>(i+1)+"년차: "+v).join("\n");if(value.length>2000)throw new Error("5년 계획은 2000자 이내로 입력하세요.");await savePostgradPlan(d.id,value);this.setState({dirty:false});const updated=await fetchRoadmapDetail(d.id);this.setState({details:s.details.map((r:RoadmapDetail)=>r.id===d.id?updated:r)});});}, saveLabel:s.busy?"저장 중":s.dirty?"계획 저장":s.saved?"저장됨":"자동 저장",
    };
  }
}
