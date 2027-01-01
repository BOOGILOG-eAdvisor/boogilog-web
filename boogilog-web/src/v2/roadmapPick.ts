import type { ChangeEvent } from "react";
import { DCLogic } from "./runtime";
import { getAuthToken } from "../pages/auth/authApi";
import { fetchRoadmapDetail } from "../pages/academicPlan/roadmapApi";
import type { RoadmapDetail } from "../pages/academicPlan/roadmapApi";
import type { PlanCourse } from "../pages/academicPlan/planData";
import { addBlock, deleteBlock, errorMessage, getMe, listRoadmaps } from "./api/studentApi";
import type { Me, NewBlock } from "./api/studentApi";
import { currentSemesterIndex, semesterLabel } from "./ui";

/** 공모전·자격증처럼 "로드맵에 담기"가 있는 화면의 공통 로직. 대표 로드맵에 바로 저장해요. */
export abstract class RoadmapPickLogic extends DCLogic {
  alive = false;
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { me: null as Me | null, roadmap: null as RoadmapDetail | null, semester: 0, pending: "", pickError: "", roadmapReady: false };
  }
  didMount() { this.alive = true; void this.loadRoadmap(); }
  willUnmount() { this.alive = false; }
  /** 내 정보를 받은 뒤 화면별로 더 불러올 것이 있으면 여기서. */
  async onMe(me: Me) { void me; }
  async loadRoadmap() {
    if (!getAuthToken()) { this.setState({ roadmapReady: true }); return; }
    try {
      const [me, list] = await Promise.all([getMe(), listRoadmaps()]);
      if (!this.alive) return;
      this.setState({ me, semester: Math.min(7, currentSemesterIndex(me.currentGrade) + 1) });
      void this.onMe(me);
      const primary = list.find(r => r.isPrimary) ?? list[0];
      const roadmap = primary ? await fetchRoadmapDetail(primary.id) : null;
      if (this.alive) this.setState({ roadmap, roadmapReady: true });
    } catch (e) { if (this.alive) this.setState({ pickError: errorMessage(e), roadmapReady: true }); }
  }
  blocks(): (PlanCourse & { at: number })[] {
    return ((this.state.roadmap as RoadmapDetail | null)?.plan ?? []).flatMap((term, at) => term.map(b => ({ ...b, at })));
  }
  find(block: NewBlock) {
    return this.blocks().find(b => b.blockType === block.blockType && (block.programId ? b.programId === block.programId : b.name === block.title && (b.note ?? "") === (block.note ?? "")));
  }
  async toggle(block: NewBlock) {
    const roadmap = this.state.roadmap as RoadmapDetail | null;
    if (this.state.pending || !roadmap) return;
    this.setState({ pending: block.title, pickError: "" });
    try {
      const existing = this.find(block);
      if (existing?.status === "COMPLETED") return;
      if (existing) await deleteBlock(existing.id);
      else await addBlock(roadmap.id, this.state.semester, block);
      const updated = await fetchRoadmapDetail(roadmap.id);
      if (this.alive) this.setState({ roadmap: updated });
    } catch (e) { if (this.alive) this.setState({ pickError: errorMessage(e) }); }
    finally { if (this.alive) this.setState({ pending: "" }); }
  }
  button(block: NewBlock) {
    const existing = this.find(block), on = !!existing, busy = this.state.pending === block.title;
    return { add: () => void this.toggle(block), aLabel: busy ? "저장 중" : on ? "담김" : "로드맵에 담기", aBg: on ? "#EEF3FB" : "#003C8F", aFg: on ? "#003C8F" : "#FFFFFF", aOff: !this.state.roadmap || !!this.state.pending || existing?.status === "COMPLETED" };
  }
  /** 오른쪽 "내 로드맵에 담은 것" 카드에 필요한 값. */
  pickVals(mine: (b: PlanCourse) => boolean) {
    const s = this.state, picked = this.blocks().filter(mine);
    return {
      live: true, picked: picked.map(b => `${b.name} · ${semesterLabel(b.at)}`), count: picked.length, empty: !picked.length, pickError: s.pickError,
      semester: s.semester, hasRoadmap: !!s.roadmap, setSemester: (e: ChangeEvent<HTMLSelectElement>) => this.setState({ semester: Number(e.target.value) }),
      pickNotice: s.roadmap ? "" : !s.roadmapReady ? "로드맵 불러오는 중" : getAuthToken() ? "로드맵을 만들면 여기에 담을 수 있어요" : "로그인하면 로드맵에 담을 수 있어요",
    };
  }
}
