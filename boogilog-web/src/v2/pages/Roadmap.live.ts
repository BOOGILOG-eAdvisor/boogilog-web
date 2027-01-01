import { DCLogic } from "../runtime";
import { capstoneMessages, fetchAcademicSummary, fetchCourseSuggestions, fetchCourses, fetchRoadmapCheck, fetchRoadmapDetail, persistRoadmapEdit, savePostgradPlan } from "../../pages/academicPlan/roadmapApi";
import type { AcademicSummary, CourseOption, RoadmapDetail, RoadmapEdit, RoadmapCreationMode, SuggestedCourse } from "../../pages/academicPlan/roadmapApi";
import type { PlanCourse } from "../../pages/academicPlan/planData";
import { createV2Roadmap, deleteRoadmap, errorMessage, listRoadmaps, updateRoadmap } from "../api/studentApi";

const names = ["1-1","1-2","2-1","2-2","3-1","3-2","4-1","4-2","졸업 후"];
const credits = (blocks: PlanCourse[]) => blocks.reduce((sum, b) => sum + (b.credits ?? 0), 0);
const category = (b: PlanCourse) => b.blockType === "EXTRACURRICULAR" ? (b.note?.startsWith("교외활동:") ? "교외활동" : "비교과") : b.blockType === "ACADEMIC_SYSTEM" ? "학사제도" : b.blockType === "EMPTY" ? "빈칸" : b.category ?? "이수구분 미정";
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
    this.state = { details: [] as RoadmapDetail[], selected: null as number | null, sem: 0, query: "", page: 0, filter: "suggested", results: [] as (CourseOption | SuggestedCourse)[], loading: true, busy: false, error: "", searchError: "", check: null, summary: null as AcademicSummary | null, cmp: false, y5: ["","","","",""], dirty: false, saved: false, creating: false, activityType: "EXTRACURRICULAR", activityName: "", title: "나의 4년 로드맵", mode: "RECOMMENDED", goal: "18", dragged: null as PlanCourse | null };
  }
  didMount() {
    this.lifecycle = new AbortController();
    void this.load();
    fetchAcademicSummary(this.lifecycle.signal).then(summary => { if (!this.lifecycle?.signal.aborted) this.setState({ summary }); }).catch(e => { if (!this.lifecycle?.signal.aborted) this.setState({ summaryError: errorMessage(e) }); });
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
  async refreshContext(id: number) {
    const signal = this.lifecycle?.signal;
    this.setState({ check: null, checkError: "" });
    void this.search();
    try { const check = await fetchRoadmapCheck(id, signal); if (!signal?.aborted && this.state.selected === id) this.setState({ check }); }
    catch (e) { if (!signal?.aborted && this.state.selected === id) this.setState({ checkError: errorMessage(e) }); }
  }
  async search() {
    this.searchController?.abort();
    const controller = new AbortController(); this.searchController = controller;
    const s = this.state, id = s.selected;
    if (!id) return;
    this.setState({ searching: true, searchError: "", results: [] });
    try {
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
  async edit(edit: RoadmapEdit) {
    const d = this.selected;
    if (!d) return;
    await this.mutate(async () => {
      await persistRoadmapEdit(d.id, edit);
      const updated = await fetchRoadmapDetail(d.id);
      this.setState({ details: this.state.details.map((x: RoadmapDetail) => x.id === d.id ? updated : x) });
      if (edit.type === "delete") {
        const warnings = capstoneMessages(updated.shortfalls); if (warnings.length) this.setState({ capstone: warnings.join(" · ") });
      }
      await this.refreshContext(d.id);
    });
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
      name: b.name, kind: category(b), credit: b.blockType !== "COURSE" ? "—" : b.credits == null ? "학점 미정" : b.credits + "학점",
      note: [b.trackLabel, b.reason, b.note].filter(Boolean).join(" · "), bg: "#EEF3FB", fg: "#003C8F",
      editable: b.status !== "COMPLETED" && !s.busy, done: b.status === "COMPLETED", grade: "이수",
      remove: () => void this.edit({ type: "delete", block: b }),
      drag: () => this.setState({ dragged: b }), drop: () => this.move(s.sem, b.id),
    });
    const filt = [["suggested","추천 과목"],["all","전체 검색"],["required","전공필수"]];
    return {
      live: true, ...s, hasDetail: !!d, loading: s.loading, reload: () => void this.load(), summaryError: s.summaryError,
      rms: s.details.map((r: RoadmapDetail) => ({ label: (r.isPrimary ? "대표 · " : "") + r.title, go: () => this.choose(r.id), bg: r.id === s.selected ? "#003C8F" : "#FFFFFF", fg: r.id === s.selected ? "#FFFFFF" : "#4B5563", border: "1px solid #C9D6EA" })),
      newRm: () => { if(!s.dirty&&!s.busy)this.setState({ creating: !s.creating }); },
      setActivityType:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({activityType:e.target.value}),setActivityName:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({activityName:e.target.value}),addActivity:()=>{if(!d||!s.activityName.trim()||future)return;const block={id:1,name:s.activityName.trim(),blockType:s.activityType==="OUTSIDE"?"EXTRACURRICULAR":s.activityType,note:s.activityType==="OUTSIDE"?"교외활동: "+s.activityName.trim():undefined} as PlanCourse;void this.edit({type:"addActivity",block,destination:s.sem,order:blocks.length});this.setState({activityName:""});}, setTitle: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({ title: e.target.value }), setMode: (e: React.ChangeEvent<HTMLSelectElement>) => this.setState({ mode: e.target.value }), setGoal: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({ goal: e.target.value }),
      create: () => void this.mutate(async () => { const goal = Number(s.goal); if (!s.title.trim() || !Number.isInteger(goal) || goal < 3 || goal > 24) throw new Error("이름과 학기당 목표 학점(3~24)을 입력하세요."); const result = await createV2Roadmap(s.title.trim(), s.mode as RoadmapCreationMode, goal); await this.load(result.id); }),
      rename: () => { if (!d) return; const title = window.prompt("로드맵 이름", d.title); if (title?.trim()) void this.mutate(async () => { await updateRoadmap(d.id, { title: title.trim() }); await this.load(d.id); }); },
      primary: () => d && void this.mutate(async () => { await updateRoadmap(d.id, { isPrimary: true }); await this.load(d.id); }),
      deleteRm: () => { if (d && window.confirm("이 로드맵을 삭제할까요?")) void this.mutate(async () => { await deleteRoadmap(d.id); await this.load(); }); },
      sems: names.map((name,i) => ({ name, state: i === 8 ? "5년 계획" : d?.plan[i].length ? credits(d.plan[i])+"학점" : "비어 있음", go: () => this.setState({ sem: i }), drop: i < 8 ? () => this.move(i) : undefined, bg: s.sem===i?"#003C8F":"#FFFFFF", fg: s.sem===i?"#FFFFFF":"#111827", sub: s.sem===i?"#C9D9F2":"#6B7280", border:"1px solid #E5E9F0" })),
      toggleCmp: () => this.setState({ cmp: !s.cmp }), cmpBg: s.cmp?"#003C8F":"#FFFFFF", cmpFg: s.cmp?"#FFFFFF":"#003C8F",
      cmpA: s.details[0]?.title ?? "-", cmpB: s.details[1]?.title ?? "-", cmpRows: names.slice(0,8).map((name,i)=>({s:name,a:s.details[0]?.plan[i].map((b:PlanCourse)=>b.name).join(", ") || "—",b:s.details[1]?.plan[i].map((b:PlanCourse)=>b.name).join(", ") || "—"})),
      forked: false, isFuture: !!d && future, notFuture: !!d && !future,
      years: s.y5.map((v: string,i: number)=>({label:(i+1)+"년차",v,set:(e: React.ChangeEvent<HTMLInputElement>)=>{const arr=[...s.y5];arr[i]=e.target.value;this.setState({y5:arr, dirty:true,saved:false});}})),
      ai5On: false, ai5Label: "AI 추천 준비 중", semName: names[s.sem], semTerm: "", plan: blocks.map(row), isEmpty: !blocks.length, credits:sum, meterPct:Math.min(100,sum/21*100)+"%",meterColor:sum>21?"#C2410C":"#003C8F",
      filters: filt.map(([key,label])=>({label,go:()=>{this.setState({filter:key,page:0});void this.search();},bg:s.filter===key?"#111827":"#F3F4F6",fg:s.filter===key?"#FFFFFF":"#374151"})),
      setQuery: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({query:e.target.value}), searchNow: () => {this.setState({page:0});void this.search();},
      nextPage: () => {this.setState({page:s.page+1});void this.search();}, prevPage: () => {this.setState({page:Math.max(0,s.page-1)});void this.search();},
      pick: (s.results as (CourseOption|SuggestedCourse)[]).filter(c=>s.filter!=="required"||/전필|전공필수/.test(c.category??"")).map(c=>{const existing=blocks.some(b=>b.code===c.code);return {name:c.name,kind:c.category??"이수구분 미정",note:("reason" in c?c.reason:"") + " · " + (c.credits==null?"학점 미정":c.credits+"학점"),btn:existing?"담김":"+ 담기",btnBg:existing?"#EEF3FB":"#003C8F",btnFg:existing?"#003C8F":"#FFFFFF",disabled:existing||s.busy,add:()=>{if(!existing)void this.edit({type:"add",course:c,destination:s.sem,order:blocks.length});}};}),
      grad: summary ? summary.earnedCredits + credits((d?.plan.flat()??[]).filter(b=>b.status!=="COMPLETED")) : null, earned: summary?.earnedCredits, required: summary?.requiredCredits, missing: summary?.missingRequiredCourses.length,
      check: s.checkError?"검사 실패":check? "오류 "+check.errorCount+" · 경고 "+check.warningCount : "검사 중", checkBg:check?.errorCount?"#FCD9C2":"#EEF3FB", checkItems:check?.items??[],
      saveIt: () => {if(d && s.dirty) void this.mutate(async()=>{const value=s.y5.map((v:string,i:number)=>(i+1)+"년차: "+v).join("\n");if(value.length>2000)throw new Error("5년 계획은 2000자 이내로 입력하세요.");await savePostgradPlan(d.id,value);this.setState({dirty:false});const updated=await fetchRoadmapDetail(d.id);this.setState({details:s.details.map((r:RoadmapDetail)=>r.id===d.id?updated:r)});});}, saveLabel:s.busy?"저장 중":s.dirty?"계획 저장":s.saved?"저장됨":"자동 저장",
    };
  }
}
