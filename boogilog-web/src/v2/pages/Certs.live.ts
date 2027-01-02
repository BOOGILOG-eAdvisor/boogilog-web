import { RoadmapPickLogic } from "../roadmapPick";
import { chip } from "../ui";
import type { NewBlock, Me } from "../api/studentApi";
import { getTracks } from "../api/studentApi";
import { CERT_SCHOOLS, TRACK_CERTS } from "../certsData";

/** 트랙가이드북의 트랙별 관련 자격증 (직무·기초). 시행기관 대신 어느 트랙이 추천했는지 보여 준다 */
export const CERTS = TRACK_CERTS.map(c => ({
  field: c.kind === "직무" ? "직무 자격증" : "기초 자격증",
  org: c.tracks.length > 3 ? `${c.tracks.slice(0, 3).join(" · ")} 외 ${c.tracks.length - 3}개 트랙` : c.tracks.join(" · "),
  name: c.name, when: c.schools.join(" · "), schools: c.schools, units: c.units,
}));
/** 서버에 자격증 블록 종류가 없어서 비교과 블록에 "자격증: 기관" 메모를 붙여 구분해요. */
export const certBlock = (c: { name: string; org: string }): NewBlock => ({ blockType: "EXTRACURRICULAR", title: c.name, note: `자격증: ${c.org}` });

export default class CertsLiveLogic extends RoadmapPickLogic {
  constructor(p: Record<string, unknown>) { super(p); this.state = { ...this.state, f: "내 트랙", myUnits: [] as string[], q: "" }; }
  async onMe(me: Me) {
    void me;
    try { const t = await getTracks(); const myUnits = [t.track1, t.track2].filter(Boolean) as string[]; if (this.alive) this.setState({ myUnits, f: myUnits.length ? "내 트랙" : "전체" }); }
    catch { if (this.alive) this.setState({ f: "전체" }); }
  }
  renderVals() {
    const s = this.state, mine = s.myUnits as string[], q = String(s.q ?? "").replace(/\s/g, "").toLowerCase();
    const tabs = [...(mine.length ? ["내 트랙"] : []), "전체", ...CERT_SCHOOLS.filter(Boolean)];
    return {
      ...this.pickVals(b => !!b.note?.startsWith("자격증:")), source: "트랙가이드북 트랙별 관련 자격증 · 시험 일정은 각 기관 공지 확인",
      fs: tabs.map(f => chip(f, f === s.f, () => this.setState({ f }))),
      q: s.q, setQ: (e: { target: { value: string } }) => this.setState({ q: e.target.value }),
      list: CERTS.filter(c => (s.f === "전체" || (s.f === "내 트랙" ? c.units.some(u => mine.includes(u)) : c.schools.includes(s.f))) && (!q || c.name.replace(/\s/g, "").toLowerCase().includes(q)))
        .slice(0, 80).map(c => ({ ...c, ...this.button(certBlock(c)) })),
    };
  }
}
